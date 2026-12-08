/* NutriCare — service worker.
   Rules, in order of importance:
   1. The site itself is never served stale: every page load goes to the network
      first and only falls back to the cached copy when the phone is offline.
   2. Data is never cached: anything under /api/ or /functions/ goes straight to
      the network, so a patient never sees an old balance, an old plan or an old
      login state.
   3. Build files (/assets/...) carry a content hash in their name, so a cached
      copy can never be out of date: a new deploy produces new file names.
   4. A new deploy reaches installed copies on the next open, because the page
      load is fetched from the network before anything else.
   5. Only the app shell is stored under '/index.html'. A page with its own path
      (an article, for example) is stored under its own URL, so an offline
      reload of an article never replaces the cached shell. */

const CACHE = 'nutricare-shell-v3';
// Paths that render the single-page app. Everything else with a real path
// (like /diabetes-diet/) is a separate document and keeps its own cache entry.
const SHELL_PATHS = new Set(['/', '/index.html']);
const SHELL = ['/index.html', '/favicon.svg', '/favicon.ico', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.all(SHELL.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function put(cache, request, response) {
  try { await cache.put(request, response); } catch (error) { /* quota or opaque: ignore */ }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // fonts and anything else off-site
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/functions/')) return; // never cache data

  if (request.mode === 'navigate') {
    const isShell = SHELL_PATHS.has(url.pathname);
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        if (fresh && fresh.ok) {
          const cache = await caches.open(CACHE);
          await put(cache, isShell ? '/index.html' : request, fresh.clone());
        }
        return fresh;
      } catch (error) {
        // Offline: the page the visitor asked for first, then the app shell.
        const cached = (await caches.match(request)) || (await caches.match('/index.html'));
        return cached || Response.error();
      }
    })());
    return;
  }

  if (url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(request);
      if (hit) return hit;
      const fresh = await fetch(request);
      if (fresh && fresh.ok) await put(cache, request, fresh.clone());
      return fresh;
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request);
    if (hit) return hit;
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) await put(cache, request, fresh.clone());
      return fresh;
    } catch (error) {
      return Response.error();
    }
  })());
});
