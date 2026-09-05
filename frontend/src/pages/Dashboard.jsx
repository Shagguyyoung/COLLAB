import { useEffect, useState } from 'react';
import { Users, ListChecks, AlertTriangle, TrendingUp } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import api from '../lib/api';

function CarteIndicateur({ icon: Icon, label, valeur, couleur }) {
    return (
        <div className="bg-white border border-border rounded-xl p-5">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${couleur.fond}`}>
                <Icon size={17} className={couleur.texte} />
            </div>
            <p className="text-xs text-muted mb-1">{label}</p>
            <p className="font-display text-2xl font-semibold text-ink">{valeur}</p>
        </div>
    );
}

function SquelettesDashboard() {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white border border-border rounded-xl p-5 animate-pulse">
                    <div className="w-9 h-9 rounded-lg bg-canvas mb-3" />
                    <div className="h-2.5 w-20 bg-canvas rounded mb-2" />
                    <div className="h-6 w-12 bg-canvas rounded" />
                </div>
            ))}
        </div>
    );
}

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [chargement, setChargement] = useState(true);

    useEffect(() => {
        api.get('/dashboard')
            .then(({ data }) => setStats(data))
            .finally(() => setChargement(false));
    }, []);

    return (
        <AppShell>
            <div className="max-w-4xl mx-auto py-10 px-8">
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Tableau de bord</h1>

                {chargement ? (
                    <SquelettesDashboard />
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <CarteIndicateur
                            icon={Users}
                            label="Collaborateurs actifs"
                            valeur={stats.collaborateurs_actifs}
                            couleur={{ fond: 'bg-progress-soft', texte: 'text-progress' }}
                        />
                        <CarteIndicateur
                            icon={ListChecks}
                            label="Tâches en cours"
                            valeur={stats.taches_en_cours}
                            couleur={{ fond: 'bg-accent-soft', texte: 'text-accent' }}
                        />
                        <CarteIndicateur
                            icon={AlertTriangle}
                            label="Tâches en retard"
                            valeur={stats.taches_en_retard}
                            couleur={{ fond: 'bg-danger-soft', texte: 'text-danger' }}
                        />
                        <CarteIndicateur
                            icon={TrendingUp}
                            label="Taux de complétion"
                            valeur={`${stats.taux_completion}%`}
                            couleur={{ fond: 'bg-progress-soft', texte: 'text-progress' }}
                        />
                    </div>
                )}

                {!chargement && stats.charge_par_departement.length > 0 && (
                    <div className="bg-white border border-border rounded-xl p-6">
                        <p className="text-sm font-medium text-ink mb-4">Taux de complétion par département</p>
                        <div className="space-y-3">
                            {stats.charge_par_departement.map((dep) => (
                                <div key={dep.nom} className="flex items-center gap-3">
                                    <span className="text-sm text-muted w-32 shrink-0 truncate">{dep.nom}</span>
                                    <div className="flex-1 h-2 rounded-full bg-canvas overflow-hidden">
                                        <div
                                            className="h-full bg-progress rounded-full transition-all"
                                            style={{ width: `${dep.taux}%` }}
                                        />
                                    </div>
                                    <span className="font-mono text-xs text-muted w-10 text-right">{dep.taux}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    );
}