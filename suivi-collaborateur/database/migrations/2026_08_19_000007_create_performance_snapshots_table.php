<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('performance_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')
                ->constrained('users')->cascadeOnDelete();
            $table->date('periode_debut');
            $table->date('periode_fin');
            $table->unsignedInteger('taches_completees')->default(0);
            $table->unsignedInteger('taches_en_retard')->default(0);
            $table->unsignedInteger('taches_actives')->default(0);
            $table->decimal('taux_completion', 5, 2)->default(0);
            $table->unsignedInteger('minutes_travaillees')->default(0);
            $table->timestamps();

            $table->unique(['user_id', 'periode_debut', 'periode_fin']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('performance_snapshots');
    }
};
