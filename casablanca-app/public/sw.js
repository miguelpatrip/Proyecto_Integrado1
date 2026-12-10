/* Service Worker de Casablanca: modo sin conexión para la guía del turista. */
const VERSION = "cb-v2";
const PAGINAS = "cb-paginas";
const MEDIA = "cb-media";
const ESTATICOS = `cb-estaticos-${VERSION}`;
const PRECARGA = ["/", "/offline.html", "/icons/escudo.png", "/manifest.webmanifest"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(ESTATICOS).then((c) => c.addAll(PRECARGA)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((claves) =>
      Promise.all(claves.filter((k) => k.startsWith("cb-estaticos-") && k !== ESTATICOS).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

/** Responde un trozo (Range) del audio guardado, para que se pueda escuchar sin señal. */
async function respuestaParcial(req) {
  const guardado = await caches.match(req.url);
  if (!guardado) return fetch(req);
  const datos = await guardado.arrayBuffer();
  const [, desde, hasta] = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range")) || [];
  const inicio = Number(desde) || 0;
  const fin = hasta ? Number(hasta) : datos.byteLength - 1;
  return new Response(datos.slice(inicio, fin + 1), {
    status: 206,
    headers: {
      "Content-Type": guardado.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${inicio}-${fin}/${datos.byteLength}`,
      "Content-Length": String(fin - inicio + 1),
      "Accept-Ranges": "bytes",
    },
  });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;

  // Nunca se guardan en caché el portal privado ni la API privada
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/prestador") || url.pathname.startsWith("/login")) return;
  if (url.pathname.startsWith("/api/") && url.pathname !== "/api/hitos") return;

  // Audios: si el navegador pide un trozo y ya está guardado, se responde desde la caché
  if (url.pathname.startsWith("/media/audios/")) {
    if (req.headers.has("range")) e.respondWith(respuestaParcial(req));
    return;
  }

  // Imágenes y archivos de Next: primero caché, si no hay, red (y se guarda)
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/media/hitos/") || url.pathname.startsWith("/media/escudo") || url.pathname.startsWith("/icons/")) {
    e.respondWith(
      caches.match(req).then((c) => c || fetch(req).then((r) => {
        const copia = r.clone();
        caches.open(MEDIA).then((cache) => cache.put(req, copia));
        return r;
      })),
    );
    return;
  }

  // Páginas y lista de hitos: primero red (datos frescos); sin señal, la copia guardada
  e.respondWith(
    fetch(req)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          caches.open(PAGINAS).then((cache) => cache.put(req, copia));
        }
        return r;
      })
      .catch(async () => (await caches.match(req)) || (req.mode === "navigate" ? caches.match("/offline.html") : Response.error())),
  );
});
