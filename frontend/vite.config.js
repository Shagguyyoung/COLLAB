import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// En mode réseau, Vite relaie l'API : les cookies deviennent propres à
// l'adresse utilisée (IP de l'ordinateur) au lieu d'être limités à localhost.
const versLaravel = { target: 'http://127.0.0.1:8000', cookieDomainRewrite: '' };

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  server: mode === 'reseau'
    ? { host: true, port: 5173, strictPort: true, proxy: { '/api': versLaravel, '/sanctum': versLaravel } }
    : {},
}));