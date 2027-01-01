const prefix = "nextivo:" + self.registration.scope + ":";
const cacheName = prefix + "f279617f497ec83d";
const url = (path) => new URL(path, self.registration.scope).href;
const shell = [
  "index.html",
  "app.js",
  "app.css",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-180.png",
  "icons/maskable.png",
  ...["ocr/ben.traineddata.gz","ocr/eng.traineddata.gz","ocr/tesseract-core-lstm.wasm.js"],
].map(url);
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName);
      await cache.addAll(
        shell.map((file) => new Request(file, { cache: "reload" })),
      );
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith(prefix) && k !== cacheName)
          .map((k) => caches.delete(k)),
      );
      await clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const dest = new URL(req.url);
  if (
    req.mode === "navigate" &&
    [url("./"), shell[0]].includes(dest.origin + dest.pathname)
  ) {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (c) => (await c.match(shell[0])) || fetch(req)),
    );
  } else if (shell.includes(dest.origin + dest.pathname)) {
    event.respondWith(
      caches
        .open(cacheName)
        .then(async (c) => (await c.match(dest.origin + dest.pathname)) || fetch(req)),
    );
  }
});
