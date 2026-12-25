import { defineConfig } from 'vite';
import { offline } from './tools/offline';

// `base: './'` keeps every asset URL relative, so dist/ runs from any folder:
// itch.io, GitHub Pages, or a desktop wrapper.
export default defineConfig({
  base: './',
  server: { port: 5173, strictPort: false },
  // One file on purpose. A page that was opened before an update can't ask for a piece that isn't there any more.
  build: { target: 'es2022', chunkSizeWarningLimit: 1000 },
  plugins: [offline()],
});
