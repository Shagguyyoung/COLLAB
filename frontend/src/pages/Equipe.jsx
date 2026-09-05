import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, AlertCircle, AlertTriangle } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

function initiales(nom) {
    return nom.split(' ').map((m) => m[0]).slice(0, 2).join('').toUpperCase();
}

function FormulaireMembre({ onCree }) {
    const [departements, setDepartements] = useState([]);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'collaborateur', departement_id: '' });
    const [erreurs, setErreurs] = useState({});
    const [envoiEnCours, setEnvoiEnCours] = useState(false);
    const [ouvert, setOuvert] = useState(false);

    useEffect(() => {
        if (ouvert) {
            api.get('/departements').then(({ data }) => setDepartements(data.data));
        }
    }, [ouvert]);

    function majChamp(champ, valeur) {
        setForm((prev) => ({ ...prev, [champ]: valeur }));
    }

    async function soumettre(e) {
        e.preventDefault();
        setEnvoiEnCours(true);
        setErreurs({});
        try {
            const { data } = await api.post('/users', form);
            setForm({ name: '', email: '', password: '', role: 'collaborateur', departement_id: '' });
            setOuvert(false);
            onCree(data);
        } catch (err) {
            setErreurs(err.response?.data?.errors || { general: ['Une erreur est survenue.'] });
        } finally {
            setEnvoiEnCours(false);
        }
    }

    const champClass = "border border-border rounded-md px-3 py-2 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress";

    if (!ouvert) {
        return (
            <button
                onClick={() => setOuvert(true)}
                className="flex items-center gap-1.5 text-sm font-medium bg-accent text-canvas px-3.5 py-2 rounded-md hover:bg-accent/90 transition-colors mb-5"
            >
                <Plus size={15} />
                Ajouter un collaborateur
            </button>
        );
    }

    return (
        <form onSubmit={soumettre} className="bg-canvas border border-border rounded-md p-4 mb-5 space-y-3">
            {erreurs.general && <p className="text-xs text-danger">{erreurs.general[0]}</p>}

            <div className="grid grid-cols-2 gap-3">
                <div>
                    <input
                        type="text"
                        value={form.name}
                        onChange={(e) => majChamp('name', e.target.value)}
                        placeholder="Nom complet"
                        className={champClass}
                        required
                    />
                    {erreurs.name && <p className="text-xs text-danger mt-1">{erreurs.name[0]}</p>}
                </div>
                <div>
                    <input
                        type="email"
                        value={form.email}
                        onChange={(e) => majChamp('email', e.target.value)}
                        placeholder="Email"
                        className={champClass}
                        required
                    />
                    {erreurs.email && <p className="text-xs text-danger mt-1">{erreurs.email[0]}</p>}
                </div>
            </div>

            <div>
                <input
                    type="password"
                    value={form.password}
                    onChange={(e) => majChamp('password', e.target.value)}
                    placeholder="Mot de passe (8 caractères min.)"
                    className={champClass}
                    required
                />
                {erreurs.password && <p className="text-xs text-danger mt-1">{erreurs.password[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
                <select value={form.role} onChange={(e) => majChamp('role', e.target.value)} className={champClass}>
                    <option value="collaborateur">Collaborateur</option>
                    <option value="manager">Manager</option>
                    <option value="admin">Admin</option>
                </select>
                <select
                    value={form.departement_id}
                    onChange={(e) => majChamp('departement_id', e.target.value)}
                    className={champClass}
                    required
                >
                    <option value="">Département</option>
                    {departements.map((d) => (
                        <option key={d.id} value={d.id}>{d.nom}</option>
                    ))}
                </select>
            </div>
            {erreurs.departement_id && <p className="text-xs text-danger">{erreurs.departement_id[0]}</p>}

            <div className="flex items-center gap-2">
                <button
                    type="submit"
                    disabled={envoiEnCours}
                    className="text-sm font-medium bg-accent text-canvas px-3.5 py-2 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                    {envoiEnCours ? 'Création...' : 'Créer le compte'}
                </button>
                <button
                    type="button"
                    onClick={() => setOuvert(false)}
                    className="text-sm text-muted hover:text-ink transition-colors"
                >
                    Annuler
                </button>
            </div>
        </form>
    );
}

export default function Equipe() {
    const { user } = useAuth();
    const estAdmin = user?.permissions.includes('taches.voir_toutes');
    const navigate = useNavigate();

    const [membres, setMembres] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [erreur, setErreur] = useState(null);

    const charger = useCallback(async () => {
        setChargement(true);
        setErreur(null);
        try {
            const { data } = await api.get('/users');
            setMembres(data.data);
        } catch (err) {
            setErreur("Impossible de charger l'équipe.");
        } finally {
            setChargement(false);
        }
    }, []);

    useEffect(() => {
        charger();
    }, [charger]);

    function voirTaches(membreId) {
        navigate(`/taches?assigne=${membreId}`);
    }

    async function toggleActif(membreId) {
    setMembres((prev) => prev.filter((m) => m.id !== membreId));
    try {
        await api.patch(`/users/${membreId}/actif`);
    } catch (err) {
        setErreur('La désactivation a échoué.');
        charger();
    }
}

    return (
        <AppShell>
            <div className="max-w-3xl mx-auto py-10 px-8">
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Équipe</h1>

                {erreur && (
                    <div className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-5">
                        <AlertCircle size={15} />
                        {erreur}
                    </div>
                )}

                {estAdmin && (
                    <FormulaireMembre onCree={(m) => setMembres((prev) => [...prev, m].sort((a, b) => a.name.localeCompare(b.name)))} />
                )}

                {chargement ? (
                    <p className="text-sm text-muted py-10 text-center">Chargement...</p>
                ) : membres.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-12 h-12 rounded-full bg-progress-soft flex items-center justify-center mb-3">
                            <Users size={20} className="text-progress" />
                        </div>
                        <p className="text-sm font-medium text-ink">Aucun membre pour l'instant</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {membres.map((m) => (
                            <button
                                key={m.id}
                                onClick={() => voirTaches(m.id)}
                                className="w-full flex items-center justify-between bg-white border border-border rounded-md px-4 py-3 hover:shadow-sm transition-shadow text-left"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-progress-soft text-progress flex items-center justify-center text-xs font-semibold shrink-0">
                                        {initiales(m.name)}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-ink">{m.name}</p>
                                        <p className="text-xs text-muted">
                                            {m.departement} · <span className="capitalize">{m.role}</span>
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 shrink-0">
                                    {estAdmin && (
                                        <button
                                                onClick={(e) => { e.stopPropagation(); toggleActif(m.id); }}
                                                            className="text-xs text-danger hover:underline"
                                        >
                                                Désactiver
                                        </button>
                                            )}
                                            {m.taches_en_retard > 0 && (
                                        <span className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded bg-danger-soft text-danger">
                                            <AlertTriangle size={12} />
                                            {m.taches_en_retard}
                                        </span>
                                    )}
                                    <span className="text-xs font-mono text-muted">
                                        {m.taches_actives} tâche{m.taches_actives > 1 ? 's' : ''} active{m.taches_actives > 1 ? 's' : ''}
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </AppShell>
    );
}