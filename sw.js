const CACHE_NAME = 'weight-tracker-v3';
const urlsToCache = [
    './',
    './index.html',
    './styles.css',
    './app.js',
    './manifest.json',
    './icon.svg',
    './icon.png',
    'https://cdn.jsdelivr.net/npm/chart.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
            .catch(err => console.log('Cache install failed:', err))
    );
    self.skipWaiting();
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(name => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', event => {
    const request = event.request;

    // Only handle HTTP(S) GET requests (never intercept file:// or extension schemes)
    if (request.method !== 'GET') return;
    if (!request.url.startsWith('http://') && !request.url.startsWith('https://')) return;

    event.respondWith(
        caches.match(request).then(cachedResponse => {
            // Stale-while-revalidate: serve cached copy instantly,
            // then refresh the cache in the background when online.
            const networkPromise = fetch(request)
                .then(response => {
                    if (response && response.status === 200) {
                        const clone = response.clone();
                        caches.open(CACHE_NAME).then(cache => cache.put(request, clone));
                    }
                    return response;
                })
                .catch(() => {
                    // Network failed: fall back to cached index.html for navigation
                    if (request.mode === 'navigate') {
                        return caches.match('./index.html').then(res => res || Response.error());
                    }
                    return cachedResponse || Response.error();
                });

            return cachedResponse || networkPromise;
        })
    );
});
