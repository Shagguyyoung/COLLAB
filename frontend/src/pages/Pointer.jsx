import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, LogIn, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { formatDuree } from '../lib/format';

/** Page ouverte par le téléphone après le scan du QR code. */
export default function Pointer() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const code = searchParams.get('code');

    const [pointage, setPointage] = useState(undefined); // undefined : pas encore chargé
    const [confirme, setConfirme] = useState(null);
    const [erreur, setErreur] = useState(null);
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    useEffect(() => {
        api.get('/pointage/aujourdhui')
            .then(({ data }) => setPointage(data.pointage))
            .catch(() => setErreur('Impossible de charger ton pointage. Recharge la page.'));
    }, []);

    const type = pointage ? 'depart' : 'arrivee';
    const termine = Boolean(pointage?.heure_depart);

    async function pointer() {
        setEnvoiEnCours(true);
        setErreur(null);
        try {
            const { data } = await api.post('/pointage', { code, type });
            setPointage(data.pointage);
            setConfirme(type);
        } catch (err) {
            const reponse = err.response?.data;
            setErreur(reponse?.errors?.code?.[0]
                || ([403, 409].includes(err.response?.status) && reponse?.message)
                || "Le pointage n'a pas été enregistré. Réessaie.");
        } finally {
            setEnvoiEnCours(false);
        }
    }

    let contenu;
    if (confirme) {
        contenu = (
            <div className="text-center">
                <CheckCircle2 size={44} className="text-progress mx-auto mb-3" />
                <p className="text-lg font-medium text-ink">
                    {confirme === 'arrivee' ? 'Arrivée enregistrée' : 'Départ enregistré'}
                </p>
                <p className="font-mono text-3xl text-ink mt-2">
                    {confirme === 'arrivee' ? pointage.heure_arrivee : pointage.heure_depart}
                </p>
                {confirme === 'arrivee' && pointage.retard_minutes > 0 && (
                    <p className="text-sm text-accent mt-2">Retard : {formatDuree(pointage.retard_minutes)}</p>
                )}
            </div>
        );
    } else if (termine) {
        contenu = (
            <p className="text-sm text-muted text-center">
                Ta journée est déjà complète : {pointage.heure_arrivee} – {pointage.heure_depart}.
            </p>
        );
    } else if (!code) {
        contenu = <p className="text-sm text-muted text-center">Scanne le QR code affiché à l'entrée pour pointer.</p>;
    } else if (pointage === undefined) {
        contenu = !erreur && <p className="text-sm text-muted text-center">Chargement...</p>;
    } else {
        const Icone = type === 'arrivee' ? LogIn : LogOut;
        contenu = (
            <>
                {type === 'depart' && (
                    <p className="text-sm text-muted text-center mb-4">Arrivée pointée à {pointage.heure_arrivee}</p>
                )}
                <button
                    onClick={pointer}
                    disabled={envoiEnCours}
                    className="flex items-center justify-center gap-2 w-full bg-accent text-canvas font-medium px-4 py-4 rounded-md hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                    <Icone size={18} />
                    {envoiEnCours ? 'Enregistrement...' : type === 'arrivee' ? 'Pointer mon arrivée' : 'Pointer mon départ'}
                </button>
            </>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="bg-white border border-border rounded-xl p-8 w-full max-w-sm">
                <p className="text-xs font-mono uppercase tracking-widest text-muted mb-2">Pointage</p>
                <h1 className="font-display text-2xl font-semibold text-ink mb-6">{user.name}</h1>

                {erreur && (
                    <div role="alert" className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-4">
                        <AlertCircle size={15} className="shrink-0" />
                        {erreur}
                    </div>
                )}

                {contenu}

                <Link to="/pointage" className="block text-center text-sm text-muted hover:text-ink mt-6">
                    Voir mes pointages
                </Link>
            </div>
        </div>
    );
}
