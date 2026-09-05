import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import TaskForm from '../components/tasks/TaskForm';

export default function NouvelleTache() {
    const navigate = useNavigate();

    return (
        <AppShell>
            <div className="max-w-lg mx-auto py-10 px-8">
                <h1 className="font-display text-3xl font-semibold text-ink mb-8">Nouvelle tâche</h1>
                <TaskForm onCree={() => navigate('/taches')} />
            </div>
        </AppShell>
    );
}
