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
    return { jour, avancee, hauteur: Math.sin(Math.PI * avancee) };
}

/** `centre` : l'astre tourne autour d'un panneau placé au milieu de l'écran (connexion). */
export default function Ciel({ centre = false }) {
    const [{ jour, avancee, hauteur }] = useState(positionAstre);

    let astre, reflet;
    if (centre) {
        const dx = 26 * avancee - 13;
        const dy = 8 - 21 * hauteur;
        astre = { left: `calc(50% + ${dx}rem)`, top: `calc(50% + ${dy}rem)` };
        reflet = { left: `calc(50% - ${dx + 4}rem)`, top: `calc(50% + ${12 - dy / 2}rem)` };
    } else {
        const x = 26 + 66 * avancee;
        const y = 64 - 44 * hauteur;
        astre = { left: `${x}%`, top: `${y}%` };
        reflet = { left: `${118 - x}%`, top: `${128 - y}%` };
    }

    return (
        <div aria-hidden="true" className="ciel">
            <div className="ciel-astre ciel-reflet" style={reflet} />
            <div className={`ciel-astre ${jour ? 'ciel-soleil' : 'ciel-lune'}`} style={astre} />
        </div>
    );
}
