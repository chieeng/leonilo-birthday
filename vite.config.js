import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative paths let the site work from a GitHub Pages sub-folder.
export default defineConfig({ base: './', plugins: [react()] });
