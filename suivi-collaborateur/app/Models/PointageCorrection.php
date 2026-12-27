<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PointageCorrection extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'pointage_id', 'corrige_par', 'motif',
        'ancienne_arrivee', 'ancien_depart',
        'nouvelle_arrivee', 'nouveau_depart', 'created_at',
    ];

    protected $casts = [
        'ancienne_arrivee' => 'datetime',
        'ancien_depart' => 'datetime',
        'nouvelle_arrivee' => 'datetime',
        'nouveau_depart' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function auteur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'corrige_par');
    }
}
