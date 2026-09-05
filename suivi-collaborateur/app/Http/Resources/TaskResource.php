<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'titre' => $this->titre,
            'description' => $this->description,
            'priorite' => $this->priorite,
            'statut' => $this->statut,
            'date_limite' => $this->date_limite?->format('Y-m-d'),
            'en_retard' => $this->en_retard,
            'project' => [
                'id' => $this->project->id,
                'nom' => $this->project->nom,
            ],
            'assignee' => [
                'id' => $this->assignee->id,
                'name' => $this->assignee->name,
            ],
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}