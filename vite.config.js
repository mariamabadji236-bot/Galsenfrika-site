import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react()],
    // « / » pour un nom de domaine. Mettre VITE_BASE=./ pour un hébergement dans un sous-dossier.
    base: env.VITE_BASE || '/',
  };
});
