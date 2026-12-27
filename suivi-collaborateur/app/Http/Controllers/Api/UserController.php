<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Liste des membres visibles selon le rôle, avec leurs
     * statistiques de tâches (actives, en retard).
     * Avec ?inactifs=1, l'admin obtient les comptes désactivés.
     */
    public function index(Request $request)
    {
        $auth = Auth::user();
        abort_unless(
            $auth->can('taches.voir_toutes') || $auth->can('taches.voir_equipe'),
            403,
            'Accès non autorisé.'
        );

        $inactifs = $request->boolean('inactifs');
        abort_if($inactifs && ! $auth->can('taches.voir_toutes'), 403, 'Réservé aux administrateurs.');

        $query = User::with('departement:id,nom')->where('actif', ! $inactifs);

        if (! $auth->can('taches.voir_toutes')) {
            $query->where('departement_id', $auth->departement_id);
        }

        $users = $query->orderBy('name')->get()->map(function ($u) {
            return [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'departement' => $u->departement?->nom,
                'taches_actives' => $u->tachesAssignees()->where('statut', '!=', 'termine')->count(),
                'taches_en_retard' => $u->tachesAssignees()->enRetard()->count(),
            ];
        });

        return response()->json(['data' => $users]);
    }

    /**
     * Créer un nouveau collaborateur. Réservé aux admins.
     */
    public function store(Request $request)
    {
        abort_unless(Auth::user()->can('taches.voir_toutes'), 403, 'Réservé aux administrateurs.');

        $valide = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,manager,collaborateur',
            'departement_id' => 'required|exists:departements,id',
        ]);

        $user = User::create([
            'name' => $valide['name'],
            'email' => $valide['email'],
            'password' => Hash::make($valide['password']),
            'role' => $valide['role'],
            'departement_id' => $valide['departement_id'],
            'actif' => true,
        ]);

        $user->assignRole($valide['role']);
        $user->load('departement:id,nom');

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'departement' => $user->departement?->nom,
            'taches_actives' => 0,
            'taches_en_retard' => 0,
        ], 201);
    }

    /**
     * Active ou désactive un compte. L'état voulu est explicite, pour
     * qu'un double envoi ne produise pas l'effet inverse.
     */
    public function changerActif(Request $request, User $user)
    {
        abort_unless(Auth::user()->can('taches.voir_toutes'), 403, 'Réservé aux administrateurs.');

        $valide = $request->validate(['actif' => 'required|boolean']);

        abort_if(
            ! $valide['actif'] && $user->is(Auth::user()),
            422,
            'Tu ne peux pas désactiver ton propre compte.'
        );

        $user->update($valide);

        return response()->json(['actif' => $user->actif]);
    }

}