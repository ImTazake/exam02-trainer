import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so the site works under any sub-path (e.g. GitHub Pages).
  base: './',
  // @yowasp/clang loads its .wasm files with new URL(..., import.meta.url);
  // pre-bundling would break those paths.
  optimizeDeps: { exclude: ['@yowasp/clang'] },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4096 },
});
