<?php

namespace App\Models;

use App\Models\Departement;
use App\Models\Task;
use App\Models\TimeEntry;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Spatie\Permission\Traits\HasRoles;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, HasRoles, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'departement_id',
        'actif',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'actif' => 'boolean',
        ];
    }

    // --- Relations ---

    public function departement(): BelongsTo
    {
        return $this->belongsTo(Departement::class);
    }

    public function tachesAssignees(): HasMany
    {
        return $this->hasMany(Task::class, 'assigned_to');
    }

    public function tachesCreees(): HasMany
    {
        return $this->hasMany(Task::class, 'created_by');
    }

    public function timeEntries(): HasMany
    {
        return $this->hasMany(TimeEntry::class, 'user_id');
    }

    // --- Helpers de rôle ---

    public function estAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function estManager(): bool
    {
        return $this->role === 'manager';
    }

    public function peutGererEquipe(): bool
    {
        return in_array($this->role, ['admin', 'manager'], true);
    }
}