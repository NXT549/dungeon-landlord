import { defineConfig } from 'vite';

// `base: './'` keeps every asset URL relative, so dist/ runs from any folder:
// itch.io, GitHub Pages, or a desktop wrapper.
export default defineConfig({
  base: './',
  server: { port: 5173, strictPort: false },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'phaser', test: /node_modules[\\/]phaser/ }],
        },
      },
    },
  },
});
