/* Laat de app meteen openen, ook zonder internet. De app komt uit de opslag; een nieuwe versie wordt op de
   achtergrond opgehaald en is er de volgende keer. V en FOTO worden ingevuld door versie.mjs. */
const V = '44d5c88a56', NAAM = 'borrl-app-' + V, FOTO = 'borrl-fotos-cfc8bbf60f';
const BASIS = ['./', ...['start.js', 'fotos/bronnen.js', 'fotos/maten.js', 'assortiment.js', 'config.js', 'kaart.js', 'app.js'].map(f => f + '?v=' + V), 'qr.svg', 'app.webmanifest', 'icoon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAAM).then(c => c.addAll(BASIS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('borrl-') && x != NAAM && x != FOTO).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method != 'GET' || u.origin != location.origin) return;
  const foto = u.pathname.endsWith('.webp') || u.pathname.includes('/lib/'); // de kaart wordt bewaard zodra hij een keer gebruikt is
  e.respondWith((async () => {
    const c = await caches.open(foto ? FOTO : NAAM), r = await c.match(e.request.mode == 'navigate' ? './' : e.request);
    if (r) return r;
    const n = await fetch(e.request);
    if (foto && n.ok) e.waitUntil(c.put(e.request, n.clone()));
    return n;
  })());
});
/* de app geeft door welke foto's er zijn, zodat ze ook zonder internet te zien zijn */
self.addEventListener('message', e => { if (Array.isArray(e.data?.fotos)) e.waitUntil((async () => {
  const c = await caches.open(FOTO), er = new Set((await c.keys()).map(r => r.url)), l = e.data.fotos.map(f => new URL(f, location).href).filter(f => f.startsWith(new URL('fotos/', location).href) && !er.has(f));
  while (l.length) await Promise.all(l.splice(0, 6).map(f => c.add(f).catch(() => {})));
})()) });
