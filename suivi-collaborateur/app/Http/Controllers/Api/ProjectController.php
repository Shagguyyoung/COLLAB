<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Departement;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ProjectController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        $query = Project::query()->with('departement')->withCount('tasks');

        if (! $user->can('taches.voir_toutes')) {
            $query->where('departement_id', $user->departement_id);
        }

        $projects = $query->orderBy('nom')->get()->map(fn ($p) => [
            'id' => $p->id,
            'nom' => $p->nom,
            'statut' => $p->statut,
            'departement' => $p->departement->nom,
            'tasks_count' => $p->tasks_count,
        ]);

        return response()->json(['data' => $projects]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Project::class);

        $valide = $request->validate([
            'nom' => 'required|string|max:255',
            'departement_id' => 'required|exists:departements,id',
            'date_debut' => 'nullable|date',
            'date_fin' => 'nullable|date|after_or_equal:date_debut',
        ]);

        $project = Project::create([
            ...$valide,
            'statut' => 'planifie',
        ]);

        return response()->json($project->load('departement'), 201);
    }
}