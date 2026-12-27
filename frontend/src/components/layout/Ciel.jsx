import { useState } from 'react';

/**
 * Décor derrière les panneaux de verre : un soleil (6 h - 18 h) ou une lune
 * placés selon l'heure. Volontairement immobile : tout mouvement ici
 * obligerait le navigateur à recalculer le flou de chaque panneau.
 */
function positionAstre() {
    const d = new Date();
    const heure = d.getHours() + d.getMinutes() / 60;
    const jour = heure >= 6 && heure < 18;
    const avancee = jour ? (heure - 6) / 12 : ((heure + 6) % 24) / 12;
    return {
        jour,
        x: 26 + 66 * avancee,
        y: 64 - 44 * Math.sin(Math.PI * avancee),
    };
}

export default function Ciel() {
    const [{ jour, x, y }] = useState(positionAstre);

    return (
        <div aria-hidden="true" className="ciel">
            <div className="ciel-astre ciel-reflet" style={{ left: `${118 - x}%`, top: `${128 - y}%` }} />
            <div className={`ciel-astre ${jour ? 'ciel-soleil' : 'ciel-lune'}`} style={{ left: `${x}%`, top: `${y}%` }} />
        </div>
    );
}
