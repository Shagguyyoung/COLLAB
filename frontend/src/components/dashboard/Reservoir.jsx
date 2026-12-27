import { useClapotis, useCompteur } from './mouvement';

const GRADUATIONS = [100, 75, 50, 25];

// Deux périodes identiques : un décalage de 50 % boucle sans raccord visible.
const VAGUE = 'M0 14 C 150 0 150 0 300 14 S 450 28 600 14 S 750 0 900 14 S 1050 28 1200 14 V 40 H 0 Z';

function Vague({ className }) {
    return (
        <svg className={`vague ${className}`} viewBox="0 0 1200 40" preserveAspectRatio="none">
            <path d={VAGUE} />
        </svg>
    );
}

/** Le taux de complétion, sous forme de liquide dans un récipient gradué. */
export default function Reservoir({ taux, terminees, total }) {
    const { surface, ...pointeur } = useClapotis();
    const affiche = useCompteur(taux);

    let detail = 'Chargement...';
    if (total === 0) detail = 'Aucune tâche pour le moment';
    else if (total > 0) detail = `${terminees} tâche${terminees > 1 ? 's' : ''} terminée${terminees > 1 ? 's' : ''} sur ${total}`;

    return (
        <section className="verre reservoir" {...pointeur}>
            <div aria-hidden="true" className="reservoir-cuve">
                <div ref={surface} className="reservoir-bascule">
                    <div className="liquide" style={{ transform: taux ? `translateY(${100 - taux}%)` : 'translateY(calc(100% + 1rem))' }}>
                        <Vague className="vague-fond" />
                        <Vague className="vague-avant" />
                    </div>
                </div>
            </div>

            <ol aria-hidden="true" className="reservoir-graduations">
                {GRADUATIONS.map((g) => (
                    <li key={g} style={{ bottom: `${g}%` }}>{g}</li>
                ))}
            </ol>

            <h1 className="relative font-display text-2xl font-semibold text-ink">Tableau de bord</h1>

            <div className="relative mt-auto">
                <p className="font-display font-semibold text-ink leading-none text-7xl md:text-8xl tabular-nums">
                    <span aria-hidden="true">{taux == null ? '–' : affiche}<span className="text-4xl md:text-5xl"> %</span></span>
                    <span className="sr-only">{taux ?? '–'} % des tâches terminées</span>
                </p>
                <p className="text-ink mt-3">{detail}</p>
            </div>
        </section>
    );
}
