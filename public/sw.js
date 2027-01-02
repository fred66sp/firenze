/*
 * Firenze — service worker. Offline tras la primera carga: en `install` se
 * precargan el shell, el manifiesto, los recursos de arte de `ARTE` y los assets
 * construidos que referencia el index.html del build. Los vídeos de `VIDEO` se
 * cachean bajo demanda al pedirse. Las navegaciones van
 * primero a la red (un build nuevo llega sin esperar al SW) y caen al índice
 * cacheado sin red; los assets con hash son inmutables y se sirven cache-first.
 * Las búsquedas ignoran `Vary` para que el offline no quede en blanco. Sin
 * backend ni servicios externos.
 */
const ARTE = [
  "art/academia/academia-01-encerrar-y-voltear-fichas.webp",
  "art/academia/academia-02-las-esquinas-y-las-fichas-estables.webp",
  "art/academia/academia-03-casillas-envenenadas.webp",
  "art/academia/academia-04-movilidad.webp",
  "art/academia/academia-05-la-frontera.webp",
  "art/academia/academia-06-paridad-y-final-de-partida.webp",
  "art/academia/academia-07-tempo-y-pases.webp",
  "art/academia/academia-08-apertura-y-plan.webp",
  "art/academia/capitular-a.webp",
  "art/academia/capitular-c.webp",
  "art/academia/capitular-e.webp",
  "art/academia/capitular-f.webp",
  "art/academia/capitular-l.webp",
  "art/academia/capitular-m.webp",
  "art/academia/capitular-p.webp",
  "art/academia/capitular-t.webp",
  "art/cabecera-01-arno.webp",
  "art/cabecera-02-duomo.webp",
  "art/cabecera-03-palazzo.webp",
  "art/cabecera-04-jardin.webp",
  "art/cabecera-05-colinas.webp",
  "art/condecoraciones/condecoracion-diez-partidas-bloqueada.webp",
  "art/condecoraciones/condecoracion-diez-partidas-conseguida.webp",
  "art/condecoraciones/condecoracion-primera-victoria-bloqueada.webp",
  "art/condecoraciones/condecoracion-primera-victoria-conseguida.webp",
  "art/condecoraciones/condecoracion-racha-tres-bloqueada.webp",
  "art/condecoraciones/condecoracion-racha-tres-conseguida.webp",
  "art/condecoraciones/condecoracion-serie-ganada-bloqueada.webp",
  "art/condecoraciones/condecoracion-serie-ganada-conseguida.webp",
  "art/condecoraciones/condecoracion-victoria-dificil-bloqueada.webp",
  "art/condecoraciones/condecoracion-victoria-dificil-conseguida.webp",
  "art/condecoraciones/condecoracion-victoria-experto-bloqueada.webp",
  "art/condecoraciones/condecoracion-victoria-experto-conseguida.webp",
  "art/condecoraciones/condecoracion-victoria-facil-bloqueada.webp",
  "art/condecoraciones/condecoracion-victoria-facil-conseguida.webp",
  "art/condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp",
  "art/condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp",
  "art/elenco/cuerpo-aprendiz.webp",
  "art/elenco/cuerpo-capitan.webp",
  "art/elenco/cuerpo-consejero.webp",
  "art/elenco/cuerpo-estratega.webp",
  "art/elenco/cuerpo-humanista.webp",
  "art/elenco/cuerpo-ingeniosa.webp",
  "art/elenco/cuerpo-magnifico.webp",
  "art/elenco/cuerpo-mecenas.webp",
  "art/elenco/cuerpo-profesor.webp",
  "art/elenco/cuerpo-rival.webp",
  "art/elenco/medallon-aprendiz.webp",
  "art/elenco/medallon-capitan.webp",
  "art/elenco/medallon-consejero.webp",
  "art/elenco/medallon-estratega.webp",
  "art/elenco/medallon-humanista.webp",
  "art/elenco/medallon-ingeniosa.webp",
  "art/elenco/medallon-magnifico.webp",
  "art/elenco/medallon-mecenas.webp",
  "art/elenco/medallon-profesor.webp",
  "art/elenco/medallon-rival.webp",
  "art/elenco/retrato-aprendiz.webp",
  "art/elenco/retrato-capitan.webp",
  "art/elenco/retrato-consejero.webp",
  "art/elenco/retrato-estratega.webp",
  "art/elenco/retrato-humanista.webp",
  "art/elenco/retrato-ingeniosa.webp",
  "art/elenco/retrato-magnifico.webp",
  "art/elenco/retrato-mecenas.webp",
  "art/elenco/retrato-profesor.webp",
  "art/elenco/retrato-rival.webp",
  "art/emblema-firenze.webp",
  "art/escenas/academia-dia.webp",
  "art/escenas/academia-noche.webp",
  "art/escenas/duelo-dia.webp",
  "art/escenas/duelo-noche.webp",
  "art/escenas/honores-dia.webp",
  "art/escenas/honores-noche.webp",
  "art/escenas/portada-dia.webp",
  "art/escenas/portada-noche.webp",
  "art/favicon-firenze.png",
  "art/iconos/icono-abandonar.webp",
  "art/iconos/icono-academia.webp",
  "art/iconos/icono-adversario.webp",
  "art/iconos/icono-anterior.webp",
  "art/iconos/icono-aviso.webp",
  "art/iconos/icono-cerrar.webp",
  "art/iconos/icono-comprobar.webp",
  "art/iconos/icono-configuracion.webp",
  "art/iconos/icono-confirmar.webp",
  "art/iconos/icono-continuar.webp",
  "art/iconos/icono-deshacer.webp",
  "art/iconos/icono-estado-derrota.webp",
  "art/iconos/icono-estado-empate.webp",
  "art/iconos/icono-estado-victoria.webp",
  "art/iconos/icono-inicio.webp",
  "art/iconos/icono-jugar.webp",
  "art/iconos/icono-modalidad-clasica.webp",
  "art/iconos/icono-modalidad-entrenamiento.webp",
  "art/iconos/icono-modalidad-mejor-de-tres.webp",
  "art/iconos/icono-modalidad-rapida.webp",
  "art/iconos/icono-nueva-partida.webp",
  "art/iconos/icono-personaje.webp",
  "art/iconos/icono-progreso.webp",
  "art/iconos/icono-reiniciar.webp",
  "art/iconos/icono-siguiente.webp",
  "art/iconos/icono-sonido-activo.webp",
  "art/iconos/icono-sonido-silenciado.webp",
  "art/iconos/icono-sugerencia.webp",
  "art/iconos/icono-tema-automatico.webp",
  "art/iconos/icono-tema-claro.webp",
  "art/iconos/icono-tema-oscuro.webp",
  "art/iconos/icono-ver-solucion.webp",
  "art/materiales/manuscrito-base.webp",
  "art/materiales/textura-cuero-tenido.webp",
  "art/materiales/textura-cuero.webp",
  "art/materiales/textura-marmol.webp",
  "art/materiales/textura-nogal.webp",
  "art/ornamentos/esquina-ornamental.webp",
  "art/ornamentos/filigrana-central.webp",
  "art/ornamentos/separador-ornamental.webp",
  "art/pie/banda-pie.webp",
  "art/tablero/barra-marcador.webp",
  "art/tablero/barra-turno.webp",
  "art/tablero/ficha-clara.webp",
  "art/tablero/ficha-oscura.webp",
  "art/tablero/marco-tablero.webp",
];
const VIDEO = ["art/escenas/portada-dia-v1.webm", "art/escenas/portada-noche-v2.webm"];

// Hash corto y determinista (FNV-1a 32 bits): un lote de arte nuevo invalida
// la caché anterior sin tocar una versión a mano.
function huella(texto) {
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i += 1) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

const CACHE = `firenze-${huella([...ARTE, ...VIDEO].join("|"))}`;
const PREFIJO_CACHE = "firenze-";
// Base pública desde la URL del propio SW ("/" en la raíz, "/firenze/" en subruta).
const BASE = new URL("./", self.location.href).pathname;
const enBase = (ruta) => `${BASE}${ruta.replace(/^\/+/, "")}`;
const RUTA_INDICE = enBase("/index.html");
const PREFIJO_ASSETS = enBase("/assets/");
const FUENTES = [
  "/fonts/fuentes.css",
  "/fonts/alegreya-latin.woff2",
  "/fonts/cinzel-latin.woff2",
  "/fonts/inconsolata-var.woff2",
];
const FIJOS = ["/manifest.webmanifest", ...FUENTES, ...ARTE.map((ruta) => `/${ruta}`)];
const OBLIGATORIOS = ["/", "/index.html"];

function resolverRuta(ruta) {
  try {
    return new URL(ruta, self.location.href).pathname;
  } catch {
    return "";
  }
}

// Los assets llevan hash: se descubren leyendo el index.html construido y
// recorriendo las importaciones de los chunks JS.
async function descubrirAssets(html) {
  const assets = new Set();
  const anotar = (ruta) => {
    const pathname = resolverRuta(ruta);
    if (!pathname.startsWith(PREFIJO_ASSETS)) return;
    if (!/\.(?:js|css)$/.test(pathname)) return;
    assets.add(pathname);
  };
  const patronAbsoluto = new RegExp(`${PREFIJO_ASSETS}[^"'()\\s]+`, "g");
  const patronRelativo = /(?:\.\/|\/)?assets\/[^"'()\s]+/g;
  for (const coincidencia of html.match(patronAbsoluto) ?? []) anotar(coincidencia);
  for (const coincidencia of html.match(patronRelativo) ?? []) anotar(coincidencia);

  const pendientes = [...assets].filter((url) => url.endsWith(".js"));
  for (let i = 0; i < pendientes.length && assets.size < 64; i += 1) {
    const url = pendientes[i];
    if (!url) continue;
    try {
      const texto = await (await fetch(url)).text();
      for (const coincidencia of texto.matchAll(/(?:\.\/|assets\/)([A-Za-z0-9._-]+\.(?:js|css))/g)) {
        const ruta = `${PREFIJO_ASSETS}${coincidencia[1]}`;
        if (assets.has(ruta)) continue;
        assets.add(ruta);
        if (ruta.endsWith(".js")) pendientes.push(ruta);
      }
      // El Worker de IA se emite como hermano del chunk: new URL("ia.worker-X.js", import.meta.url).
      for (const coincidencia of texto.matchAll(
        /new URL\(\s*["']([A-Za-z0-9._-]+\.js)["']\s*,\s*import\.meta\.url\s*\)/g,
      )) {
        const ruta = `${PREFIJO_ASSETS}${coincidencia[1]}`;
        if (assets.has(ruta)) continue;
        assets.add(ruta);
        pendientes.push(ruta);
      }
    } catch {
      // Si un chunk no se puede leer, se cacheará bajo demanda.
    }
  }
  return assets;
}

async function podarAssets(cache, vigentes) {
  const peticiones = await cache.keys();
  await Promise.all(
    peticiones
      .filter((peticion) => {
        const ruta = new URL(peticion.url).pathname;
        return ruta.startsWith(PREFIJO_ASSETS) && !vigentes.has(ruta);
      })
      .map((peticion) => cache.delete(peticion)),
  );
}

function esIndice(request, respuesta) {
  const ruta = new URL(request.url).pathname;
  if (ruta !== BASE && ruta !== RUTA_INDICE) return false;
  const tipo = respuesta.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  return tipo === "text/html";
}

async function actualizarIndice(cache, respuesta) {
  const html = await respuesta.clone().text();
  const anterior = await cache.match(RUTA_INDICE, { ignoreVary: true });
  const htmlAnterior = anterior ? await anterior.text() : "";
  await cache.put(RUTA_INDICE, respuesta.clone());
  if (html !== htmlAnterior) {
    const assets = await descubrirAssets(html);
    await Promise.all([...assets].map((url) => cache.add(url).catch(() => undefined)));
    await podarAssets(cache, assets);
  }
}

// Rango de un solo tramo: bytes=inicio-fin, bytes=inicio- y bytes=-sufijo.
function parsearRango(cabecera, total) {
  const coincidencia = /^bytes=(\d*)-(\d*)$/.exec(cabecera.trim());
  if (!coincidencia) return null;
  const [, textoInicio, textoFin] = coincidencia;
  if (textoInicio === "" && textoFin === "") return null;
  let inicio;
  let fin;
  if (textoInicio === "") {
    const sufijo = Number(textoFin);
    if (sufijo <= 0) return null;
    inicio = Math.max(0, total - sufijo);
    fin = total - 1;
  } else {
    inicio = Number(textoInicio);
    fin = textoFin === "" ? total - 1 : Math.min(Number(textoFin), total - 1);
  }
  if (inicio >= total || fin < inicio) return null;
  return { inicio, fin };
}

async function responderRango(request, respuesta) {
  const cabecera = request.headers?.get?.("range");
  if (!cabecera || respuesta.status !== 200) return respuesta;
  const cuerpo = new Uint8Array(await respuesta.clone().arrayBuffer());
  const rango = parsearRango(cabecera, cuerpo.byteLength);
  if (!rango) return respuesta;
  const { inicio, fin } = rango;
  const cabeceras = {};
  respuesta.headers.forEach((valor, nombre) => {
    if (nombre !== "content-encoding" && nombre !== "content-length") cabeceras[nombre] = valor;
  });
  const porcion = cuerpo.slice(inicio, fin + 1);
  cabeceras["content-range"] = `bytes ${inicio}-${fin}/${cuerpo.byteLength}`;
  cabeceras["content-length"] = String(porcion.byteLength);
  return new Response(porcion, { status: 206, statusText: "Partial Content", headers: cabeceras });
}

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const obligatorios = OBLIGATORIOS.map(enBase);
      await Promise.all(obligatorios.map((url) => cache.add(url)));
      const opcionales = FIJOS.map(enBase).filter((url) => !obligatorios.includes(url));
      await Promise.all(opcionales.map((url) => cache.add(url).catch(() => undefined)));
      let html = "";
      try {
        html = await (await fetch(RUTA_INDICE)).text();
      } catch {
        // Sin red no se descubren assets; se cachearán bajo demanda.
      }
      const assets = await descubrirAssets(html);
      await Promise.all([...assets].map((url) => cache.add(url).catch(() => undefined)));
      if (assets.size > 0) await podarAssets(cache, assets);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      const claves = await caches.keys();
      await Promise.all(
        claves
          .filter((clave) => clave.startsWith(PREFIJO_CACHE) && clave !== CACHE)
          .map((clave) => caches.delete(clave)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  evento.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Navegación primero por red: un build nuevo llega sin esperar al SW; sin
      // red se sirve el índice precargado. Los assets con hash son inmutables.
      if (request.mode === "navigate") {
        try {
          const respuesta = await fetch(request);
          if (respuesta.ok && esIndice(request, respuesta)) {
            const copia = respuesta.clone();
            evento.waitUntil(actualizarIndice(cache, copia).catch(() => undefined));
          }
          return respuesta;
        } catch {
          return (await cache.match(RUTA_INDICE, { ignoreVary: true })) ?? Response.error();
        }
      }
      const guardada = await cache.match(request, { ignoreVary: true });
      if (guardada) return responderRango(request, guardada);
      try {
        const respuesta = await fetch(request);
        if (respuesta.status === 200) {
          try {
            await cache.put(request, respuesta.clone());
          } catch {
            // Una respuesta no cacheable no debe romper la entrega.
          }
        }
        return respuesta;
      } catch {
        return Response.error();
      }
    })(),
  );
});
