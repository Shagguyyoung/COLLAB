<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Departement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class DepartementController extends Controller
{
    public function index()
    {
        $departements = Departement::withCount('membres')
            ->with('responsable:id,name')
            ->orderBy('nom')
            ->get()
            ->map(fn ($dep) => [
                'id' => $dep->id,
                'nom' => $dep->nom,
                'membres_count' => $dep->membres_count,
                'responsable' => $dep->responsable ? [
                    'id' => $dep->responsable->id,
                    'name' => $dep->responsable->name,
                ] : null,
            ]);

        return response()->json(['data' => $departements]);
    }

    public function store(Request $request)
    {
        abort_unless(Auth::user()->can('taches.voir_toutes'), 403, 'Réservé aux administrateurs.');

        $valide = $request->validate([
            'nom' => 'required|string|max:255|unique:departements,nom',
        ]);

        $departement = Departement::create($valide);

        return response()->json([
            'id' => $departement->id,
            'nom' => $departement->nom,
            'membres_count' => 0,
            'responsable' => null,
        ], 201);
    }

    /**
     * Assigne (ou retire) le responsable d'un département.
     */
    public function update(Request $request, Departement $departement)
    {
        abort_unless(Auth::user()->can('taches.voir_toutes'), 403, 'Réservé aux administrateurs.');

        $valide = $request->validate([
            'responsable_id' => 'nullable|exists:users,id',
        ]);

        $departement->update($valide);
        $departement->load('responsable:id,name');

        return response()->json([
            'id' => $departement->id,
            'nom' => $departement->nom,
            'membres_count' => $departement->membres()->count(),
            'responsable' => $departement->responsable ? [
                'id' => $departement->responsable->id,
                'name' => $departement->responsable->name,
            ] : null,
        ]);
    }
}