import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Users, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Ciel from '../components/layout/Ciel';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [resterConnecte, setResterConnecte] = useState(false);
    const [erreur, setErreur] = useState(null);
    const [envoiEnCours, setEnvoiEnCours] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    async function soumettre(e) {
        e.preventDefault();
        setErreur(null);
        setEnvoiEnCours(true);

        try {
            await login(email, password, resterConnecte);
            navigate(location.state?.retour || '/taches');
        } catch (err) {
            if (err.response?.status === 422) {
                setErreur(err.response.data.errors?.email?.[0] || 'Email ou mot de passe incorrect.');
            } else if (err.response) {
                setErreur('Erreur du serveur. Réessaie dans un instant.');
            } else {
                setErreur('Serveur injoignable. Vérifie que Laravel est démarré.');
            }
        } finally {
            setEnvoiEnCours(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-8 isolate">
            <Ciel centre />
            <form
                onSubmit={soumettre}
                className="verre p-8 sm:p-10 w-full max-w-sm motion-safe:animate-[fadeIn_0.4s_ease-out]"
            >
                    <div className="w-11 h-11 rounded-lg bg-accent flex items-center justify-center mb-6">
                            <Users size={20} className="text-canvas" />
                    </div>

                <p className="text-xs font-mono uppercase tracking-widest text-muted mb-2">Suivi collaborateur</p>
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Connexion</h1>

                {erreur && (
                    <div role="alert" className="flex items-center gap-2 text-sm text-danger bg-danger-soft border border-danger/20 rounded-md px-3 py-2 mb-4">
                        <AlertCircle size={15} className="shrink-0" />
                        {erreur}
                    </div>
                )}

                <div className="mb-4">
                    <label className="text-sm font-medium text-ink block mb-1.5">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border border-ink/25 rounded-md px-3 py-2.5 text-sm w-full bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="text-sm font-medium text-ink block mb-1.5">Mot de passe</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="border border-ink/25 rounded-md px-3 py-2.5 text-sm w-full bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40 focus:border-progress"
                        required
                    />
                </div>

                <label className="flex items-center gap-2 text-sm text-muted mb-6">
                    <input
                        type="checkbox"
                        checked={resterConnecte}
                        onChange={(e) => setResterConnecte(e.target.checked)}
                    />
                    Rester connecté sur cet appareil
                </label>

                <button
                    type="submit"
                    disabled={envoiEnCours}
                    className="bg-ink text-white text-sm font-medium px-4 py-2.5 rounded-md w-full hover:bg-ink/90 transition-colors disabled:opacity-50"
                >
                    {envoiEnCours ? 'Connexion...' : 'Se connecter'}
                </button>
            </form>
        </div>
    );
}
