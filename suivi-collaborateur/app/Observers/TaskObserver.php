<?php

namespace App\Observers;

use App\Models\Task;
use App\Models\TaskStatusHistory;
use Illuminate\Support\Facades\Auth;

class TaskObserver
{
    /**
     * À la création d'une tâche, on enregistre l'état initial.
     */
    public function created(Task $task): void
    {
        TaskStatusHistory::create([
            'task_id' => $task->id,
            'changed_by' => Auth::id() ?? $task->created_by,
            'ancien_statut' => null,
            'nouveau_statut' => $task->statut,
            'created_at' => now(),
        ]);
    }

    /**
     * À chaque mise à jour, si le statut a changé, on trace l'historique.
     */
    public function updated(Task $task): void
    {
        if (! $task->wasChanged('statut')) {
            return;
        }

        TaskStatusHistory::create([
            'task_id' => $task->id,
            'changed_by' => Auth::id() ?? $task->assigned_to,
            'ancien_statut' => $task->getOriginal('statut'),
            'nouveau_statut' => $task->statut,
            'created_at' => now(),
        ]);
    }
}
