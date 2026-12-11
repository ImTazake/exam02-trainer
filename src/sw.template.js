// Service worker (generated into sw.js at build time by vite.config.js).
// - The files in assets/ have a hash in their name, so they never change: cache first.
// - The page itself (index.html) is fetched from the network first, so a new version shows up
//   right away; the cached copy is used when offline.
// - After a new deploy, files that are no longer part of the site are removed from the cache.
const VERSION = '__VERSION__';
const FILES = __FILES__;
const CACHE = 'exam02-trainer';
const BIG = /\.(wasm|tar)$/;

const scope = self.registration.scope;
const url = (f) => new URL(f, scope).href;
const PAGE = url('./');
const KEEP = new Set(FILES.map(url));

self.addEventListener('install', (event) => {
  self.skipWaiting();
  // The small files right away; the big compiler files are cached as the page loads them.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.filter((f) => !BIG.test(f)).map(url))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const req of await cache.keys()) if (!KEEP.has(req.url)) await cache.delete(req);
    await self.clients.claim();
    // On the first visit the compiler was downloaded before this worker existed: copy it into the
    // cache now (normally straight from the browser's HTTP cache, so no second download).
    for (const f of FILES.filter((x) => BIG.test(x))) {
      if (saving.has(url(f)) || (await cache.match(url(f)))) continue;
      try {
        const res = await fetch(url(f), { cache: 'force-cache' });
        if (res.ok) await save(cache, url(f), res);
      } catch { /* offline: try again next time */ }
    }
  })());
});

const saving = new Map(); // url -> promise, so the same big file is not saved twice at once

async function save(cache, key, res) {
  if (saving.has(key)) return;
  const p = cache.put(key, res).catch(() => {}).finally(() => saving.delete(key));
  saving.set(key, p);
  await p;
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request.url);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) save(cache, request.url, res.clone());
  return res;
}

async function networkFirst() {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(PAGE, { cache: 'no-cache' });
    if (res.ok) cache.put(PAGE, res.clone());
    return res;
  } catch {
    return (await cache.match(PAGE)) ?? Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate' || request.url === PAGE || request.url === url('index.html')) {
    event.respondWith(networkFirst());
  } else if (KEEP.has(request.url)) {
    event.respondWith(cacheFirst(request));
  }
});

self.addEventListener('message', (event) => {
  if (event.data === 'version') event.source?.postMessage({ version: VERSION });
});
