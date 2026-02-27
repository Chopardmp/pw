const CACHE_VERSION = "v1";
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const DYNAMIC_CACHE = `dynamic-${CACHE_VERSION}`;

const STATIC_FILES = ["/", "/index.html", "/style.css", "/app.js"];

// INSTALL
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_FILES)),
  );
  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (!key.includes(CACHE_VERSION)) {
            return caches.delete(key);
          }
        }),
      ),
    ),
  );
  self.clients.claim();
});

// FETCH
self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("jsonplaceholder")) {
    // Network First for API
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          return caches.open(DYNAMIC_CACHE).then((cache) => {
            cache.put(event.request, response.clone());
            return response;
          });
        })
        .catch(() => caches.match(event.request)),
    );
  } else {
    // Cache First for static
    event.respondWith(
      caches.match(event.request).then((res) => res || fetch(event.request)),
    );
  }
});

// PUSH
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.text() : "New Notification";
  event.waitUntil(
    self.registration.showNotification("Task App", {
      body: data,
      icon: "icon-192.png",
    }),
  );
});

// BACKGROUND SYNC
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-tasks") {
    event.waitUntil(syncTasks());
  }
});

function syncTasks() {
  return fetch("/sync-endpoint");
}
