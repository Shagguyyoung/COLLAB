import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../components/layout/AppShell';
import TaskList from '../components/tasks/TaskList';

export default function Taches() {
    return (
        <AppShell>
            <div className="max-w-4xl mx-auto py-10 px-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="font-display text-3xl font-semibold text-ink">Tâches</h1>
                    <Link
                        to="/taches/creer"
                        className="flex items-center gap-1.5 text-sm font-medium bg-ink text-white px-4 py-2.5 rounded-md hover:bg-ink/90 transition-colors"
                    >
                        <Plus size={16} />
                        Nouvelle tâche
                    </Link>
                </div>

                <TaskList />
            </div>
        </AppShell>
    );
}
