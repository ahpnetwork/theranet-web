import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// React and Tailwind are only for the FM chart, which reuses the app's own screens.
// Styles go inside each page: during an update, a page can arrive before its separate style file and show unstyled.
export default defineConfig({ devToolbar: { enabled: false }, build: { inlineStylesheets: 'always' }, integrations: [react()], vite: { plugins: [tailwindcss()] } });
