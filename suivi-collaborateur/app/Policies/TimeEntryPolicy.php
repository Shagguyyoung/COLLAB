<?php

namespace App\Policies;

use App\Models\TimeEntry;
use App\Models\user;


class TimeEntryPolicy
{
    public function view(User $user, TimeEntry $timeEntry): bool
    {
        if ($user ->can('taches.voir_toutes')) {
            return true;
        }
        if ($timeEntry->user_id === $user->id) {
            return true;
        }

        return $user->can('taches.voir_equipe')
        && $timeEntry->user?->departement_id === $user->departement_id;
    }

    public function createFor(user $user, int $targetUserId): bool
    {
        if ($targetUserId === $user->id) {
            return true;
        }
        
        return $user->can('temps.saisir_pour_autrui');
    }

    public function update(User $user, TimeEntry $timeEntry): bool
    {
        if ($timeEntry->user_id === $user->id) {
            return true;
        }

        return $user->can('temps.saisir_pour_autrui')
        && $timeEntry->user?->departement_id === $user->departement_id;
    }

    public function delete(User $user, TimeEntry $timeEntry): bool
    {
        return $this->update($user, $timeEntry);
    }
}