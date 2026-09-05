<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    /**
     * Voir une tâche : admin voit tout, manager voit son département,
     * collaborateur voit ses propres tâches.
     */
    public function view(User $user, Task $task): bool
    {
        if ($user->can('taches.voir_toutes')) {
            return true;
        }

        if ($user->can('taches.voir_equipe')) {
            return $task->assignee?->departement_id === $user->departement_id;
        }

        return $task->assigned_to === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->can('taches.creer');
    }

    /**
     * Assigner ou modifier le contenu d'une tâche (titre, priorité, échéance).
     */
    public function update(User $user, Task $task): bool
    {
        if ($user->can('taches.voir_toutes')) {
            return true;
        }

        return $user->can('taches.assigner')
            && $task->assignee?->departement_id === $user->departement_id;
    }

    /**
     * Changer uniquement le statut : autorisé pour le propriétaire
     * de la tâche, en plus des admins/managers.
     */
    public function updateStatus(User $user, Task $task): bool
    {
        if ($task->assigned_to === $user->id) {
            return $user->can('taches.modifier_statut');
        }

        return $this->update($user, $task);
    }

    public function manageAttachments(User $user, Task $task): bool
    {
        return $this->updateStatus($user, $task);
    }

    public function delete(User $user, Task $task): bool
    {
        return $user->can('taches.voir_toutes')
            || ($user->can('taches.assigner')
                && $task->assignee?->departement_id === $user->departement_id);
    }
}
