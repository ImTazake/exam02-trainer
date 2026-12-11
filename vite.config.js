import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

/**
 * Writes sw.js (the service worker) with the list of files of this build, so the site and the
 * ~100 MB compiler are kept in the browser after the first visit and the site works offline.
 * The template is src/sw.template.js.
 */
function serviceWorker() {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['./', 'icon.svg', 'manifest.webmanifest', ...Object.keys(bundle).filter((f) => f !== 'sw.js')].sort();
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12);
      const source = readFileSync(new URL('./src/sw.template.js', import.meta.url), 'utf8')
        .replace('__VERSION__', version)
        .replace('__FILES__', JSON.stringify(files, null, 1));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

export default defineConfig({
  // Relative paths so the site works under any sub-path (e.g. GitHub Pages).
  base: './',
  // @yowasp/clang loads its .wasm files with new URL(..., import.meta.url);
  // pre-bundling would break those paths.
  optimizeDeps: { exclude: ['@yowasp/clang'] },
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4096 },
  plugins: [serviceWorker()],
});
