import { useEffect, useState, useCallback } from 'react';
import { AlertCircle, Clock3, Trash2 } from 'lucide-react';
import api from '../../lib/api';

function formatDuree(minutes) {
    const heures = Math.floor(minutes / 60);
    const reste = minutes % 60;
    if (heures === 0) return `${reste} min`;
    if (reste === 0) return `${heures} h`;
    return `${heures} h ${reste} min`;
}

function SquelettesSaisies() {
    return (
        <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between bg-white border border-border rounded-md px-4 py-3.5 animate-pulse">
                    <div className="space-y-2">
                        <div className="h-3.5 w-40 bg-canvas rounded" />
                        <div className="h-2.5 w-28 bg-canvas rounded" />
                    </div>
                    <div className="h-3.5 w-14 bg-canvas rounded" />
                </div>
            ))}
        </div>
    );
}

export default function TimeEntryList({ rafraichir }) {
    const [saisies, setSaisies] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    const charger = useCallback(async () => {
        setChargement(true);
        setErreur(null);
        try {
            const { data } = await api.get('/temps');
            setSaisies(data.data);
        } catch (err) {
            setErreur('Impossible de charger les saisies.');
        } finally {
            setChargement(false);
        }
    }, []);

    useEffect(() => {
        charger();
    }, [charger, rafraichir]);

    async function supprimer(id) {
        setSaisies((prev) => prev.filter((s) => s.id !== id));
        try {
            await api.delete(`/temps/${id}`);
        } catch (err) {
            setErreur('La suppression a échoué, la liste va se recharger.');
            charger();
        }
    }

    const totalMinutes = saisies.reduce((total, s) => total + s.duree_minutes, 0);

    if (chargement) return <SquelettesSaisies />;

    return (
        <div>
            {erreur && (
                <div className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-4">
                    <AlertCircle size={15} />
                    {erreur}
                </div>
            )}

            {saisies.length > 0 && (
                <div className="flex items-center justify-between mb-3 px-1">
                    <p className="text-sm text-muted">Total affiché</p>
                    <p className="font-mono text-sm font-semibold text-ink">{formatDuree(totalMinutes)}</p>
                </div>
            )}

            {saisies.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-12 h-12 rounded-full bg-accent-soft flex items-center justify-center mb-3">
                        <Clock3 size={20} className="text-accent" />
                    </div>
                    <p className="text-sm font-medium text-ink">Aucune saisie pour l'instant</p>
                    <p className="text-xs text-muted mt-1">Enregistre du temps avec le formulaire ci-dessus.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {saisies.map((s) => (
                        <div
                            key={s.id}
                            className="group flex items-center justify-between bg-white border border-border rounded-md px-4 py-3 hover:shadow-sm transition-shadow"
                        >
                            <div>
                                <p className="font-medium text-sm text-ink">{s.task.titre}</p>
                                <p className="text-xs text-muted mt-0.5">
                                    {s.user.name} · <span className="font-mono">{s.date}</span>
                                    {s.saisi_par.id !== s.user.id && ` · saisi par ${s.saisi_par.name}`}
                                    {s.note && ` · ${s.note}`}
                                </p>
                            </div>

                            <div className="flex items-center gap-4">
                                <span className="font-mono text-sm font-semibold text-progress">
                                    {formatDuree(s.duree_minutes)}
                                </span>
                                <button
                                    onClick={() => supprimer(s.id)}
                                    className="text-muted hover:text-danger transition-colors opacity-0 group-hover:opacity-100"
                                    title="Supprimer"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}