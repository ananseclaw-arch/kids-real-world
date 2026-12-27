/* Kids Real World service worker. Scope: this folder only (./).
   Other apps live on the same address, so it only ever creates, deletes and reads caches whose name starts with "krw-". */
const VERSION = "3dbd2d6-life";   // tools/build.sh writes the shared engine commit + date here on every build
const CACHE = "krw-" + VERSION;
const mine = (q, o) => caches.open(CACHE).then(c => c.match(q, o));
const CORE = ["./", "./index.html", "./app-shim.js", "./assets/realworld/rw_login.js", "./assets/realworld/rw_login.css", "./assets/vendor/fonts/Fredoka.woff2", "./race3d.js", "./manifest.webmanifest", "./vendor/three.r128.min.js", "./assets/vendor/GLTFLoader.r128.js", "./assets/vendor/meshopt_decoder.js",
  "./icon-180.png", "./icon-192.png", "./icon-512.png", "./open.webp"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("krw-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (!req.url.startsWith(self.registration.scope)) return;          // never answer for anything else on this origin
  const url = new URL(req.url);
  if (/\.(mp4|webm|m4v)$/.test(url.pathname)) return;                 // videos stream from the network (Safari range requests)
  const shell = req.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname) || /\.(js|css|webmanifest)$/.test(url.pathname);
  if (shell) {                                                          // network-first: updates show on the next open; cache = offline fallback
    e.respondWith(fetch(req, {cache: "no-cache"}).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; })
      .catch(() => mine(req, {ignoreSearch: true}).then(r => r || (req.mode === "navigate" ? mine("./index.html") : Response.error()))));
    return;
  }
  e.respondWith(mine(req).then(hit => hit || fetch(req).then(r => {   // models, textures, pictures: cache-first (their URLs carry ?v= busters)
    if (r.ok && r.status === 200) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; })));
});
