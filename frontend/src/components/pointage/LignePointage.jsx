import { formatDuree } from '../../lib/format';

/** Horaires, retard et corrections d'un pointage. */
export default function LignePointage({ pointage }) {
    return (
        <div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="font-mono text-ink">
                    {pointage.heure_arrivee} – {pointage.heure_depart || '...'}
                </span>
                {pointage.duree_minutes !== null && (
                    <span className="font-mono text-progress">{formatDuree(pointage.duree_minutes)}</span>
                )}
                {pointage.retard_minutes > 0 && (
                    <span className="text-xs font-medium px-2 py-1 rounded bg-danger-soft text-danger">
                        Retard {formatDuree(pointage.retard_minutes)}
                    </span>
                )}
            </div>
            {pointage.corrections.map((c) => (
                <p key={c.id} className="text-xs text-muted mt-1">
                    {c.ancienne_arrivee
                        ? `Corrigé (avant : ${c.ancienne_arrivee} – ${c.ancien_depart || '...'})`
                        : 'Ajouté'}
                    {' '}par {c.auteur || 'un compte supprimé'} : {c.motif}
                </p>
            ))}
        </div>
    );
}
