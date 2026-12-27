import axios from 'axios';

// L'URL de ton backend Laravel (sans /api à la fin, on l'ajoute ici).
// Vide = même adresse que le front (voir .env.reseau).
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

const api = axios.create({
    baseURL: `${BASE_URL}/api`,
    withCredentials: true, // indispensable pour que Sanctum reconnaisse la session
    withXSRFToken: true,   // axios lit le cookie XSRF-TOKEN et l'ajoute en en-tête
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'application/json',
    },
});

/**
 * Sanctum exige d'appeler cette route une fois avant tout login,
 * pour recevoir le cookie CSRF nécessaire aux requêtes suivantes.
 */
export async function initCsrf() {
    await axios.get(`${BASE_URL}/sanctum/csrf-cookie`, { withCredentials: true });
}

export default api;
