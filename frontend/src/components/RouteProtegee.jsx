import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RouteProtegee({ children, permission }) {
    const { user, chargement } = useAuth();

    if (chargement) {
        return <p className="text-center py-10 text-sm text-muted">Chargement...</p>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (permission && !permission.some((p) => user.permissions.includes(p))) {
        return <Navigate to="/" replace />;
    }

    return children;
}