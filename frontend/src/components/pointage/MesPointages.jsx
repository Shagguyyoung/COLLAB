import { useEffect, useState } from 'react';
import { formatDuree, formatJour } from '../../lib/format';
import LignePointage from './LignePointage';
import api from '../../lib/api';

function moisActuel() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function MesPointages() {
    const [mois, setMois] = useState(moisActuel);
    const [resultat, setResultat] = useState(null);

    useEffect(() => {
        let annule = false;
        api.get('/pointages', { params: { mois } })
            .then(({ data }) => !annule && setResultat({ mois, lignes: data.data }))
            .catch(() => !annule && setResultat({ mois, erreur: true }));
        return () => { annule = true; };
    }, [mois]);

    const pret = resultat?.mois === mois;
    const lignes = (pret && resultat.lignes) || [];
    const total = lignes.reduce((t, p) => t + (p.duree_minutes ?? 0), 0);
    const retards = lignes.filter((p) => p.retard_minutes > 0).length;

    return (
        <section className="verre p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-sm font-semibold text-ink">Mes pointages</h2>
                <input
                    type="month"
                    aria-label="Mois"
                    value={mois}
                    onChange={(e) => e.target.value && setMois(e.target.value)}
                    className="border border-ink/25 rounded-md px-3 py-2 text-sm font-mono bg-canvas/40 focus:outline-none focus:ring-2 focus:ring-progress/40"
                />
            </div>

            {!pret ? (
                <p className="text-sm text-muted py-6 text-center">Chargement...</p>
            ) : resultat.erreur ? (
                <p className="text-sm text-danger py-6 text-center">Impossible de charger tes pointages.</p>
            ) : lignes.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">
                    Aucun pointage ce mois-ci. Scanne le QR code à l'entrée pour pointer.
                </p>
            ) : (
                <>
                    <p className="text-sm text-muted mb-3">
                        {lignes.length} jour{lignes.length > 1 ? 's' : ''} · {formatDuree(total)} · {retards} retard{retards > 1 ? 's' : ''}
                    </p>
                    <div className="divide-y divide-ink/15">
                        {lignes.map((p) => (
                            <div key={p.id} className="flex flex-col sm:flex-row sm:gap-6 gap-1 py-3">
                                <span className="text-sm text-muted sm:w-44 shrink-0 capitalize">{formatJour(p.date)}</span>
                                <LignePointage pointage={p} />
                            </div>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
