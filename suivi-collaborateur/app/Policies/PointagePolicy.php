<?php

namespace App\Policies;

use App\Models\User;

class PointagePolicy
{
    public function voirEquipe(User $user): bool
    {
        return $user->can('taches.voir_toutes') || $user->can('taches.voir_equipe');
    }

    /**
     * L'admin corrige tout le monde. Le manager corrige son département,
     * mais pas son propre pointage.
     */
    public function corriger(User $user, User $cible): bool
    {
        if ($user->can('taches.voir_toutes')) {
            return true;
        }

        return $user->can('temps.saisir_pour_autrui')
            && $user->id !== $cible->id
            && $user->departement_id !== null
            && $cible->departement_id === $user->departement_id;
    }

    public function gererEcran(User $user): bool
    {
        return $user->can('taches.voir_toutes');
    }
}
