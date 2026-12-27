import { useEffect, useRef, useState } from 'react';

const mouvementReduit = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fait défiler un nombre jusqu'à sa valeur, au rythme de la montée du liquide. */
export function useCompteur(valeur, duree = 1400) {
    const [affiche, setAffiche] = useState(0);
    const courant = useRef(0);

    useEffect(() => {
        if (valeur == null) return;
        const depart = courant.current;
        const debut = performance.now();
        const total = mouvementReduit() ? 0 : duree;
        let image;

        function avancer(maintenant) {
            const t = total ? Math.min(1, (maintenant - debut) / total) : 1;
            courant.current = Math.round(depart + (valeur - depart) * (1 - (1 - t) ** 4));
            setAffiche(courant.current);
            if (t < 1) image = requestAnimationFrame(avancer);
        }

        image = requestAnimationFrame(avancer);
        return () => cancelAnimationFrame(image);
    }, [valeur, duree]);

    return affiche;
}

/**
 * Clapotis : le passage de la souris pousse le liquide, un ressort amorti
 * le ramène à plat. La boucle s'arrête dès qu'il est au repos.
 */
export function useClapotis() {
    const surface = useRef(null);
    const etat = useRef({ angle: 0, vitesse: 0, image: null, dernierX: null });

    useEffect(() => {
        const e = etat.current;
        return () => {
            cancelAnimationFrame(e.image);
            e.image = null;
        };
    }, []);

    function animer() {
        const e = etat.current;
        e.vitesse = (e.vitesse - e.angle * 0.02) * 0.965;
        e.angle += e.vitesse;
        const repos = Math.abs(e.angle) < 0.01 && Math.abs(e.vitesse) < 0.01;
        if (repos) {
            e.angle = 0;
            e.vitesse = 0;
        }
        if (surface.current) surface.current.style.transform = `rotate(${e.angle.toFixed(3)}deg)`;
        e.image = repos ? null : requestAnimationFrame(animer);
    }

    return {
        surface,
        onPointerMove(evt) {
            const e = etat.current;
            const dx = e.dernierX === null ? 0 : evt.clientX - e.dernierX;
            e.dernierX = evt.clientX;
            if (!dx || mouvementReduit()) return;
            const pousse = Math.max(-0.12, Math.min(0.12, dx * 0.006));
            e.vitesse = Math.max(-0.5, Math.min(0.5, e.vitesse + pousse));
            if (e.image === null) e.image = requestAnimationFrame(animer);
        },
        onPointerLeave() {
            etat.current.dernierX = null;
        },
    };
}
