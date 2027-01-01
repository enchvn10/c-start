/* C·START 离线缓存：网络优先，断网时回退缓存；判题接口永远走网络 */
/* 每次发版请把这个版本号一起改掉（例如日期），否则老用户离线时会继续用旧缓存 */
const VERSION = '2027-01-02-nopin';
const CACHE = 'cstart-' + VERSION;
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/style.css',
  './assets/css/cram.css',
  './assets/js/data-meta.js',
  './assets/js/data-knowledge.js',
  './assets/js/data-exercises.js',
  './assets/js/data-cram.js',
  './assets/js/ui.js',
  './assets/js/diagnose.js',
  './assets/js/app.js',
  './assets/img/icon.svg',
  './assets/img/icon.ico',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin !== location.origin) return;
  if (url.pathname.indexOf('/api/') >= 0) return;

  event.respondWith(
    fetch(event.request).then(function (res) {
      if (res && res.status === 200 && res.type !== 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(event.request).then(function (hit) {
        if (hit) return hit;
        return caches.match('./index.html');
      });
    })
  );
});
