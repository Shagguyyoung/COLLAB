import { useNavigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import EnTete from '../components/layout/EnTete';
import TaskForm from '../components/tasks/TaskForm';

export default function NouvelleTache() {
    const navigate = useNavigate();

    return (
        <AppShell>
            <div className="max-w-xl mx-auto p-6 md:p-10 space-y-6">
                <EnTete titre="Nouvelle tâche" />
                <TaskForm onCree={() => navigate('/taches')} />
            </div>
        </AppShell>
    );
}
