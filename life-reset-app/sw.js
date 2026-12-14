const CACHE_NAME = 'life-reset-v14';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets-v2/hero-night-city.jpg',
  './assets-v2/character-male.jpg',
  './assets-v2/character-female.jpg',
  './assets-v2/quest-running.jpg',
  './assets-v2/quest-pushup.jpg',
  './assets-v2/quest-reading.jpg',
  './assets-v2/quest-wake-water.jpg',
  './assets-v2/quest-meditation.jpg',
  './assets-v2/quest-focus-study.jpg',
  './assets-v2/workout-hero.jpg',
  './assets-v2/workout.jpg',
  './assets-v2/meditation.jpg',
  './assets-v2/season-badge.jpg',
  './assets-v2/rating-side-character.jpg',
  './assets-v2/insight-rogue-hero.jpg',
  './assets-v2/profile-avatar-male.jpg',
  './assets-v2/profile-avatar-female.jpg',
  './assets-v2/boss.jpg',
  './assets-v2/boss-void.jpg',
  './assets-v2/character-evolution.jpg',
  './assets-v2/sleep-night.jpg',
  './assets-v2/season-gold.jpg',
  './assets-v2/quest-confidence.jpg',
  './assets-v2/achievement-boss-sword.jpg',
  './assets-v2/achievement-season-trophy.jpg',
  './assets-v2/achievement-sunrise.jpg',
  './assets-v2/achievement-wisdom-book.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('./');
    })
  );
});
