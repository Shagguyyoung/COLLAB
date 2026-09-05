<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'taches.voir_toutes',
            'taches.voir_equipe',
            'taches.creer',
            'taches.assigner',
            'taches.modifier_statut',
            'temps.saisir_pour_autrui',
            'utilisateurs.gerer',
            'rapports.voir_globaux',
            'rapports.voir_equipe',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission]);
        }

        $admin = Role::firstOrCreate(['name' => 'admin']);
        $admin->syncPermissions(Permission::all());

        $manager = Role::firstOrCreate(['name' => 'manager']);
        $manager->syncPermissions([
            'taches.voir_equipe',
            'taches.creer',
            'taches.assigner',
            'taches.modifier_statut',
            'temps.saisir_pour_autrui',
            'rapports.voir_equipe',
        ]);

        $collaborateur = Role::firstOrCreate(['name' => 'collaborateur']);
        $collaborateur->syncPermissions([
            'taches.modifier_statut',
        ]);
    }
}
