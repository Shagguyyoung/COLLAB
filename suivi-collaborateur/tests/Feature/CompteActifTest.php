<?php

namespace Tests\Feature;

use App\Models\Departement;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CompteActifTest extends TestCase
{
    use RefreshDatabase;

    private Departement $departement;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
        $this->departement = Departement::create(['nom' => 'SDI']);
    }

    private function membre(string $role, bool $actif = true): User
    {
        return User::factory()
            ->create(['role' => $role, 'departement_id' => $this->departement->id, 'actif' => $actif])
            ->assignRole($role);
    }

    public function test_l_admin_liste_puis_reactive_un_compte(): void
    {
        $admin = $this->membre('admin');
        $inactif = $this->membre('collaborateur', false);

        $this->actingAs($admin)->getJson('/api/users')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $admin->id);
        $this->getJson('/api/users?inactifs=1')->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $inactif->id);

        // Un double envoi garde le compte actif
        $this->patchJson("/api/users/{$inactif->id}/actif", ['actif' => true])->assertOk()->assertJsonPath('actif', true);
        $this->patchJson("/api/users/{$inactif->id}/actif", ['actif' => true])->assertOk()->assertJsonPath('actif', true);
        $this->getJson('/api/users?inactifs=1')->assertJsonCount(0, 'data');

        $this->patchJson("/api/users/{$inactif->id}/actif")->assertJsonValidationErrorFor('actif');
        $this->patchJson("/api/users/{$inactif->id}/actif", ['actif' => false])->assertOk()->assertJsonPath('actif', false);
    }

    public function test_un_manager_ne_voit_ni_ne_reactive_les_comptes_desactives(): void
    {
        $inactif = $this->membre('collaborateur', false);

        $this->actingAs($this->membre('manager'))->getJson('/api/users')->assertOk();
        $this->getJson('/api/users?inactifs=1')->assertForbidden();
        $this->patchJson("/api/users/{$inactif->id}/actif", ['actif' => true])->assertForbidden();
        $this->assertFalse($inactif->fresh()->actif);
    }

    private function connexion(User $user, string $motDePasse = 'password')
    {
        return $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', ['email' => $user->email, 'password' => $motDePasse, 'remember' => true]);
    }

    public function test_un_compte_desactive_ne_peut_pas_se_connecter(): void
    {
        config(['sanctum.stateful' => ['localhost:5173']]);
        $inactif = $this->membre('collaborateur', false);

        $this->connexion($inactif)->assertJsonValidationErrors(['email' => 'désactivé']);
        $this->connexion($inactif, 'faux')->assertJsonValidationErrors(['email' => 'incorrect']);
        $this->post('/login', ['email' => $inactif->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest('web');

        $this->connexion($this->membre('collaborateur'))->assertOk();
        $this->assertAuthenticated('web');
    }

    public function test_la_desactivation_coupe_une_session_deja_ouverte(): void
    {
        config(['sanctum.stateful' => ['localhost:5173']]);
        $user = $this->membre('collaborateur');
        $this->connexion($user)->assertOk();
        $this->getJson('/api/dashboard')->assertOk();

        User::whereKey($user->id)->update(['actif' => false]);
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/dashboard')->assertUnauthorized();
        $this->assertGuest('web');
    }

    public function test_les_pages_web_sont_aussi_bloquees(): void
    {
        $this->actingAs($this->membre('collaborateur', false))->get('/settings/profile')->assertRedirect('/login');
    }

    public function test_un_visiteur_anonyme_n_accede_pas_au_dashboard(): void
    {
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_l_admin_ne_peut_pas_se_desactiver_lui_meme(): void
    {
        $admin = $this->membre('admin');
        $autreAdmin = $this->membre('admin');

        $this->actingAs($admin)->patchJson("/api/users/{$admin->id}/actif", ['actif' => false])->assertStatus(422);
        $this->assertTrue($admin->fresh()->actif);
        $this->patchJson("/api/users/{$autreAdmin->id}/actif", ['actif' => false])->assertOk();
    }
}
