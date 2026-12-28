/* Made by tools/build.js. Keeps every file on the phone, so the app works with no internet. */
const CACHE = 'zim-highway-code-04383788c3';
const FILES = ["./","css/app.css","css/notes.css","fonts/overpass-latin-400-normal.woff2","fonts/overpass-latin-700-normal.woff2","fonts/overpass-latin-900-normal.woff2","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/icon.svg","js/app.js","js/data/course.js","js/data/extra.js","js/data/papers.js","js/data/questions.js","js/gomo.js","js/icons.js","js/junction.js","js/labs/decide.js","js/labs/drive.js","js/labs/hands-on.js","js/quiz.js","js/signs.js","js/store.js","index.html","notes.html","manifest.webmanifest"];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('zim-highway-code-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)));
});
