const CACHE_NAME = "popote-app-shell-v29";
const APP_SHELL = [
  "./index.html",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-192-install.png",
  "./icons/icon-192-ocean.png",
  "./icons/icon-192-forest.png",
  "./icons/icon-192-sunset.png",
  "./icons/icon-512.png",
  "./icons/icon-512-install.png",
  "./events/christmas.svg",
  "./events/fireworks.svg",
  "./events/crepe.svg",
  "./events/carnival.svg",
  "./events/easter.svg",
  "./events/crown.svg",
  "./events/vacation.svg",
  "./events/school.svg",
  "./events/hearts.svg",
  "./events/spring.svg",
  "./events/french-flag.svg",
  "./events/flowers.svg",
  "./events/summer.svg",
  "./events/halloween.svg",
  "./events/autumn.svg",
  "./events/celebrate.svg",
  "./events/grapes.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key.startsWith("popote-app-shell-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const appShell = await caches.match("./index.html");
          if (appShell) return appShell;
        }
        return Response.error();
      })
  );
});
