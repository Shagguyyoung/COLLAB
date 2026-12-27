import { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import EnTete from '../components/layout/EnTete';
import MesPointages from '../components/pointage/MesPointages';
import PointagesEquipe from '../components/pointage/PointagesEquipe';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';

export default function Pointage() {
    const { user } = useAuth();
    const estAdmin = user.permissions.includes('taches.voir_toutes');
    const voitEquipe = estAdmin || user.permissions.includes('taches.voir_equipe');
    const [cleEcran, setCleEcran] = useState(null);

    useEffect(() => {
        if (!estAdmin) return;
        api.get('/pointage/ecran/cle').then(({ data }) => setCleEcran(data.cle)).catch(() => {});
    }, [estAdmin]);

    return (
        <AppShell>
            <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-6">
                <EnTete titre="Pointage">
                    {cleEcran && (
                        <a
                            href={`/ecran-pointage#cle=${encodeURIComponent(cleEcran)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-sm font-medium bg-accent text-canvas px-4 py-2.5 rounded-md hover:bg-accent/90 transition-colors"
                        >
                            <QrCode size={16} />
                            Ouvrir l'écran d'entrée
                        </a>
                    )}
                </EnTete>

                {voitEquipe && <PointagesEquipe />}
                <MesPointages />
            </div>
        </AppShell>
    );
}
