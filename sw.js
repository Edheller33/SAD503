// SAD 503 — Service Worker (GitHub Pages, rutas relativas)
const VER = "sad503-v3";
const ASSETS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-512-maskable.png", "./fundamentacion.html", "./procesos.html"];

self.addEventListener("install", e => {
  // add() individual: si falta un archivo opcional no se cancela la instalación
  e.waitUntil(caches.open(VER)
    .then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("sad503-") && k !== VER).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  // Navegación: red primero (siempre la versión más nueva) y copia local sin conexión
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => {
      const pn = new URL(r.url).pathname;
      if (res.ok && (pn.endsWith("/") || pn.endsWith("index.html"))) {
        const cp = res.clone(); caches.open(VER).then(c => c.put("./index.html", cp));
      }
      return res;
    }).catch(() => caches.match(r).then(h => h || caches.match("./index.html"))));
    return;
  }
  // Recursos: caché primero y actualización en segundo plano
  e.respondWith(caches.match(r).then(hit => {
    const net = fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(VER).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
