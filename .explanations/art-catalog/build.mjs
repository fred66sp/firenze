// Genera las miniaturas, actualiza de forma idempotente las filas del catálogo
// de arte de Firenze y compila firenze-asset-catalog.pdf con pdflatex.
// Uso desde la raíz del repo: node .explanations/art-catalog/build.mjs
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIR = path.join(ROOT, ".explanations/art-catalog");
const TEX = path.join(DIR, "firenze-asset-catalog.tex");
const THUMBS = path.join(DIR, "thumbs");
const TMP = "/tmp/opencode/art-catalog-build";
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(THUMBS, { recursive: true });

function vips(...args) {
  execFileSync("/usr/bin/vips", args, { stdio: ["ignore", "pipe", "pipe"] });
}

function info(file) {
  if (!fs.existsSync(file)) throw new Error(`No existe el fichero: ${path.relative(ROOT, file)}`);
  const out = execFileSync("/usr/bin/vipsheader", ["-a", file], { encoding: "utf8" });
  const w = Number(out.match(/width:\s*(\d+)/)[1]);
  const h = Number(out.match(/height:\s*(\d+)/)[1]);
  const bands = Number(out.match(/bands:\s*(\d+)/)[1]);
  return { w, h, bands, alpha: bands === 4 };
}

const kib = (bytes) => (bytes / 1024).toFixed(1).replace(".", ",");
const intTex = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\,");
const ab = (p) => p.replaceAll("/", String.raw`/\allowbreak{}`);

// Recursos servidos en public/art/ (todos con consumo visual).
const ITEMS = [
  {
    thumb: "01-emblema-firenze-webp.png",
    rel: "emblema-firenze.webp",
    origen: "docs/art/originals/lote-01/logo-firenze.png (1774 × 887 px, PNG con alfa)",
    consumo:
      "Emblema principal FIRENZE (lirio florentino y «El arte de la estrategia»), superpuesto y centrado sobre la cabecera.",
    evid: "src/web/App.vue:40,173-180; src/web/styles.css:69-77",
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
    evid: "src/web/App.vue:21,37-39,173-180; src/web/styles.css:46-77",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "04-cabecera-02-duomo-webp.png",
    rel: "cabecera-02-duomo.webp",
    origen: "docs/art/originals/lote-01/cabecera-02-duomo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: cúpula de Brunelleschi y tejados de terracota a mediodía.",
    evid: "src/web/App.vue:22,37-39,173-180; src/web/styles.css:46-77",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "05-cabecera-03-palazzo-webp.png",
    rel: "cabecera-03-palazzo.webp",
    origen: "docs/art/originals/lote-01/cabecera-03-palazzo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: Palazzo della Signoria y plaza florentina al atardecer.",
    evid: "src/web/App.vue:23,37-39,173-180; src/web/styles.css:46-77",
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
    evid: "src/web/App.vue:24,37-39,173-180; src/web/styles.css:46-77",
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
    evid: "src/web/App.vue:25,37-39,173-180; src/web/styles.css:46-77",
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
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:42-48,204-225; src/web/styles.css:446-470",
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
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:42-48,204-225; src/web/styles.css:446-470",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "11-escenas-duelo-dia-webp.png",
    rel: "escenas/duelo-dia.webp",
    origen: "docs/art/originals/lote-02/duelo-dia.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Jugar en tema claro (día); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:42-48,227-276; src/web/styles.css:446-470",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "12-escenas-duelo-noche-webp.png",
    rel: "escenas/duelo-noche.webp",
    origen: "docs/art/originals/lote-02/duelo-noche.png (1672 × 941 px, PNG sin alfa)",
    consumo:
      "Escena de fondo de la vista Jugar en tema oscuro (noche); se elige según prefers-color-scheme y se muestra con background-size: cover.",
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:42-48,227-276; src/web/styles.css:446-470",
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
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:42-48,278-303; src/web/styles.css:446-470",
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
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:42-48,278-303; src/web/styles.css:446-470",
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
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:42-48,305-352; src/web/styles.css:446-470",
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
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:42-48,305-352; src/web/styles.css:446-470",
    w: 1672,
    h: 941,
    alpha: false,
  },
  {
    thumb: "17-marco-tablero-webp.png",
    rel: "tablero/marco-tablero.webp",
    origen: "docs/art/originals/lote-03/marco-tablero.png (1254 × 1254 px, PNG con alfa)",
    consumo:
      "Marco o mesa del tablero 8×8; el hueco interior transparente de 620 × 620 px (margen del 11,25 \\% y hueco del 77,5 \\%) deja ver la cuadrícula que se dibuja encima.",
    evid: "src/web/Board.vue:28,153; src/web/styles.css:327-337; src/web/materiales.ts:2",
    w: 800,
    h: 800,
    alpha: true,
  },
  {
    thumb: "18-ficha-clara-webp.png",
    rel: "tablero/ficha-clara.webp",
    origen: "docs/art/originals/lote-03/ficha-clara.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha clara de marfil con aro interior grabado; piezas blancas del tablero.",
    evid: "src/web/Board.vue:29; src/web/styles.css:408-423",
    w: 256,
    h: 256,
    alpha: true,
  },
  {
    thumb: "19-ficha-oscura-webp.png",
    rel: "tablero/ficha-oscura.webp",
    origen: "docs/art/originals/lote-03/ficha-oscura.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha oscura de nogal con lirio estilizado; piezas negras del tablero.",
    evid: "src/web/Board.vue:30; src/web/styles.css:417-419",
    w: 256,
    h: 256,
    alpha: true,
  },
  {
    thumb: "20-barra-turno-webp.png",
    rel: "tablero/barra-turno.webp",
    origen: "docs/art/originals/lote-03/barra-turno.png (2172 × 724 px, PNG con alfa)",
    consumo:
      "Barra burdeos ornamental del turno en la vista Jugar; recortada de los márgenes transparentes para su proporción 1200:207.",
    evid: "src/web/App.vue:44,265; src/web/styles.css:151-162",
    w: 1200,
    h: 207,
    alpha: true,
  },
  {
    thumb: "21-barra-marcador-webp.png",
    rel: "tablero/barra-marcador.webp",
    origen: "docs/art/originals/lote-03/barra-marcador.png (2172 × 724 px, PNG con alfa)",
    consumo:
      "Barra azul ultramar ornamental del marcador en la vista Jugar; recortada de los márgenes transparentes para su proporción 1200:209.",
    evid: "src/web/App.vue:45,257; src/web/styles.css:155-166",
    w: 1200,
    h: 209,
    alpha: true,
  },
  {
    thumb: "22-textura-nogal-webp.png",
    rel: "materiales/textura-nogal.webp",
    origen: "docs/art/originals/lote-03/textura-nogal.png (1254 × 1254 px, PNG sin alfa)",
    consumo:
      "Textura de nogal bajo un velo del 92 \\% en el panel de cabecera de la vista Jugar.",
    evid: "src/web/App.vue:46; src/web/styles.css:532-539",
    w: 1024,
    h: 1024,
    alpha: false,
  },
  {
    thumb: "23-textura-marmol-webp.png",
    rel: "materiales/textura-marmol.webp",
    origen: "docs/art/originals/lote-03/textura-marmol.png (1254 × 1254 px, PNG sin alfa)",
    consumo:
      "Textura de mármol bajo un velo del 94 \\% en el panel de la vista Progreso.",
    evid: "src/web/App.vue:47; src/web/styles.css:544-551",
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
    evid: "src/web/App.vue:48; src/web/styles.css:556-563",
    w: 512,
    h: 512,
    alpha: true,
  },
  {
    thumb: "25-manuscrito-base-webp.png",
    rel: "materiales/manuscrito-base.webp",
    origen: "docs/art/originals/lote-03/manuscrito-base.png (1086 × 1448 px, PNG sin alfa)",
    consumo:
      "Fondo editorial del panel de Academia, con el contenido en HTML sobre un velo del 88 \\% (82 \\% en tema oscuro).",
    evid: "src/web/App.vue:49; src/web/styles.css:568-603",
    w: 1086,
    h: 1448,
    alpha: false,
  },
];

// Originales PNG conservados en docs/art/originals/ (lotes 01, 02 y 03; no servidos).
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
];

// Miniatura de la cartela original sin consumidor (no servida).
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
      "barra--turno",
      "barra--marcador",
      "art-textura-nogal",
      "art-textura-marmol",
      "art-textura-cuero",
      "art-manuscrito",
      ':recursos="recursos"',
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
      "'materiales/manuscrito-base.webp'",
      "MARGEN_HUECO_TABLERO",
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
      "'escenas/duelo-dia.webp'",
      "'escenas/duelo-noche.webp'",
      "'escenas/academia-dia.webp'",
      "'escenas/academia-noche.webp'",
      "'escenas/honores-dia.webp'",
      "'escenas/honores-noche.webp'",
      "VISTA_ESCENA",
    ],
  },
  {
    file: "index.html",
    needles: ["./art/favicon-firenze.png"],
  },
  {
    file: "src/web/styles.css",
    needles: [".header-art", ".header-paisaje", ".header-emblema"],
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
  const scale = 232 / Math.max(meta.w, meta.h);
  const scaled = path.join(TMP, `${thumb}.scaled.png`);
  const embedded = path.join(TMP, `${thumb}.embedded.png`);
  const finalPng = path.join(THUMBS, thumb);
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
  const th = info(finalPng);
  if (th.w !== 440 || th.h !== 280 || th.bands !== 3 || th.alpha) {
    throw new Error(`Miniatura mal generada ${thumb}: ${JSON.stringify(th)}`);
  }
}

for (const it of ITEMS) {
  makeThumb(`public/art/${it.rel}`, it.thumb, it);
}
makeThumb(CARTELA_THUMB.src, CARTELA_THUMB.thumb, CARTELA_THUMB);

// 2. Actualizar el .tex de forma idempotente por anclas únicas.
let tex = fs.readFileSync(TEX, "utf8");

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
  const meta = checkMeta(fpath, it, `public/art/${it.rel}`);
  const bytes = fs.statSync(fpath).size;
  const fmt = it.rel.endsWith(".png")
    ? meta.alpha
      ? "PNG con alfa"
      : "PNG sin alfa"
    : meta.alpha
      ? "WebP con alfa"
      : "WebP sin alfa";
  const anchor = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}}`;
  const row = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}} & \vspace{0pt}\texttt{\footnotesize ${ab(`art/${it.rel}`)}}\newline {\scriptsize\color{fzmuted} Origen: ${ab(it.origen)}\newline Consumo: ${it.consumo}\newline Evidencia: ${ab(it.evid)}\par} & $ ${meta.w} \times ${meta.h} $ px\newline ${fmt}\newline ${intTex(bytes)} B\newline ${kib(bytes)} KiB & \colorbox{fzokbg}{\textcolor{fzok}{\scriptsize\textbf{En uso}}} \\`;
  replaceLineByAnchor(anchor, () => row);
}

for (const o of ORIGINALS) {
  const rel = `docs/art/originals/${o.lote}/${o.name}`;
  const fpath = path.join(ROOT, rel);
  const meta = checkMeta(fpath, o, rel);
  const bytes = fs.statSync(fpath).size;
  const fmt = meta.alpha ? "PNG con alfa" : "PNG sin alfa";
  const prefix = String.raw`\texttt{\footnotesize ` + ab(rel) + "}";
  const row = String.raw`${prefix} & $ ${meta.w} \times ${meta.h} $ px & ${fmt} & ${intTex(bytes)} B\newline ${kib(bytes)} KiB & ${ab(o.estado)} \\`;
  replaceLineByPrefix(prefix, row);
}

fs.writeFileSync(TEX, tex, "utf8");

// 3. Compilar dos pasadas y mostrar Overfull.
for (let pass = 1; pass <= 2; pass++) {
  const out = execFileSync(
    "/usr/bin/pdflatex",
    ["-interaction=nonstopmode", "-halt-on-error", "firenze-asset-catalog.tex"],
    { cwd: DIR, encoding: "utf8" },
  );
  console.log(`pdflatex pasada ${pass} OK`);
  if (pass === 2) {
    fs.writeFileSync(path.join(TMP, "pdflatex-last.log"), out);
    const linesOut = out.split("\n");
    const overfull = linesOut.filter((l) => l.includes("Overfull"));
    const underfullCount = linesOut.filter((l) => l.includes("Underfull")).length;
    console.log(`Overfull: ${overfull.length}; Underfull: ${underfullCount}`);
    for (const l of overfull) console.log("  OVERFULL: " + l);
  }
}

for (const ext of [".aux", ".log", ".out", ".toc"]) {
  fs.rmSync(path.join(DIR, "firenze-asset-catalog" + ext), { force: true });
}
fs.rmSync(TMP, { recursive: true, force: true });
console.log("Catálogo PDF regenerado.");
