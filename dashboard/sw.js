const CACHE_NAME = 'sales-system-v1';
const RUNTIME_CACHE = 'sales-system-runtime-v1';

// ✅ Kurasa za msingi (cache offline)
const urlsToCache = [
    '/dashboard/login.html',
    '/dashboard/index.html',
    '/dashboard/agent_dashboard.html',
    '/dashboard/shop_dashboard.html',
    '/dashboard/shared.css',
    '/dashboard/shared.js',
    '/dashboard/manifest.json'
];

// ✅ Sakinisha service worker na cache kurasa za msingi
self.addEventListener('install', event => {
    console.log('[SW] Installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[SW] Caching app shell');
                return cache.addAll(urlsToCache);
            })
            .then(() => self.skipWaiting())
    );
});

// ✅ Activate — futa cache ya zamani
self.addEventListener('activate', event => {
    console.log('[SW] Activating...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
                        console.log('[SW] Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// ✅ Fetch — cache first, kisha network
self.addEventListener('fetch', event => {
    // Ruka API requests (zitumike network)
    if (event.request.url.includes('/users/') || 
        event.request.url.includes('/sales/') || 
        event.request.url.includes('/agent/') || 
        event.request.url.includes('/reports/')) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request).then(response => {
                // Cache responses mpya
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseClone = response.clone();
                    caches.open(RUNTIME_CACHE).then(cache => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            }).catch(() => {
                // Kama network inashindwa, rudisha offline page
                if (event.request.mode === 'navigate') {
                    return caches.match('/dashboard/login.html');
                }
            });
        })
    );
});

// ✅ Notification click
self.addEventListener('notificationclick', event => {
    event.notification.close();
    event.waitUntil(
        clients.openWindow(event.notification.data.url || '/dashboard/')
    );
});