import { createContext, useContext, useEffect, useState } from 'react';
import api, { initCsrf } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [chargement, setChargement] = useState(true);

    useEffect(() => {
        api.get('/user')
            .then(({ data }) => setUser(data.user))
            .catch(() => setUser(null))
            .finally(() => setChargement(false));

        // Session expirée ou compte désactivé : retour à la page de connexion
        const intercepteur = api.interceptors.response.use(undefined, (err) => {
            if (err.response?.status === 401) setUser(null);
            return Promise.reject(err);
        });
        return () => api.interceptors.response.eject(intercepteur);
    }, []);

    async function login(email, password, remember = false) {
        await initCsrf();
        const { data } = await api.post('/login', { email, password, remember });
        setUser(data.user);
    }

    async function logout() {
        try {
            await api.post('/logout');
        } catch (err) {
            // 401 : la session est déjà fermée côté serveur
            if (err.response?.status !== 401) throw err;
        }
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, chargement, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth doit être utilisé à l\'intérieur de <AuthProvider>');
    }
    return context;
}
