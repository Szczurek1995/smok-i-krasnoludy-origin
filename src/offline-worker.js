/* global offlineFiles, offlineVersion */
const scope = new URL(self.registration.scope);
const cachePrefix = `dragon-dwarves:${encodeURIComponent(scope.href)}:`;
const cacheName = cachePrefix + offlineVersion;
const index = new URL('index.html', scope);
const rulebook = new URL('rulebook/', scope).href;
const files = offlineFiles.map(file => new URL(file, scope).href);
const gameFiles = files.filter(url => !url.startsWith(rulebook));
const rulebookFiles = new Set(files.filter(url => url.startsWith(rulebook)));

let operations = Promise.resolve();

function serialize(operation) {
    const next = operations.then(operation);
    operations = next.catch(() => {});
    return next;
}

async function gameCaches() {
    return (await caches.keys()).filter(name => name.startsWith(cachePrefix));
}

async function savedCache() {
    if (await caches.match(index.href, { cacheName })) return cacheName;
    for (const name of await gameCaches()) {
        if (await caches.match(index.href, { cacheName: name })) return name;
    }
    return null;
}

async function download() {
    if (await caches.match(index.href, { cacheName })) return;
    const cache = await caches.open(cacheName);
    try {
        await cache.addAll(gameFiles.map(url => new Request(url, { cache: 'reload' })));
    } catch (error) {
        await caches.delete(cacheName);
        throw error;
    }
    const old = (await gameCaches()).filter(name => name !== cacheName);
    await Promise.all(old.map(name => caches.delete(name)));
}

async function activate() {
    if (await savedCache()) {
        // Keep the previous offline copy if the connection drops during an update.
        await download().catch(() => {});
    }
    await self.clients.claim();
}

async function manage(command) {
    if (command === 'download') await download();
    if (command === 'remove') {
        await Promise.all((await gameCaches()).map(name => caches.delete(name)));
    }
    const saved = await savedCache();
    if (!saved) return 'missing';
    return saved === cacheName ? 'ready' : 'update';
}

async function serve(url, request, navigation) {
    const saved = await savedCache();
    const cached = saved && await caches.match(url, { cacheName: saved });
    if (cached && (!navigation || saved === cacheName)) return cached;

    try {
        const response = await fetch(request);
        if (cached && !response.ok) return cached;
        if (saved === cacheName && rulebookFiles.has(url) && response.status === 200) {
            await serialize(async () => {
                if (!await caches.match(index.href, { cacheName })) return;
                const cache = await caches.open(cacheName);
                await cache.put(url, response.clone());
            }).catch(() => {});
        }
        return response;
    } catch (error) {
        if (cached) return cached;
        throw error;
    }
}

self.addEventListener('activate', event => event.waitUntil(activate()));
self.addEventListener('message', event => {
    const port = event.ports[0];
    const command = event.data?.offline;
    if (!port || !['status', 'download', 'remove'].includes(command)) return;
    event.waitUntil(serialize(() => manage(command))
        .then(status => port.postMessage({ status }), error => port.postMessage({ error: error.message })));
});
self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(scope.href)) return;
    const url = new URL(request.url);
    const navigation = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === index.pathname);
    if (request.mode === 'navigate' && !navigation) return;
    event.respondWith(serve(navigation ? index.href : url.href, request, navigation));
});
