import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar no GitHub Pages em qualquer subpasta
// (ex.: usuario.github.io/Plano-de-Negocio-CEDUP) ou em domínio próprio.
export default defineConfig({
  plugins: [react()],
  base: './',
});
