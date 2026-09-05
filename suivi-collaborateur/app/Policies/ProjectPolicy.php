<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        if ($user->can('taches.voir_toutes')) {
            return true;
        }

        return $project->departement_id === $user->departement_id;
    }

    public function create(User $user): bool
    {
        return $user->can('taches.creer');
    }

    public function update(User $user, Project $project): bool
    {
        return $user->can('taches.voir_toutes')
            || ($user->can('taches.assigner')
                && $project->departement_id === $user->departement_id);
    }

    public function delete(User $user, Project $project): bool
    {
        return $user->can('taches.voir_toutes');
    }
}
