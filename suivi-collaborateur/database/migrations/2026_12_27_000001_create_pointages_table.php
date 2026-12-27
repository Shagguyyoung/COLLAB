<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pointages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('date');
            $table->dateTime('heure_arrivee');
            $table->dateTime('heure_depart')->nullable();
            // Stocké, pour qu'un changement d'horaire ne réécrive pas le passé.
            $table->unsignedInteger('retard_minutes')->default(0);
            $table->timestamps();

            $table->unique(['user_id', 'date']);
            $table->index('date');
        });

        Schema::create('pointage_corrections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pointage_id')->constrained('pointages')->cascadeOnDelete();
            $table->foreignId('corrige_par')->nullable()->constrained('users')->nullOnDelete();
            $table->string('motif', 500);
            $table->dateTime('ancienne_arrivee')->nullable();
            $table->dateTime('ancien_depart')->nullable();
            $table->dateTime('nouvelle_arrivee');
            $table->dateTime('nouveau_depart')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pointage_corrections');
        Schema::dropIfExists('pointages');
    }
};
