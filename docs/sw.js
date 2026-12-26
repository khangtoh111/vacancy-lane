/* keeps the whole game on the phone; a new build has a new name, so the browser fetches it in the background */
const V = 'vacancy-lane-0.12.1-bd2c7a78', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('vacancy-lane-') && n != V).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data == 'go') skipWaiting(); });
addEventListener('fetch', e => { const r = e.request, u = new URL(r.url); if (r.method != 'GET' || u.origin != location.origin) return; if (r.mode == 'navigate') { const root = new URL('./', location).pathname; if (u.pathname == root || u.pathname == root + 'index.html') e.respondWith(caches.open(V).then(c => c.match('./')).then(q => q || fetch(r))); return; } e.respondWith(caches.open(V).then(c => c.match(r, { ignoreSearch: true })).then(q => q || fetch(r))); });
