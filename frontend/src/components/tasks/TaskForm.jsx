import { useEffect, useState } from 'react';
import api from '../../lib/api';

export default function TaskForm({ onCree }) {
    const [projects, setProjects] = useState([]);
    const [membres, setMembres] = useState([]);
    const [erreurs, setErreurs] = useState({});
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    const [form, setForm] = useState({
        project_id: '',
        assigned_to: '',
        titre: '',
        description: '',
        priorite: 'normale',
        date_limite: '',
    });

    useEffect(() => {
        api.get('/taches/options-formulaire').then(({ data }) => {
            setProjects(data.projects);
            setMembres(data.membres);
        });
    }, []);

    function majChamp(champ, valeur) {
        setForm((prev) => ({ ...prev, [champ]: valeur }));
    }

    async function soumettre(e) {
        e.preventDefault();
        setEnvoiEnCours(true);
        setErreurs({});

        try {
            const { data } = await api.post('/taches', form);
            setForm({
                project_id: '',
                assigned_to: '',
                titre: '',
                description: '',
                priorite: 'normale',
                date_limite: '',
            });
            onCree?.(data.data);
        } catch (err) {
            if (err.response?.status === 422) {
                setErreurs(err.response.data.errors);
            } else {
                setErreurs({ general: ["Une erreur est survenue, réessaie."] });
            }
        } finally {
            setEnvoiEnCours(false);
        }
    }

    const champClass = "border border-border rounded-md px-3 py-2.5 text-sm w-full bg-white focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress";
    const labelClass = "text-sm font-medium text-ink block mb-1.5";
    const erreurClass = "text-xs text-danger mt-1";

    return (
        <form onSubmit={soumettre} className="bg-white border border-border rounded-xl p-6 space-y-5">
            {erreurs.general && (
                <p className="text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2">
                    {erreurs.general[0]}
                </p>
            )}

            <div>
                <label className={labelClass}>Projet</label>
                <select
                    value={form.project_id}
                    onChange={(e) => majChamp('project_id', e.target.value)}
                    className={champClass}
                >
                    <option value="">Sélectionner un projet</option>
                    {projects.map((p) => (
                        <option key={p.id} value={p.id}>{p.nom}</option>
                    ))}
                </select>
                {erreurs.project_id && <p className={erreurClass}>{erreurs.project_id[0]}</p>}
            </div>

            <div>
                <label className={labelClass}>Assigné à</label>
                <select
                    value={form.assigned_to}
                    onChange={(e) => majChamp('assigned_to', e.target.value)}
                    className={champClass}
                >
                    <option value="">Sélectionner un collaborateur</option>
                    {membres.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
                {erreurs.assigned_to && <p className={erreurClass}>{erreurs.assigned_to[0]}</p>}
            </div>

            <div>
                <label className={labelClass}>Titre</label>
                <input
                    type="text"
                    value={form.titre}
                    onChange={(e) => majChamp('titre', e.target.value)}
                    className={champClass}
                />
                {erreurs.titre && <p className={erreurClass}>{erreurs.titre[0]}</p>}
            </div>

            <div>
                <label className={labelClass}>Description</label>
                <textarea
                    value={form.description}
                    onChange={(e) => majChamp('description', e.target.value)}
                    rows={3}
                    className={champClass}
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className={labelClass}>Priorité</label>
                    <select
                        value={form.priorite}
                        onChange={(e) => majChamp('priorite', e.target.value)}
                        className={champClass}
                    >
                        <option value="basse">Basse</option>
                        <option value="normale">Normale</option>
                        <option value="haute">Haute</option>
                        <option value="urgente">Urgente</option>
                    </select>
                </div>
                <div>
                    <label className={labelClass}>Date limite</label>
                    <input
                        type="date"
                        value={form.date_limite}
                        onChange={(e) => majChamp('date_limite', e.target.value)}
                        className={`${champClass} font-mono`}
                    />
                    {erreurs.date_limite && <p className={erreurClass}>{erreurs.date_limite[0]}</p>}
                </div>
            </div>

            <button
                type="submit"
                disabled={envoiEnCours}
                className="bg-ink text-white text-sm font-medium px-4 py-2.5 rounded-md hover:bg-ink/90 transition-colors disabled:opacity-50"
            >
                {envoiEnCours ? 'Création...' : 'Créer la tâche'}
            </button>
        </form>
    );
}
