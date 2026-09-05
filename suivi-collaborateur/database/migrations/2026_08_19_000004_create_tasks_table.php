<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')
                ->constrained('projects')->cascadeOnDelete();
            $table->foreignId('assigned_to')
                ->constrained('users')->cascadeOnDelete();
            $table->foreignId('created_by')
                ->constrained('users')->cascadeOnDelete();
            $table->string('titre');
            $table->text('description')->nullable();
            $table->enum('priorite', ['basse', 'normale', 'haute', 'urgente'])
                ->default('normale');
            $table->enum('statut', ['a_faire', 'en_cours', 'en_revision', 'termine'])
                ->default('a_faire');
            $table->date('date_limite')->nullable();
            $table->timestamps();

            $table->index(['assigned_to', 'statut']);
            $table->index('date_limite');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
