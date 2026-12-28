/* Lets Mhob open without internet. The network always comes first for pages and recipes, so nobody is stuck on an
   old version. Accounts, sign-in, admin and suggestions are never stored. */
const SHELL = 'mhob-shell-1'; // The page itself with its scripts, styles, fonts and pictures.
const DATA = 'mhob-data-1'; // Recipes and lists that were opened on this device.
const KEEP = 200;
const PUBLIC_DATA = /^\/api\/(foods|categories|ingredients|shopping)(\/|$)/;
const FIXED = ['/logo.png', '/favicon.png', '/manifest.webmanifest'];

// While an update spreads, a missing file is answered with the home page. That must never be stored as a script or style.
const isRealFile = (r) => r.ok && !(r.headers.get('content-type') || '').includes('text/html');
const assetsIn = (text) => [...new Set(text.match(/\/assets\/[\w.-]+/g) || [])];

/** Stores a complete copy of the current version, or changes nothing. */
async function saveShell() {
  const page = await fetch('/', { cache: 'no-cache' });
  if (!page.ok) return;
  const html = await page.clone().text();
  const cache = await caches.open(SHELL);
  const old = await cache.match('/');
  if (old && (await old.text()) === html) return;
  const files = new Map();
  const load = async (url) => {
    const r = (await cache.match(url)) || (await fetch(url));
    if (!isRealFile(r)) throw new Error(`Not ready: ${url}`);
    files.set(url, r.clone());
    return r;
  };
  for (const url of assetsIn(html)) {
    const r = await load(url);
    const text = await r.text();
    // Pictures named in the script, and the Khmer and basic Latin fonts named in the style.
    const more = assetsIn(text).filter((u) => u.endsWith('.webp') || (u.endsWith('.woff2') && /Khmer|-latin-(wght|400)/.test(u)));
    await Promise.all(more.map(load));
  }
  await Promise.all(FIXED.map(async (u) => { const r = await fetch(u, { cache: 'no-cache' }); if (isRealFile(r)) files.set(u, r); }));
  await Promise.all([...files].map(([url, r]) => cache.put(url, r)));
  await cache.put('/', page);
  // The previous version is no longer needed.
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url);
    if (pathname.startsWith('/assets/') && !files.has(pathname)) await cache.delete(request);
  }
}

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(saveShell().catch(() => {})); });
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('mhob-') && name !== SHELL && name !== DATA) await caches.delete(name);
  await self.clients.claim();
})()));

/** The network's answer, or the stored one when there is no signal or it is very slow. */
async function networkFirst(request, stored, onAnswer) {
  const network = fetch(request).then((r) => {
    // Storing is a bonus: it must never spoil the answer.
    try { onAnswer?.(r); } catch { /* the page has already been answered */ }
    return r;
  });
  const slow = new Promise((resolve) => setTimeout(resolve, 6000));
  try {
    const answer = await Promise.race([network, slow]);
    if (answer) return answer;
  } catch { /* no signal */ }
  return (await stored()) || network;
}

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const path = url.pathname;

  if (request.mode === 'navigate') {
    if (path.startsWith('/api/')) return; // Coming back from Google.
    e.respondWith(networkFirst(request, () => caches.match('/', { cacheName: SHELL }), (r) => { if (r.ok) e.waitUntil(saveShell().catch(() => {})); }));
  } else if (path.startsWith('/assets/')) {
    // The name changes whenever the file does, so a stored copy is always right.
    e.respondWith(caches.match(request, { cacheName: SHELL }).then((hit) => hit || fetch(request)));
  } else if (FIXED.includes(path)) {
    e.respondWith(networkFirst(request, () => caches.match(path, { cacheName: SHELL })));
  } else if (PUBLIC_DATA.test(path)) {
    e.respondWith(networkFirst(request, () => caches.match(request, { cacheName: DATA }), (r) => {
      if (!r.ok) return;
      const copy = r.clone();
      e.waitUntil(caches.open(DATA).then(async (cache) => {
        await cache.delete(request); // Put it at the end, so the oldest go first.
        await cache.put(request, copy);
        const keys = await cache.keys();
        await Promise.all(keys.slice(0, Math.max(0, keys.length - KEEP)).map((k) => cache.delete(k)));
      }));
    }));
  }
});
