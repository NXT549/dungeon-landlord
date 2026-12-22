import { defineConfig } from 'vite';
import { offline } from './tools/web/plugin.ts';

// `base: './'` keeps every asset URL relative, so dist/ runs from any folder:
// itch.io, GitHub Pages, or a desktop wrapper.
export default defineConfig({
  base: './',
  plugins: [offline()],
  server: { port: 5173, strictPort: false },
  build: { target: 'es2022' },
});
