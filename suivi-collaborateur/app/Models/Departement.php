<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Departement extends Model
{
    protected $fillable = ['nom', 'responsable_id'];

    public function responsable(): BelongsTo
    {
        return $this->belongsTo(User::class, 'responsable_id');
    }

    public function membres(): HasMany
    {
        return $this->hasMany(User::class, 'departement_id');
    }

    public function projects(): HasMany
    {
        return $this->hasMany(Project::class);
    }
}
