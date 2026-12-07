import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is the folder the site is served from.
// Local (npm start): '/'. GitHub Pages: '/prod-desk/' (set by .github/workflows/pages.yml).
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  plugins: [react()],
  base,
  build: { outDir: 'dist', chunkSizeWarningLimit: 1500 },
});
