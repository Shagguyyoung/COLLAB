import { useState } from 'react';
import AppShell from '../components/layout/AppShell';
import TimeEntryForm from '../components/time/TimeEntryForm';
import TimeEntryList from '../components/time/TimeEntryList';

export default function SuiviTemps() {
    const [rafraichir, setRafraichir] = useState(0);

    return (
        <AppShell>
            <div className="max-w-3xl mx-auto py-10 px-8">
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Suivi du temps</h1>

                <div className="bg-white border border-border rounded-xl p-6 mb-6">
                    <TimeEntryForm onEnregistre={() => setRafraichir((n) => n + 1)} />
                </div>

                <TimeEntryList rafraichir={rafraichir} />
            </div>
        </AppShell>
    );
}