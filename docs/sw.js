/* laat de app ook zonder internet openen: eerst het netwerk, anders de bewaarde versie; foto's meteen uit de opslag */
const NAAM = 'borrl-1', BASIS = ['./', 'start.js', 'qr.svg', 'app.js', 'config.js', 'assortiment.js', 'fotos/bronnen.js', 'app.webmanifest', 'icoon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAAM).then(c => c.addAll(BASIS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('borrl-') && x != NAAM).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  const haal = async () => { const r = await fetch(e.request); if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAAM).then(k => k.put(e.request, c))) } return r };
  e.respondWith(/\/fotos\/\d+\.js$/.test(u.pathname) ? caches.match(e.request).then(r => r || haal()) : haal().catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode == 'navigate' ? caches.match('./') : Response.error()))));
});
