<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    protected $fillable = [
        'project_id', 'assigned_to', 'created_by',
        'titre', 'description', 'priorite', 'statut', 'date_limite',
    ];

    protected $casts = [
        'date_limite' => 'date',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class);
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(TaskAttachment::class);
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(TaskStatusHistory::class);
    }

    /**
     * Une tâche est en retard si sa date limite est dépassée
     * et qu'elle n'est pas terminée. Calculé, jamais stocké.
     */
    public function getEnRetardAttribute(): bool
    {
        return $this->date_limite !== null
            && $this->date_limite->isPast()
            && $this->statut !== 'termine';
    }

    public function scopeEnRetard(Builder $query): Builder
    {
        return $query->whereNotNull('date_limite')
            ->where('date_limite', '<', now())
            ->where('statut', '!=', 'termine');
    }

    public function scopeAssigneesA(Builder $query, int $userId): Builder
    {
        return $query->where('assigned_to', $userId);
    }
}
