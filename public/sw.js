importScripts(
    'https://storage.googleapis.com/workbox-cdn/releases/7.3.0/workbox-sw.js'
);

// This is your Service Worker, you can put any of your custom Service Worker
// code in this file, above the `precacheAndRoute` line.

// When widget is installed/pinned, push initial state.
self.addEventListener('widgetinstall', (event) => {
    event.waitUntil(updateWidget(event));
});

// When widget is shown, update content to ensure it is up-to-date.
self.addEventListener('widgetresume', (event) => {
    event.waitUntil(updateWidget(event));
});

// When the user clicks an element with an associated Action.Execute,
// handle according to the 'verb' in event.action.
self.addEventListener('widgetclick', (event) => {
if (event.action == "updateName") {
    event.waitUntil(updateName(event));
}
});

// When the widget is uninstalled/unpinned, clean up any unnecessary
// periodic sync or widget-related state.
self.addEventListener('widgetuninstall', (event) => {});

const updateWidget = async (event) => {
// The widget definition represents the fields specified in the manifest.
    const widgetDefinition = event.widget.definition;

    // Fetch the template and data defined in the manifest to generate the payload.
    const payload = {
        template: JSON.stringify(await (await fetch(widgetDefinition.msAcTemplate)).json()),
        data: JSON.stringify(await (await fetch(widgetDefinition.data)).json()),
    };

    // Push payload to widget.
    await self.widgets.updateByInstanceId(event.instanceId, payload);
}

const updateName = async (event) => {
    const name = event.data.json().name;

    // The widget definition represents the fields specified in the manifest.
    const widgetDefinition = event.widget.definition;

    // Fetch the template and data defined in the manifest to generate the payload.
    const payload = {
        template: JSON.stringify(await (await fetch(widgetDefinition.msAcTemplate)).json()),
        data: JSON.stringify({name}),
    };

    // Push payload to widget.
    await self.widgets.updateByInstanceId(event.instanceId, payload);
}

// Cache name for videos
const VIDEO_CACHE = 'video-cache-v1';
const WATCHED_VIDEOS_DB = 'watched-videos-db';
const WATCHED_VIDEOS_STORE = 'watched-videos-store';

// Initialize IndexedDB for storing video metadata
const initDB = () => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(WATCHED_VIDEOS_DB, 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(WATCHED_VIDEOS_STORE)) {
                db.createObjectStore(WATCHED_VIDEOS_STORE, { keyPath: 'id' });
            }
        };
    });
};

// Cache video content
self.addEventListener('fetch', (event) => {
    if (event.request.url.includes('/videos/')) {
        event.respondWith(
            caches.open(VIDEO_CACHE).then((cache) => {
                return cache.match(event.request).then((response) => {
                    return response || fetch(event.request).then((networkResponse) => {
                        cache.put(event.request, networkResponse.clone());
                        // Store video metadata in IndexedDB
                        const videoId = event.request.url.split('/').pop();
                        storeVideoMetadata(videoId, event.request.url);
                        return networkResponse;
                    });
                });
            })
        );
    }
});

// Store video metadata in IndexedDB
const storeVideoMetadata = async (videoId, url) => {
    const db = await initDB();
    const transaction = db.transaction(WATCHED_VIDEOS_STORE, 'readwrite');
    const store = transaction.objectStore(WATCHED_VIDEOS_STORE);

    store.put({
        id: videoId,
        url: url,
        timestamp: Date.now()
    });
};

// Get watched videos
self.addEventListener('message', async (event) => {
    if (event.data.type === 'GET_WATCHED_VIDEOS') {
        const db = await initDB();
        const transaction = db.transaction(WATCHED_VIDEOS_STORE, 'readonly');
        const store = transaction.objectStore(WATCHED_VIDEOS_STORE);

        const videos = await new Promise((resolve) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
        });

        event.ports[0].postMessage({ videos });
    }
});

workbox.precaching.precacheAndRoute(self.__WB_MANIFEST || []);