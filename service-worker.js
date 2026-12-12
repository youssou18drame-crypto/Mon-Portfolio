const CACHE_NAME = "portfolio-eyd-v28";

const LOCAL_FILES = [
  "./",
  "./index.html",
  "./competences.html",
  "./experiences.html",
  "./parcours.html",
  "./style.css",
  "./script.js",
  "./favicon.webp",
  "./photo-profil-384.webp",
  "./photo-profil-768.webp",
  "./style.css?v=28",
  "./script.js?v=10",
  "./manifest.webmanifest",
  "./photo-profil.jpeg",
  "./CV%20DRAME%20El%20Hadji%20Youssou%20%281%29.pdf",
  "./Convention%20stage%20-%20DRAME.pdf",
  "./Capture%20d%E2%80%99%C3%A9cran%20(543).png",
  "./Capture%20d%E2%80%99%C3%A9cran%20(549).png",
  "./Capture%20d%E2%80%99%C3%A9cran%20(552).png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(LOCAL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);

  // Les services externes (GitHub, LinkedIn, WhatsApp, FormSubmit, MDS Avis)
  // restent dépendants d'une connexion Internet.
  if (requestUrl.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy)));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(event.request, { ignoreSearch: true });
          return cached || Response.error();
        })
    );
    return;
  }

  if (requestUrl.pathname.endsWith("/data/veille-rss.json")) {
    event.respondWith(fetch(event.request));
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});
