/* Service Worker：讓 App 可離線開啟（必須放在網站根目錄）
   網頁與程式：優先取得最新版，離線或網路過慢時才用快取，因此更新內容後不必改版本號。
   本站圖片：先顯示快取，同時在背景更新。
   外部圖床（歷史作品）不快取，離線時會顯示「圖片暫時無法載入」。 */

// 同網域可能還有其他專案，清理時只處理此前綴的快取
const PREFIX = "helun-app-";
const CACHE = PREFIX + "v1";
const NETWORK_TIMEOUT = 4000;

// 新增或改名程式檔時，這份清單要同步更新
const SHELL = [
  "./",
  "css/style.css",
  "js/data.js",
  "js/github-data.js",
  "js/config.js",
  "js/store.js",
  "js/views.js",
  "js/app.js",
  "js/pwa.js",
  "manifest.json",
  "icons/icon-192.png",
  "media/scooter.webp"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(url => new Request(url, { cache: "no-cache" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function fetchAndStore(request, key) {
  const response = await fetch(request, { cache: "no-cache" });
  if (response.status === 200) {
    const cache = await caches.open(CACHE);
    await cache.put(key, response.clone());
  }
  return response;
}

async function findCached(key) {
  const cache = await caches.open(CACHE);
  return cache.match(key, { ignoreSearch: true });
}

async function networkFirst(key, network) {
  const cached = await findCached(key);
  if (!cached) return network;
  const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT, cached));
  return Promise.race([network.catch(() => cached), timeout]);
}

async function cacheFirst(key, network) {
  return (await findCached(key)) || network;
}

self.addEventListener("fetch", event => {
  const { request } = event;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (request.method !== "GET" || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  const path = url.pathname.slice(scope.pathname.length);
  const isHome = path === "" || path === "index.html";
  if (request.mode === "navigate" && !isHome) return;

  const key = isHome ? scope.href : request;
  const network = fetchAndStore(request, key);
  const isImage = path.startsWith("media/") || path.startsWith("icons/");
  event.respondWith((isImage ? cacheFirst : networkFirst)(key, network));
  event.waitUntil(network.catch(() => {}));
});
