<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PointageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date->format('Y-m-d'),
            'heure_arrivee' => $this->heure_arrivee->format('H:i'),
            'heure_depart' => $this->heure_depart?->format('H:i'),
            'duree_minutes' => $this->duree_minutes,
            'retard_minutes' => $this->retard_minutes,
            'corrections' => $this->corrections->map(fn ($c) => [
                'id' => $c->id,
                'auteur' => $c->auteur?->name,
                'motif' => $c->motif,
                'ancienne_arrivee' => $c->ancienne_arrivee?->format('H:i'),
                'ancien_depart' => $c->ancien_depart?->format('H:i'),
                'created_at' => $c->created_at->toIso8601String(),
            ]),
        ];
    }
}
