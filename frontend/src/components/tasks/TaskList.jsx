import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, AlertCircle, Inbox, Flag } from 'lucide-react';
import api from '../../lib/api';
import { useState as useStateReact } from 'react'; // déjà importé, ignore si useState existe déjà
import TaskAttachments from './TaskAttachments';

const STATUTS = [
    { value: 'a_faire', label: 'À faire' },
    { value: 'en_cours', label: 'En cours' },
    { value: 'en_revision', label: 'En révision' },
    { value: 'termine', label: 'Terminé' },
];

const PRIORITE = {
    basse: { classe: 'priorite-basse', couleur: 'text-muted' },
    normale: { classe: 'priorite-normale', couleur: 'text-progress' },
    haute: { classe: 'priorite-haute', couleur: 'text-accent' },
    urgente: { classe: 'priorite-urgente', couleur: 'text-danger' },
};

function SquelettesTaches() {
    return (
        <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
                <div key={i} className="flex items-center justify-between bg-ink/5 border border-ink/15 rounded-lg pl-4 pr-3 py-3.5 animate-pulse">
                    <div className="space-y-2">
                        <div className="h-3.5 w-48 bg-ink/10 rounded" />
                        <div className="h-2.5 w-32 bg-ink/10 rounded" />
                    </div>
                    <div className="h-7 w-24 bg-ink/10 rounded" />
                </div>
            ))}
        </div>
    );
}

export default function TaskList() {
    const [searchParams] = useSearchParams();
    const assigneFiltre = searchParams.get('assigne');

    const [taches, setTaches] = useState([]);
    const [membres, setMembres] = useState([]);
    const [statut, setStatut] = useState('tous');
    const [recherche, setRecherche] = useState('');
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);
    const [derniereMaj, setDerniereMaj] = useState(null);
    const [tacheOuverte, setTacheOuverte] = useState(null);

    // Évite d'afficher le squelette lors des rafraîchissements silencieux
    const premierChargement = useRef(true);

    const chargerTaches = useCallback(async () => {
        if (premierChargement.current) setChargement(true);
        setErreur(null);
        try {
            const { data } = await api.get('/taches', {
                params: { statut, recherche, assigned_to: assigneFiltre },
            });
            setTaches(data.data);
            setDerniereMaj(new Date());
        } catch (err) {
            setErreur("Impossible de charger les tâches.");
        } finally {
            setChargement(false);
            premierChargement.current = false;
        }
    }, [statut, recherche, assigneFiltre]);

    useEffect(() => {
        api.get('/taches/options-formulaire').then(({ data }) => setMembres(data.membres)).catch(() => {});
    }, []);

    useEffect(() => {
        premierChargement.current = true;
        const delai = setTimeout(chargerTaches, 300);
        return () => clearTimeout(delai);
    }, [chargerTaches]);

    // Rafraîchissement automatique toutes les 12 secondes
    useEffect(() => {
        const intervalle = setInterval(chargerTaches, 12000);
        return () => clearInterval(intervalle);
    }, [chargerTaches]);

    async function changerStatut(taskId, nouveauStatut) {
        setTaches((prev) => prev.map((t) => (t.id === taskId ? { ...t, statut: nouveauStatut } : t)));
        try {
            await api.patch(`/taches/${taskId}/statut`, { statut: nouveauStatut });
        } catch (err) {
            setErreur("Le changement de statut a échoué, la liste va se recharger.");
            chargerTaches();
        }
    }

    async function reassigner(taskId, nouvelAssigne) {
        const membre = membres.find((m) => String(m.id) === String(nouvelAssigne));
        setTaches((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, assignee: { id: membre.id, name: membre.name } } : t))
        );
        try {
            await api.patch(`/taches/${taskId}/assignation`, { assigned_to: nouvelAssigne });
        } catch (err) {
            setErreur("La réattribution a échoué, la liste va se recharger.");
            chargerTaches();
        }
    }

    return (
        <div>
            <div className="flex items-center gap-3 mb-2">
                <div className="relative flex-1">
                    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                    <input
                        type="text"
                        value={recherche}
                        onChange={(e) => setRecherche(e.target.value)}
                        placeholder="Rechercher une tâche..."
                        className="border border-ink/25 rounded-md pl-9 pr-3 py-2 text-sm w-full bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress"
                    />
                </div>
                <select
                    value={statut}
                    onChange={(e) => setStatut(e.target.value)}
                    className="border border-ink/25 rounded-md px-3 py-2 text-sm bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40"
                >
                    <option value="tous">Tous les statuts</option>
                    {STATUTS.map((s) => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                </select>
            </div>

            {derniereMaj && (
                <p className="text-xs text-muted mb-4">
                    Mis à jour à <span className="font-mono">{derniereMaj.toLocaleTimeString('fr-FR')}</span> · actualisation automatique
                </p>
            )}

            {erreur && (
                <div className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-4">
                    <AlertCircle size={15} />
                    {erreur}
                </div>
            )}

            {chargement ? (
                <SquelettesTaches />
            ) : taches.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-12 h-12 rounded-full bg-progress-soft flex items-center justify-center mb-3">
                        <Inbox size={20} className="text-progress" />
                    </div>
                    <p className="text-sm font-medium text-ink">Aucune tâche à afficher</p>
                    <p className="text-xs text-muted mt-1">Les tâches créées apparaîtront ici.</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {taches.map((tache) => {
                        const p = PRIORITE[tache.priorite];
                        return (
                            <div
    key={tache.id}
    className={`bg-ink/5 border border-ink/15 rounded-lg ${p.classe}`}
>
    <div
        className="flex items-center justify-between pl-4 pr-3 py-3 cursor-pointer"
        onClick={() => setTacheOuverte(tacheOuverte === tache.id ? null : tache.id)}
    >
        <div className="flex items-start gap-2.5">
            <Flag size={13} className={`mt-1 shrink-0 ${p.couleur}`} fill="currentColor" fillOpacity={0.15} />
            <div>
                <p className="font-medium text-sm text-ink">{tache.titre}</p>
                <p className="text-xs text-muted mt-0.5">
                    {tache.project.nom}
                    {tache.date_limite && (
                        <span className="font-mono"> · échéance {tache.date_limite}</span>
                    )}
                </p>
            </div>
        </div>

        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
            {tache.en_retard && (
                <span className="text-xs font-medium px-2 py-1 rounded bg-danger-soft text-danger">
                    En retard
                </span>
            )}

            {membres.length > 0 ? (
                <select
                    value={tache.assignee.id}
                    onChange={(e) => reassigner(tache.id, e.target.value)}
                    className="text-xs border border-ink/25 rounded px-2 py-1.5 bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40 max-w-[110px]"
                >
                    {membres.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
            ) : (
                <span className="text-xs text-muted">{tache.assignee.name}</span>
            )}

            <select
                value={tache.statut}
                onChange={(e) => changerStatut(tache.id, e.target.value)}
                className="text-xs border border-ink/25 rounded px-2 py-1.5 bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40"
            >
                {STATUTS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                ))}
            </select>
        </div>
    </div>

    {tacheOuverte === tache.id && (
        <div className="px-4 pb-3 pt-1 border-t border-ink/15">
            <TaskAttachments taskId={tache.id} />
        </div>
    )}
</div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}