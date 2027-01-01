// Genera las miniaturas, actualiza de forma idempotente las filas del catálogo
// de arte de Firenze y compila firenze-asset-catalog.pdf con pdflatex.
// Uso desde la raíz del repo: node tools/art-catalog/build.mjs
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "tools/art-catalog");
const DIR = path.join(ROOT, ".explanations/art-catalog");
const TEX = path.join(SRC, "firenze-asset-catalog.tex");
const THUMBS = path.join(DIR, "thumbs");
const TMP = "/tmp/opencode/art-catalog-build";
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(THUMBS, { recursive: true });

// Caché incremental: evita volver a medir y regenerar lo que no ha cambiado.
const CACHE_FILE = path.join(DIR, ".cache-build.json");
const VERSION_CACHE = 1;
let cache = { version: VERSION_CACHE, meta: {}, thumbs: {}, pdf: undefined };
try {
  const previo = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
  if (previo.version === VERSION_CACHE) {
    cache = {
      version: VERSION_CACHE,
      meta: previo.meta ?? {},
      thumbs: previo.thumbs ?? {},
      pdf: previo.pdf,
    };
  }
} catch {}
let thumbsRegeneradas = 0;
let thumbsReutilizadas = 0;

function sha256De(file) {
  return createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

function guardarCache() {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), "utf8");
  } catch {}
}

function claveRel(file) {
  return path.relative(ROOT, file).split(path.sep).join("/");
}

function vips(...args) {
  execFileSync("/usr/bin/vips", args, { stdio: ["ignore", "pipe", "pipe"] });
}

const metaCache = new Map();
function olvidarMeta(file) {
  const clave = claveRel(file);
  metaCache.delete(clave);
  delete cache.meta[clave];
}

function info(file) {
  if (!fs.existsSync(file)) throw new Error(`No existe el fichero: ${path.relative(ROOT, file)}`);
  const clave = claveRel(file);
  if (metaCache.has(clave)) return metaCache.get(clave);
  const stat = fs.statSync(file);
  const guardada = cache.meta[clave];
  let meta;
  if (guardada && guardada.mtimeMs === stat.mtimeMs && guardada.size === stat.size) {
    meta = { w: guardada.w, h: guardada.h, bands: guardada.bands, alpha: guardada.alpha };
  } else {
    const out = execFileSync("/usr/bin/vipsheader", ["-a", file], { encoding: "utf8" });
    const w = Number(out.match(/width:\s*(\d+)/)[1]);
    const h = Number(out.match(/height:\s*(\d+)/)[1]);
    const bands = Number(out.match(/bands:\s*(\d+)/)[1]);
    meta = { w, h, bands, alpha: bands === 4 };
    cache.meta[clave] = { mtimeMs: stat.mtimeMs, size: stat.size, ...meta };
  }
  metaCache.set(clave, meta);
  return meta;
}

const kib = (bytes) => (bytes / 1024).toFixed(1).replace(".", ",");
const intTex = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");
const ab = (p) =>
  p.replaceAll("/", String.raw`/\allowbreak{}`).replaceAll("-", String.raw`-\allowbreak{}`);

// Recursos servidos en public/art/ (todos con consumo visual).
const ITEMS = [
  {
    thumb: "01-emblema-firenze-webp.png",
    rel: "emblema-firenze.webp",
    origen: "docs/art/originals/lote-01/logo-firenze.png (1774 × 887 px, PNG con alfa)",
    consumo:
      "Emblema principal FIRENZE (lirio florentino y «El arte de la estrategia»), superpuesto y centrado sobre la cabecera.",
    evid: "src/web/App.vue:118,1112-1120; src/web/styles.css:248-258",
    w: 1280,
    h: 640,
    alpha: true,
  },
  {
    thumb: "02-favicon-firenze-png.png",
    rel: "favicon-firenze.png",
    origen: "docs/art/originals/lote-01/favicon-firenze.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Favicon de la pestaña e icono de aplicación (escudo con lirio).",
    evid: "index.html:10-11",
    w: 512,
    h: 512,
    alpha: true,
  },
  {
    thumb: "03-cabecera-01-arno-webp.png",
    rel: "cabecera-01-arno.webp",
    origen: "docs/art/originals/lote-01/cabecera-01-arno.png (2172 × 724 px, PNG sin alfa)",
    consumo:
      "Cabecera exterior: Florencia desde el río Arno al amanecer, con Ponte Vecchio y la cúpula de Santa María del Fiore al fondo.",
    evid: "src/web/App.vue:99-105,115-117,1100-1110; src/web/styles.css:195-269",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "04-cabecera-02-duomo-webp.png",
    rel: "cabecera-02-duomo.webp",
    origen: "docs/art/originals/lote-01/cabecera-02-duomo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: cúpula de Brunelleschi y tejados de terracota a mediodía.",
    evid: "src/web/App.vue:99-105,115-117,1100-1110; src/web/styles.css:195-269",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "05-cabecera-03-palazzo-webp.png",
    rel: "cabecera-03-palazzo.webp",
    origen: "docs/art/originals/lote-01/cabecera-03-palazzo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: Palazzo della Signoria y plaza florentina al atardecer.",
    evid: "src/web/App.vue:99-105,115-117,1100-1110; src/web/styles.css:195-269",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "06-cabecera-04-jardin-webp.png",
    rel: "cabecera-04-jardin.webp",
    origen: "docs/art/originals/lote-01/cabecera-04-jardin.png (2172 × 724 px, PNG sin alfa)",
    consumo:
      "Cabecera exterior: jardines y villa toscana entre cipreses y olivos con luz dorada.",
    evid: "src/web/App.vue:99-105,115-117,1100-1110; src/web/styles.css:195-269",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "07-cabecera-05-colinas-webp.png",
    rel: "cabecera-05-colinas.webp",
    origen: "docs/art/originals/lote-01/cabecera-05-colinas.png (2172 × 724 px, PNG sin alfa)",
    consumo:
      "Cabecera exterior: vista panorámica de Florencia desde las colinas de Fiesole con luz de mañana; sustituye al estudio humanista conforme a lo acordado.",
    evid: "src/web/App.vue:99-105,115-117,1100-1110; src/web/styles.css:195-269",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "09-escenas-portada-dia-webp.png",
    rel: "escenas/portada-dia.webp",
    origen: "docs/art/originals/lote-02/portada-dia.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Inicio (portada) en tema claro (día); se elige según prefers-color-scheme y se muestra con background-size: cover. Los protagonistas de la portada se producirán como recursos independientes.",
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:135-141,1185-1448; src/web/styles.css:552-575,583-619",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "10-escenas-portada-noche-webp.png",
    rel: "escenas/portada-noche.webp",
    origen: "docs/art/originals/lote-02/portada-noche.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Inicio (portada) en tema oscuro (noche); se elige según prefers-color-scheme y se muestra con background-size: cover. Los protagonistas de la portada se producirán como recursos independientes.",
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:135-141,1185-1448; src/web/styles.css:552-575,583-619",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "11-escenas-duelo-dia-webp.png",
    rel: "escenas/duelo-dia.webp",
    origen: "docs/art/originals/lote-02/duelo-dia.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Jugar en tema claro (día), se muestra entera a su proporción 1672:941 detrás de la arena y se desvanece al pie, con el tablero ilustrado tras el interactivo; se elige según prefers-color-scheme.",
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:135-141,1450-1746; src/web/styles.css:552-575,631-645",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "12-escenas-duelo-noche-webp.png",
    rel: "escenas/duelo-noche.webp",
    origen: "docs/art/originals/lote-02/duelo-noche.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Jugar en tema oscuro (noche), se muestra entera a su proporción 1672:941 detrás de la arena y se desvanece al pie, con el tablero ilustrado tras el interactivo; se elige según prefers-color-scheme.",
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:135-141,1450-1746; src/web/styles.css:552-575,631-645",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "13-escenas-academia-dia-webp.png",
    rel: "escenas/academia-dia.webp",
    origen: "docs/art/originals/lote-02/academia-dia.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Academia en tema claro (día); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:135-141,1748-1778; src/web/styles.css:552-575",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "14-escenas-academia-noche-webp.png",
    rel: "escenas/academia-noche.webp",
    origen: "docs/art/originals/lote-02/academia-noche.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Academia en tema oscuro (noche); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:135-141,1748-1778; src/web/styles.css:552-575",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "15-escenas-honores-dia-webp.png",
    rel: "escenas/honores-dia.webp",
    origen: "docs/art/originals/lote-02/honores-dia.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de las vistas Progreso y Configuración (honores) en tema claro (día); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:135-141,1780-2080; src/web/styles.css:552-575",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "16-escenas-honores-noche-webp.png",
    rel: "escenas/honores-noche.webp",
    origen: "docs/art/originals/lote-02/honores-noche.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de las vistas Progreso y Configuración (honores) en tema oscuro (noche); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:135-141,1780-2080; src/web/styles.css:552-575",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "17-marco-tablero-webp.png",
    rel: "tablero/marco-tablero.webp",
    origen: "docs/art/originals/lote-03/marco-tablero.png (1254 × 1254 px, PNG con alfa)",
    consumo:
      "Marco o mesa del tablero 8×8, atenuado con un velo para que domine la superficie de juego; el hueco interior transparente de 620 × 620 px (margen del 11,25 \\% y hueco del 77,5 \\%) deja ver la cuadrícula que se dibuja encima, con coordenadas en medallón.",
    evid: "src/web/Board.vue:35,191; src/web/styles.css:1476-1582; src/web/styles.css:1488-1501,1503-1564; src/web/materiales.ts:2",
    w: 800,
    h: 800,
    alpha: true,
  },
  {
    thumb: "18-ficha-clara-webp.png",
    rel: "tablero/ficha-clara.webp",
    origen: "docs/art/originals/lote-03/ficha-clara.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha clara de marfil con aro interior grabado; piezas blancas del tablero y muestra de blancas en la barra de estado.",
    evid: "src/web/Board.vue:36; src/web/styles.css:1746-1844; src/web/App.vue:1551-1558",
    w: 256,
    h: 256,
    alpha: true,
  },
  {
    thumb: "19-ficha-oscura-webp.png",
    rel: "tablero/ficha-oscura.webp",
    origen: "docs/art/originals/lote-03/ficha-oscura.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha oscura de nogal con lirio estilizado; piezas negras del tablero y muestra de negras en la barra de estado.",
    evid: "src/web/Board.vue:37; src/web/styles.css:1784-1800; src/web/App.vue:1510-1517",
    w: 256,
    h: 256,
    alpha: true,
  },
  {
    thumb: "20-barra-turno-webp.png",
    rel: "tablero/barra-turno.webp",
    origen: "docs/art/originals/lote-03/barra-turno.png (2172 × 724 px, PNG con alfa)",
    consumo:
      "Barra burdeos ornamental del estado del duelo cuando juega el rival o la partida se pierde; recortada de los márgenes transparentes para su proporción 1200:207 y usada como border-image en la barra de tres zonas.",
    evid: "src/web/App.vue:125,2316-2349",
    w: 1200,
    h: 207,
    alpha: true,
  },
  {
    thumb: "21-barra-marcador-webp.png",
    rel: "tablero/barra-marcador.webp",
    origen: "docs/art/originals/lote-03/barra-marcador.png (2172 × 724 px, PNG con alfa)",
    consumo:
      "Barra azul ultramar ornamental del estado del duelo cuando juegas, ganas o empatas; recortada de los márgenes transparentes para su proporción 1200:209 y usada como border-image en la barra de tres zonas, con el marcador de negras y blancas dentro.",
    evid: "src/web/App.vue:126,2316-2349",
    w: 1200,
    h: 209,
    alpha: true,
  },
  {
    thumb: "22-textura-nogal-webp.png",
    rel: "materiales/textura-nogal.webp",
    origen: "docs/art/originals/lote-03/textura-nogal.png (1254 × 1254 px, PNG sin alfa)",
    consumo:
      "Textura de nogal bajo un velo del 92 \\% en el panel de cabecera de la vista Jugar y en las casillas oscuras del tablero.",
    evid: "src/web/App.vue:127; src/web/Board.vue:39; src/web/styles.css:1233-1249,1591-1673",
    w: 1024,
    h: 1024,
    alpha: false,
  },
  {
    thumb: "23-textura-marmol-webp.png",
    rel: "materiales/textura-marmol.webp",
    origen: "docs/art/originals/lote-03/textura-marmol.png (1254 × 1254 px, PNG sin alfa)",
    consumo:
      "Textura de mármol bajo un velo del 94 \\% en el panel de la vista Progreso y en las casillas claras del tablero.",
    evid: "src/web/App.vue:128; src/web/Board.vue:38; src/web/styles.css:1251-1266,1591-1673",
    w: 1024,
    h: 1024,
    alpha: false,
  },
  {
    thumb: "24-textura-cuero-webp.png",
    rel: "materiales/textura-cuero.webp",
    origen: "docs/art/originals/lote-03/textura-cuero.png (1254 × 1254 px, PNG con alfa)",
    consumo:
      "Textura de cuero bajo un velo del 92 \\% en el panel de la vista Configuración.",
    evid: "src/web/App.vue:129; src/web/styles.css:1268-1283",
    w: 512,
    h: 512,
    alpha: true,
  },
  {
    thumb: "93-textura-cuero-tenido-webp.png",
    rel: "materiales/textura-cuero-tenido.webp",
    origen: "docs/art/originals/coleccion/leather-original.png (300 × 300 px, PNG con alfa)",
    consumo:
      "Cuero teñido de colección compartido con Connect IV; mosaico repetido a 300 px en los paneles de personalidades y adversarios y en la columna de ilustración de la ficha narrativa.",
    evid: "src/web/materiales.ts:10,35; src/web/App.vue:130; src/web/PanelElenco.vue:338-366; src/web/PanelDuelo.vue:246-274; src/web/FichaPersonaje.vue:371-382,468-490; src/web/tema.css:52-65",
    w: 300,
    h: 300,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "25-manuscrito-base-webp.png",
    rel: "materiales/manuscrito-base.webp",
    origen: "docs/art/originals/lote-03/manuscrito-base.png (1086 × 1448 px, PNG sin alfa)",
    consumo:
      "Fondo editorial del panel de Academia, con el contenido en HTML sobre un velo del 88 \\% (82 \\% en tema oscuro).",
    evid: "src/web/App.vue:131; src/web/styles.css:1285-1328",
    w: 1086,
    h: 1448,
    alpha: false,
  },
  // Lote 04: iconografía (33 iconos de 256 × 256 px, WebP con alfa).
  {
    thumb: "26-icono-inicio-webp.png",
    rel: "iconos/icono-inicio.webp",
    origen: "docs/art/originals/lote-04/icono-inicio.png (256 × 256 px, PNG con alfa)",
    consumo: "Acceso a la sección Inicio.",
    evid: "src/web/iconos.ts:4; src/web/App.vue:107-113,1129-1139",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "27-icono-jugar-webp.png",
    rel: "iconos/icono-jugar.webp",
    origen: "docs/art/originals/lote-04/icono-jugar.png (256 × 256 px, PNG con alfa)",
    consumo: "Acceso a la sección Jugar.",
    evid: "src/web/iconos.ts:5; src/web/App.vue:107-113,1129-1139,1234-1237",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "28-icono-academia-webp.png",
    rel: "iconos/icono-academia.webp",
    origen: "docs/art/originals/lote-04/icono-academia.png (256 × 256 px, PNG con alfa)",
    consumo: "Acceso a la sección Academia.",
    evid: "src/web/iconos.ts:6; src/web/App.vue:107-113,1129-1139,1242-1245",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "29-icono-progreso-webp.png",
    rel: "iconos/icono-progreso.webp",
    origen: "docs/art/originals/lote-04/icono-progreso.png (256 × 256 px, PNG con alfa)",
    consumo: "Acceso a la sección Progreso.",
    evid: "src/web/iconos.ts:7; src/web/App.vue:107-113,1129-1139",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "30-icono-configuracion-webp.png",
    rel: "iconos/icono-configuracion.webp",
    origen: "docs/art/originals/lote-04/icono-configuracion.png (256 × 256 px, PNG con alfa)",
    consumo: "Acceso a la sección Configuración.",
    evid: "src/web/iconos.ts:8; src/web/App.vue:107-113,1129-1139",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "31-icono-sonido-activo-webp.png",
    rel: "iconos/icono-sonido-activo.webp",
    origen: "docs/art/originals/lote-04/icono-sonido-activo.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Sonido activado en la cabecera: botón de icono del control de sonido cuando la preferencia `sonido` está activa.",
    evid: "src/web/iconos.ts:9,62; src/web/App.vue:685-688,1141-1158",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "32-icono-sonido-silenciado-webp.png",
    rel: "iconos/icono-sonido-silenciado.webp",
    origen: "docs/art/originals/lote-04/icono-sonido-silenciado.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Sonido silenciado en la cabecera: botón de icono del control de sonido cuando la preferencia `sonido` está desactivada.",
    evid: "src/web/iconos.ts:10,63; src/web/App.vue:685-688,1141-1158",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "33-icono-tema-automatico-webp.png",
    rel: "iconos/icono-tema-automatico.webp",
    origen: "docs/art/originals/lote-04/icono-tema-automatico.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Tema automático (sigue al sistema) en el botón de apariencia de la cabecera y en el selector de Configuración.",
    evid: "src/web/iconos.ts:11,43-47; src/web/App.vue:575,1159-1173; src/web/PreparacionPartida.vue:323-341",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "34-icono-tema-claro-webp.png",
    rel: "iconos/icono-tema-claro.webp",
    origen: "docs/art/originals/lote-04/icono-tema-claro.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Tema claro en el botón de apariencia de la cabecera y en el selector de Configuración.",
    evid: "src/web/iconos.ts:12,43-47; src/web/App.vue:575,1159-1173; src/web/PreparacionPartida.vue:323-341",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "35-icono-tema-oscuro-webp.png",
    rel: "iconos/icono-tema-oscuro.webp",
    origen: "docs/art/originals/lote-04/icono-tema-oscuro.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Tema oscuro en el botón de apariencia de la cabecera y en el selector de Configuración.",
    evid: "src/web/iconos.ts:13,43-47; src/web/App.vue:575,1159-1173; src/web/PreparacionPartida.vue:323-341",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "36-icono-continuar-webp.png",
    rel: "iconos/icono-continuar.webp",
    origen: "docs/art/originals/lote-04/icono-continuar.png (256 × 256 px, PNG con alfa)",
    consumo: "Continuar una partida recuperable: icono del botón «Continuar partida» del hero de la portada.",
    evid: "src/web/iconos.ts:14,67; src/web/App.vue:1247-1263; src/web/styles.css:2944-2992",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "37-icono-cerrar-webp.png",
    rel: "iconos/icono-cerrar.webp",
    origen: "docs/art/originals/lote-04/icono-cerrar.png (256 × 256 px, PNG con alfa)",
    consumo: "Cerrar la ficha narrativa y salir del duelo.",
    evid: "src/web/iconos.ts:15; src/web/FichaPersonaje.vue:190-204; src/web/App.vue:120,1480",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "38-icono-anterior-webp.png",
    rel: "iconos/icono-anterior.webp",
    origen: "docs/art/originals/lote-04/icono-anterior.png (256 × 256 px, PNG con alfa)",
    consumo: "Paso o página anterior.",
    evid: "src/web/iconos.ts:16; src/web/Lesson.vue:30,103; src/web/FichaPersonaje.vue:206-220",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "39-icono-siguiente-webp.png",
    rel: "iconos/icono-siguiente.webp",
    origen: "docs/art/originals/lote-04/icono-siguiente.png (256 × 256 px, PNG con alfa)",
    consumo: "Paso o página siguiente.",
    evid: "src/web/iconos.ts:17; src/web/Lesson.vue:30,134; src/web/FichaPersonaje.vue:222-236",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "40-icono-confirmar-webp.png",
    rel: "iconos/icono-confirmar.webp",
    origen: "docs/art/originals/lote-04/icono-confirmar.png (256 × 256 px, PNG con alfa)",
    consumo: "Confirmar la selección en la ficha y marcar la figura seleccionada en los paneles del elenco.",
    evid: "src/web/iconos.ts:18; src/web/PanelElenco.vue:114-127; src/web/FichaPersonaje.vue:281-292",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "41-icono-sugerencia-webp.png",
    rel: "iconos/icono-sugerencia.webp",
    origen: "docs/art/originals/lote-04/icono-sugerencia.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar una sugerencia de jugada y el mensaje de ayuda del duelo.",
    evid: "src/web/iconos.ts:19; src/web/App.vue:120,1589,1654",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "42-icono-aviso-webp.png",
    rel: "iconos/icono-aviso.webp",
    origen: "docs/art/originals/lote-04/icono-aviso.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar un aviso de jugada y del pase o del error.",
    evid: "src/web/iconos.ts:20; src/web/App.vue:120,1596,1603-1614,1669",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "43-icono-deshacer-webp.png",
    rel: "iconos/icono-deshacer.webp",
    origen: "docs/art/originals/lote-04/icono-deshacer.png (256 × 256 px, PNG con alfa)",
    consumo: "Deshacer la última jugada en entrenamiento.",
    evid: "src/web/iconos.ts:21; src/web/App.vue:120,1683",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "44-icono-abandonar-webp.png",
    rel: "iconos/icono-abandonar.webp",
    origen: "docs/art/originals/lote-04/icono-abandonar.png (256 × 256 px, PNG con alfa)",
    consumo: "Salir al inicio y abandonar la partida en curso.",
    evid: "src/web/iconos.ts:22; src/web/App.vue:120,1724",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "45-icono-nueva-partida-webp.png",
    rel: "iconos/icono-nueva-partida.webp",
    origen: "docs/art/originals/lote-04/icono-nueva-partida.png (256 × 256 px, PNG con alfa)",
    consumo: "Iniciar una nueva partida.",
    evid: "src/web/iconos.ts:23; src/web/App.vue:120,1690-1703",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "46-icono-como-jugar-webp.png",
    rel: "iconos/icono-como-jugar.webp",
    origen: "docs/art/originals/lote-04/icono-como-jugar.png (256 × 256 px, PNG con alfa)",
    consumo: "Abrir la ayuda breve de cómo se juega.",
    evid: "src/web/iconos.ts:24; src/web/App.vue:120,1631-1644,1766-1774",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "47-icono-reiniciar-webp.png",
    rel: "iconos/icono-reiniciar.webp",
    origen: "docs/art/originals/lote-04/icono-reiniciar.png (256 × 256 px, PNG con alfa)",
    consumo: "Reiniciar la demostración o el ejercicio de la Academia.",
    evid: "src/web/iconos.ts:25; src/web/Academia.vue:624,698 (iconos.reiniciar)",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "48-icono-comprobar-webp.png",
    rel: "iconos/icono-comprobar.webp",
    origen: "docs/art/originals/lote-04/icono-comprobar.png (256 × 256 px, PNG con alfa)",
    consumo: "Comprobar la solución del ejercicio.",
    evid: "src/web/iconos.ts:26; src/web/Academia.vue:668 (iconos.comprobar)",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "49-icono-ver-solucion-webp.png",
    rel: "iconos/icono-ver-solucion.webp",
    origen: "docs/art/originals/lote-04/icono-ver-solucion.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar la solución del ejercicio.",
    evid: "src/web/iconos.ts:27; src/web/Academia.vue:687 (iconos.verSolucion)",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "50-icono-modalidad-clasica-webp.png",
    rel: "iconos/icono-modalidad-clasica.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-clasica.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad clásica como tarjeta de modalidades de la portada, con emblema circular.",
    evid: "src/web/iconos.ts:28,81; src/web/modalidades.ts:16; src/web/App.vue:1269-1290; src/web/styles.css:3120-3143",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "51-icono-modalidad-rapida-webp.png",
    rel: "iconos/icono-modalidad-rapida.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-rapida.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad rápida como tarjeta de modalidades de la portada, con emblema circular.",
    evid: "src/web/iconos.ts:29,82; src/web/modalidades.ts:25; src/web/App.vue:1269-1290; src/web/styles.css:3120-3143",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "52-icono-modalidad-mejor-de-tres-webp.png",
    rel: "iconos/icono-modalidad-mejor-de-tres.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-mejor-de-tres.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad mejor de tres como tarjeta de modalidades de la portada, con emblema circular.",
    evid: "src/web/iconos.ts:30,83; src/web/modalidades.ts:32; src/web/App.vue:1269-1290; src/web/styles.css:3120-3143",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "53-icono-modalidad-entrenamiento-webp.png",
    rel: "iconos/icono-modalidad-entrenamiento.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-entrenamiento.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad de entrenamiento como tarjeta de modalidades de la portada, con emblema circular.",
    evid: "src/web/iconos.ts:31,84; src/web/modalidades.ts:39; src/web/App.vue:1269-1290; src/web/styles.css:3120-3143",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "54-icono-estado-victoria-webp.png",
    rel: "iconos/icono-estado-victoria.webp",
    origen: "docs/art/originals/lote-04/icono-estado-victoria.png (256 × 256 px, PNG con alfa)",
    consumo: "Resultado de victoria.",
    evid: "src/web/iconos.ts:32; src/web/App.vue:120,577-592,1533-1542",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "55-icono-estado-derrota-webp.png",
    rel: "iconos/icono-estado-derrota.webp",
    origen: "docs/art/originals/lote-04/icono-estado-derrota.png (256 × 256 px, PNG con alfa)",
    consumo: "Resultado de derrota.",
    evid: "src/web/iconos.ts:33; src/web/App.vue:120,577-592,1533-1542",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "56-icono-estado-empate-webp.png",
    rel: "iconos/icono-estado-empate.webp",
    origen: "docs/art/originals/lote-04/icono-estado-empate.png (256 × 256 px, PNG con alfa)",
    consumo: "Resultado de empate.",
    evid: "src/web/iconos.ts:34; src/web/App.vue:120,577-592,1533-1542",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  // Lote 07: iconos del elenco (2 iconos de 256 × 256 px, WebP con alfa).
  {
    thumb: "94-icono-personaje-webp.png",
    rel: "iconos/icono-personaje.webp",
    origen: "docs/art/originals/lote-07/icono-personaje.png (256 × 256 px, PNG con alfa)",
    consumo:
      "Personalidades del elenco: cabecera del panel y botón «Elegir personalidad» en portada y Configuración.",
    evid: "src/web/iconos.ts:37,90; src/web/PanelElenco.vue:50-52,84-94,147-157; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "95-icono-adversario-webp.png",
    rel: "iconos/icono-adversario.webp",
    consumo:
      "Adversarios del elenco: cabecera del panel y botón «Elegir adversario» en portada y Configuración.",
    evid: "src/web/iconos.ts:38,91; src/web/PanelElenco.vue:50-52,84-94,147-157; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244",
    estado: "en-uso",
  },
  // Lote 05: ornamentos y pie (4 recursos WebP con alfa).
  {
    thumb: "59-separador-ornamental-webp.png",
    rel: "ornamentos/separador-ornamental.webp",
    origen: "docs/art/originals/lote-05/separador-ornamental.png (1200 × 120 px, PNG con alfa)",
    consumo:
      "Separador ornamental horizontal entre secciones y filetes; se muestra centrado sobre el pie común de todas las vistas.",
    evid: "src/web/ornamentos.ts:2; src/web/SeparadorOrnamental.vue:4,9-10; src/web/PieFirenze.vue:10; src/web/App.vue:15,1369,2092",
    w: 1200,
    h: 120,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "60-esquina-ornamental-webp.png",
    rel: "ornamentos/esquina-ornamental.webp",
    origen: "docs/art/originals/lote-05/esquina-ornamental.png (240 × 240 px, PNG con alfa)",
    consumo:
      "Esquina ornamental de los paneles principales (Jugar, Academia, Progreso y Configuración), repetida en las cuatro esquinerías y espejada según la esquina.",
    evid: "src/web/ornamentos.ts:3; src/web/EsquinasPanel.vue:9-18; src/web/App.vue:7,1298,1756,1788,2069; src/web/styles.css:1370-1391",
    w: 240,
    h: 240,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "61-filigrana-central-webp.png",
    rel: "ornamentos/filigrana-central.webp",
    origen: "docs/art/originals/lote-05/filigrana-central.png (640 × 72 px, PNG con alfa)",
    consumo:
      "Filigrana ornamental centrada como remate superior de los paneles principales.",
    evid: "src/web/ornamentos.ts:4; src/web/FiligranaCentral.vue:4,9-10; src/web/App.vue:9,1757,1789,2070; src/web/styles.css:1344-1352",
    w: 640,
    h: 72,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "62-banda-pie-webp.png",
    rel: "pie/banda-pie.webp",
    origen: "docs/art/originals/lote-05/banda-pie.png (1920 × 640 px, PNG con alfa)",
    consumo:
      "Banda ilustrada del pie común con identidad FIRENZE, lirio florentino y lema «El arte de cambiar el destino».",
    evid: "src/web/ornamentos.ts:5; src/web/PieFirenze.vue:5,15; src/web/App.vue:13,2091-2093; src/web/styles.css:2474-2500",
    w: 1920,
    h: 640,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "63-retrato-estratega-webp.png",
    rel: "elenco/retrato-estratega.webp",
    origen: "docs/art/originals/lote-06/retrato-estratega.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Estratega (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "64-retrato-ingeniosa-webp.png",
    rel: "elenco/retrato-ingeniosa.webp",
    origen: "docs/art/originals/lote-06/retrato-ingeniosa.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de La Ingeniosa (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "65-retrato-profesor-webp.png",
    rel: "elenco/retrato-profesor.webp",
    origen: "docs/art/originals/lote-06/retrato-profesor.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Profesor (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "66-retrato-humanista-webp.png",
    rel: "elenco/retrato-humanista.webp",
    origen: "docs/art/originals/lote-06/retrato-humanista.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de La Humanista (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "67-retrato-capitan-webp.png",
    rel: "elenco/retrato-capitan.webp",
    origen: "docs/art/originals/lote-06/retrato-capitan.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Capitán (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "68-retrato-aprendiz-webp.png",
    rel: "elenco/retrato-aprendiz.webp",
    origen: "docs/art/originals/lote-06/retrato-aprendiz.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Aprendiz (adversario, nivel principiante) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "69-retrato-rival-webp.png",
    rel: "elenco/retrato-rival.webp",
    origen: "docs/art/originals/lote-06/retrato-rival.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Rival (adversario, nivel fácil) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "70-retrato-mecenas-webp.png",
    rel: "elenco/retrato-mecenas.webp",
    origen: "docs/art/originals/lote-06/retrato-mecenas.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de La Mecenas (adversario, nivel normal) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "71-retrato-consejero-webp.png",
    rel: "elenco/retrato-consejero.webp",
    origen: "docs/art/originals/lote-06/retrato-consejero.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Consejero (adversario, nivel difícil) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "72-retrato-magnifico-webp.png",
    rel: "elenco/retrato-magnifico.webp",
    origen: "docs/art/originals/lote-06/retrato-magnifico.png (512 × 512 px, PNG sin alfa)",
    consumo:
      "Retrato de El Magnífico (adversario, nivel experto) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelElenco.vue:128-136; src/web/App.vue:1344-1357; src/web/PreparacionPartida.vue:228-244; src/web/fichas.ts:72; src/web/FichaPersonaje.vue:51-53",
    w: 512,
    h: 512,
    alpha: false,
    estado: "en-uso",
  },
  {
    thumb: "73-medallon-estratega-webp.png",
    rel: "elenco/medallon-estratega.webp",
    origen: "docs/art/originals/lote-06/medallon-estratega.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Estratega (personalidad) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "74-medallon-ingeniosa-webp.png",
    rel: "elenco/medallon-ingeniosa.webp",
    origen: "docs/art/originals/lote-06/medallon-ingeniosa.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de La Ingeniosa (personalidad) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "75-medallon-profesor-webp.png",
    rel: "elenco/medallon-profesor.webp",
    origen: "docs/art/originals/lote-06/medallon-profesor.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Profesor (personalidad) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "76-medallon-humanista-webp.png",
    rel: "elenco/medallon-humanista.webp",
    origen: "docs/art/originals/lote-06/medallon-humanista.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de La Humanista (personalidad) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "77-medallon-capitan-webp.png",
    rel: "elenco/medallon-capitan.webp",
    origen: "docs/art/originals/lote-06/medallon-capitan.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Capitán (personalidad) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "78-medallon-aprendiz-webp.png",
    rel: "elenco/medallon-aprendiz.webp",
    origen: "docs/art/originals/lote-06/medallon-aprendiz.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Aprendiz (adversario, nivel principiante) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "79-medallon-rival-webp.png",
    rel: "elenco/medallon-rival.webp",
    origen: "docs/art/originals/lote-06/medallon-rival.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Rival (adversario, nivel fácil) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "80-medallon-mecenas-webp.png",
    rel: "elenco/medallon-mecenas.webp",
    origen: "docs/art/originals/lote-06/medallon-mecenas.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de La Mecenas (adversario, nivel normal) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "81-medallon-consejero-webp.png",
    rel: "elenco/medallon-consejero.webp",
    origen: "docs/art/originals/lote-06/medallon-consejero.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Consejero (adversario, nivel difícil) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "82-medallon-magnifico-webp.png",
    rel: "elenco/medallon-magnifico.webp",
    origen: "docs/art/originals/lote-06/medallon-magnifico.png (512 × 512 px, PNG con alfa)",
    consumo: "Medallón de El Magnífico (adversario, nivel experto) en el panel de jugador del duelo.",
    evid: "src/web/elenco.ts:188-204; src/web/PanelDuelo.vue:36,59-68; src/web/App.vue:530-531,1200-1222; src/web/App.vue:1490-1499,1617-1626",
    w: 512,
    h: 512,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "83-cuerpo-estratega-webp.png",
    rel: "elenco/cuerpo-estratega.webp",
    origen: "docs/art/originals/lote-06/cuerpo-estratega.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Estratega (personalidad) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "84-cuerpo-ingeniosa-webp.png",
    rel: "elenco/cuerpo-ingeniosa.webp",
    origen: "docs/art/originals/lote-06/cuerpo-ingeniosa.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de La Ingeniosa (personalidad) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "85-cuerpo-profesor-webp.png",
    rel: "elenco/cuerpo-profesor.webp",
    origen: "docs/art/originals/lote-06/cuerpo-profesor.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Profesor (personalidad) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "86-cuerpo-humanista-webp.png",
    rel: "elenco/cuerpo-humanista.webp",
    origen: "docs/art/originals/lote-06/cuerpo-humanista.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de La Humanista (personalidad) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "87-cuerpo-capitan-webp.png",
    rel: "elenco/cuerpo-capitan.webp",
    origen: "docs/art/originals/lote-06/cuerpo-capitan.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Capitán (personalidad) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "88-cuerpo-aprendiz-webp.png",
    rel: "elenco/cuerpo-aprendiz.webp",
    origen: "docs/art/originals/lote-06/cuerpo-aprendiz.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Aprendiz (adversario, nivel principiante) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "89-cuerpo-rival-webp.png",
    rel: "elenco/cuerpo-rival.webp",
    origen: "docs/art/originals/lote-06/cuerpo-rival.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Rival (adversario, nivel fácil) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "90-cuerpo-mecenas-webp.png",
    rel: "elenco/cuerpo-mecenas.webp",
    origen: "docs/art/originals/lote-06/cuerpo-mecenas.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de La Mecenas (adversario, nivel normal) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "91-cuerpo-consejero-webp.png",
    rel: "elenco/cuerpo-consejero.webp",
    origen: "docs/art/originals/lote-06/cuerpo-consejero.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Consejero (adversario, nivel difícil) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "92-cuerpo-magnifico-webp.png",
    rel: "elenco/cuerpo-magnifico.webp",
    origen: "docs/art/originals/lote-06/cuerpo-magnifico.png (1024 × 1536 px, PNG con alfa)",
    consumo: "Ficha de cuerpo entero de El Magnífico (adversario, nivel experto) en el diálogo de ficha narrativa.",
    evid: "src/web/elenco.ts:188-204; src/web/FichaPersonaje.vue:51-53,238-250; src/web/fichas.ts:73; src/web/App.vue:2095-2102",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "en-uso",
  },
  // Lote 08: Academia (8 portadas 1200 × 1600 y 8 capitulares 512 × 512, WebP con alfa).
  // Portadas en Inicio y Academia; capitulares en la lectura de los ocho tratados.
  {
    rel: "academia/academia-01-encerrar-y-voltear-fichas.webp",
    consumo:
      "Portada del tratado I «Encerrar y voltear fichas»: fichas de nogal que encierran una ficha de marfil en línea sobre el tablero, mostrando el volteo; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:8,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-02-las-esquinas-y-las-fichas-estables.webp",
    consumo:
      "Portada del tratado II «Las esquinas y las fichas estables»: esquina del tablero con una ficha asentada como piedra angular y una cadena estable en el borde; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:9,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-03-casillas-envenenadas.webp",
    consumo:
      "Portada del tratado III «Casillas envenenadas: la X y la C»: casillas de la X y de la C trazadas con tinta sepia junto a una esquina; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:10,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-04-movilidad.webp",
    consumo:
      "Portada del tratado IV «Movilidad: las opciones del rival»: casillas vacías iluminadas como una rosa de los vientos alrededor de las fichas rivales; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:11,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-05-la-frontera.webp",
    consumo:
      "Portada del tratado V «La frontera: no exponer fichas»: línea de tinta que marca la frontera entre fichas propias y casillas vacías; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:12,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-06-paridad-y-final-de-partida.webp",
    consumo:
      "Portada del tratado VI «Paridad y final de partida»: tablero casi lleno con pocas casillas libres y casillas pares contadas como cuentas de ábaco; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:13,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-07-tempo-y-pases.webp",
    consumo:
      "Portada del tratado VII «Tempo y pases»: reloj de arena renacentista junto a un tablero donde un bando cede el turno; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:14,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/academia-08-apertura-y-plan.webp",
    consumo:
      "Portada del tratado VIII «Apertura y plan de partida»: cuatro primeras jugadas trazadas con compás sobre el tablero y un plano de Florencia con el lirio; tarjeta de Inicio y portada del índice y del tratado en Academia.",
    evid: "src/web/academiaArte.ts:15,47-58; src/web/App.vue:1387-1419; src/web/Academia.vue:362,421",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-a.webp",
    consumo:
      "Capitular ilustrada A del primer párrafo del tratado VIII «Apertura y plan de partida».",
    evid: "src/web/academiaArte.ts:27,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-c.webp",
    consumo:
      "Capitular ilustrada C del primer párrafo del tratado III «Casillas envenenadas: la X y la C».",
    evid: "src/web/academiaArte.ts:22,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-e.webp",
    consumo:
      "Capitular ilustrada E del primer párrafo del tratado I «Encerrar y voltear fichas».",
    evid: "src/web/academiaArte.ts:20,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-f.webp",
    consumo:
      "Capitular ilustrada F del primer párrafo del tratado V «La frontera: no exponer fichas».",
    evid: "src/web/academiaArte.ts:24,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-l.webp",
    consumo:
      "Capitular ilustrada L del primer párrafo del tratado II «Las esquinas y las fichas estables».",
    evid: "src/web/academiaArte.ts:21,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-m.webp",
    consumo:
      "Capitular ilustrada M del primer párrafo del tratado IV «Movilidad: las opciones del rival».",
    evid: "src/web/academiaArte.ts:23,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-p.webp",
    consumo:
      "Capitular ilustrada P del primer párrafo del tratado VI «Paridad y final de partida».",
    evid: "src/web/academiaArte.ts:25,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  {
    rel: "academia/capitular-t.webp",
    consumo:
      "Capitular ilustrada T del primer párrafo del tratado VII «Tempo y pases».",
    evid: "src/web/academiaArte.ts:26,43-45; src/web/Academia.vue:95,487",
    estado: "en-uso",
  },
  // Lote 09: Condecoraciones (8 tipos × conseguida y bloqueada, 800 × 960 px, WebP con alfa).
  {
    rel: "condecoraciones/condecoracion-primera-victoria-conseguida.webp",
    consumo:
      "Condecoración «Primer lauro» (primera\\_victoria) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-primera-victoria-bloqueada.webp",
    consumo:
      "Condecoración «Primer lauro» (primera\\_victoria) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-racha-tres-conseguida.webp",
    consumo:
      "Condecoración «Tres lauros seguidos» (racha\\_tres) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-racha-tres-bloqueada.webp",
    consumo:
      "Condecoración «Tres lauros seguidos» (racha\\_tres) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-facil-conseguida.webp",
    consumo:
      "Condecoración «Rival domado» (victoria\\_facil) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-facil-bloqueada.webp",
    consumo:
      "Condecoración «Rival domado» (victoria\\_facil) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-dificil-conseguida.webp",
    consumo:
      "Condecoración «Cabeza fría» (victoria\\_dificil) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-dificil-bloqueada.webp",
    consumo:
      "Condecoración «Cabeza fría» (victoria\\_dificil) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-experto-conseguida.webp",
    consumo:
      "Condecoración «Corona del Magnífico» (victoria\\_experto) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-experto-bloqueada.webp",
    consumo:
      "Condecoración «Corona del Magnífico» (victoria\\_experto) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp",
    consumo:
      "Condecoración «A pulso» (victoria\\_sin\\_ayudas) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp",
    consumo:
      "Condecoración «A pulso» (victoria\\_sin\\_ayudas) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-diez-partidas-conseguida.webp",
    consumo:
      "Condecoración «Veterano del tablero» (diez\\_partidas) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-diez-partidas-bloqueada.webp",
    consumo:
      "Condecoración «Veterano del tablero» (diez\\_partidas) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-serie-ganada-conseguida.webp",
    consumo:
      "Condecoración «Serie ganada» (serie\\_ganada) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo al cerrar una partida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056,2104-2110; src/web/DialogoDesbloqueo.vue:14,111-118; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  {
    rel: "condecoraciones/condecoracion-serie-ganada-bloqueada.webp",
    consumo:
      "Condecoración «Serie ganada» (serie\\_ganada) en estado bloqueado: ilustración de la vitrina de honores compartida.",
    evid: "src/web/condecoraciones.ts:7-16,19-21,27-37; src/web/VitrinaHonores.vue:20,27-29,77-87; src/web/App.vue:32,121,1416-1445,1735-1742,2002-2056; src/web/styles.css:2291-2315,3496-3654",
    estado: "en-uso",
  },
  // Lote 10: Recursos audiovisuales de la portada (día y noche, 1600 × 900 px, 12 s, 24 fps, sin audio).
  {
    thumb: "128-escenas-portada-noche-v2-webm.png",
    rel: "escenas/portada-noche-v2.webm",
    tipo: "video",
    thumbSrc: "public/art/escenas/portada-noche.webp",
    w: 1600,
    h: 900,
    alpha: false,
    formato: "WebM VP9",
    duracion: "12 s, 24 fps, sin audio",
    origen: "docs/art/originals/lote-10/firenze-portada-noche-v2.webm (1600 × 900 px, WebM VP9, 12 s, 24 fps, sin audio)",
    consumo:
      "Fondo animado del hero de Inicio en tema oscuro (vídeo prioritario, primero en la lista de fuentes); en tema claro se usa el vídeo diurno y el póster nocturno es escenas/portada-noche.webp.",
    evid: "src/web/escenas.ts:27-45,47-48 (VIDEOS\\_ESCENAS, videoEscena); src/web/App.vue:147-156,985 (videoPortada); src/web/vistas/VistaInicio.vue:4,35,115 (FondoAnimado); src/web/FondoAnimado.vue:43-100 (visibilitychange, preload none, autoplay, muted, loop, playsinline, póster y fuentes); src/web/PreparacionPartida.vue:146,385-392 (interruptor «Animación de la portada», name animacion-fondo); src/web/estilos/04-content-scenes.css:64-87 y src/web/estilos/22-narrow-screens-connect.css:30-34 (.escena-inicio .fondo-animado); public/sw.js:136,149,166 (const VIDEO con ambos WebM, nombre de caché y precache)",
    estado: "en-uso",
  },
  {
    thumb: "129-escenas-portada-noche-v2-mp4.png",
    rel: "escenas/portada-noche-v2.mp4",
    tipo: "video",
    thumbSrc: "public/art/escenas/portada-noche.webp",
    w: 1600,
    h: 900,
    alpha: false,
    formato: "MP4 H.264",
    duracion: "12 s, 24 fps, sin audio",
    origen: "docs/art/originals/lote-10/firenze-portada-noche-v2.mp4 (1600 × 900 px, MP4 H.264, 12 s, 24 fps, sin audio)",
    consumo:
      "Fondo animado del hero de Inicio en tema oscuro (vídeo alternativo para navegadores sin WebM, segundo en la lista de fuentes); no se precarga en la PWA y se sirve desde la caché bajo demanda.",
    evid: "src/web/escenas.ts:27-45,47-48 (VIDEOS\\_ESCENAS, videoEscena); src/web/App.vue:147-156,985 (videoPortada); src/web/vistas/VistaInicio.vue:4,35,115 (FondoAnimado); src/web/FondoAnimado.vue:43-100 (visibilitychange, preload none, autoplay, muted, loop, playsinline, póster y fuentes); src/web/PreparacionPartida.vue:146,385-392 (interruptor «Animación de la portada», name animacion-fondo); src/web/estilos/04-content-scenes.css:64-87 y src/web/estilos/22-narrow-screens-connect.css:30-34 (.escena-inicio .fondo-animado); public/sw.js:136,149,166 (const VIDEO con ambos WebM; caché bajo demanda del MP4)",
    estado: "en-uso",
  },
  {
    thumb: "130-escenas-portada-dia-v1-webm.png",
    rel: "escenas/portada-dia-v1.webm",
    tipo: "video",
    thumbSrc: "public/art/escenas/portada-dia.webp",
    w: 1600,
    h: 900,
    alpha: false,
    formato: "WebM VP9",
    duracion: "12 s, 24 fps, sin audio",
    origen: "docs/art/originals/lote-10/firenze-portada-dia-v1.webm (1600 × 900 px, WebM VP9, 12 s, 24 fps, sin audio)",
    consumo:
      "Fondo animado del hero de Inicio en tema claro (vídeo prioritario, primero en la lista de fuentes); en tema oscuro se usa el vídeo nocturno y el póster diurno es escenas/portada-dia.webp.",
    evid: "src/web/escenas.ts:27-45,47-48 (VIDEOS\\_ESCENAS, videoEscena); src/web/App.vue:147-156,985 (videoPortada); src/web/vistas/VistaInicio.vue:4,35,115 (FondoAnimado); src/web/FondoAnimado.vue:43-100 (visibilitychange, preload none, autoplay, muted, loop, playsinline, póster y fuentes); src/web/PreparacionPartida.vue:146,385-392 (interruptor «Animación de la portada», name animacion-fondo); src/web/estilos/04-content-scenes.css:64-87 y src/web/estilos/22-narrow-screens-connect.css:30-34 (.escena-inicio .fondo-animado); public/sw.js:136,149,166 (const VIDEO con ambos WebM, nombre de caché y precache)",
    estado: "en-uso",
  },
  {
    thumb: "131-escenas-portada-dia-v1-mp4.png",
    rel: "escenas/portada-dia-v1.mp4",
    tipo: "video",
    thumbSrc: "public/art/escenas/portada-dia.webp",
    w: 1600,
    h: 900,
    alpha: false,
    formato: "MP4 H.264",
    duracion: "12 s, 24 fps, sin audio",
    origen: "docs/art/originals/lote-10/firenze-portada-dia-v1.mp4 (1600 × 900 px, MP4 H.264, 12 s, 24 fps, sin audio)",
    consumo:
      "Fondo animado del hero de Inicio en tema claro (vídeo alternativo para navegadores sin WebM, segundo en la lista de fuentes); no se precarga en la PWA y se sirve desde la caché bajo demanda.",
    evid: "src/web/escenas.ts:27-45,47-48 (VIDEOS\\_ESCENAS, videoEscena); src/web/App.vue:147-156,985 (videoPortada); src/web/vistas/VistaInicio.vue:4,35,115 (FondoAnimado); src/web/FondoAnimado.vue:43-100 (visibilitychange, preload none, autoplay, muted, loop, playsinline, póster y fuentes); src/web/PreparacionPartida.vue:146,385-392 (interruptor «Animación de la portada», name animacion-fondo); src/web/estilos/04-content-scenes.css:64-87 y src/web/estilos/22-narrow-screens-connect.css:30-34 (.escena-inicio .fondo-animado); public/sw.js:136,149,166 (const VIDEO con ambos WebM; caché bajo demanda del MP4)",
    estado: "en-uso",
  },
];

// Originales conservados en docs/art/originals/ (lotes 01–10 y colección; no servidos).
// Rellena desde el disco lo que no haga falta declarar a mano: miniatura, dimensiones, canales y origen.
function normalizarItems(items) {
  const originales = [];
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.png$/i.test(entry.name)) originales.push(claveRel(full));
    }
  })(path.join(ROOT, "docs/art/originals"));
  // Los vídeos numeran sus miniaturas a mano (128–131); los huecos 57–58 son recursos retirados.
  let siguienteNumero =
    items.reduce((maximo, it) => {
      const prefijo = it.tipo === "video" ? null : /^(\d+)-/.exec(it.thumb ?? "");
      return prefijo ? Math.max(maximo, Number(prefijo[1])) : maximo;
    }, 0) + 1;
  items.forEach((it) => {
    it.thumb ??= `${String(siguienteNumero++).padStart(2, "0")}-${it.rel.replaceAll("/", "-").replaceAll(".", "-")}.png`;
    if (it.tipo === "video") return;
    const meta = info(path.join(ROOT, "public/art", it.rel));
    it.w ??= meta.w;
    it.h ??= meta.h;
    it.alpha ??= meta.alpha;
    if (it.origen === undefined) {
      const nombre = path.basename(it.rel).replace(/\.[^.]+$/, ".png");
      const candidatos = originales.filter((o) => path.basename(o) === nombre);
      if (candidatos.length !== 1) {
        throw new Error(
          `No se puede derivar el origen de public/art/${it.rel} (${candidatos.length} candidatos); declara ITEMS.origen`,
        );
      }
      const rel = candidatos[0];
      const om = info(path.join(ROOT, rel));
      it.origen = `${rel} (${om.w} × ${om.h} px, PNG ${om.alpha ? "con" : "sin"} alfa)`;
    }
  });
}
normalizarItems(ITEMS);

const ORIGINALS = [
  {
    lote: "lote-01",
    name: "logo-firenze.png",
    w: 1774,
    h: 887,
    alpha: true,
    estado: "Origen de public/art/emblema-firenze.webp (1280 × 640 px)",
  },
  {
    lote: "lote-01",
    name: "favicon-firenze.png",
    w: 1254,
    h: 1254,
    alpha: true,
    estado: "Origen de public/art/favicon-firenze.png (512 × 512 px)",
  },
  {
    lote: "lote-01",
    name: "cartela-firenze.png",
    w: 1774,
    h: 887,
    alpha: true,
    estado: "Sin consumidor; no servido en public/art/ (se conserva el original; integración futura solo con consumidor real y aprobación de Alfredo)",
  },
  {
    lote: "lote-01",
    name: "cabecera-01-arno.png",
    w: 2172,
    h: 724,
    alpha: false,
    estado: "Origen de public/art/cabecera-01-arno.webp (1920 × 640 px)",
  },
  {
    lote: "lote-01",
    name: "cabecera-02-duomo.png",
    w: 2172,
    h: 724,
    alpha: false,
    estado: "Origen de public/art/cabecera-02-duomo.webp (1920 × 640 px)",
  },
  {
    lote: "lote-01",
    name: "cabecera-03-palazzo.png",
    w: 2172,
    h: 724,
    alpha: false,
    estado: "Origen de public/art/cabecera-03-palazzo.webp (1920 × 640 px)",
  },
  {
    lote: "lote-01",
    name: "cabecera-04-jardin.png",
    w: 2172,
    h: 724,
    alpha: false,
    estado: "Origen de public/art/cabecera-04-jardin.webp (1920 × 640 px)",
  },
  {
    lote: "lote-01",
    name: "cabecera-05-colinas.png",
    w: 2172,
    h: 724,
    alpha: false,
    estado: "Origen de public/art/cabecera-05-colinas.webp (1920 × 640 px)",
  },
  {
    lote: "lote-02",
    name: "portada-dia.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-dia.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "portada-noche.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-noche.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "duelo-dia.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/duelo-dia.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "duelo-noche.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/duelo-noche.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "academia-dia.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/academia-dia.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "academia-noche.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/academia-noche.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "honores-dia.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/honores-dia.webp (1672 × 941 px)",
  },
  {
    lote: "lote-02",
    name: "honores-noche.png",
    w: 1672,
    h: 941,
    alpha: false,
    estado: "Origen de public/art/escenas/honores-noche.webp (1672 × 941 px)",
  },
  {
    lote: "lote-03",
    name: "marco-tablero.png",
    w: 1254,
    h: 1254,
    alpha: true,
    estado: "Origen de public/art/tablero/marco-tablero.webp (800 × 800 px)",
  },
  {
    lote: "lote-03",
    name: "ficha-clara.png",
    w: 1254,
    h: 1254,
    alpha: true,
    estado: "Origen de public/art/tablero/ficha-clara.webp (256 × 256 px)",
  },
  {
    lote: "lote-03",
    name: "ficha-oscura.png",
    w: 1254,
    h: 1254,
    alpha: true,
    estado: "Origen de public/art/tablero/ficha-oscura.webp (256 × 256 px)",
  },
  {
    lote: "lote-03",
    name: "barra-turno.png",
    w: 2172,
    h: 724,
    alpha: true,
    estado: "Origen de public/art/tablero/barra-turno.webp (1200 × 207 px)",
  },
  {
    lote: "lote-03",
    name: "barra-marcador.png",
    w: 2172,
    h: 724,
    alpha: true,
    estado: "Origen de public/art/tablero/barra-marcador.webp (1200 × 209 px)",
  },
  {
    lote: "lote-03",
    name: "textura-nogal.png",
    w: 1254,
    h: 1254,
    alpha: false,
    estado: "Origen de public/art/materiales/textura-nogal.webp (1024 × 1024 px)",
  },
  {
    lote: "lote-03",
    name: "textura-marmol.png",
    w: 1254,
    h: 1254,
    alpha: false,
    estado: "Origen de public/art/materiales/textura-marmol.webp (1024 × 1024 px)",
  },
  {
    lote: "lote-03",
    name: "textura-cuero.png",
    w: 1254,
    h: 1254,
    alpha: true,
    estado: "Origen de public/art/materiales/textura-cuero.webp (512 × 512 px)",
  },
  {
    lote: "lote-03",
    name: "manuscrito-base.png",
    w: 1086,
    h: 1448,
    alpha: false,
    estado: "Origen de public/art/materiales/manuscrito-base.webp (1086 × 1448 px)",
  },
  {
    lote: "lote-04",
    name: "icono-inicio.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-inicio.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-jugar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-jugar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-academia.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-academia.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-progreso.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-progreso.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-configuracion.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-configuracion.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-sonido-activo.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-sonido-activo.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-sonido-silenciado.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-sonido-silenciado.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-tema-automatico.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-tema-automatico.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-tema-claro.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-tema-claro.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-tema-oscuro.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-tema-oscuro.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-continuar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-continuar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-cerrar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-cerrar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-anterior.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-anterior.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-siguiente.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-siguiente.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-confirmar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-confirmar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-sugerencia.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-sugerencia.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-aviso.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-aviso.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-deshacer.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-deshacer.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-abandonar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-abandonar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-nueva-partida.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-nueva-partida.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-como-jugar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-como-jugar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-reiniciar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-reiniciar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-comprobar.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-comprobar.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-ver-solucion.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-ver-solucion.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-modalidad-clasica.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-modalidad-clasica.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-modalidad-rapida.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-modalidad-rapida.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-modalidad-mejor-de-tres.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-modalidad-mejor-de-tres.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-modalidad-entrenamiento.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-modalidad-entrenamiento.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-estado-victoria.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-estado-victoria.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-estado-derrota.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-estado-derrota.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-estado-empate.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-estado-empate.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-estado-bloqueado.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Sin consumidor; no servido en public/art/ (se conserva el original)",
  },
  {
    lote: "lote-04",
    name: "icono-candado.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Sin consumidor; no servido en public/art/ (se conserva el original)",
  },
  {
    lote: "lote-05",
    name: "separador-ornamental.png",
    w: 1200,
    h: 120,
    alpha: true,
    estado: "Origen de public/art/ornamentos/separador-ornamental.webp (1200 × 120 px)",
  },
  {
    lote: "lote-05",
    name: "esquina-ornamental.png",
    w: 240,
    h: 240,
    alpha: true,
    estado: "Origen de public/art/ornamentos/esquina-ornamental.webp (240 × 240 px)",
  },
  {
    lote: "lote-05",
    name: "filigrana-central.png",
    w: 640,
    h: 72,
    alpha: true,
    estado: "Origen de public/art/ornamentos/filigrana-central.webp (640 × 72 px)",
  },
  {
    lote: "lote-05",
    name: "banda-pie.png",
    w: 1920,
    h: 640,
    alpha: true,
    estado: "Origen de public/art/pie/banda-pie.webp (1920 × 640 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-aprendiz.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-aprendiz.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-capitan.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-capitan.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-consejero.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-consejero.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-estratega.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-estratega.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-humanista.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-humanista.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-ingeniosa.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-ingeniosa.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-magnifico.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-magnifico.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-mecenas.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-mecenas.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-profesor.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-profesor.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "cuerpo-rival.png",
    w: 1024,
    h: 1536,
    alpha: true,
    estado: "Origen de public/art/elenco/cuerpo-rival.webp (1024 × 1536 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-aprendiz.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-aprendiz.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-capitan.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-capitan.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-consejero.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-consejero.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-estratega.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-estratega.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-humanista.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-humanista.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-ingeniosa.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-ingeniosa.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-magnifico.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-magnifico.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-mecenas.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-mecenas.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-profesor.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-profesor.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "medallon-rival.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/elenco/medallon-rival.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-aprendiz.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-aprendiz.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-capitan.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-capitan.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-consejero.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-consejero.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-estratega.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-estratega.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-humanista.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-humanista.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-ingeniosa.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-ingeniosa.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-magnifico.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-magnifico.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-mecenas.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-mecenas.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-profesor.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-profesor.webp (512 × 512 px)",
  },
  {
    lote: "lote-06",
    name: "retrato-rival.png",
    w: 512,
    h: 512,
    alpha: false,
    estado: "Origen de public/art/elenco/retrato-rival.webp (512 × 512 px)",
  },
  {
    lote: "lote-07",
    name: "icono-personaje.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-personaje.webp (256 × 256 px)",
  },
  {
    lote: "lote-07",
    name: "icono-adversario.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-adversario.webp (256 × 256 px)",
  },
  {
    lote: "lote-08",
    name: "academia-01-encerrar-y-voltear-fichas.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-01-encerrar-y-voltear-fichas.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-02-las-esquinas-y-las-fichas-estables.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-02-las-esquinas-y-las-fichas-estables.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-03-casillas-envenenadas.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-03-casillas-envenenadas.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-04-movilidad.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-04-movilidad.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-05-la-frontera.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-05-la-frontera.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-06-paridad-y-final-de-partida.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-06-paridad-y-final-de-partida.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-07-tempo-y-pases.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-07-tempo-y-pases.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "academia-08-apertura-y-plan.png",
    w: 1200,
    h: 1600,
    alpha: true,
    estado: "Origen de public/art/academia/academia-08-apertura-y-plan.webp (1200 × 1600 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-a.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-a.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-c.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-c.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-e.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-e.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-f.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-f.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-l.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-l.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-m.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-m.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-p.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-p.webp (512 × 512 px)",
  },
  {
    lote: "lote-08",
    name: "capitular-t.png",
    w: 512,
    h: 512,
    alpha: true,
    estado: "Origen de public/art/academia/capitular-t.webp (512 × 512 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-primera-victoria-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-primera-victoria-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-primera-victoria-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-primera-victoria-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-racha-tres-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-racha-tres-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-racha-tres-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-racha-tres-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-facil-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-facil-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-facil-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-facil-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-dificil-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-dificil-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-dificil-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-dificil-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-experto-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-experto-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-experto-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-experto-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-sin-ayudas-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-victoria-sin-ayudas-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-diez-partidas-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-diez-partidas-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-diez-partidas-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-diez-partidas-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-serie-ganada-conseguida.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-serie-ganada-conseguida.webp (800 × 960 px)",
  },
  {
    lote: "lote-09",
    name: "condecoracion-serie-ganada-bloqueada.png",
    w: 800,
    h: 960,
    alpha: true,
    estado: "Origen de public/art/condecoraciones/condecoracion-serie-ganada-bloqueada.webp (800 × 960 px)",
  },
  {
    lote: "lote-10",
    name: "firenze-portada-noche-v2.webm",
    tipo: "video",
    formato: "WebM VP9, 12 s, 24 fps, sin audio",
    w: 1600,
    h: 900,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-noche-v2.webm (1600 × 900 px, copia byte a byte sin recodificar)",
  },
  {
    lote: "lote-10",
    name: "firenze-portada-noche-v2.mp4",
    tipo: "video",
    formato: "MP4 H.264, 12 s, 24 fps, sin audio",
    w: 1600,
    h: 900,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-noche-v2.mp4 (1600 × 900 px, copia byte a byte sin recodificar)",
  },
  {
    lote: "lote-10",
    name: "firenze-portada-dia-v1.webm",
    tipo: "video",
    formato: "WebM VP9, 12 s, 24 fps, sin audio",
    w: 1600,
    h: 900,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-dia-v1.webm (1600 × 900 px, copia byte a byte sin recodificar)",
  },
  {
    lote: "lote-10",
    name: "firenze-portada-dia-v1.mp4",
    tipo: "video",
    formato: "MP4 H.264, 12 s, 24 fps, sin audio",
    w: 1600,
    h: 900,
    alpha: false,
    estado: "Origen de public/art/escenas/portada-dia-v1.mp4 (1600 × 900 px, copia byte a byte sin recodificar)",
  },
  {
    lote: "coleccion",
    name: "leather-original.png",
    w: 300,
    h: 300,
    alpha: true,
    estado: "Origen de public/art/materiales/textura-cuero-tenido.webp (300 × 300 px)",
  },
];

// Miniatura de la cartela original sin consumidor (no servida).
// Las dimensiones y canales de los originales también se derivan del disco si faltan.
for (const o of ORIGINALS) {
  if (o.tipo !== "video" && (o.w === undefined || o.h === undefined || o.alpha === undefined)) {
    const meta = info(path.join(ROOT, `docs/art/originals/${o.lote}/${o.name}`));
    o.w ??= meta.w;
    o.h ??= meta.h;
    o.alpha ??= meta.alpha;
  }
}

const CARTELA_THUMB = {
  thumb: "08-cartela-firenze-original-png.png",
  src: "docs/art/originals/lote-01/cartela-firenze.png",
  w: 1774,
  h: 887,
  alpha: true,
};

// Evidencia de consumo en el código: si falta un fichero o una aguja, se aborta.
const CHECKS = [
  {
    file: "src/web/App.vue",
    needles: [
      "cabecera-01-arno.webp",
      "cabecera-02-duomo.webp",
      "cabecera-03-palazzo.webp",
      "cabecera-04-jardin.webp",
      "cabecera-05-colinas.webp",
      "'emblema-firenze.webp'",
      "cabeceraUrl",
      "emblemaUrl",
      "header-art",
      "estiloEscena('inicio')",
      "estiloEscena('jugar')",
      "estiloEscena('academia')",
      "estiloEscena('progreso')",
      "estiloEscena('configuracion')",
      "LOGROS",
      "art-barra-turno",
      "art-barra-marcador",
      "art-textura-nogal",
      "art-textura-marmol",
      "art-textura-cuero",
      "art-cuero-tenido",
      "art-manuscrito",
      "recursosIconos",
      "boton-icono",
      "PieFirenze",
      "PanelDuelo",
      "FichaPersonaje",
      "recursosCondecoraciones",
      "DialogoDesbloqueo",
      "alternarSonido",
      "sonidoActivo",
      "sonidoSilenciado",
      "ciclarApariencia",
      "siguienteApariencia",
      "irAInicio",
      "indiceCabecera",
      "accion-cabecera",
      "VitrinaHonores",
      "vitrina-arena",
      "videoPortada",
    ],
  },
  {
    file: "src/web/vistas/VistaInicio.vue",
    needles: [
      '<FondoAnimado',
      "videoPortada",
      ':recursos="recursos"',
      "EsquinasPanel",
      "PanelElenco",
      "MODOS_PORTADA",
      "rejilla-modos",
      "modo-emblema",
      "hero-duelo",
      "hero-medallon",
      "hero-indicadores",
      "INDICADORES_PORTADA",
      "como-jugar",
      "inicio-academia",
      "inicio-tratados",
      "inicio-tratado-portada",
      "SeparadorOrnamental",
      "ACENTOS_TRATADO",
      "vitrina-inicio",
      "portadasTratados",
      "tratadosPortada",
      "iconos.continuar",
    ],
  },
  {
    file: "src/web/vistas/VistaConfiguracion.vue",
    needles: ["PreparacionPartida"],
  },
  {
    file: "src/web/vistas/VistaProgreso.vue",
    needles: ["honor-imagen"],
  },
  {
    file: "src/web/PreparacionPartida.vue",
    needles: ["animacion-fondo", "Animación de la portada"],
  },
  {
    file: "src/web/FondoAnimado.vue",
    needles: ["visibilitychange", 'preload="none"', 'class="fondo-animado"'],
  },
  {
    file: "public/sw.js",
    needles: ["const VIDEO", "art/escenas/portada-dia-v1.webm", "art/escenas/portada-noche-v2.webm"],
  },
  {
    file: "src/web/apariencia.ts",
    needles: ["siguienteApariencia"],
  },
  {
    file: "src/web/sonido.ts",
    needles: ["crearReproductorSonido", "AudioContext"],
  },
  {
    file: "src/web/condecoraciones.ts",
    needles: [
      "CONDECORACIONES",
      "rutaCondecoracion",
      "recursosCondecoraciones",
      "ESTADOS_CONDECORACION",
    ],
  },
  {
    file: "src/web/DialogoDesbloqueo.vue",
    needles: [
      "desbloqueo-icono",
      "imagen: string",
      ':src="props.imagen"',
    ],
  },
  {
    file: "src/web/academiaArte.ts",
    needles: ["PORTADAS_ACADEMIA", "portadasTratados", "rutaPortadaAcademia", "CAPITULARES_ACADEMIA", "rutaCapitularAcademia"],
  },
  {
    file: "src/web/Academia.vue",
    needles: [
      "rutaPortadaAcademia",
      "rutaCapitularAcademia",
    ],
  },
  {
    file: "src/web/componentes/AcademiaIndice.vue",
    needles: ['class="libro-imagen"'],
  },
  {
    file: "src/web/componentes/AcademiaCabeceraLeccion.vue",
    needles: ['class="academia-leccion-portada-imagen"'],
  },
  {
    file: "src/web/componentes/AcademiaLectura.vue",
    needles: ['class="capitular"'],
  },
  {
    file: "src/web/componentes/AcademiaPracticaPanel.vue",
    needles: ["iconos.reiniciar", "iconos.comprobar", "iconos.verSolucion"],
  },
  {
    file: "src/web/VitrinaHonores.vue",
    needles: ["recursosCondecoraciones", "vitrina-medallas", "vitrina-imagen", "vitrina-tooltip"],
  },
  {
    file: "src/web/elenco.ts",
    needles: [
      "PIEZAS_ELENCO",
      "rutaElenco",
      "recursosElenco",
      "FIGURAS_ELENCO",
    ],
  },
  {
    file: "src/web/PanelElenco.vue",
    needles: [
      "recursosElenco",
      "recursos.retrato",
      "elenco-retrato",
      "iconos.confirmar",
      "iconos.personaje",
      "iconos.adversario",
      "elenco-panel--",
      "--art-cuero-tenido",
      "--fz-grupo-personalidad-fondo",
    ],
  },
  {
    file: "src/web/PanelDuelo.vue",
    needles: [
      "recursosElenco",
      "recursos.medallon",
      "jugador-medallon-imagen",
      "--art-cuero-tenido",
      "--fz-grupo-personalidad-fondo",
    ],
  },
  {
    file: "src/web/FichaPersonaje.vue",
    needles: [
      "contenido.value.retrato",
      "contenido.value.cuerpo",
      "ficha-imagen",
      "FiligranaCentral",
      "iconos.cerrar",
      "iconos.confirmar",
      "ficha-cerrar",
      "ficha-nav",
      "--art-cuero-tenido",
      "--fz-grupo-personalidad-fondo",
    ],
  },
  {
    file: "src/web/fichas.ts",
    needles: [
      "recursos.retrato",
      "recursos.cuerpo",
      "contenidoFicha",
    ],
  },
  {
    file: "src/web/Lesson.vue",
    needles: [
      "recursosIconos",
      "boton-icono",
      "iconos.anterior",
      "iconos.siguiente",
    ],
  },
  {
    file: "src/web/iconos.ts",
    needles: [
      "'iconos/icono-inicio.webp'",
      "'iconos/icono-personaje.webp'",
      "'iconos/icono-adversario.webp'",
      "ICONO_APARIENCIA",
      "modalidadClasica",
      "modalidadRapida",
      "modalidadMejorDeTres",
      "modalidadEntrenamiento",
    ],
  },
  {
    file: "src/web/materiales.ts",
    needles: [
      "'tablero/marco-tablero.webp'",
      "'tablero/ficha-clara.webp'",
      "'tablero/ficha-oscura.webp'",
      "'tablero/barra-turno.webp'",
      "'tablero/barra-marcador.webp'",
      "'materiales/textura-nogal.webp'",
      "'materiales/textura-marmol.webp'",
      "'materiales/textura-cuero.webp'",
      "'materiales/textura-cuero-tenido.webp'",
      "'materiales/manuscrito-base.webp'",
      "MARGEN_HUECO_TABLERO",
    ],
  },
  {
    file: "src/web/tema.css",
    needles: [
      "--fz-grupo-personalidad-fondo: #1b443c",
      "--fz-grupo-adversario-fondo: #6a2521",
      "--fz-grupo-oro: #e2c183",
      "--fz-grupo-cuero-tamano: 300px",
      "--fz-academia-centro",
      "--fz-academia-analisis-papel",
      "--fz-duracion-entrada: 220ms",
      "--fz-duracion-celebracion: 1100ms",
    ],
  },
  {
    file: "src/web/Board.vue",
    needles: [
      "board-marco",
      "--marco-tablero",
      "--ficha-clara",
      "--ficha-oscura",
      "recursos?: RecursosMateriales",
    ],
  },
  {
    file: "src/web/escenas.ts",
    needles: [
      "'escenas/portada-dia.webp'",
      "'escenas/portada-noche.webp'",
      "'escenas/portada-dia.webp'",
      "'escenas/duelo-dia.webp'",
      "'escenas/duelo-noche.webp'",
      "'escenas/academia-dia.webp'",
      "'escenas/academia-noche.webp'",
      "'escenas/honores-dia.webp'",
      "'escenas/honores-noche.webp'",
      "VISTA_ESCENA",
      "VIDEOS_ESCENAS",
      "videoEscena",
      "'escenas/portada-dia-v1.webm'",
      "'escenas/portada-dia-v1.mp4'",
      "'escenas/portada-noche-v2.webm'",
      "'escenas/portada-noche-v2.mp4'",
    ],
  },
  {
    file: "index.html",
    needles: ["./art/favicon-firenze.png"],
  },
  {
    file: "src/web/estilos/02-header-brand.css",
    needles: [".header-art", ".header-paisaje", ".header-emblema", ".marca-cartela"],
  },
  {
    file: "src/web/estilos/03-nav-band.css",
    needles: [".accion-cabecera"],
  },
  {
    file: "src/web/estilos/04-content-scenes.css",
    needles: [".escena-jugar", ".escena-inicio .fondo-animado"],
  },
  {
    file: "src/web/estilos/08-buttons.css",
    needles: [".boton", ".boton-icono"],
  },
  {
    file: "src/web/estilos/09-parchment-panels.css",
    needles: [".panel-ornamentado", ".panel-esquina--sd", "scaleX(-1)"],
  },
  {
    file: "src/web/estilos/15-progress.css",
    needles: [".honor-imagen", ".honor--conseguido", ".honor--bloqueado"],
  },
  {
    file: "src/web/estilos/17-footer.css",
    needles: [".pie-banda"],
  },
  {
    file: "src/web/estilos/21-home.css",
    needles: [
      ".hero-duelo",
      ".hero-indicadores",
      ".rejilla-modos",
      ".modo-emblema",
      ".como-jugar",
      ".inicio-academia",
      ".inicio-tratados",
      ".inicio-tratado-portada",
      ".inicio-honores .vitrina",
    ],
  },
  {
    file: "src/web/estilos/22-narrow-screens-connect.css",
    needles: [".escena-inicio .fondo-animado"],
  },
  {
    file: "src/web/ornamentos.ts",
    needles: [
      "'ornamentos/separador-ornamental.webp'",
      "'pie/banda-pie.webp'",
      "ORNAMENTOS",
    ],
  },
  {
    file: "src/web/SeparadorOrnamental.vue",
    needles: ["separador-ornamental"],
  },
  {
    file: "src/web/EsquinasPanel.vue",
    needles: ["panel-esquina--si", "panel-esquina--id", "ornamentos.esquina"],
  },
  {
    file: "src/web/FiligranaCentral.vue",
    needles: ["filigrana-central"],
  },
  {
    file: "src/web/PieFirenze.vue",
    needles: ["bandaPie", "pie-banda"],
  },
];
for (const check of CHECKS) {
  const fpath = path.join(ROOT, check.file);
  if (!fs.existsSync(fpath)) {
    throw new Error(`Fichero de evidencia inexistente: ${check.file}`);
  }
  const content = fs.readFileSync(fpath, "utf8");
  for (const needle of check.needles) {
    if (!content.includes(needle)) {
      throw new Error(`Evidencia de consumo ausente: ${check.file} no contiene ${JSON.stringify(needle)}`);
    }
  }
}

// 1. Comprobar recursivamente que public/art/ coincide exactamente con ITEMS.
const publicArtDir = path.join(ROOT, "public/art");
const realFiles = [];
function walkPublicArt(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkPublicArt(full);
    else realFiles.push(path.relative(publicArtDir, full).split(path.sep).join("/"));
  }
}
walkPublicArt(publicArtDir);
realFiles.sort();
const declared = ITEMS.map((it) => it.rel).sort();
const missing = declared.filter((f) => !realFiles.includes(f));
const extra = realFiles.filter((f) => !declared.includes(f));
if (missing.length > 0) {
  throw new Error(`Faltan en public/art/ ficheros declarados en ITEMS: ${missing.join(", ")}`);
}
if (extra.length > 0) {
  throw new Error(`Ficheros de public/art/ no declarados en ITEMS: ${extra.join(", ")}`);
}

function checkMeta(file, expected, label) {
  const meta = info(file);
  const expectedBands = expected.alpha ? 4 : 3;
  if (
    meta.w !== expected.w ||
    meta.h !== expected.h ||
    meta.bands !== expectedBands ||
    meta.alpha !== expected.alpha
  ) {
    throw new Error(
      `Metadatos inesperados en ${label}: esperado ${expected.w}x${expected.h}, ${expectedBands} bandas (alfa=${expected.alpha}); real ${meta.w}x${meta.h}, ${meta.bands} bandas (alfa=${meta.alpha})`,
    );
  }
  return meta;
}

function makeThumb(srcRel, thumb, expected) {
  const src = path.join(ROOT, srcRel);
  const meta = checkMeta(src, expected, srcRel);
  const finalPng = path.join(THUMBS, thumb);
  const stat = fs.statSync(src);
  const firma = JSON.stringify({
    version: VERSION_CACHE,
    srcRel,
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    w: meta.w,
    h: meta.h,
    alpha: meta.alpha,
  });
  if (fs.existsSync(finalPng) && cache.thumbs[thumb] === firma) {
    thumbsReutilizadas += 1;
    return;
  }
  const scale = 232 / Math.max(meta.w, meta.h);
  const scaled = path.join(TMP, `${thumb}.scaled.png`);
  const embedded = path.join(TMP, `${thumb}.embedded.png`);
  const tw = Math.round(meta.w * scale);
  const thh = Math.round(meta.h * scale);
  vips("resize", src, scaled, String(scale), "--vscale", String(scale));
  const left = Math.round((440 - tw) / 2);
  const top = Math.round((280 - thh) / 2);
  const embedBg = meta.alpha ? "255 255 255 0" : "255 255 255";
  vips(
    "embed",
    scaled,
    embedded,
    String(left),
    String(top),
    "440",
    "280",
    "--extend",
    "background",
    "--background",
    embedBg,
  );
  if (meta.alpha) {
    vips("flatten", embedded, finalPng, "--background", "255 255 255");
  } else {
    fs.copyFileSync(embedded, finalPng);
  }
  olvidarMeta(finalPng);
  const th = info(finalPng);
  if (th.w !== 440 || th.h !== 280 || th.bands !== 3 || th.alpha) {
    throw new Error(`Miniatura mal generada ${thumb}: ${JSON.stringify(th)}`);
  }
  cache.thumbs[thumb] = firma;
  thumbsRegeneradas += 1;
}

for (const it of ITEMS) {
  if (it.tipo === "video") {
    if (!it.thumbSrc) throw new Error(`Vídeo sin thumbSrc: ${it.rel}`);
    const meta = info(path.join(ROOT, it.thumbSrc));
    if (meta.w < 1 || meta.h < 1) throw new Error(`Miniatura de origen inválida: ${it.thumbSrc}`);
    makeThumb(it.thumbSrc, it.thumb, meta);
  } else {
    makeThumb(`public/art/${it.rel}`, it.thumb, it);
  }
}
makeThumb(CARTELA_THUMB.src, CARTELA_THUMB.thumb, CARTELA_THUMB);

// 2. Actualizar el .tex de forma idempotente por anclas únicas.
const texPrevio = fs.readFileSync(TEX, "utf8");
let tex = texPrevio;

function replaceLineByAnchor(anchor, buildLine) {
  const lines = tex.split("\n");
  const idxs = lines.map((l, i) => (l.includes(anchor) ? i : -1)).filter((i) => i !== -1);
  if (idxs.length !== 1) throw new Error(`Ancla no única (${idxs.length}): ${anchor}`);
  lines[idxs[0]] = buildLine();
  tex = lines.join("\n");
}

function replaceLineByPrefix(prefix, newLine) {
  const lines = tex.split("\n");
  const idxs = lines.map((l, i) => (l.startsWith(prefix) ? i : -1)).filter((i) => i !== -1);
  if (idxs.length !== 1) throw new Error(`Fila no única (${idxs.length}) para prefijo: ${prefix}`);
  lines[idxs[0]] = newLine;
  tex = lines.join("\n");
}

for (const it of ITEMS) {
  const fpath = path.join(ROOT, "public/art", it.rel);
  const esVideo = it.tipo === "video";
  const meta = esVideo ? { w: it.w, h: it.h } : checkMeta(fpath, it, `public/art/${it.rel}`);
  const bytes = fs.statSync(fpath).size;
  const fmt = esVideo
    ? it.formato
    : it.rel.endsWith(".png")
      ? meta.alpha
        ? "PNG con alfa"
        : "PNG sin alfa"
      : meta.alpha
        ? "WebP con alfa"
        : "WebP sin alfa";
  const datos = esVideo
    ? String.raw`$ ${it.w} \times ${it.h} $ px\newline ${it.formato}\newline ${it.duracion}\newline ${intTex(bytes)} B\newline ${kib(bytes)} KiB`
    : String.raw`$ ${meta.w} \times ${meta.h} $ px\newline ${fmt}\newline ${intTex(bytes)} B\newline ${kib(bytes)} KiB`;
  const estado = it.estado ?? "en-uso";
  const usoCaja =
    estado === "reservado"
      ? String.raw`{\setlength{\fboxsep}{2pt}\colorbox{fzwarnbg}{\textcolor{fzwarn}{\scriptsize\textbf{Reservado}}}}`
      : String.raw`\colorbox{fzokbg}{\textcolor{fzok}{\scriptsize\textbf{En uso}}}`;
  const consumo =
    estado === "reservado" ? `${it.consumo} Sin consumo todavía.` : it.consumo;
  const anchor = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}}`;
  const row = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}} & \vspace{0pt}\texttt{\footnotesize ${ab(`art/${it.rel}`)}}\newline {\scriptsize\color{fzmuted} Origen: ${ab(it.origen)}\newline Consumo: ${consumo}\newline Evidencia: ${ab(it.evid)}\par} & ${datos} & ${usoCaja} \\`;
  replaceLineByAnchor(anchor, () => row);
}

for (const o of ORIGINALS) {
  const rel = `docs/art/originals/${o.lote}/${o.name}`;
  const fpath = path.join(ROOT, rel);
  const meta = o.tipo === "video" ? { w: o.w, h: o.h } : checkMeta(fpath, o, rel);
  const bytes = fs.statSync(fpath).size;
  const fmt = o.tipo === "video" ? o.formato : meta.alpha ? "PNG con alfa" : "PNG sin alfa";
  const prefix = String.raw`\texttt{\footnotesize ` + ab(rel) + "}";
  const row = String.raw`${prefix} & $ ${meta.w} \times ${meta.h} $ px & ${fmt} & ${intTex(bytes)} B\newline ${kib(bytes)} KiB & ${ab(o.estado)} \\`;
  replaceLineByPrefix(prefix, row);
}

const texCambiado = tex !== texPrevio;
if (texCambiado) fs.writeFileSync(TEX, tex, "utf8");

// 3. Compilar solo si el .tex ha cambiado o falta el PDF; una pasada salvo que LaTeX pida otra.
const PDF = path.join(DIR, "firenze-asset-catalog.pdf");
const huellaTex = sha256De(TEX);
const bytesTex = fs.statSync(TEX).size;
const pdfCache = cache.pdf;
// El sello de la caché detecta un PDF recompilado o sustituido fuera de este script.
const pdfSellado =
  pdfCache !== undefined &&
  pdfCache.texSha === huellaTex &&
  pdfCache.texSize === bytesTex &&
  typeof pdfCache.pdfSha === "string" &&
  fs.existsSync(PDF) &&
  fs.statSync(PDF).size === pdfCache.pdfSize &&
  sha256De(PDF) === pdfCache.pdfSha;
const pdfAlDia =
  fs.existsSync(PDF) &&
  !texCambiado &&
  (pdfSellado ||
    (pdfCache === undefined && fs.statSync(PDF).mtimeMs >= fs.statSync(TEX).mtimeMs));

if (pdfAlDia) {
  if (!pdfSellado) {
    cache.pdf = {
      texSha: huellaTex,
      texSize: bytesTex,
      pdfSize: fs.statSync(PDF).size,
      pdfSha: sha256De(PDF),
    };
  }
  console.log(
    `Sin cambios en el catálogo: ${ITEMS.length} recursos, ${thumbsRegeneradas} miniaturas regeneradas, ${thumbsReutilizadas} reutilizadas; PDF al día.`,
  );
} else {
  const ejecutarPdflatex = (pasada) => {
    const out = execFileSync(
      "/usr/bin/pdflatex",
      ["-interaction=nonstopmode", "-halt-on-error", TEX],
      { cwd: DIR, encoding: "utf8" },
    );
    console.log(`pdflatex pasada ${pasada} OK`);
    return out;
  };
  let out = ejecutarPdflatex(1);
  if (/Rerun to get|Label\(s\) may have changed|There were undefined references/i.test(out)) {
    out = ejecutarPdflatex(2);
  }
  fs.writeFileSync(path.join(TMP, "pdflatex-last.log"), out);
  const linesOut = out.split("\n");
  const overfull = linesOut.filter((l) => l.includes("Overfull"));
  const underfullCount = linesOut.filter((l) => l.includes("Underfull")).length;
  console.log(`Overfull: ${overfull.length}; Underfull: ${underfullCount}`);
  for (const l of overfull) console.log("  OVERFULL: " + l);
  for (const ext of [".aux", ".log", ".out", ".toc"]) {
    fs.rmSync(path.join(DIR, "firenze-asset-catalog" + ext), { force: true });
  }
  cache.pdf = {
    texSha: huellaTex,
    texSize: bytesTex,
    pdfSize: fs.statSync(PDF).size,
    pdfSha: sha256De(PDF),
  };
  console.log(
    `Catálogo PDF regenerado (${thumbsRegeneradas} miniaturas regeneradas, ${thumbsReutilizadas} reutilizadas).`,
  );
}

guardarCache();
fs.rmSync(TMP, { recursive: true, force: true });
