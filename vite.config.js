import { defineConfig } from 'vite';

export default defineConfig({
  // @yowasp/clang loads its .wasm files with new URL(..., import.meta.url);
  // pre-bundling would break those paths.
  optimizeDeps: { exclude: ['@yowasp/clang'] },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4096 },
});
