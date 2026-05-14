const CACHE_NAME = 'salaat-times-v1';

// Add the core local assets here
const LOCAL_ASSETS = [
    './',
    './index.html',
    './html/compass.html',
    './html/day.html',
    './html/map.html',
    './html/month.html',
    './css/styleCompass.css',
    './css/styleDay.css',
    './css/styleHome.css',
    './css/styleMap.css',
    './css/styleMonth.css',
    './js/compass.js',
    './js/mosques.js',
    './js/PrayTimes.js',
    './js/scriptDay.js',
    './js/scriptHome.js',
    './js/scriptMap.js',
    './js/scriptMonth.js',
    './images/arrow.png',
    './images/arrow2.png',
    './images/kaaba.png',
    './images/kaaba2.png',
    './images/logo.png',
    './images/main_logo.png',
    './images/main_logo_dark.png',
    './images/menu.png',
    './images/menu1.png',
    './manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Opened cache');
                // Use addAll for the essential local files
                return cache.addAll(LOCAL_ASSETS);
            })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', event => {
    // Implement Stale-While-Revalidate for CDNs and external scripts (like Leaflet)
    // For local files, try Cache First, falling back to Network.
    
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // Return cache hit if found
                if (response) {
                    return response;
                }
                
                // Otherwise fetch from network
                return fetch(event.request).then(
                    function(networkResponse) {
                        // Check if we received a valid response
                        if(!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
                            if (event.request.url.includes('unpkg.com') || event.request.url.includes('cdnjs.cloudflare.com')) {
                                // For CDNs, cache them dynamically as they are requested
                                let responseToCache = networkResponse.clone();
                                caches.open(CACHE_NAME).then(function(cache) {
                                    cache.put(event.request, responseToCache);
                                });
                            }
                            return networkResponse;
                        }

                        // Clone the response and cache it
                        let responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME)
                            .then(function(cache) {
                                cache.put(event.request, responseToCache);
                            });

                        return networkResponse;
                    }
                ).catch(() => {
                    // If network fails (offline) and not in cache, just ignore/fail gracefully
                    // The app will function without external maps.
                });
            })
    );
});
