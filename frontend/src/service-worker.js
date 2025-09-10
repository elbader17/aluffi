// frontend/src/service-worker.js
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installed');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activated');
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // This service worker does nothing but log for now
  console.log('Service Worker: Fetching', event.request.url);
});