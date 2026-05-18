const CACHE_NAME = "Sikadir-v1";

const urlsToCache = [
  "/",
  "/home.html",
  "/login.html",
  "/register.html",
  "/dashboard.html",
  "/offline.html", // ⬅️ tambah ini
];

// INSTALL
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(urlsToCache)),
  );
});

// ACTIVATE
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(
        names.map((name) => {
          if (name !== CACHE_NAME) return caches.delete(name);
        }),
      ),
    ),
  );
});

// FETCH
self.addEventListener("fetch", (event) => {
  event.respondWith(
    (async () => {
      try {
        // coba ambil dari internet
        const response = await fetch(event.request);
        return response;
      } catch (err) {
        console.log("Fetch failed:", err);

        // coba ambil cache
        const cached = await caches.match(event.request);

        if (cached) {
          return cached;
        }

        // fallback halaman offline
        if (event.request.mode === "navigate") {
          const offlinePage = await caches.match("/offline.html");

          if (offlinePage) {
            return offlinePage;
          }
        }

        // fallback generic
        return new Response("Offline", {
          status: 200,
          headers: {
            "Content-Type": "text/plain",
          },
        });
      }
    })(),
  );
});

async function handleFetch(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const cacheResponse = await caches.match(request);
    if (cacheResponse) return cacheResponse;

    const accept = request.headers.get("accept") || "";

    // 🔥 SEMUA fallback HTML diarahkan ke offline.html
    if (accept.includes("text/html")) {
      return caches.match("/offline.html");
    }

    // optional: gambar juga pakai offline page (lebih konsisten UI)
    if (accept.includes("image")) {
      return caches.match("/offline.html");
    }

    return new Response("Offline", {
      status: 503,
      statusText: "Offline",
    });
  }
}
