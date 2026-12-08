import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Served from the root of the custom domain (northeastalmanac.com).
export default defineConfig(() => ({
  base: '/',
  plugins: [react()],
  build: {
    // MapLibre's own chunk is ~1 MB (285 kB gzip). It's lazy-loaded by the Map
    // view only (src/lib/basemap.js), so it doesn't cost the first page load.
    chunkSizeWarningLimit: 1100,
  },
}));
