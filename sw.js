const CACHE = 'mahfazet-messi-v21';
// كل ملفات التطبيق متخزنة على الجهاز، فبيفتح من غير ما يستنى النت
const SHELL = [
  './',
  './index.html',
  './manifest.json?v=8',
  './wallet.png?v=8',
  './app.css?v=1',
  './icons.js?v=1',
  './fonts/cairo-arabic-400-normal.woff2',
  './fonts/cairo-arabic-600-normal.woff2',
  './fonts/cairo-arabic-700-normal.woff2',
  './fonts/cairo-arabic-800-normal.woff2',
  './fonts/cairo-arabic-900-normal.woff2',
  './fonts/cairo-latin-400-normal.woff2',
  './fonts/cairo-latin-600-normal.woff2',
  './fonts/cairo-latin-700-normal.woff2',
  './fonts/cairo-latin-800-normal.woff2',
  './fonts/cairo-latin-900-normal.woff2',
  './fonts/cairo-latin-ext-400-normal.woff2',
  './fonts/cairo-latin-ext-600-normal.woff2',
  './fonts/cairo-latin-ext-700-normal.woff2',
  './fonts/cairo-latin-ext-800-normal.woff2',
  './fonts/cairo-latin-ext-900-normal.woff2'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })))));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // افتح النسخة المتخزنة فوراً، وحدّثها من النت في الخلفية للمرة الجاية
    event.respondWith(caches.open(CACHE).then(async cache => {
      const cached = await cache.match('./index.html');
      const fresh = fetch(req, { cache: 'no-cache' }).then(response => {
        if (response.ok) cache.put('./index.html', response.clone());
        return response;
      }).catch(() => null);
      if (cached) { event.waitUntil(fresh); return cached; }
      return (await fresh) || Response.error();
    }));
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(req, copy)); }
    return response;
  })));
});
