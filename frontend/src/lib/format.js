export function formatDuree(minutes) {
    const heures = Math.floor(minutes / 60);
    const reste = minutes % 60;
    if (heures === 0) return `${reste} min`;
    if (reste === 0) return `${heures} h`;
    return `${heures} h ${reste} min`;
}

/** '2026-12-28' -> 'lundi 28 décembre' (sans décalage de fuseau). */
export function formatJour(date) {
    return new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long',
    });
}
