import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import EnTete from '../components/layout/EnTete';
import TaskList from '../components/tasks/TaskList';

export default function Taches() {
    return (
        <AppShell>
            <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-6">
                <EnTete titre="Tâches">
                    <Link
                        to="/taches/creer"
                        className="flex items-center gap-1.5 text-sm font-medium bg-ink text-white px-4 py-2.5 rounded-md hover:bg-ink/90 transition-colors"
                    >
                        <Plus size={16} />
                        Nouvelle tâche
                    </Link>
                </EnTete>

                <section className="verre p-6">
                    <TaskList />
                </section>
            </div>
        </AppShell>
    );
}
