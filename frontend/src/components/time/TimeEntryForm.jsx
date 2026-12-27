import { useEffect, useState } from 'react';
import api from '../../lib/api';

const AUJOURD_HUI = new Date().toISOString().slice(0, 10);

export default function TimeEntryForm({ onEnregistre }) {
    const [tasks, setTasks] = useState([]);
    const [collaborateurs, setCollaborateurs] = useState([]);
    const [erreurs, setErreurs] = useState({});
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    const [form, setForm] = useState({
        task_id: '',
        user_id: '',
        date: AUJOURD_HUI,
        duree_minutes: '',
        note: '',
    });

    useEffect(() => {
        api.get('/temps/options-formulaire').then(({ data }) => {
            setTasks(data.tasks);
            setCollaborateurs(data.collaborateurs);
            if (data.collaborateurs.length === 1) {
                setForm((prev) => ({ ...prev, user_id: data.collaborateurs[0].id }));
            }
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
            await api.post('/temps', form);
            setForm((prev) => ({
                ...prev,
                task_id: '',
                duree_minutes: '',
                note: '',
            }));
            onEnregistre?.();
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

    const champClass = "border border-ink/25 rounded-md px-3 py-2.5 text-sm w-full bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress";
    const labelClass = "text-sm font-medium text-ink block mb-1.5";
    const erreurClass = "text-xs text-danger mt-1";

    return (
        <form onSubmit={soumettre} className="space-y-5">
            {erreurs.general && (
                <p className="text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2">
                    {erreurs.general[0]}
                </p>
            )}

            {collaborateurs.length > 1 && (
                <div>
                    <label className={labelClass}>Collaborateur</label>
                    <select
                        value={form.user_id}
                        onChange={(e) => majChamp('user_id', e.target.value)}
                        className={champClass}
                    >
                        <option value="">Sélectionner un collaborateur</option>
                        {collaborateurs.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    {erreurs.user_id && <p className={erreurClass}>{erreurs.user_id[0]}</p>}
                </div>
            )}

            <div>
                <label className={labelClass}>Tâche</label>
                <select
                    value={form.task_id}
                    onChange={(e) => majChamp('task_id', e.target.value)}
                    className={champClass}
                >
                    <option value="">Sélectionner une tâche</option>
                    {tasks.map((t) => (
                        <option key={t.id} value={t.id}>{t.titre}</option>
                    ))}
                </select>
                {erreurs.task_id && <p className={erreurClass}>{erreurs.task_id[0]}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className={labelClass}>Date</label>
                    <input
                        type="date"
                        value={form.date}
                        max={AUJOURD_HUI}
                        onChange={(e) => majChamp('date', e.target.value)}
                        className={`${champClass} font-mono`}
                    />
                    {erreurs.date && <p className={erreurClass}>{erreurs.date[0]}</p>}
                </div>
                <div>
                    <label className={labelClass}>Durée (minutes)</label>
                    <input
                        type="number"
                        min="1"
                        max="1440"
                        value={form.duree_minutes}
                        onChange={(e) => majChamp('duree_minutes', e.target.value)}
                        className={`${champClass} font-mono`}
                    />
                    {erreurs.duree_minutes && <p className={erreurClass}>{erreurs.duree_minutes[0]}</p>}
                </div>
            </div>

            <div>
                <label className={labelClass}>Note (optionnel)</label>
                <input
                    type="text"
                    value={form.note}
                    onChange={(e) => majChamp('note', e.target.value)}
                    className={champClass}
                />
            </div>

            <button
                type="submit"
                disabled={envoiEnCours}
                className="bg-ink text-white text-sm font-medium px-4 py-2.5 rounded-md hover:bg-ink/90 transition-colors disabled:opacity-50"
            >
                {envoiEnCours ? 'Enregistrement...' : 'Enregistrer'}
            </button>
        </form>
    );
}
