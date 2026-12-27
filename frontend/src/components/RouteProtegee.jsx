import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RouteProtegee({ children, permission, revenirApresLogin = false }) {
    const { user, chargement } = useAuth();
    const location = useLocation();

    if (chargement) {
        return <p className="text-center py-10 text-sm text-muted">Chargement...</p>;
    }

    if (!user) {
        const retour = revenirApresLogin ? location.pathname + location.search : undefined;
        return <Navigate to="/login" replace state={{ retour }} />;
    }

    if (permission && !permission.some((p) => user.permissions.includes(p))) {
        return <Navigate to="/" replace />;
    }

    return children;
}