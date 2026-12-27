import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../lib/api';

const STOCKAGE = 'pointage.cle_ecran';

/**
 * La clé arrive dans l'URL (#cle=...), puis on la mémorise et on la retire
 * de la barre d'adresse, visible de tous sur l'écran d'entrée.
 */
function lireCle() {
    const cle = new URLSearchParams(window.location.hash.slice(1)).get('cle');
    if (cle) {
        localStorage.setItem(STOCKAGE, cle);
        window.history.replaceState(null, '', window.location.pathname);
    }
    return cle || localStorage.getItem(STOCKAGE);
}

export default function EcranPointage() {
    const [cle] = useState(lireCle);
    const [code, setCode] = useState(null);
    const [erreur, setErreur] = useState(cle ? null : "Cet écran n'est pas autorisé. Ouvre-le depuis la page Pointage avec un compte admin.");
    const [heure, setHeure] = useState(() => new Date());

    useEffect(() => {
        const horloge = setInterval(() => setHeure(new Date()), 1000);
        return () => clearInterval(horloge);
    }, []);

    useEffect(() => {
        if (!cle) return;
        let minuteur;
        let arrete = false;

        async function actualiser() {
            let attente = 5000;
            try {
                const { data } = await api.get('/pointage/ecran', { headers: { 'X-Cle-Ecran': cle }, timeout: 8000 });
                if (arrete) return;
                setCode(data.code);
                setErreur(null);
                attente = data.expire_dans * 1000 + 200;
            } catch (err) {
                if (arrete) return;
                // Mieux vaut aucun QR qu'un QR périmé
                setCode(null);
                setErreur(err.response?.status === 403
                    ? "Cet écran n'est plus autorisé. Rouvre-le depuis la page Pointage avec un compte admin."
                    : 'Connexion au serveur perdue, nouvelle tentative...');
            }
            minuteur = setTimeout(actualiser, attente);
        }

        actualiser();
        return () => {
            arrete = true;
            clearTimeout(minuteur);
        };
    }, [cle]);

    const adresseLocale = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-8 px-6 py-10 text-center">
            <div>
                <p className="text-xs font-mono uppercase tracking-widest text-muted mb-2">Suivi collaborateur</p>
                <h1 className="font-display text-4xl font-semibold text-ink">Pointage</h1>
            </div>

            {code ? (
                <QRCodeSVG
                    value={`${window.location.origin}/pointer?code=${encodeURIComponent(code)}`}
                    title="QR code de pointage"
                    size={320}
                    marginSize={4}
                    bgColor="#FFFFFF"
                    fgColor="#000000"
                    className="rounded-xl max-w-full h-auto"
                />
            ) : (
                <p className={`text-base max-w-md ${erreur ? 'text-danger' : 'text-muted'}`}>{erreur || 'Chargement...'}</p>
            )}

            <div>
                <p className="font-mono text-3xl text-ink">{heure.toLocaleTimeString('fr-FR')}</p>
                <p className="text-sm text-muted mt-2">Scanne ce code avec ton téléphone à l'arrivée et au départ.</p>
            </div>

            {adresseLocale && (
                <p className="text-sm text-accent max-w-md">
                    Cet écran est ouvert en « localhost » : les téléphones ne pourront pas ouvrir le lien.
                    Utilise l'adresse réseau de l'ordinateur.
                </p>
            )}
        </div>
    );
}
