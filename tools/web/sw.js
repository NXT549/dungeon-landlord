// The service worker: keeps a copy of the game so it opens without a connection. The build (plugin.ts) fills
// in the two values below and writes the result to dist/sw.js. Saves are in localStorage, which this can't reach.
//
// Being stuck on an old build is the thing to avoid, so the page itself always comes from the network when
// there is one, and brings its own scripts, whose names change with their contents. The copy is only for when
// the network fails or dawdles. A copy is a whole build, kept or thrown away together, never a mixture.
const VERSION = /*VERSION*/ null;
const FILES = /*FILES*/ null;
const PAGE = './';
/** How long to wait for the network before opening the copy instead. */
const PATIENCE_MS = 3000;

// Other games can share this address, and even this worker's name, so say whose copy it is.
const OURS = `dungeon-landlord:${self.registration.scope}:`;
const CACHE = OURS + VERSION;
const at = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        FILES.map(async (path) => {
          // The version in the address gets past any copy a host is still holding from the last build.
          const response = await fetch(`${at(path)}?v=${VERSION}`, { cache: 'reload' });
          if (!response.ok || response.redirected) throw new Error(`Couldn't fetch ${path}`);
          await cache.put(at(path), response);
        }),
      );
      // The page that's open already has everything it needs, so there's no reason to wait for it to close.
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith(OURS) && name !== CACHE).map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

async function openPage(request) {
  const cache = await caches.open(CACHE);
  const copy = await cache.match(at(PAGE));
  const late = new AbortController();
  const timer = copy && setTimeout(() => late.abort(), PATIENCE_MS);
  try {
    const response = await fetch(request.url, { cache: 'no-cache', signal: late.signal });
    if (response.ok && !response.redirected) {
      // Read it all before the time runs out: a connection can die halfway through a page.
      const body = await response.blob();
      return new Response(body, { status: 200, headers: response.headers });
    }
    return copy ?? response;
  } catch (error) {
    if (copy) return copy;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function openFile(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const path = url.origin + url.pathname;
  if (path === at(PAGE) || path === at('index.html')) {
    if (request.mode === 'navigate') e.respondWith(openPage(request));
  } else if (FILES.some((file) => at(file) === path)) e.respondWith(openFile(request));
});
