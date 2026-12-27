/** Un tube par département : le niveau est la part de tâches terminées. */
export default function TubesDepartements({ departements }) {
    return (
        <section className="verre p-6 md:p-8">
            <h2 className="text-base font-semibold text-ink">Tâches terminées par département</h2>

            <ul className="tubes">
                {departements.map((dep, i) => (
                    <li key={dep.nom} className="flex flex-col items-center text-center min-w-0">
                        <div aria-hidden="true" className={`tube ${dep.total === 0 ? 'tube-vide' : ''}`}>
                            <div
                                className="tube-liquide"
                                style={{ '--niveau': `${100 - dep.taux}%`, animationDelay: `${i * 90}ms` }}
                            />
                        </div>
                        <p className="text-sm font-medium text-ink mt-3 w-full truncate" title={dep.nom}>{dep.nom}</p>
                        <p className="text-sm text-ink/80 tabular-nums">
                            {dep.total === 0 ? 'Aucune tâche' : `${dep.taux} % (${dep.terminees} sur ${dep.total})`}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
