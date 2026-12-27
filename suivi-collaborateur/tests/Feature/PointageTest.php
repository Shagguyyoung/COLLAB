<?php

namespace Tests\Feature;

use App\Models\Departement;
use App\Models\Pointage;
use App\Models\User;
use App\Services\QrPointage;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PointageTest extends TestCase
{
    use RefreshDatabase;

    private Departement $sdi;

    private Departement $crm;

    protected function setUp(): void
    {
        parent::setUp();

        config(['pointage.heure_debut' => '08:00', 'pointage.tolerance_minutes' => 15, 'pointage.qr_duree_secondes' => 30]);
        $this->seed(RoleSeeder::class);
        $this->sdi = Departement::create(['nom' => 'SDI']);
        $this->crm = Departement::create(['nom' => 'CRM']);
        $this->travelTo('2026-12-28 08:00:00');
    }

    private function membre(string $role, ?Departement $departement, bool $actif = true): User
    {
        $user = User::factory()->create([
            'role' => $role, 'departement_id' => $departement?->id, 'actif' => $actif,
        ]);

        return $user->assignRole($role);
    }

    private function code(): string
    {
        return app(QrPointage::class)->codeActuel();
    }

    private function pointer(User $user, string $type, ?string $code = null)
    {
        return $this->actingAs($user)->postJson('/api/pointage', ['type' => $type, 'code' => $code ?? $this->code()]);
    }

    private function corriger(User $auteur, User $cible, array $donnees = [])
    {
        return $this->actingAs($auteur)->putJson('/api/pointages/correction', $donnees + [
            'user_id' => $cible->id, 'date' => '2026-12-27',
            'heure_arrivee' => '08:30', 'heure_depart' => '17:00', 'motif' => 'Oubli',
        ]);
    }

    public function test_une_journee_complete(): void
    {
        $user = $this->membre('collaborateur', $this->sdi);

        $this->pointer($user, 'arrivee')->assertOk()
            ->assertJsonPath('pointage.heure_arrivee', '08:00')
            ->assertJsonPath('pointage.retard_minutes', 0);

        $this->travelTo('2026-12-28 17:30:00');
        $this->pointer($user, 'depart')->assertOk()
            ->assertJsonPath('pointage.heure_depart', '17:30')
            ->assertJsonPath('pointage.duree_minutes', 570);
    }

    public function test_le_retard_ne_compte_qu_apres_la_tolerance(): void
    {
        foreach (['07:40:00' => 0, '08:15:59' => 0, '08:16:00' => 16, '09:30:00' => 90] as $heure => $retard) {
            $this->travelTo("2026-12-28 $heure");
            $this->pointer($this->membre('collaborateur', $this->sdi), 'arrivee')
                ->assertOk()->assertJsonPath('pointage.retard_minutes', $retard);
        }
    }

    public function test_le_qr_code_expire_et_ne_se_fabrique_pas(): void
    {
        $user = $this->membre('collaborateur', $this->sdi);
        $code = $this->code();

        $this->travelTo('2026-12-28 08:01:00');
        $this->pointer($user, 'arrivee', $code)->assertJsonValidationErrorFor('code');
        $this->pointer($user, 'arrivee', '59.faux')->assertJsonValidationErrorFor('code');
        $this->assertDatabaseCount('pointages', 0);

        $code = $this->code();
        $this->travelTo('2026-12-28 08:01:59');
        $this->pointer($user, 'arrivee', $code)->assertOk();
    }

    public function test_les_doublons_et_departs_sans_arrivee_sont_refuses(): void
    {
        $user = $this->membre('collaborateur', $this->sdi);

        $this->pointer($user, 'depart')->assertConflict();
        $this->pointer($user, 'arrivee')->assertOk();
        $this->pointer($user, 'arrivee')->assertConflict();
        $this->pointer($user, 'depart')->assertOk();
        $this->pointer($user, 'depart')->assertConflict();
        $this->assertDatabaseCount('pointages', 1);
    }

    public function test_un_compte_desactive_ou_anonyme_ne_pointe_pas(): void
    {
        $this->postJson('/api/pointage', ['type' => 'arrivee', 'code' => $this->code()])->assertUnauthorized();
        $this->pointer($this->membre('collaborateur', $this->sdi, false), 'arrivee')->assertUnauthorized();
        $this->assertDatabaseCount('pointages', 0);
    }

    public function test_l_ecran_exige_sa_cle(): void
    {
        $this->getJson('/api/pointage/ecran')->assertForbidden();
        $this->getJson('/api/pointage/ecran', ['X-Cle-Ecran' => 'fausse'])->assertForbidden();

        $this->actingAs($this->membre('manager', $this->sdi))->getJson('/api/pointage/ecran/cle')->assertForbidden();
        $cle = $this->actingAs($this->membre('admin', $this->sdi))->getJson('/api/pointage/ecran/cle')->assertOk()->json('cle');

        $this->getJson('/api/pointage/ecran', ['X-Cle-Ecran' => $cle])->assertOk()
            ->assertJsonPath('code', $this->code())->assertJsonPath('expire_dans', 30);
    }

    public function test_chacun_ne_voit_que_son_perimetre(): void
    {
        $collab = $this->membre('collaborateur', $this->sdi);
        $manager = $this->membre('manager', $this->sdi);
        $autre = $this->membre('collaborateur', $this->crm);
        $this->pointer($collab, 'arrivee');
        $this->pointer($autre, 'arrivee');

        $this->actingAs($collab)->getJson('/api/pointages')->assertOk()->assertJsonCount(1, 'data');
        $this->actingAs($collab)->getJson('/api/pointages?mois=2026-11')->assertOk()->assertJsonCount(0, 'data');
        $this->actingAs($collab)->getJson('/api/pointages/equipe')->assertForbidden();

        $equipe = collect($this->actingAs($manager)->getJson('/api/pointages/equipe')->assertOk()->json('data'))->keyBy('id');
        $this->assertEqualsCanonicalizing([$collab->id, $manager->id], $equipe->keys()->all());
        $this->assertSame('08:00', $equipe[$collab->id]['pointage']['heure_arrivee']);
        $this->assertNull($equipe[$manager->id]['pointage']);
        $this->assertTrue($equipe[$collab->id]['peut_corriger']);
        $this->assertFalse($equipe[$manager->id]['peut_corriger']);

        $this->actingAs($this->membre('admin', $this->sdi))->getJson('/api/pointages/equipe')->assertJsonCount(4, 'data');
    }

    public function test_droits_de_correction(): void
    {
        $collab = $this->membre('collaborateur', $this->sdi);
        $manager = $this->membre('manager', $this->sdi);
        $admin = $this->membre('admin', $this->sdi);
        $autre = $this->membre('collaborateur', $this->crm);

        $this->corriger($collab, $collab)->assertForbidden();
        $this->corriger($manager, $manager)->assertForbidden();
        $this->corriger($manager, $autre)->assertForbidden();
        $this->corriger($this->membre('manager', null), $this->membre('collaborateur', null))->assertForbidden();
        $this->corriger($manager, $collab)->assertCreated();
        $this->corriger($admin, $autre)->assertCreated();
    }

    public function test_une_correction_garde_l_ancienne_valeur_l_auteur_et_le_motif(): void
    {
        $collab = $this->membre('collaborateur', $this->sdi);
        $manager = $this->membre('manager', $this->sdi);
        $this->travelTo('2026-12-28 09:00:00');
        $this->pointer($collab, 'arrivee')->assertJsonPath('pointage.retard_minutes', 60);

        $this->corriger($manager, $collab, [
            'date' => '2026-12-28', 'heure_arrivee' => '08:05', 'heure_depart' => null, 'motif' => 'Panne écran',
        ])->assertOk()
            ->assertJsonPath('data.retard_minutes', 0)
            ->assertJsonPath('data.corrections.0.auteur', $manager->name)
            ->assertJsonPath('data.corrections.0.motif', 'Panne écran')
            ->assertJsonPath('data.corrections.0.ancienne_arrivee', '09:00');

        $this->assertSame(1, Pointage::count());
    }

    public function test_les_corrections_incoherentes_sont_refusees(): void
    {
        $collab = $this->membre('collaborateur', $this->sdi);
        $admin = $this->membre('admin', $this->sdi);

        $this->corriger($admin, $collab, ['motif' => ''])->assertJsonValidationErrorFor('motif');
        $this->corriger($admin, $collab, ['heure_depart' => '08:00'])->assertJsonValidationErrorFor('heure_depart');
        $this->corriger($admin, $collab, ['date' => '2026-12-29'])->assertJsonValidationErrorFor('date');
        $this->corriger($admin, $collab, ['date' => '2026-12-28', 'heure_arrivee' => '10:00'])->assertJsonValidationErrorFor('heure_arrivee');
    }
}
