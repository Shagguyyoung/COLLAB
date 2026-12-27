<?php

namespace App\Models;

use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pointage extends Model
{
    protected $fillable = ['user_id', 'date', 'heure_arrivee', 'heure_depart', 'retard_minutes'];

    protected $casts = [
        'date' => 'date',
        'heure_arrivee' => 'datetime',
        'heure_depart' => 'datetime',
        'retard_minutes' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function corrections(): HasMany
    {
        return $this->hasMany(PointageCorrection::class)->latest('id');
    }

    /**
     * Retard compté depuis l'heure de début, seulement si la tolérance
     * est dépassée : à 08:15 pile avec 15 min de tolérance, pas de retard.
     */
    public static function calculerRetard(CarbonInterface $arrivee): int
    {
        $debut = $arrivee->copy()->setTimeFromTimeString(config('pointage.heure_debut'));
        $minutes = (int) floor($debut->diffInMinutes($arrivee->copy()->startOfMinute(), false));

        return $minutes > config('pointage.tolerance_minutes') ? $minutes : 0;
    }

    public function getDureeMinutesAttribute(): ?int
    {
        return $this->heure_depart
            ? (int) floor($this->heure_arrivee->diffInMinutes($this->heure_depart))
            : null;
    }
}
