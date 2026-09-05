<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PerformanceSnapshot extends Model
{
    protected $fillable = [
        'user_id', 'periode_debut', 'periode_fin',
        'taches_completees', 'taches_en_retard', 'taches_actives',
        'taux_completion', 'minutes_travaillees',
    ];

    protected $casts = [
        'periode_debut' => 'date',
        'periode_fin' => 'date',
        'taux_completion' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
