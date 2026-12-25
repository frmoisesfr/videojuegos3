const REVISION="68018016ab9ac9f3", ASSETS=["./", "./estilo.css?v=4", "./juegos.js?v=4", "./app.js?v=4", "./lib/three.js", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./manifest.webmanifest", "./marca.svg", "./media/anybody.woff2", "./media/bitrush-figura-s.webp", "./media/bitrush-figura.webp", "./media/bitrush-fondo-s.webp", "./media/bitrush-fondo.webp", "./media/echo-figura-s.webp", "./media/echo-figura.webp", "./media/echo-fondo-s.webp", "./media/echo-fondo.webp", "./media/echo-logo.webp", "./media/eco-cristal.webp", "./media/gravity-figura-s.webp", "./media/gravity-figura.webp", "./media/gravity-fondo-s.webp", "./media/gravity-fondo.webp", "./media/gravity-logo.webp", "./media/gs-ciudad-1.webp", "./media/gs-ciudad-2.webp", "./media/gs-ciudad-3.webp", "./media/gs-ciudad-borde.webp", "./media/gs-ciudad-suelo.webp", "./media/gs-cristal.webp", "./media/gs-espacio-1.webp", "./media/gs-espacio-2.webp", "./media/gs-espacio-3.webp", "./media/gs-espacio-borde.webp", "./media/gs-espacio-suelo.webp", "./media/gs-pincho.webp", "./media/gs-pradera-1.webp", "./media/gs-pradera-2.webp", "./media/gs-pradera-3.webp", "./media/gs-pradera-borde.webp", "./media/gs-pradera-suelo.webp", "./media/inter.woff2", "./media/leyenda-figura-s.webp", "./media/leyenda-figura.webp", "./media/leyenda-fondo-s.webp", "./media/leyenda-fondo.webp", "./media/moises.webp", "./media/musical-figura-s.webp", "./media/musical-figura.webp", "./media/musical-fondo-s.webp", "./media/musical-fondo.webp", "./media/ollietap-figura-s.webp", "./media/ollietap-figura.webp", "./media/ollietap-fondo-s.webp", "./media/ollietap-fondo.webp", "./media/pcbuilder-figura-s.webp", "./media/pcbuilder-figura.webp", "./media/pcbuilder-fondo-s.webp", "./media/pcbuilder-fondo.webp", "./media/photon-figura-s.webp", "./media/photon-figura.webp", "./media/photon-fondo-s.webp", "./media/photon-fondo.webp", "./media/photon-logo.webp", "./media/plataformas.svg", "./media/portada.webp", "./media/robot.webp"];
// The build generates the asset list and revision for this deployment.
const prefix = "mfr-arcade-" + self.registration.scope + "-";
const version = prefix + REVISION;
const root = self.registration.scope;
const allowed = new Set(ASSETS.map((path) => new URL(path, root).href));
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          [...allowed].map((url) => new Request(url, { cache: "reload" })),
        ),
      ),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  const isHome =
    request.mode === "navigate" &&
    [root, root + "index.html"].includes(url.origin + url.pathname);
  if (!isHome && !allowed.has(request.url)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      if (isHome) {
        try {
          const response = await fetch(request);
          if (response.ok) return response;
        } catch {}
        return (await cache.match(root)) || Response.error();
      }
      return (await cache.match(request)) || fetch(request);
    })(),
  );
});
