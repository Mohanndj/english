// Opens from the saved copy at once, offline too; a newer copy is fetched behind it and shows on the next opening.
// This site also serves two other apps («الوعي الشخصي», «مساعد المعلم»): only caches named english- are ours. The first of them
// clears caches it does not know when it updates, so every opening online saves any missing file again.
const CACHE = 'english-v1';
const ASSETS = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/andika-400.woff2', 'fonts/andika-700.woff2', 'fonts/aref-ruqaa-700.woff2', 'fonts/noto-naskh-arabic-400.woff2', 'fonts/noto-naskh-arabic-700.woff2'];
const PAGE = new URL('./', self.location).href;
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('english-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
async function refresh() {
  const c = await caches.open(CACHE);
  const r = await fetch(PAGE, { cache: 'no-cache' }).catch(() => null);
  if (r && r.ok) await c.put(PAGE, r);
  await Promise.all(ASSETS.slice(1).map(async (a) => { if (!(await c.match(a))) await c.add(a).catch(() => {}); }));
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(PAGE)) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then((c) => c.match(PAGE)).then((r) => r || fetch(e.request)));
    e.waitUntil(refresh());
  } else e.respondWith(caches.open(CACHE).then((c) => c.match(e.request)).then((r) => r || fetch(e.request)));
});
