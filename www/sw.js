/* File: www/sw.js
   Offline-Resilient Service Worker for THE BATTLE DEFENSE
   - Network-First for HTML / JS / JSON (always gets latest GitHub updates when online)
   - Cache-First + Silent Refresh for Tailwind, Fonts, Sprites, VFX & Audio */
const CACHE_NAME = 'tbd-offline-cache-v6';

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './logo.jpg',
  './vendor/tailwind.js',
  './data.js',
  './deck.js',
  './bag.js',
  './skin.js',
  './relic.js',
  './trait.js',
  './stats_reroll.js',
  './evo.js',
  './limit_break.js',
  './machine.js',
  './story.js',
  './challenge.js',
  './legend_stage.js',
  './stage.js',
  './summon.js',
  './shop.js',
  './game_index.js',
  './quest_code.js',
  './daily_reward.js',
  './battlepass.js',
  './battle.js',
  './battle_gimmicks_perf.js',
  './ui.js',
  './main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCodeRequest(url, req) {
  if (req.mode === 'navigate') return true;
  const path = url.pathname.toLowerCase();
  return path.endsWith('.html') || path.endsWith('.js') || path.endsWith('.json') || path.endsWith('/');
}

function isCacheableExternal(url) {
  return (
    url.hostname === 'cdn.tailwindcss.com' ||
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;

  if (!sameOrigin && !isCacheableExternal(url)) return;

  // 1. Network-First for HTML / JS / JSON so online players always receive the newest update
  if (sameOrigin && isCodeRequest(url, req)) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // 2. Cache-First + Silent Refresh for Tailwind CDN, Fonts, Sprites, VFX, Backgrounds & Audio
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});