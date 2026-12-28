// Ouvre l'appli sans internet, et relit les sons gardés sur l'appareil.
const VERSION = 'fc5ee96e341e',
  CACHE = 'appli-de-vie-' + VERSION,
  FICHIERS = ["./", "ajouter.js", "app.js", "cours.js", "decor.js", "duree.js", "ecrans.js", "grand.woff2", "icones.js", "image.js", "jour.js", "logique.js", "pages.js", "photo.js", "plan.js", "recevoir.js", "stockage.js", "style.css", "terminees.js", "texte.woff2", "titre.woff2", "vocal-tache.js", "voix.js", "installe.js", "ia.js", "ia-claude.js", "manifest.webmanifest", "icone-192.png", "google.js", "config-google.js"];
self.addEventListener('install', e =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);
// Le domaine est partagé avec d'autres applis : on n'efface que nos anciens caches.
self.addEventListener('activate', e =>
  e.waitUntil(
    caches
      .keys()
      .then(l => Promise.all(l.filter(n => n.startsWith('appli-de-vie-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim()),
  ),
);
const lireSon = id =>
  new Promise((ok, non) => {
    const r = indexedDB.open('appli-de-vie-sons', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sons');
    r.onerror = () => non(r.error);
    r.onsuccess = () => {
      const b = r.result,
        q = b.transaction('sons').objectStore('sons').get(id);
      q.onsuccess = () => {
        b.close();
        ok(q.result);
      };
      q.onerror = () => {
        b.close();
        non(q.error);
      };
    };
  });
async function son(req, id) {
  const b = await lireSon(id).catch(() => null);
  if (!b) return new Response('', { status: 404 });
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''),
    base = { 'content-type': b.type, 'accept-ranges': 'bytes' };
  if (!m) return new Response(b, { headers: { ...base, 'content-length': b.size } });
  const d = +m[1],
    f = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (d > f) return new Response('', { status: 416, headers: { 'content-range': `bytes */${b.size}` } });
  return new Response(b.slice(d, f + 1, b.type), {
    status: 206,
    headers: { ...base, 'content-length': f - d + 1, 'content-range': `bytes ${d}-${f}/${b.size}` },
  });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const s = /^\/_blob\/([\w-]{8,64})$/.exec(u.pathname);
  if (s) return e.respondWith(son(e.request, s[1]));
  if (!u.href.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(CACHE)
      .then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
      .then(r => r || fetch(e.request)),
  );
});
