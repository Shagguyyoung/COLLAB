import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, ListChecks, Users } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import Reservoir from '../components/dashboard/Reservoir';
import TubesDepartements from '../components/dashboard/TubesDepartements';
import { useCompteur } from '../components/dashboard/mouvement';
import api from '../lib/api';

function Indicateur({ icon: Icon, label, valeur, alerte = false }) {
    const affiche = useCompteur(valeur);

    return (
        <div className="flex-1 flex items-center justify-between gap-4 px-6 py-5">
            <dt className="flex items-center gap-3 text-ink">
                <Icon size={18} className={alerte ? 'text-danger' : 'text-ink/70'} aria-hidden="true" />
                {label}
            </dt>
            <dd className="font-display text-4xl font-semibold text-ink tabular-nums">
                {valeur == null ? '–' : affiche}
            </dd>
        </div>
    );
}

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [erreur, setErreur] = useState(false);

    const charger = useCallback(() => {
        api.get('/dashboard')
            .then(({ data }) => {
                setStats(data);
                setErreur(false);
            })
            .catch(() => setErreur(true));
    }, []);

    useEffect(charger, [charger]);

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
                {erreur && (
                    <div role="alert" className="verre flex items-center justify-between gap-4 px-6 py-4 text-ink">
                        <p>Les chiffres n'ont pas pu être chargés.</p>
                        <button onClick={charger} className="font-medium text-accent hover:underline shrink-0">
                            Réessayer
                        </button>
                    </div>
                )}

                <div className="grid lg:grid-cols-[1.7fr_1fr] gap-6">
                    <Reservoir
                        taux={stats?.taux_completion}
                        terminees={stats?.taches_terminees}
                        total={stats?.total_taches}
                    />
                    <dl className="verre flex flex-col divide-y divide-ink/15">
                        <Indicateur
                            icon={AlertTriangle}
                            label="Tâches en retard"
                            valeur={stats?.taches_en_retard}
                            alerte={stats?.taches_en_retard > 0}
                        />
                        <Indicateur icon={ListChecks} label="Tâches en cours" valeur={stats?.taches_en_cours} />
                        <Indicateur icon={Users} label="Collaborateurs actifs" valeur={stats?.collaborateurs_actifs} />
                    </dl>
                </div>

                {stats?.charge_par_departement.length > 0 && (
                    <TubesDepartements departements={stats.charge_par_departement} />
                )}
            </div>
        </AppShell>
    );
}
