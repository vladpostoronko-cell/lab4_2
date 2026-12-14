// Версия кеша изменяется при обновлении файлов приложения.
const CACHE_NAME = "nk-pwa-v1";
const PRECACHE = [
  "./",
  "./archive.html",
  "./categories-archive.html",
  "./categories-control.html",
  "./categories-create.html",
  "./categories-executive.html",
  "./categories-mine.html",
  "./categories-search.html",
  "./cities.html",
  "./css/style.css",
  "./drafts.html",
  "./faq.html",
  "./form.html",
  "./heatmap.html",
  "./home.html",
  "./images/heatmap.svg",
  "./images/icon-192.png",
  "./images/icon-512.png",
  "./images/icon.svg",
  "./images/light.svg",
  "./images/map.svg",
  "./images/play.svg",
  "./images/road.svg",
  "./images/route.svg",
  "./images/trash.svg",
  "./images/water.svg",
  "./images/yard.svg",
  "./index.html",
  "./js/pwa.js",
  "./location.html",
  "./login.html",
  "./manifest.webmanifest",
  "./my-requests.html",
  "./organizations-control.html",
  "./organizations-executive.html",
  "./profile.html",
  "./request-00000001.html",
  "./request-00000002.html",
  "./request-00000003.html",
  "./request-00000004.html",
  "./request-00000005.html",
  "./request-00000006.html",
  "./request-00000007.html",
  "./requests.html",
  "./route-14.html",
  "./route-28.html",
  "./route-37.html",
  "./routes.html",
  "./rules.html",
  "./support.html"
];

// При установке кешируются все страницы, стили, скрипты и изображения.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

// Удаляются исключительно устаревшие версии кеша данного приложения.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key.startsWith("nk-pwa-") && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  // Навигация: при отсутствии сети используется сохранённая страница.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        const offline = await cache.match(request, { ignoreSearch: true });
        return offline || await cache.match(new URL("index.html", self.registration.scope).href);
      }
    })());
    return;
  }

  // CSS, изображения, JS и прочие локальные ресурсы: сначала кеш.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  })());
});
