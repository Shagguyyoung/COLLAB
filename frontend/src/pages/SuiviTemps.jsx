import { useState } from 'react';
import AppShell from '../components/layout/AppShell';
import EnTete from '../components/layout/EnTete';
import TimeEntryForm from '../components/time/TimeEntryForm';
import TimeEntryList from '../components/time/TimeEntryList';

export default function SuiviTemps() {
    const [rafraichir, setRafraichir] = useState(0);

    return (
        <AppShell>
            <div className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
                <EnTete titre="Suivi du temps" />

                <div className="verre p-6">
                    <TimeEntryForm onEnregistre={() => setRafraichir((n) => n + 1)} />
                </div>

                <section className="verre p-6">
                    <TimeEntryList rafraichir={rafraichir} />
                </section>
            </div>
        </AppShell>
    );
}