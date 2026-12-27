import { useEffect, useState, useRef } from 'react';
import { Paperclip, X, Upload, FileText } from 'lucide-react';
import api from '../../lib/api';

function formatTaille(octets) {
    if (octets < 1024) return `${octets} o`;
    if (octets < 1024 * 1024) return `${(octets / 1024).toFixed(1)} Ko`;
    return `${(octets / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function TaskAttachments({ taskId }) {
    const [fichiers, setFichiers] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [envoiEnCours, setEnvoiEnCours] = useState(false);
    const [erreur, setErreur] = useState(null);
    const inputRef = useRef(null);

    useEffect(() => {
        api.get(`/taches/${taskId}/fichiers`)
            .then(({ data }) => setFichiers(data.data))
            .finally(() => setChargement(false));
    }, [taskId]);

    async function envoyerFichier(e) {
        const fichier = e.target.files[0];
        if (!fichier) return;

        setEnvoiEnCours(true);
        setErreur(null);

        const formData = new FormData();
        formData.append('fichier', fichier);

        try {
            const { data } = await api.post(`/taches/${taskId}/fichiers`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setFichiers((prev) => [data, ...prev]);
        } catch (err) {
            const messageErreur = err.response?.data?.errors?.fichier?.[0]
                || (err.response?.status === 413 ? 'Fichier trop volumineux (max 10 Mo).' : 'Échec de l\'envoi.');
            setErreur(messageErreur);
        } finally {
            setEnvoiEnCours(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    }

    async function supprimer(attachmentId) {
        setFichiers((prev) => prev.filter((f) => f.id !== attachmentId));
        try {
            await api.delete(`/taches/${taskId}/fichiers/${attachmentId}`);
        } catch (err) {
            setErreur('La suppression a échoué.');
        }
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium text-muted flex items-center gap-1.5">
                    <Paperclip size={13} />
                    Fichiers joints
                </p>
                <label className="flex items-center gap-1.5 text-xs font-medium text-progress hover:underline cursor-pointer">
                    <Upload size={13} />
                    {envoiEnCours ? 'Envoi...' : 'Ajouter un fichier'}
                    <input
                        ref={inputRef}
                        type="file"
                        onChange={envoyerFichier}
                        disabled={envoiEnCours}
                        className="hidden"
                    />
                </label>
            </div>

            {erreur && <p className="text-xs text-danger mb-2">{erreur}</p>}

            {chargement ? (
                <p className="text-xs text-muted">Chargement...</p>
            ) : fichiers.length === 0 ? (
                <p className="text-xs text-muted">Aucun fichier joint.</p>
            ) : (
                <div className="space-y-1.5">
                    {fichiers.map((f) => (
                        <div
                            key={f.id}
                            className="group flex items-center justify-between bg-canvas/40 border border-ink/15 rounded-lg px-3 py-2"
                        >
                            <a
                                href={f.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 min-w-0 text-xs text-ink hover:text-progress transition-colors"
                            >
                                <FileText size={14} className="shrink-0" />
                                <span className="truncate">{f.nom}</span>
                                <span className="font-mono text-muted shrink-0">{formatTaille(f.taille)}</span>
                            </a>
                            <button
                                onClick={() => supprimer(f.id)}
                                className="text-muted hover:text-danger transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                                title="Supprimer"
                            >
                                <X size={13} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}