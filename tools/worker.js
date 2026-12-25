/**
 * Keeps one whole edition of the game on the player's device, so that it opens without the internet. The build fills in which files that
 * is, and a name that no other edition has (tools/offline.ts).
 *
 * Nobody can be left with an old edition by this. The page always comes from the internet when there's any to be had, and it asks for
 * everything else by a name that changes with what's in it. What's kept is only for when there's no answer.
 *
 * It can't be taken away by deleting it: browsers go on with the one they've got. To be rid of it, publish one that says
 * `self.registration.unregister()` and throws its copies away.
 */
const EDITION = /*EDITION*/ '';
/** Everything but the page, from the folder this is in. */
const FILES = /*FILES*/ [];

/** Other games may have an address on the same site, and copies of their own. */
const OURS = 'freehold-';
/** How long to wait for an answer before making do with what's here. */
const PATIENCE_MS = 3000;

const home = new URL('./', self.location.href);
const box = () => caches.open(OURS + EDITION);

/** Gets in one of everything, or nothing at all. The page has to go with the rest, and a server may be a few minutes behind with it. */
async function stockUp() {
  const answer = await fetch(home.href, { cache: 'no-cache' });
  const page = await answer.text();
  if (!answer.ok || !FILES.every((file) => file.endsWith('.woff2') || page.includes(file))) throw new Error('That page is from another edition.');
  const copies = await box();
  await copies.addAll(FILES.map((file) => new URL(file, home).href));
  await copies.put(home.href, new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  await self.skipWaiting();
}

/** A page that's already open has everything it needs, so nobody has to wait for it to be closed. */
async function takeOver() {
  const old = (await caches.keys()).filter((name) => name.startsWith(OURS) && name !== OURS + EDITION);
  await Promise.all(old.map((name) => caches.delete(name)));
  await self.clients.claim();
}

/** The page as it is today, if anybody answers in good time, and otherwise as it was. */
async function page(request) {
  const copy = await (await box()).match(home.href);
  if (!copy) return fetch(request);
  const live = fetch(request.url, { cache: 'no-cache', redirect: 'manual' }).then((answer) => (answer.ok || answer.type === 'opaqueredirect' ? answer : copy));
  return Promise.race([live.catch(() => copy), new Promise((done) => setTimeout(done, PATIENCE_MS, copy))]);
}

const kept = async (request) => (await (await box()).match(request.url)) ?? fetch(request);

self.addEventListener('install', (event) => event.waitUntil(stockUp()));
self.addEventListener('activate', (event) => event.waitUntil(takeOver()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== 'GET' || origin !== home.origin || !pathname.startsWith(home.pathname)) return;
  const file = pathname.slice(home.pathname.length);
  if (request.mode === 'navigate' && (file === '' || file === 'index.html')) event.respondWith(page(request));
  else if (FILES.includes(file)) event.respondWith(kept(request));
});
