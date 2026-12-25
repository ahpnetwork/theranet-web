import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// React and Tailwind are only for the FM chart, which reuses the app's own screens.
export default defineConfig({ devToolbar: { enabled: false }, integrations: [react()], vite: { plugins: [tailwindcss()] } });
