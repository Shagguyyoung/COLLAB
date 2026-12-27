import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Ciel from './Ciel';
import { LayoutDashboard, ListTodo, Clock, Building2, Users, LogOut, QrCode } from 'lucide-react';

function initiales(nom) {
    return nom
        .split(' ')
        .map((mot) => mot[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

const NAV = [
    { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
    { to: '/taches', label: 'Tâches', icon: ListTodo },
    { to: '/temps', label: 'Suivi du temps', icon: Clock },
    { to: '/pointage', label: 'Pointage', icon: QrCode },
    { to: '/equipe', label: 'Équipe', icon: Users },
    { to: '/organisation', label: 'Organisation', icon: Building2 },

];

export default function AppShell({ children }) {
    const { user, logout } = useAuth();
    const location = useLocation();
   const PEUT_VOIR_ORGANISATION = user?.permissions.includes('taches.voir_toutes') || user?.permissions.includes('taches.voir_equipe');


    return (
        <div className="min-h-screen flex isolate">
            <Ciel />
            <aside className="verre w-60 shrink-0 flex flex-col">
                <div className="px-5 py-6">
                    <p className="text-xs font-mono uppercase tracking-widest text-muted">Suivi</p>
                    <p className="font-display text-xl font-semibold text-ink">Collaborateur</p>
                </div>

                <nav className="flex-1 px-3 space-y-1">
                    {NAV.filter((item) => !['/organisation', '/equipe'].includes(item.to) || PEUT_VOIR_ORGANISATION).map(({ to, label, icon: Icon }) => {
                        const actif = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
                        return (
                            <Link
                                key={to}
                                to={to}
                                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                                    actif
                                        ? 'bg-progress-soft text-progress'
                                        : 'text-muted hover:bg-ink/10 hover:text-ink'
                                }`}
                            >
                                <Icon size={17} strokeWidth={2} />
                                {label}
                            </Link>
                        );
                    })}
                </nav>

                {user && (
                    <div className="p-3 border-t border-ink/15">
                        <div className="flex items-center gap-3 px-2 py-2">
                            <div className="w-8 h-8 rounded-full bg-accent-soft text-accent flex items-center justify-center text-xs font-semibold shrink-0">
                                {initiales(user.name)}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-ink truncate">{user.name}</p>
                                <p className="text-xs text-muted capitalize">{user.role}</p>
                            </div>
                            <button
                                onClick={logout}
                                title="Déconnexion"
                                className="text-muted hover:text-danger transition-colors shrink-0"
                            >
                                <LogOut size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </aside>

            <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
    );
}