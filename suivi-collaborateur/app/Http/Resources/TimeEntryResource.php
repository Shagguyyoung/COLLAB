<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TimeEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'date' => $this->date->format('Y-m-d'),
            'duree_minutes' => $this->duree_minutes,
            'note' => $this->note,
            'task' => [
                'id' => $this->task->id,
                'titre' => $this->task->titre,
            ],
            'user' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ],
            'saisi_par' => [
                'id' => $this->saisiPar->id,
                'name' => $this->saisiPar->name,
            ],
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }
}