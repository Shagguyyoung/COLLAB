<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;

class TaskController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = Auth::user();

        $query = Task::query()->with(['assignee', 'project']);

        if ($user->can('taches.voir_toutes')) {
            // admin : aucun filtre
        } elseif ($user->can('taches.voir_equipe')) {
            $query->whereHas('assignee', function ($q) use ($user) {
                $q->where('departement_id', $user->departement_id);
            });
        } else {
            $query->where('assigned_to', $user->id);
        }

        if ($request->filled('assigned_to')) {
    $query->where('assigned_to', $request->assigned_to);
}

        if ($request->filled('statut') && $request->statut !== 'tous') {
            $query->where('statut', $request->statut);
        }

        if ($request->filled('recherche')) {
            $query->where('titre', 'like', '%' . $request->recherche . '%');
        }

        $taches = $query->orderBy('date_limite')->paginate(15);

        return TaskResource::collection($taches);
    }

    public function formOptions()
    {
        $this->authorize('create', Task::class);

        $user = Auth::user();

        $projects = $user->can('taches.voir_toutes')
            ? Project::select('id', 'nom')->get()
            : Project::where('departement_id', $user->departement_id)->select('id', 'nom')->get();

        $membres = $user->can('taches.voir_toutes')
            ? User::where('actif', true)->select('id', 'name')->get()
            : User::where('departement_id', $user->departement_id)->where('actif', true)->select('id', 'name')->get();

        return response()->json([
            'projects' => $projects,
            'membres' => $membres,
        ]);
    }

    public function store(Request $request): TaskResource
    {
        $this->authorize('create', Task::class);

        $valide = $request->validate([
            'project_id' => 'required|exists:projects,id',
            'assigned_to' => 'required|exists:users,id',
            'titre' => 'required|string|max:255',
            'description' => 'nullable|string',
            'priorite' => 'required|in:basse,normale,haute,urgente',
            'date_limite' => 'nullable|date',
        ]);

        $task = Task::create([
            ...$valide,
            'created_by' => Auth::id(),
            'statut' => 'a_faire',
        ]);

        return new TaskResource($task->load(['assignee', 'project']));
    }

    public function updateStatus(Request $request, Task $task): TaskResource
    {
        $this->authorize('updateStatus', $task);

        $valide = $request->validate([
            'statut' => 'required|in:a_faire,en_cours,en_revision,termine',
        ]);

        $task->update(['statut' => $valide['statut']]);

        return new TaskResource($task->load(['assignee', 'project']));
    }

    public function reassign(Request $request, Task $task): TaskResource
{
    $this->authorize('update', $task);

    $valide = $request->validate([
        'assigned_to' => 'required|exists:users,id',
    ]);

    $task->update(['assigned_to' => $valide['assigned_to']]);

    return new TaskResource($task->load(['assignee', 'project']));
}
}