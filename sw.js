// Open from the saved copy straight away, then fetch any update for next time
const CACHE = 'jwa-expenses-v2';
const FILES = ['./', 'index.html', 'watermark.png', 'icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('jwa-expenses-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const page = url.origin + url.pathname;
  const saved = caches.open(CACHE).then(c => c.match(page));
  const update = fetch(page, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(page, res.clone());
    return res;
  });
  e.waitUntil(update.catch(() => {}));
  e.respondWith(saved.then(hit => hit || update));
});
