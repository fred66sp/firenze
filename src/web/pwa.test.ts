import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const raiz = process.cwd();

function leer(ruta: string): string {
  return readFileSync(resolve(raiz, ruta), "utf8");
}

const serviceWorker = leer("public/sw.js");
const indice = leer("index.html");

interface Llamadas {
  skipWaiting: number;
  claim: number;
  fetch: number;
  abiertas: string[];
}

interface Entorno {
  readonly manejadores: Map<string, (evento: Record<string, unknown>) => void>;
  readonly datos: Map<string, Response>;
  readonly llamadas: Llamadas;
  readonly cachesEliminadas: string[];
  readonly trabajo: Promise<unknown>[];
}

interface OpcionesEntorno {
  readonly archivos?: Readonly<Record<string, string>>;
  readonly fallar?: readonly string[];
  readonly datos?: Map<string, Response>;
  readonly baseUrl?: string;
  readonly sinRed?: boolean;
  readonly clavesCache?: readonly string[];
  readonly respuestas?: Readonly<Record<string, Response>>;
  readonly fallarPut?: readonly string[];
  readonly esperarPut?: Promise<unknown>;
  readonly alIniciarPut?: () => void;
}

function ejecutarServiceWorker(fuente: string, opciones: OpcionesEntorno = {}): Entorno {
  const baseUrl = opciones.baseUrl ?? "https://firenze.test/";
  const origen = new URL(baseUrl).origin;
  const archivos = opciones.archivos ?? {};
  const datos = opciones.datos ?? new Map<string, Response>();
  const fallar = new Set(opciones.fallar ?? []);
  const fallarPut = new Set(opciones.fallarPut ?? []);
  const manejadores = new Map<string, (evento: Record<string, unknown>) => void>();
  const cachesEliminadas: string[] = [];
  const trabajo: Promise<unknown>[] = [];
  const llamadas: Llamadas = { skipWaiting: 0, claim: 0, fetch: 0, abiertas: [] };

  const rutaDe = (clave: unknown): string => {
    if (typeof clave === "string") return new URL(clave, baseUrl).pathname;
    const url = (clave as { readonly url: string }).url;
    return new URL(url).pathname;
  };

  const cache = {
    add: async (clave: string | { readonly url: string }) => {
      const ruta = rutaDe(clave);
      if (fallar.has(ruta)) throw new Error(`Fallo simulado: ${ruta}`);
      datos.set(ruta, new Response(archivos[ruta] ?? "", { status: 200 }));
    },
    put: async (clave: unknown, valor: Response) => {
      const ruta = rutaDe(clave);
      if (valor.status === 206) throw new TypeError(`Respuesta parcial no cacheable: ${ruta}`);
      if (fallarPut.has(ruta)) throw new Error(`Fallo simulado al guardar: ${ruta}`);
      opciones.alIniciarPut?.();
      if (opciones.esperarPut) await opciones.esperarPut;
      datos.set(ruta, valor);
    },
    match: async (clave: unknown) => {
      const guardada = datos.get(rutaDe(clave));
      return guardada ? guardada.clone() : undefined;
    },
    keys: async () => [...datos.keys()].map((ruta) => ({ url: `${origen}${ruta}` })),
    delete: async (peticion: unknown) => datos.delete(rutaDe(peticion)),
  };

  const fetchFalso = async (entrada: unknown): Promise<Response> => {
    llamadas.fetch += 1;
    if (opciones.sinRed) throw new Error("Simulación sin red");
    const ruta = rutaDe(entrada);
    const respuestaEspecial = opciones.respuestas?.[ruta];
    if (respuestaEspecial) return respuestaEspecial.clone();
    const texto = archivos[ruta];
    if (texto === undefined) return new Response("", { status: 404 });
    return new Response(texto, { status: 200 });
  };

  const self = {
    addEventListener: (tipo: string, manejador: (evento: Record<string, unknown>) => void) => {
      manejadores.set(tipo, manejador);
    },
    skipWaiting: async () => {
      llamadas.skipWaiting += 1;
    },
    clients: {
      claim: async () => {
        llamadas.claim += 1;
      },
    },
    location: {
      origin: origen,
      href: new URL("sw.js", baseUrl).href,
    },
  };

  runInNewContext(fuente, {
    self,
    caches: {
      open: async (nombre: string) => {
        llamadas.abiertas.push(nombre);
        return cache;
      },
      keys: async () => opciones.clavesCache ?? ["firenze-vieja"],
      delete: async (clave: string) => {
        cachesEliminadas.push(clave);
        return true;
      },
    },
    fetch: fetchFalso,
    Response,
    URL,
    Promise,
  });

  return { manejadores, datos, llamadas, cachesEliminadas, trabajo };
}

async function esperarEvento(
  entorno: Entorno,
  tipo: "install" | "activate" | "fetch",
  evento: Record<string, unknown>,
  campo: "waitUntil" | "respondWith",
): Promise<unknown> {
  const manejador = entorno.manejadores.get(tipo);
  if (!manejador) throw new Error(`Falta el manejador ${tipo}`);
  return new Promise((resolver, rechazar) => {
    manejador({
      ...evento,
      waitUntil: (promesa: Promise<unknown>) => {
        const observada = Promise.resolve(promesa);
        observada.catch(() => undefined);
        entorno.trabajo.push(observada);
        if (campo === "waitUntil") observada.then(resolver, rechazar);
      },
      respondWith: (promesa: Promise<unknown>) => {
        if (campo === "respondWith") Promise.resolve(promesa).then(resolver, rechazar);
      },
    });
  });
}

async function esperarTrabajo(entorno: Entorno): Promise<void> {
  await Promise.all(entorno.trabajo);
}

function listarArte(dir: string): string[] {
  const resultado: string[] = [];
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    const completa = resolve(dir, entrada.name);
    if (entrada.isDirectory()) {
      resultado.push(...listarArte(completa));
    } else if (entrada.isFile()) {
      resultado.push(relative(resolve(raiz, "public"), completa).split("\\").join("/"));
    }
  }
  return resultado.sort();
}

function arteDeSw(fuente: string): string[] {
  const bloque = fuente.match(/const ARTE = \[([\s\S]*?)\];/);
  assert.ok(bloque, "No se encontró el array ARTE en public/sw.js");
  const contenido = (bloque[1] ?? "").trim().replace(/,\s*$/, "");
  return JSON.parse(`[${contenido}]`) as string[];
}

function videoDeSw(fuente: string): string[] {
  const bloque = fuente.match(/const VIDEO = \[([\s\S]*?)\];/);
  assert.ok(bloque, "No se encontró el array VIDEO en public/sw.js");
  const contenido = (bloque[1] ?? "").trim().replace(/,\s*$/, "");
  return JSON.parse(`[${contenido}]`) as string[];
}

test("el manifiesto es JSON válido con icono any y los campos requeridos", () => {
  const manifiesto = JSON.parse(leer("public/manifest.webmanifest")) as Record<string, unknown>;
  assert.equal(manifiesto.name, "Firenze — El arte de la estrategia");
  assert.equal(manifiesto.short_name, "Firenze");
  assert.equal(manifiesto.lang, "es");
  assert.equal(manifiesto.dir, "ltr");
  assert.equal(manifiesto.start_url, "./");
  assert.equal(manifiesto.scope, "./");
  assert.equal(manifiesto.display, "standalone");
  assert.equal(manifiesto.theme_color, "#7c2f2a");
  assert.equal(manifiesto.background_color, "#16110e");
  assert.equal(typeof manifiesto.description, "string");
  assert.ok((manifiesto.description as string).length > 0);

  const iconos = manifiesto.icons as Array<Record<string, unknown>>;
  assert.ok(Array.isArray(iconos) && iconos.length > 0);
  const icono = iconos[0];
  assert.ok(icono);
  assert.equal(icono.type, "image/png");
  assert.equal(icono.sizes, "512x512");
  assert.equal(icono.purpose, "any");
  assert.match(String(icono.src), /^\.\/art\/favicon-firenze\.png$/);
  assert.ok(existsSync(resolve(raiz, "public", "art", "favicon-firenze.png")));
});

test("ARTE coincide exactamente con los 123 recursos gráficos de public/art/", () => {
  const archivos = listarArte(resolve(raiz, "public", "art"));
  assert.equal(archivos.length, 127);
  const arte = archivos.filter((ruta) => !/\.(webm|mp4)$/.test(ruta));
  assert.equal(arte.length, 123);
  const declarados = arteDeSw(serviceWorker);
  assert.equal(new Set(declarados).size, declarados.length);
  assert.deepEqual([...declarados].sort(), arte);
  for (const ruta of declarados) {
    assert.match(ruta, /^art\/[a-z0-9/-]+\.(webp|png)$/);
    assert.ok(existsSync(resolve(raiz, "public", ruta)), `Falta public/${ruta}`);
  }
});

test("VIDEO declara solo los WebM de la portada, existen y no incluye los MP4", () => {
  const videos = videoDeSw(serviceWorker);
  assert.deepEqual(videos, ["art/escenas/portada-dia-v1.webm", "art/escenas/portada-noche-v2.webm"]);
  for (const ruta of videos) {
    assert.match(ruta, /\.webm$/);
    assert.ok(existsSync(resolve(raiz, "public", ruta)), `Falta public/${ruta}`);
  }
  assert.equal(
    videos.some((ruta) => ruta.endsWith(".mp4")),
    false,
  );
  const fijos = serviceWorker.match(/const FIJOS = \[([\s\S]*?)\];/);
  assert.ok(fijos, "No se encontró el array FIJOS en public/sw.js");
  assert.doesNotMatch(fijos[0], /VIDEO/, "install no debe precargar los WebM");
});

test("sw.js no contiene URLs externas", () => {
  assert.doesNotMatch(serviceWorker, /https?:\/\//);
  assert.doesNotMatch(serviceWorker, /wss?:\/\//);
});

test("index.html enlaza el manifiesto y declara el color de tema", () => {
  assert.match(indice, /<link\s+rel="manifest"\s+href="\.\/manifest\.webmanifest"\s*\/?>/);
  assert.match(indice, /<meta\s+name="theme-color"\s+content="#7c2f2a"\s*\/?>/);
});

test("main.ts registra el service worker solo en producción", () => {
  const fuente = leer("src/web/main.ts");
  assert.match(fuente, /serviceWorker/);
  assert.match(fuente, /import\.meta\.env\.PROD/);
});

test("todas las búsquedas en caché ignoran Vary", () => {
  const lineas = serviceWorker.split("\n").filter((linea) => /\b(?:cache|caches)\.match\(/.test(linea));
  assert.ok(lineas.length >= 3);
  for (const linea of lineas) assert.match(linea, /ignoreVary: true/);
});

test("install precachea shell, arte y assets del índice, incluidos chunks importados, sin descargar los WebM", async () => {
  const html =
    '<script type="module" crossorigin src="./assets/index-1.js"></script>' +
    '<link rel="stylesheet" crossorigin href="./assets/index-1.css">';
  const entorno = ejecutarServiceWorker(serviceWorker, {
    archivos: {
      "/index.html": html,
      "/assets/index-1.js":
        'import "./chunk-1.js"; new Worker(new URL("ia.worker-1.js", import.meta.url), { type: "module" });',
      "/assets/chunk-1.js": "export const x = 1;",
      "/assets/ia.worker-1.js": "self.onmessage = () => {};",
    },
    fallar: ["/art/emblema-firenze.webp"],
  });
  await esperarEvento(entorno, "install", {}, "waitUntil");
  assert.equal(entorno.llamadas.skipWaiting, 1);
  assert.ok(entorno.datos.has("/"));
  assert.ok(entorno.datos.has("/index.html"));
  assert.ok(entorno.datos.has("/manifest.webmanifest"));
  assert.ok(entorno.datos.has("/art/favicon-firenze.png"));
  assert.ok(entorno.datos.has("/art/escenas/portada-dia.webp"));
  assert.equal(entorno.datos.has("/art/emblema-firenze.webp"), false);
  assert.ok(entorno.datos.has("/assets/index-1.js"));
  assert.ok(entorno.datos.has("/assets/index-1.css"));
  assert.ok(entorno.datos.has("/assets/chunk-1.js"));
  assert.ok(entorno.datos.has("/assets/ia.worker-1.js"));
  assert.equal(entorno.datos.has("/art/escenas/portada-dia-v1.webm"), false);
  assert.equal(entorno.datos.has("/art/escenas/portada-noche-v2.webm"), false);
  assert.equal(entorno.datos.has("/art/escenas/portada-dia-v1.mp4"), false);
  assert.equal(entorno.datos.has("/art/escenas/portada-noche-v2.mp4"), false);
});

test("install con HTML nuevo poda los assets obsoletos y conserva arte y fuentes", async () => {
  const html =
    '<script type="module" src="./assets/nuevo.js"></script>' +
    '<link rel="stylesheet" href="./assets/nuevo.css">';
  const datos = new Map<string, Response>([
    ["/assets/viejo.js", new Response("viejo", { status: 200 })],
    ["/art/emblema-firenze.webp", new Response("arte", { status: 200 })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    archivos: {
      "/": html,
      "/index.html": html,
      "/assets/nuevo.js": "console.log(1);",
      "/assets/nuevo.css": "body{}",
    },
  });
  await esperarEvento(entorno, "install", {}, "waitUntil");
  assert.equal(entorno.datos.has("/assets/viejo.js"), false);
  assert.equal(entorno.datos.has("/assets/nuevo.js"), true);
  assert.equal(entorno.datos.has("/assets/nuevo.css"), true);
  assert.equal(entorno.datos.has("/art/emblema-firenze.webp"), true);
  assert.equal(entorno.datos.has("/fonts/fuentes.css"), true);
});

test("un Range sobre un recurso cacheado responde 206 con el tramo pedido", async () => {
  const datos = new Map<string, Response>([
    [
      "/art/escenas/portada-dia-v1.webm",
      new Response("0123456789", {
        status: 200,
        headers: { "Content-Type": "video/webm", "Content-Encoding": "gzip", "Content-Length": "10" },
      }),
    ],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, { datos, sinRed: true });
  const pedir = async (rango: string) =>
    (await esperarEvento(
      entorno,
      "fetch",
      {
        request: {
          method: "GET",
          mode: "cors",
          url: "https://firenze.test/art/escenas/portada-dia-v1.webm",
          headers: { get: (nombre: string) => (nombre.toLowerCase() === "range" ? rango : null) },
        },
      },
      "respondWith",
    )) as Response;

  const parcial = await pedir("bytes=2-5");
  assert.equal(parcial.status, 206);
  assert.equal(await parcial.text(), "2345");
  assert.equal(parcial.headers.get("content-range"), "bytes 2-5/10");
  assert.equal(parcial.headers.get("content-length"), "4");
  assert.equal(parcial.headers.get("content-encoding"), null);

  const sufijo = await pedir("bytes=-3");
  assert.equal(sufijo.status, 206);
  assert.equal(await sufijo.text(), "789");
  assert.equal(sufijo.headers.get("content-range"), "bytes 7-9/10");

  const abierto = await pedir("bytes=7-");
  assert.equal(abierto.status, 206);
  assert.equal(await abierto.text(), "789");
  assert.equal(abierto.headers.get("content-range"), "bytes 7-9/10");

  const insatisfacible = await pedir("bytes=20-30");
  assert.equal(insatisfacible.status, 200);
  assert.equal(await insatisfacible.text(), "0123456789");
});

test("una petición de red 200 de un WebM lo cachea y después se sirve offline y por rangos 206", async () => {
  const ruta = "/art/escenas/portada-dia-v1.webm";
  const entorno = ejecutarServiceWorker(serviceWorker, {
    archivos: { [ruta]: "0123456789" },
  });
  const descargado = (await esperarEvento(
    entorno,
    "fetch",
    {
      request: { method: "GET", mode: "cors", url: `https://firenze.test${ruta}` },
    },
    "respondWith",
  )) as Response;
  assert.equal(descargado.status, 200);
  assert.equal(await descargado.text(), "0123456789");
  assert.equal(entorno.llamadas.fetch, 1);
  const guardado = entorno.datos.get(ruta);
  assert.ok(guardado, "El WebM descargado debe quedar en caché");
  assert.equal(guardado.status, 200);

  const sinRed = ejecutarServiceWorker(serviceWorker, { datos: entorno.datos, sinRed: true });
  const offline = (await esperarEvento(
    sinRed,
    "fetch",
    {
      request: { method: "GET", mode: "cors", url: `https://firenze.test${ruta}` },
    },
    "respondWith",
  )) as Response;
  assert.equal(offline.status, 200);
  assert.equal(await offline.text(), "0123456789");

  const parcial = (await esperarEvento(
    sinRed,
    "fetch",
    {
      request: {
        method: "GET",
        mode: "cors",
        url: `https://firenze.test${ruta}`,
        headers: { get: (nombre: string) => (nombre.toLowerCase() === "range" ? "bytes=2-5" : null) },
      },
    },
    "respondWith",
  )) as Response;
  assert.equal(parcial.status, 206);
  assert.equal(await parcial.text(), "2345");
  assert.equal(parcial.headers.get("content-range"), "bytes 2-5/10");
});

test("una respuesta parcial 206 se devuelve a la red sin cachearse", async () => {
  const entorno = ejecutarServiceWorker(serviceWorker, {
    respuestas: {
      "/art/escenas/portada-noche-v2.webm": new Response("parcial", { status: 206 }),
    },
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    {
      request: {
        method: "GET",
        mode: "cors",
        url: "https://firenze.test/art/escenas/portada-noche-v2.webm",
      },
    },
    "respondWith",
  )) as Response;
  assert.equal(respuesta.status, 206);
  assert.equal(await respuesta.text(), "parcial");
  assert.equal(entorno.datos.has("/art/escenas/portada-noche-v2.webm"), false);
});

test("un fallo al guardar en caché no sustituye la respuesta de red por un error", async () => {
  const entorno = ejecutarServiceWorker(serviceWorker, {
    respuestas: {
      "/art/escenas/portada-noche-v2.webm": new Response("completo", { status: 200 }),
    },
    fallarPut: ["/art/escenas/portada-noche-v2.webm"],
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    {
      request: {
        method: "GET",
        mode: "cors",
        url: "https://firenze.test/art/escenas/portada-noche-v2.webm",
      },
    },
    "respondWith",
  )) as Response;
  assert.equal(respuesta.status, 200);
  assert.equal(await respuesta.text(), "completo");
});

test("la navegación con red devuelve el índice nuevo y poda los assets del build anterior", async () => {
  const datos = new Map<string, Response>([
    ["/index.html", new Response('<script src="./assets/viejo.js"></script>', { status: 200 })],
    ["/assets/viejo.js", new Response("viejo", { status: 200 })],
    ["/assets/viejo.css", new Response("viejocss", { status: 200 })],
    ["/art/emblema-firenze.webp", new Response("img", { status: 200 })],
  ]);
  const nuevoHtml =
    '<script type="module" src="./assets/nuevo.js"></script>' +
    '<link rel="stylesheet" href="./assets/nuevo.css">';
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    archivos: {
      "/index.html": nuevoHtml,
      "/assets/nuevo.js": "console.log(1);",
      "/assets/nuevo.css": "body{}",
    },
    respuestas: {
      "/": new Response(nuevoHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(respuesta.ok, true);
  assert.equal(await respuesta.text(), nuevoHtml);
  await esperarTrabajo(entorno);
  assert.equal(entorno.datos.has("/assets/viejo.js"), false);
  assert.equal(entorno.datos.has("/assets/viejo.css"), false);
  assert.ok(entorno.datos.has("/art/emblema-firenze.webp"));
  const guardado = entorno.datos.get("/index.html");
  assert.ok(guardado);
  assert.equal(await guardado.text(), nuevoHtml);
});

test("la navegación con HTML nuevo cachea el JS, los chunks importados y el worker de IA, y poda los obsoletos", async () => {
  const nuevoHtml =
    '<script type="module" src="./assets/nuevo.js"></script>' +
    '<link rel="stylesheet" href="./assets/nuevo.css">';
  const datos = new Map<string, Response>([
    ["/index.html", new Response('<script src="./assets/viejo.js"></script>', { status: 200 })],
    ["/assets/viejo.js", new Response("viejo", { status: 200 })],
    ["/assets/viejo.css", new Response("viejocss", { status: 200 })],
    ["/art/emblema-firenze.webp", new Response("img", { status: 200 })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    archivos: {
      "/assets/nuevo.js":
        'import "./chunk-2.js"; new Worker(new URL("ia.worker-2.js", import.meta.url), { type: "module" });',
      "/assets/nuevo.css": "body{}",
      "/assets/chunk-2.js": "export const x = 2;",
      "/assets/ia.worker-2.js": "self.onmessage = () => {};",
    },
    respuestas: {
      "/": new Response(nuevoHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), nuevoHtml);
  await esperarTrabajo(entorno);
  assert.equal(entorno.datos.has("/assets/nuevo.js"), true);
  assert.equal(entorno.datos.has("/assets/nuevo.css"), true);
  assert.equal(entorno.datos.has("/assets/chunk-2.js"), true);
  assert.equal(entorno.datos.has("/assets/ia.worker-2.js"), true);
  assert.equal(entorno.datos.has("/assets/viejo.js"), false);
  assert.equal(entorno.datos.has("/assets/viejo.css"), false);
  assert.ok(entorno.datos.has("/art/emblema-firenze.webp"));
});

test("un fallo al cachear un asset nuevo no impide guardar los demás ni podar los obsoletos", async () => {
  const nuevoHtml = '<script type="module" src="./assets/nuevo.js"></script>';
  const datos = new Map<string, Response>([
    ["/index.html", new Response('<script src="./assets/viejo.js"></script>', { status: 200 })],
    ["/assets/viejo.js", new Response("viejo", { status: 200 })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    archivos: {
      "/assets/nuevo.js":
        'import "./chunk-roto.js"; import "./chunk-ok.js"; new Worker(new URL("ia.worker-ok.js", import.meta.url), { type: "module" });',
      "/assets/chunk-roto.js": "roto",
      "/assets/chunk-ok.js": "ok",
      "/assets/ia.worker-ok.js": "worker",
    },
    respuestas: {
      "/": new Response(nuevoHtml, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
    fallar: ["/assets/chunk-roto.js"],
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), nuevoHtml);
  await esperarTrabajo(entorno);
  assert.equal(entorno.datos.has("/assets/nuevo.js"), true);
  assert.equal(entorno.datos.has("/assets/chunk-ok.js"), true);
  assert.equal(entorno.datos.has("/assets/ia.worker-ok.js"), true);
  assert.equal(entorno.datos.has("/assets/chunk-roto.js"), false);
  assert.equal(entorno.datos.has("/assets/viejo.js"), false);
});

test("si el HTML no cambia, la navegación no recachea assets ni repoda los obsoletos", async () => {
  const html = '<script type="module" src="./assets/index-1.js"></script>';
  const datos = new Map<string, Response>([
    ["/index.html", new Response(html, { status: 200, headers: { "Content-Type": "text/html" } })],
    ["/assets/index-1.js", new Response("marcador", { status: 200 })],
    ["/assets/obsoleto.js", new Response("obsoleto", { status: 200 })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    archivos: { "/assets/index-1.js": "console.log(1);" },
    respuestas: {
      "/": new Response(html, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), html);
  await esperarTrabajo(entorno);
  assert.equal(entorno.datos.has("/assets/obsoleto.js"), true);
  const guardado = entorno.datos.get("/assets/index-1.js");
  assert.ok(guardado);
  assert.equal(await guardado.text(), "marcador");
});

test("si falla el guardado del índice, la navegación devuelve el HTML nuevo de red y no el antiguo", async () => {
  const viejo = "<p>índice antiguo</p>";
  const nuevo = "<p>índice nuevo</p>";
  const datos = new Map<string, Response>([
    ["/index.html", new Response(viejo, { status: 200, headers: { "Content-Type": "text/html" } })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    respuestas: {
      "/": new Response(nuevo, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
    fallarPut: ["/index.html"],
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), nuevo);
  await esperarTrabajo(entorno);
  const guardado = entorno.datos.get("/index.html");
  assert.ok(guardado);
  assert.equal(await guardado.text(), viejo);
});

test("la navegación entrega la respuesta sin esperar a que termine la actualización de la caché", async () => {
  const viejo = "<p>índice antiguo</p>";
  const nuevo = "<p>índice nuevo</p>";
  let soltar!: () => void;
  let avisarInicio!: () => void;
  const esperarPut = new Promise<void>((resolver) => {
    soltar = resolver;
  });
  const putIniciado = new Promise<void>((resolver) => {
    avisarInicio = resolver;
  });
  const datos = new Map<string, Response>([
    ["/index.html", new Response(viejo, { status: 200, headers: { "Content-Type": "text/html" } })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    respuestas: {
      "/": new Response(nuevo, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
    esperarPut,
    alIniciarPut: avisarInicio,
  });
  const promesaRespuesta = esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  ) as Promise<Response>;
  const respondioAntesDeGuardar = await Promise.race([
    promesaRespuesta.then(() => true),
    putIniciado.then(() => new Promise<boolean>((resolver) => setImmediate(() => resolver(false)))),
  ]);
  soltar();
  const respuesta = await promesaRespuesta;
  assert.equal(respondioAntesDeGuardar, true);
  assert.equal(await respuesta.text(), nuevo);
  await esperarTrabajo(entorno);
  const guardado = entorno.datos.get("/index.html");
  assert.ok(guardado);
  assert.equal(await guardado.text(), nuevo);
});

test("la actualización del índice se registra en waitUntil y sus errores no rechazan la promesa", async () => {
  const viejo = "<p>índice antiguo</p>";
  const nuevo = "<p>índice nuevo</p>";
  const datos = new Map<string, Response>([
    ["/index.html", new Response(viejo, { status: 200, headers: { "Content-Type": "text/html" } })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    respuestas: {
      "/": new Response(nuevo, {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      }),
    },
    fallarPut: ["/index.html"],
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), nuevo);
  assert.equal(entorno.trabajo.length, 1);
  const resultados = await Promise.allSettled(entorno.trabajo);
  assert.deepEqual(
    resultados.map((resultado) => resultado.status),
    ["fulfilled"],
  );
});

test("una navegación a un recurso no HTML no sustituye ni poda el índice cacheado", async () => {
  const html = '<script type="module" src="./assets/juego.js"></script>';
  const datos = new Map<string, Response>([
    ["/index.html", new Response(html, { status: 200, headers: { "Content-Type": "text/html" } })],
    ["/assets/juego.js", new Response("juego", { status: 200 })],
  ]);
  const manifiesto = '{"name":"Firenze"}';
  const entorno = ejecutarServiceWorker(serviceWorker, {
    datos,
    respuestas: {
      "/manifest.webmanifest": new Response(manifiesto, {
        status: 200,
        headers: { "Content-Type": "application/manifest+json" },
      }),
    },
  });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    {
      request: {
        method: "GET",
        mode: "navigate",
        url: "https://firenze.test/manifest.webmanifest",
      },
    },
    "respondWith",
  )) as Response;
  assert.equal(await respuesta.text(), manifiesto);

  const sinRed = ejecutarServiceWorker(serviceWorker, { datos, sinRed: true });
  const offline = (await esperarEvento(
    sinRed,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(offline.ok, true);
  assert.equal(await offline.text(), html);

  const guardado = entorno.datos.get("/index.html");
  assert.ok(guardado);
  assert.equal(await guardado.text(), html);
  assert.ok(entorno.datos.has("/assets/juego.js"));
});

test("la actualización del índice respeta BASE y la ruta index.html", async () => {
  const original = "<p>original</p>";
  const fuera = "<p>fuera de base</p>";
  const nuevo = "<p>nuevo</p>";
  const datos = new Map<string, Response>([
    [
      "/firenze/index.html",
      new Response(original, { status: 200, headers: { "Content-Type": "text/html" } }),
    ],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, {
    baseUrl: "https://firenze.test/firenze/",
    datos,
    respuestas: {
      "/index.html": new Response(fuera, {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
      "/firenze/index.html": new Response(nuevo, {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    },
  });

  const navegar = async (url: string) =>
    (await esperarEvento(
      entorno,
      "fetch",
      { request: { method: "GET", mode: "navigate", url } },
      "respondWith",
    )) as Response;

  assert.equal(await (await navegar("https://firenze.test/index.html")).text(), fuera);
  const sinRed = ejecutarServiceWorker(serviceWorker, {
    baseUrl: "https://firenze.test/firenze/",
    datos,
    sinRed: true,
  });
  const offline = (await esperarEvento(
    sinRed,
    "fetch",
    {
      request: { method: "GET", mode: "navigate", url: "https://firenze.test/firenze/" },
    },
    "respondWith",
  )) as Response;
  assert.equal(await offline.text(), original);

  assert.equal(await (await navegar("https://firenze.test/firenze/index.html")).text(), nuevo);
  await esperarTrabajo(entorno);
  const guardado = entorno.datos.get("/firenze/index.html");
  assert.ok(guardado);
  assert.equal(await guardado.text(), nuevo);
});

test("sin red, la navegación responde con el índice cacheado", async () => {
  const html = '<script src="./assets/index-1.js"></script>';
  const datos = new Map<string, Response>([["/index.html", new Response(html, { status: 200 })]]);
  const entorno = ejecutarServiceWorker(serviceWorker, { datos, sinRed: true });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "navigate", url: "https://firenze.test/" } },
    "respondWith",
  )) as Response;
  assert.equal(respuesta.ok, true);
  assert.equal(await respuesta.text(), html);
});

test("los assets se sirven cache-first sin llamar a la red", async () => {
  const datos = new Map<string, Response>([
    ["/assets/index-1.js", new Response("console.log(1);", { status: 200 })],
  ]);
  const entorno = ejecutarServiceWorker(serviceWorker, { datos, sinRed: true });
  const respuesta = (await esperarEvento(
    entorno,
    "fetch",
    { request: { method: "GET", mode: "cors", url: "https://firenze.test/assets/index-1.js" } },
    "respondWith",
  )) as Response;
  assert.equal(respuesta.ok, true);
  assert.equal(await respuesta.text(), "console.log(1);");
  assert.equal(entorno.llamadas.fetch, 0);
});

test("activate elimina las cachés firenze- antiguas y conserva las ajenas", async () => {
  const sonda = ejecutarServiceWorker(serviceWorker, { sinRed: true });
  await esperarEvento(
    sonda,
    "fetch",
    { request: { method: "GET", mode: "cors", url: "https://firenze.test/x" } },
    "respondWith",
  );
  const actual = sonda.llamadas.abiertas[0];
  assert.ok(actual);
  assert.ok(actual.startsWith("firenze-"));

  const entorno = ejecutarServiceWorker(serviceWorker, {
    clavesCache: ["firenze-vieja", "firenze-otra", actual, "ajena-cache"],
  });
  await esperarEvento(entorno, "activate", {}, "waitUntil");
  assert.deepEqual(entorno.cachesEliminadas.sort(), ["firenze-otra", "firenze-vieja"]);
  assert.equal(entorno.llamadas.claim, 1);
});

test("el nombre de la caché cambia si cambia la lista VIDEO", async () => {
  const original = ejecutarServiceWorker(serviceWorker, {
    archivos: { "/index.html": "<p>hola</p>" },
  });
  await esperarEvento(original, "install", {}, "waitUntil");
  const nombreOriginal = original.llamadas.abiertas[0];

  const modificado = ejecutarServiceWorker(
    serviceWorker.replace("art/escenas/portada-dia-v1.webm", "art/escenas/portada-dia-v2.webm"),
    { archivos: { "/index.html": "<p>hola</p>" } },
  );
  await esperarEvento(modificado, "install", {}, "waitUntil");
  const nombreModificado = modificado.llamadas.abiertas[0];

  assert.ok(nombreOriginal && nombreModificado);
  assert.notEqual(nombreOriginal, nombreModificado);
  assert.match(nombreOriginal, /^firenze-[a-z0-9]+$/);
});

test("el nombre de la caché cambia si cambia la lista ARTE", async () => {
  const original = ejecutarServiceWorker(serviceWorker, {
    archivos: { "/index.html": "<p>hola</p>" },
  });
  await esperarEvento(original, "install", {}, "waitUntil");
  const nombreOriginal = original.llamadas.abiertas[0];

  const modificado = ejecutarServiceWorker(
    serviceWorker.replace('"art/emblema-firenze.webp"', '"art/emblema-firenze-v2.webp"'),
    { archivos: { "/index.html": "<p>hola</p>" } },
  );
  await esperarEvento(modificado, "install", {}, "waitUntil");
  const nombreModificado = modificado.llamadas.abiertas[0];

  assert.ok(nombreOriginal && nombreModificado);
  assert.notEqual(nombreOriginal, nombreModificado);
  assert.match(nombreOriginal, /^firenze-[a-z0-9]+$/);
});

test("precarga y sirve offline en la subruta /firenze/ sin tocar la raíz", async () => {
  const html = '<script type="module" src="./assets/index-1.js"></script>';
  const entorno = ejecutarServiceWorker(serviceWorker, {
    baseUrl: "https://firenze.test/firenze/",
    archivos: {
      "/firenze/index.html": html,
      "/firenze/assets/index-1.js": 'import "./chunk-1.js";',
      "/firenze/assets/chunk-1.js": "export default 1;",
    },
  });
  await esperarEvento(entorno, "install", {}, "waitUntil");
  assert.ok(entorno.datos.has("/firenze/"));
  assert.ok(entorno.datos.has("/firenze/index.html"));
  assert.ok(entorno.datos.has("/firenze/art/favicon-firenze.png"));
  assert.ok(entorno.datos.has("/firenze/assets/index-1.js"));
  assert.ok(entorno.datos.has("/firenze/assets/chunk-1.js"));
  assert.equal(entorno.datos.has("/index.html"), false);
  assert.equal(entorno.datos.has("/art/favicon-firenze.png"), false);

  const sinRed = ejecutarServiceWorker(serviceWorker, {
    baseUrl: "https://firenze.test/firenze/",
    datos: entorno.datos,
    sinRed: true,
  });
  const offline = (await esperarEvento(
    sinRed,
    "fetch",
    {
      request: {
        method: "GET",
        mode: "navigate",
        url: "https://firenze.test/firenze/",
      },
    },
    "respondWith",
  )) as Response;
  assert.equal(offline.ok, true);
  assert.equal(await offline.text(), html);
});

test("las fuentes locales están precacheadas, con licencia y enlazadas en el índice", () => {
  const bloque = serviceWorker.match(/const FUENTES = \[([\s\S]*?)\];/);
  assert.ok(bloque, "No se encontró el array FUENTES en public/sw.js");
  const contenido = (bloque[1] ?? "").trim().replace(/,\s*$/, "");
  const fuentes = JSON.parse(`[${contenido}]`) as string[];
  assert.deepEqual([...fuentes].sort(), [
    "/fonts/alegreya-latin.woff2",
    "/fonts/cinzel-latin.woff2",
    "/fonts/fuentes.css",
    "/fonts/inconsolata-var.woff2",
  ]);
  for (const ruta of fuentes) {
    assert.ok(existsSync(resolve(raiz, "public", ruta.replace(/^\//, ""))), `Falta public${ruta}`);
  }
  for (const licencia of ["OFL-Alegreya.txt", "OFL-Cinzel.txt", "OFL-Inconsolata.txt"]) {
    assert.ok(existsSync(resolve(raiz, "public", "fonts", licencia)), `Falta ${licencia}`);
  }
  assert.match(serviceWorker, /\.\.\.FUENTES/);
  assert.match(indice, /<link\s+rel="stylesheet"\s+href="\.\/fonts\/fuentes\.css"\s*\/?>/);
});
