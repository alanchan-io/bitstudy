/*
 * 位元書房 BitStudy — Service Worker（PWA 離線閱讀）
 *
 * 由 BaseLayout 的 client script 註冊（僅 https／localhost）。
 * 策略：
 *   - 導覽請求（HTML 頁面）：network-first；成功就存入快取，離線時使用快取，
 *     找不到就顯示該語系的離線頁。
 *   - 靜態資源（/_astro/、/covers/、/icons/、/favicon.svg、manifest）：cache-first。
 *   - 其他同源 GET（例如搜尋索引）：network-first + 快取後備。
 *   - 不處理：非 GET、跨來源、/api/、/admin/。
 * 路徑全部依 registration.scope 計算，支援 GitHub Pages 鏡像的 /bitstudy/ 基底路徑。
 */

const CACHE = 'bitstudy-v1';
const LOCALES = ['zh-hant', 'zh-hans', 'en', 'ja'];
const MAX_ENTRIES = 400;

const scopeUrl = new URL(self.registration.scope);
const BASE = scopeUrl.pathname.replace(/\/$/, ''); // '' 或 '/bitstudy'

function isStaticAsset(path) {
  return (
    path.startsWith(`${BASE}/_astro/`) ||
    path.startsWith(`${BASE}/covers/`) ||
    path.startsWith(`${BASE}/icons/`) ||
    path === `${BASE}/favicon.svg` ||
    path === `${BASE}/manifest.webmanifest`
  );
}

function skipRequest(url) {
  const path = url.pathname;
  return (
    url.origin !== self.location.origin ||
    path.startsWith(`${BASE}/api/`) ||
    path.startsWith(`${BASE}/admin`)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          LOCALES.map((lang) =>
            cache
              .add(new Request(`${BASE}/${lang}/offline/`, { cache: 'reload' }))
              .catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

async function trimCache(cache) {
  try {
    const keys = await cache.keys();
    if (keys.length <= MAX_ENTRIES) return;
    const excess = keys.length - MAX_ENTRIES;
    for (let i = 0; i < excess; i += 1) {
      await cache.delete(keys[i]);
    }
  } catch (e) {}
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res && res.ok) {
    cache.put(request, res.clone()).catch(() => {});
    trimCache(cache);
  }
  return res;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      cache.put(request, res.clone()).catch(() => {});
      trimCache(cache);
    }
    return res;
  } catch (e) {
    const hit = await cache.match(request);
    if (hit) return hit;
    throw e;
  }
}

async function handleNavigate(request, url) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request);
    if (res && res.ok) {
      cache.put(request, res.clone()).catch(() => {});
      trimCache(cache);
    }
    return res;
  } catch (e) {
    const exact = await cache.match(request);
    if (exact) return exact;
    const clean = new URL(request.url);
    clean.search = '';
    const hit = await cache.match(clean.href);
    if (hit) return hit;
    const lang = url.pathname.split('/').filter(Boolean)[0];
    const offlineLang = LOCALES.includes(lang) ? lang : 'zh-hant';
    const offline = await cache.match(`${BASE}/${offlineLang}/offline/`);
    if (offline) return offline;
    return new Response('Offline', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (skipRequest(url)) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigate(request, url));
    return;
  }
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(networkFirst(request));
});
