// ============================================================================
// Service Worker — Network-First 策略（線上永遠優先取得最新版，離線才退回快取）
// ============================================================================

const CACHE_NAME = 'cloud-pup-v8';
const ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/css/style.css',
  '/assets/pets/bichon.jpg',
  '/assets/pets/white-bunny.jpg',
  '/assets/pets/lop-bunny.jpg',
  '/assets/pets/hamster.jpg',
  '/assets/pets/lamb.jpg',
  '/assets/pets/corgi.jpg',
  '/assets/pets/golden.jpg',
  '/assets/pets/ragdoll.jpg',
  '/assets/pets/orange-cat.jpg',
  '/js/state.js',
  '/js/avatar.js',
  '/js/badges.js',
  '/js/curriculum-math.js',
  '/js/curriculum-chinese.js',
  '/js/curriculum-science.js',
  '/js/curriculum-social.js',
  '/js/canvas-engine.js',
  '/js/ai-client.js',
  '/js/gdrive.js',
  '/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-First：有網路時永遠先抓最新檔案，避免看到舊版快取；離線時才讀快取
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/') || event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
