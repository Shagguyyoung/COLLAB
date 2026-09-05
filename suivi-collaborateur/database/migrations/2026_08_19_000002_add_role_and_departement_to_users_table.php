<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'manager', 'collaborateur'])
                ->default('collaborateur')->after('email');
            $table->foreignId('departement_id')->nullable()
                ->constrained('departements')->nullOnDelete()->after('role');
            $table->boolean('actif')->default(true)->after('departement_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('departement_id');
            $table->dropColumn(['role', 'actif']);
        });
    }
};
