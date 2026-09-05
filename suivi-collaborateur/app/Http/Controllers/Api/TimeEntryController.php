<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TimeEntryResource;
use App\Models\Task;
use App\Models\TimeEntry;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Auth;

class TimeEntryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = Auth::user();

        $query = TimeEntry::query()->with(['task', 'user', 'saisiPar']);

        if ($user->can('taches.voir_toutes')) {
            // admin : aucun filtre
        } elseif ($user->can('taches.voir_equipe')) {
            $query->whereHas('user', function ($q) use ($user) {
                $q->where('departement_id', $user->departement_id);
            });
        } else {
            $query->where('user_id', $user->id);
        }

        if ($request->filled('date_debut')) {
            $query->whereDate('date', '>=', $request->date_debut);
        }

        if ($request->filled('date_fin')) {
            $query->whereDate('date', '<=', $request->date_fin);
        }

        $saisies = $query->orderByDesc('date')->paginate(20);

        return TimeEntryResource::collection($saisies);
    }

    public function formOptions(Request $request)
    {
        $user = Auth::user();
        $peutSaisirPourAutrui = $user->can('temps.saisir_pour_autrui');

        $tasks = $user->can('taches.voir_toutes')
            ? Task::select('id', 'titre', 'assigned_to')->get()
            : Task::where('assigned_to', $user->id)->select('id', 'titre', 'assigned_to')->get();

        if ($peutSaisirPourAutrui) {
            $collaborateurs = User::where('departement_id', $user->departement_id)
                ->where('actif', true)
                ->select('id', 'name')
                ->get();
        } else {
            $collaborateurs = collect([[
                'id' => $user->id,
                'name' => $user->name,
            ]]);
        }

        return response()->json([
            'tasks' => $tasks,
            'collaborateurs' => $collaborateurs,
        ]);
    }

    public function store(Request $request): TimeEntryResource
    {
        $valide = $request->validate([
            'task_id' => 'required|exists:tasks,id',
            'user_id' => 'required|exists:users,id',
            'date' => 'required|date|before_or_equal:today',
            'duree_minutes' => 'required|integer|min:1|max:1440',
            'note' => 'nullable|string|max:500',
        ]);

        $this->authorize('createFor', [TimeEntry::class, (int) $valide['user_id']]);

        $entry = TimeEntry::create([
            ...$valide,
            'saisi_par' => Auth::id(),
        ]);

        return new TimeEntryResource($entry->load(['task', 'user', 'saisiPar']));
    }

    public function destroy(TimeEntry $timeEntry)
    {
        $this->authorize('delete', $timeEntry);

        $timeEntry->delete();

        return response()->json(['message' => 'Saisie supprimée.']);
    }
}