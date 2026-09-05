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
    }, []);

    async function login(email, password) {
        await initCsrf();
        const { data } = await api.post('/login', { email, password });
        setUser(data.user);
    }

    async function logout() {
        await api.post('/logout');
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
