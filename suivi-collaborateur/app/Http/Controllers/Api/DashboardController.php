<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Departement;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $voitTout = $user->can('taches.voir_toutes');

        // Périmètre des tâches visibles : tout, ou seulement son département
        $tachesQuery = Task::query();
        if (! $voitTout) {
            $tachesQuery->whereHas('assignee', function ($q) use ($user) {
                $q->where('departement_id', $user->departement_id);
            });
        }

        $totalTaches = (clone $tachesQuery)->count();
        $tachesTerminees = (clone $tachesQuery)->where('statut', 'termine')->count();
        $tachesEnCours = (clone $tachesQuery)->where('statut', 'en_cours')->count();
        $tachesEnRetard = (clone $tachesQuery)->enRetard()->count();

        $tauxCompletion = $totalTaches > 0
            ? round(($tachesTerminees / $totalTaches) * 100)
            : 0;

        $collaborateursActifs = $voitTout
            ? User::where('actif', true)->count()
            : User::where('departement_id', $user->departement_id)->where('actif', true)->count();

        // Charge par département : % de tâches terminées, département par département
        $departements = $voitTout
            ? Departement::all()
            : Departement::where('id', $user->departement_id)->get();

        $chargeParDepartement = $departements->map(function ($dep) {
            $total = Task::whereHas('assignee', fn ($q) => $q->where('departement_id', $dep->id))->count();
            $termine = Task::whereHas('assignee', fn ($q) => $q->where('departement_id', $dep->id))
                ->where('statut', 'termine')->count();

            return [
                'nom' => $dep->nom,
                'total' => $total,
                'terminees' => $termine,
                'taux' => $total > 0 ? round(($termine / $total) * 100) : 0,
            ];
        })->values();

        return response()->json([
            'collaborateurs_actifs' => $collaborateursActifs,
            'total_taches' => $totalTaches,
            'taches_terminees' => $tachesTerminees,
            'taches_en_cours' => $tachesEnCours,
            'taches_en_retard' => $tachesEnRetard,
            'taux_completion' => $tauxCompletion,
            'charge_par_departement' => $chargeParDepartement,
        ]);
    }
}