import { useEffect, useState } from 'react';
import LignePointage from './LignePointage';
import api from '../../lib/api';

const champClass = 'border border-ink/25 rounded-md px-3 py-2 text-sm bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40';

function FormulaireCorrection({ membre, date, onCorrige, onAnnuler }) {
    const [form, setForm] = useState({
        heure_arrivee: membre.pointage?.heure_arrivee || '',
        heure_depart: membre.pointage?.heure_depart || '',
        motif: '',
    });
    const [erreur, setErreur] = useState(null);
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    function majChamp(e) {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    }

    async function soumettre(e) {
        e.preventDefault();
        setEnvoiEnCours(true);
        setErreur(null);
        try {
            const { data } = await api.put('/pointages/correction', {
                ...form, heure_depart: form.heure_depart || null, user_id: membre.id, date,
            });
            onCorrige(data.data);
        } catch (err) {
            const erreurs = err.response?.data?.errors;
            setErreur(erreurs ? Object.values(erreurs)[0][0] : 'La correction a échoué.');
            setEnvoiEnCours(false);
        }
    }

    return (
        <form onSubmit={soumettre} className="bg-canvas/40 border border-ink/15 rounded-lg p-4 mt-3 space-y-3">
            <div className="flex flex-wrap gap-3">
                <label className="text-xs text-muted">
                    Arrivée
                    <input type="time" name="heure_arrivee" value={form.heure_arrivee} onChange={majChamp} className={`${champClass} block mt-1 text-ink`} required />
                </label>
                <label className="text-xs text-muted">
                    Départ
                    <input type="time" name="heure_depart" value={form.heure_depart} onChange={majChamp} className={`${champClass} block mt-1 text-ink`} />
                </label>
                <label className="text-xs text-muted flex-1 min-w-48">
                    Motif
                    <input type="text" name="motif" value={form.motif} onChange={majChamp} maxLength={500} placeholder="Ex. : oubli de pointage" className={`${champClass} block mt-1 w-full text-ink`} required />
                </label>
            </div>
            {erreur && <p role="alert" className="text-xs text-danger">{erreur}</p>}
            <div className="flex items-center gap-3">
                <button type="submit" disabled={envoiEnCours} className="text-sm font-medium bg-accent text-canvas px-3.5 py-2 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50">
                    {envoiEnCours ? 'Enregistrement...' : 'Enregistrer'}
                </button>
                <button type="button" onClick={onAnnuler} className="text-sm text-muted hover:text-ink">Annuler</button>
            </div>
        </form>
    );
}

export default function PointagesEquipe() {
    const [date, setDate] = useState(''); // vide : aujourd'hui, selon le serveur
    const [resultat, setResultat] = useState(null);
    const [enCorrection, setEnCorrection] = useState(null);

    useEffect(() => {
        let annule = false;
        api.get('/pointages/equipe', { params: { date: date || undefined } })
            .then(({ data }) => !annule && setResultat({ demande: date, date: data.date, membres: data.data }))
            .catch(() => !annule && setResultat({ demande: date, erreur: true }));
        return () => { annule = true; };
    }, [date]);

    function changerDate(e) {
        setEnCorrection(null);
        setDate(e.target.value);
    }

    function appliquer(membreId, pointage) {
        setEnCorrection(null);
        setResultat((prev) => ({
            ...prev,
            membres: prev.membres.map((m) => (m.id === membreId ? { ...m, pointage } : m)),
        }));
    }

    const pret = resultat?.demande === date;
    const membres = (pret && resultat.membres) || [];
    const pointes = membres.filter((m) => m.pointage);
    const retards = pointes.filter((m) => m.pointage.retard_minutes > 0).length;

    return (
        <section className="verre p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-sm font-semibold text-ink">Équipe</h2>
                <input type="date" aria-label="Jour" value={date || resultat?.date || ''} onChange={changerDate} className={`${champClass} font-mono`} />
            </div>

            {!pret ? (
                <p className="text-sm text-muted py-6 text-center">Chargement...</p>
            ) : resultat.erreur ? (
                <p className="text-sm text-danger py-6 text-center">Impossible de charger les pointages de l'équipe.</p>
            ) : (
                <>
                    <p className="text-sm text-muted mb-3">
                        {pointes.length} pointé{pointes.length > 1 ? 's' : ''} sur {membres.length} · {retards} en retard
                    </p>
                    <div className="divide-y divide-ink/15">
                        {membres.map((m) => (
                            <div key={m.id} className="py-3">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex flex-col sm:flex-row sm:gap-6 gap-1 min-w-0">
                                        <div className="sm:w-44 shrink-0">
                                            <p className="text-sm font-medium text-ink">{m.name}</p>
                                            <p className="text-xs text-muted">{m.departement}</p>
                                        </div>
                                        {m.pointage
                                            ? <LignePointage pointage={m.pointage} />
                                            : <span className="text-sm text-muted">Non pointé</span>}
                                    </div>
                                    {m.peut_corriger && enCorrection !== m.id && (
                                        <button onClick={() => setEnCorrection(m.id)} className="text-xs text-progress hover:underline shrink-0">
                                            {m.pointage ? 'Corriger' : 'Ajouter'}
                                        </button>
                                    )}
                                </div>
                                {enCorrection === m.id && (
                                    <FormulaireCorrection
                                        membre={m}
                                        date={resultat.date}
                                        onCorrige={(p) => appliquer(m.id, p)}
                                        onAnnuler={() => setEnCorrection(null)}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
