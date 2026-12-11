const CACHE = 'unipath-public-v2';
const PHOTOS = 'unipath-public-v2-photos';
const OFFLINE = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, '/favicon.svg', '/unipath-shell.js'])));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((key) => key.startsWith('unipath-public-') && key !== CACHE && key !== PHOTOS).map((key) => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
    return;
  }
  const catalog = url.pathname === '/api/catalog' && !url.search;
  const photo = url.pathname.startsWith('/api/campus-media/') || url.pathname.startsWith('/media/universities/');
  const staticAsset = url.pathname.startsWith('/_next/static/') || url.pathname === '/unipath-shell.js';
  if (!catalog && !staticAsset && !photo) return;
  if (photo) {
    event.respondWith((async () => {
      const photos = await caches.open(PHOTOS);
      try {
        const response = await fetch(request);
        if (response.ok) {
          await photos.put(request, response.clone());
          const keys = await photos.keys();
          if (keys.length > 48) await photos.delete(keys[0]);
        } else if (response.status === 404 || response.status === 410) await photos.delete(request);
        return response;
      } catch {
        return (await photos.match(request)) ?? new Response(null, { status: 503 });
      }
    })());
    return;
  }
  const network = async () => {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  };
  if (catalog) {
    event.respondWith(network().then(async (response) =>
      response.ok ? response : (await caches.match(request)) ?? response
    ).catch(async () => (await caches.match(request)) ?? new Response(null, { status: 503 })));
  } else {
    event.respondWith(caches.match(request).then((response) => response ?? network()));
  }
});
