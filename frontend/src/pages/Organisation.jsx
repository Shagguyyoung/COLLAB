import { useEffect, useState, useCallback } from 'react';
import { Plus, Building2, FolderKanban, AlertCircle, UserCog } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

function FormulaireDepartement({ onCree }) {
    const [nom, setNom] = useState('');
    const [erreur, setErreur] = useState(null);
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    async function soumettre(e) {
        e.preventDefault();
        setEnvoiEnCours(true);
        setErreur(null);
        try {
            const { data } = await api.post('/departements', { nom });
            setNom('');
            onCree(data);
        } catch (err) {
            setErreur(err.response?.data?.errors?.nom?.[0] || 'Une erreur est survenue.');
        } finally {
            setEnvoiEnCours(false);
        }
    }

    return (
        <form onSubmit={soumettre} className="flex gap-2 mb-4">
            <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Nom du département"
                className="border border-border rounded-md px-3 py-2 text-sm flex-1 bg-white focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress"
                required
            />
            <button
                type="submit"
                disabled={envoiEnCours}
                className="flex items-center gap-1.5 text-sm font-medium bg-accent text-canvas px-3.5 py-2 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
                <Plus size={15} />
                Ajouter
            </button>
            {erreur && <p className="text-xs text-danger self-center">{erreur}</p>}
        </form>
    );
}

function FormulaireProjet({ departements, onCree }) {
    const [form, setForm] = useState({ nom: '', departement_id: '', date_debut: '', date_fin: '' });
    const [erreurs, setErreurs] = useState({});
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    function majChamp(champ, valeur) {
        setForm((prev) => ({ ...prev, [champ]: valeur }));
    }

    async function soumettre(e) {
        e.preventDefault();
        setEnvoiEnCours(true);
        setErreurs({});
        try {
            const { data } = await api.post('/projects', form);
            setForm({ nom: '', departement_id: '', date_debut: '', date_fin: '' });
            onCree(data);
        } catch (err) {
            setErreurs(err.response?.data?.errors || { general: ['Une erreur est survenue.'] });
        } finally {
            setEnvoiEnCours(false);
        }
    }

    const champClass = "border border-border rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress";

    return (
        <form onSubmit={soumettre} className="bg-canvas border border-border rounded-md p-4 mb-4 space-y-3">
            {erreurs.general && <p className="text-xs text-danger">{erreurs.general[0]}</p>}
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <input
                        type="text"
                        value={form.nom}
                        onChange={(e) => majChamp('nom', e.target.value)}
                        placeholder="Nom du projet"
                        className={`${champClass} w-full`}
                        required
                    />
                    {erreurs.nom && <p className="text-xs text-danger mt-1">{erreurs.nom[0]}</p>}
                </div>
                <div>
                    <select
                        value={form.departement_id}
                        onChange={(e) => majChamp('departement_id', e.target.value)}
                        className={`${champClass} w-full`}
                        required
                    >
                        <option value="">Département</option>
                        {departements.map((d) => (
                            <option key={d.id} value={d.id}>{d.nom}</option>
                        ))}
                    </select>
                    {erreurs.departement_id && <p className="text-xs text-danger mt-1">{erreurs.departement_id[0]}</p>}
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
                <input
                    type="date"
                    value={form.date_debut}
                    onChange={(e) => majChamp('date_debut', e.target.value)}
                    className={`${champClass} w-full font-mono`}
                />
                <input
                    type="date"
                    value={form.date_fin}
                    onChange={(e) => majChamp('date_fin', e.target.value)}
                    className={`${champClass} w-full font-mono`}
                />
            </div>
            <button
                type="submit"
                disabled={envoiEnCours}
                className="flex items-center gap-1.5 text-sm font-medium bg-accent text-canvas px-3.5 py-2 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
                <Plus size={15} />
                Créer le projet
            </button>
        </form>
    );
}

function LigneDepartement({ departement, utilisateurs, estAdmin, onResponsableChange }) {
    const [enCours, setEnCours] = useState(false);

    async function changer(e) {
        const valeur = e.target.value;
        setEnCours(true);
        try {
            const responsableId = valeur === '' ? null : valeur;
            const { data } = await api.patch(`/departements/${departement.id}`, {
                responsable_id: responsableId,
            });
            onResponsableChange(data);
        } finally {
            setEnCours(false);
        }
    }

    return (
        <div className="py-2.5">
            <div className="flex items-center justify-between">
                <span className="text-sm text-ink">{departement.nom}</span>
                <span className="text-xs font-mono text-muted">
                    {departement.membres_count} membre{departement.membres_count > 1 ? 's' : ''}
                </span>
            </div>

            {estAdmin ? (
                <div className="flex items-center gap-1.5 mt-1.5">
                    <UserCog size={13} className="text-muted shrink-0" />
                    <select
                        value={departement.responsable?.id || ''}
                        onChange={changer}
                        disabled={enCours}
                        className="text-xs border border-border rounded px-2 py-1 bg-white flex-1 focus:outline-none focus:ring-2 focus:ring-progress/40"
                    >
                        <option value="">Aucun responsable</option>
                        {utilisateurs.map((u) => (
                            <option key={u.id} value={u.id}>{u.name}</option>
                        ))}
                    </select>
                </div>
            ) : (
                departement.responsable && (
                    <p className="text-xs text-muted mt-1">Responsable : {departement.responsable.name}</p>
                )
            )}
        </div>
    );
}

export default function Organisation() {
    const { user } = useAuth();
    const estAdmin = user?.permissions.includes('taches.voir_toutes');

    const [departements, setDepartements] = useState([]);
    const [projects, setProjects] = useState([]);
    const [utilisateurs, setUtilisateurs] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    const charger = useCallback(async () => {
        setChargement(true);
        setErreur(null);
        try {
            const requetes = [api.get('/departements'), api.get('/projects')];
            if (estAdmin) requetes.push(api.get('/users'));

            const resultats = await Promise.all(requetes);
            setDepartements(resultats[0].data.data);
            setProjects(resultats[1].data.data);
            if (estAdmin) setUtilisateurs(resultats[2].data.data);
        } catch (err) {
            setErreur('Impossible de charger les données.');
        } finally {
            setChargement(false);
        }
    }, [estAdmin]);

    useEffect(() => {
        charger();
    }, [charger]);

    function majDepartement(dep) {
        setDepartements((prev) => prev.map((d) => (d.id === dep.id ? dep : d)));
    }

    return (
        <AppShell>
            <div className="max-w-4xl mx-auto py-10 px-8">
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Organisation</h1>

                {erreur && (
                    <div className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-6">
                        <AlertCircle size={15} />
                        {erreur}
                    </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white border border-border rounded-xl p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Building2 size={17} className="text-progress" />
                            <h2 className="text-sm font-semibold text-ink">Départements</h2>
                        </div>

                        {estAdmin && (
                            <FormulaireDepartement
                                onCree={(dep) => setDepartements((prev) => [...prev, dep].sort((a, b) => a.nom.localeCompare(b.nom)))}
                            />
                        )}

                        {chargement ? (
                            <p className="text-sm text-muted py-4 text-center">Chargement...</p>
                        ) : (
                            <div className="divide-y divide-border">
                                {departements.map((d) => (
                                    <LigneDepartement
                                        key={d.id}
                                        departement={d}
                                        utilisateurs={utilisateurs}
                                        estAdmin={estAdmin}
                                        onResponsableChange={majDepartement}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="bg-white border border-border rounded-xl p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <FolderKanban size={17} className="text-accent" />
                            <h2 className="text-sm font-semibold text-ink">Projets</h2>
                        </div>

                        <FormulaireProjet
                            departements={departements}
                            onCree={(p) => setProjects((prev) => [...prev, {
                                id: p.id, nom: p.nom, statut: p.statut,
                                departement: p.departement.nom, tasks_count: 0,
                            }])}
                        />

                        {chargement ? (
                            <p className="text-sm text-muted py-4 text-center">Chargement...</p>
                        ) : (
                            <div className="divide-y divide-border">
                                {projects.map((p) => (
                                    <div key={p.id} className="flex items-center justify-between py-2.5">
                                        <div>
                                            <p className="text-sm text-ink">{p.nom}</p>
                                            <p className="text-xs text-muted">{p.departement}</p>
                                        </div>
                                        <span className="text-xs font-mono text-muted">{p.tasks_count} tâche{p.tasks_count > 1 ? 's' : ''}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppShell>
    );
}