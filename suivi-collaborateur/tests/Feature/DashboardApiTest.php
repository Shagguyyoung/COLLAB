<?php

namespace Tests\Feature;

use App\Models\Departement;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_les_totaux_distinguent_zero_pour_cent_et_aucune_tache(): void
    {
        $this->seed(RoleSeeder::class);
        $sdi = Departement::create(['nom' => 'SDI']);
        $crm = Departement::create(['nom' => 'CRM']);
        Departement::create(['nom' => 'SAFI']);
        $admin = User::factory()->create(['role' => 'admin', 'departement_id' => $sdi->id])->assignRole('admin');
        $membre = User::factory()->create(['departement_id' => $crm->id]);
        $projet = Project::create(['nom' => 'P', 'departement_id' => $sdi->id]);

        foreach ([[$admin, 'termine'], [$admin, 'termine'], [$membre, 'en_cours']] as [$assigne, $statut]) {
            Task::create([
                'project_id' => $projet->id, 'assigned_to' => $assigne->id, 'created_by' => $admin->id,
                'titre' => 't', 'priorite' => 'normale', 'statut' => $statut,
            ]);
        }

        $this->actingAs($admin)->getJson('/api/dashboard')->assertOk()
            ->assertJsonPath('total_taches', 3)
            ->assertJsonPath('taches_terminees', 2)
            ->assertJsonPath('charge_par_departement', [
                ['nom' => 'SDI', 'total' => 2, 'terminees' => 2, 'taux' => 100],
                ['nom' => 'CRM', 'total' => 1, 'terminees' => 0, 'taux' => 0],
                ['nom' => 'SAFI', 'total' => 0, 'terminees' => 0, 'taux' => 0],
            ]);
    }
}
