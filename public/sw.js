const CACHE_NAME = 'streamflow-v1';
const ASSETS = [
    '/',
    '/index.html',
    '/css/styles.css',
    '/js/main.js',
    '/js/modules/Player.js',
    '/js/modules/UIController.js',
    '/js/modules/BufferManager.js',
    '/js/modules/MediaEngine.js',
    '/js/modules/PlaylistManager.js',
    '/js/modules/SettingsManager.js',
    '/js/modules/KeyboardShortcuts.js',
    '/js/modules/Utils.js',
    'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@300;400;500;600;700&display=swap'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        })
    );
});

self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});
