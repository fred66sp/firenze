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
    evid: "src/web/App.vue:46,265-273; src/web/styles.css:252-261",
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
    evid: "src/web/App.vue:27,43-45,254-263; src/web/styles.css:196-267",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "04-cabecera-02-duomo-webp.png",
    rel: "cabecera-02-duomo.webp",
    origen: "docs/art/originals/lote-01/cabecera-02-duomo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: cúpula de Brunelleschi y tejados de terracota a mediodía.",
    evid: "src/web/App.vue:28,43-45,254-263; src/web/styles.css:196-267",
    w: 1920,
    h: 640,
    alpha: false,
  },
  {
    thumb: "05-cabecera-03-palazzo-webp.png",
    rel: "cabecera-03-palazzo.webp",
    origen: "docs/art/originals/lote-01/cabecera-03-palazzo.png (2172 × 724 px, PNG sin alfa)",
    consumo: "Cabecera exterior: Palazzo della Signoria y plaza florentina al atardecer.",
    evid: "src/web/App.vue:29,43-45,254-263; src/web/styles.css:196-267",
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
    evid: "src/web/App.vue:30,43-45,254-263; src/web/styles.css:196-267",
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
    evid: "src/web/App.vue:31,43-45,254-263; src/web/styles.css:196-267",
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
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:58-64,317-388; src/web/styles.css:523-546,554-590",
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
    evid: "src/web/escenas.ts:2,11-17; src/web/App.vue:58-64,317-388; src/web/styles.css:523-546,554-590",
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
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:58-64,390-474; src/web/styles.css:523-546",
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
    evid: "src/web/escenas.ts:3,11-17; src/web/App.vue:58-64,390-474; src/web/styles.css:523-546",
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
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:58-64,476-506; src/web/styles.css:523-546",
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
    evid: "src/web/escenas.ts:4,11-17; src/web/App.vue:58-64,476-506; src/web/styles.css:523-546",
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
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:58-64,508-566; src/web/styles.css:523-546",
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
    evid: "src/web/escenas.ts:5,11-17; src/web/App.vue:58-64,508-566; src/web/styles.css:523-546",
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
    evid: "src/web/Board.vue:28,153; src/web/styles.css:1335-1358; src/web/materiales.ts:2",
    w: 800,
    h: 800,
    alpha: true,
  },
  {
    thumb: "18-ficha-clara-webp.png",
    rel: "tablero/ficha-clara.webp",
    origen: "docs/art/originals/lote-03/ficha-clara.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha clara de marfil con aro interior grabado; piezas blancas del tablero.",
    evid: "src/web/Board.vue:29; src/web/styles.css:1422-1437",
    w: 256,
    h: 256,
    alpha: true,
  },
  {
    thumb: "19-ficha-oscura-webp.png",
    rel: "tablero/ficha-oscura.webp",
    origen: "docs/art/originals/lote-03/ficha-oscura.png (1254 × 1254 px, PNG con alfa)",
    consumo: "Ficha oscura de nogal con lirio estilizado; piezas negras del tablero.",
    evid: "src/web/Board.vue:30; src/web/styles.css:1431-1433",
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
    evid: "src/web/App.vue:50,432; src/web/styles.css:1465-1469",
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
    evid: "src/web/App.vue:51,424; src/web/styles.css:1471-1475",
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
    evid: "src/web/App.vue:52; src/web/styles.css:1064-1080",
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
    evid: "src/web/App.vue:53; src/web/styles.css:1082-1097",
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
    evid: "src/web/App.vue:54; src/web/styles.css:1099-1114",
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
    evid: "src/web/App.vue:55; src/web/styles.css:1116-1159",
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
    evid: "src/web/iconos.ts:4; src/web/App.vue:35,48,290",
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
    evid: "src/web/iconos.ts:5; src/web/App.vue:36,48,290,334",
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
    evid: "src/web/iconos.ts:6; src/web/App.vue:37,48,290,342",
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
    evid: "src/web/iconos.ts:7; src/web/App.vue:38,48,290",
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
    evid: "src/web/iconos.ts:8; src/web/App.vue:39,48,290",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "31-icono-sonido-activo-webp.png",
    rel: "iconos/icono-sonido-activo.webp",
    origen: "docs/art/originals/lote-04/icono-sonido-activo.png (256 × 256 px, PNG con alfa)",
    consumo: "Sonido activado en la cabecera.",
    evid: "src/web/iconos.ts:9",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "32-icono-sonido-silenciado-webp.png",
    rel: "iconos/icono-sonido-silenciado.webp",
    origen: "docs/art/originals/lote-04/icono-sonido-silenciado.png (256 × 256 px, PNG con alfa)",
    consumo: "Sonido silenciado en la cabecera.",
    evid: "src/web/iconos.ts:10",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "33-icono-tema-automatico-webp.png",
    rel: "iconos/icono-tema-automatico.webp",
    origen: "docs/art/originals/lote-04/icono-tema-automatico.png (256 × 256 px, PNG con alfa)",
    consumo: "Tema automático (sigue al sistema).",
    evid: "src/web/iconos.ts:11,42; src/web/App.vue:161,297,551",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "34-icono-tema-claro-webp.png",
    rel: "iconos/icono-tema-claro.webp",
    origen: "docs/art/originals/lote-04/icono-tema-claro.png (256 × 256 px, PNG con alfa)",
    consumo: "Tema claro.",
    evid: "src/web/iconos.ts:12,43; src/web/App.vue:161,297,551",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "35-icono-tema-oscuro-webp.png",
    rel: "iconos/icono-tema-oscuro.webp",
    origen: "docs/art/originals/lote-04/icono-tema-oscuro.png (256 × 256 px, PNG con alfa)",
    consumo: "Tema oscuro.",
    evid: "src/web/iconos.ts:13,44; src/web/App.vue:161,297,551",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "36-icono-continuar-webp.png",
    rel: "iconos/icono-continuar.webp",
    origen: "docs/art/originals/lote-04/icono-continuar.png (256 × 256 px, PNG con alfa)",
    consumo: "Continuar una partida recuperable.",
    evid: "src/web/iconos.ts:14",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "37-icono-cerrar-webp.png",
    rel: "iconos/icono-cerrar.webp",
    origen: "docs/art/originals/lote-04/icono-cerrar.png (256 × 256 px, PNG con alfa)",
    consumo: "Cerrar diálogos y paneles.",
    evid: "src/web/iconos.ts:15",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "38-icono-anterior-webp.png",
    rel: "iconos/icono-anterior.webp",
    origen: "docs/art/originals/lote-04/icono-anterior.png (256 × 256 px, PNG con alfa)",
    consumo: "Paso o página anterior.",
    evid: "src/web/iconos.ts:16; src/web/Lesson.vue:30,103",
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
    evid: "src/web/iconos.ts:17; src/web/Lesson.vue:30,133",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "40-icono-confirmar-webp.png",
    rel: "iconos/icono-confirmar.webp",
    origen: "docs/art/originals/lote-04/icono-confirmar.png (256 × 256 px, PNG con alfa)",
    consumo: "Confirmar una acción o un diálogo.",
    evid: "src/web/iconos.ts:18",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "41-icono-sugerencia-webp.png",
    rel: "iconos/icono-sugerencia.webp",
    origen: "docs/art/originals/lote-04/icono-sugerencia.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar una sugerencia de jugada.",
    evid: "src/web/iconos.ts:19",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "42-icono-aviso-webp.png",
    rel: "iconos/icono-aviso.webp",
    origen: "docs/art/originals/lote-04/icono-aviso.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar un aviso de jugada.",
    evid: "src/web/iconos.ts:20; src/web/App.vue:48,448,452",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "43-icono-deshacer-webp.png",
    rel: "iconos/icono-deshacer.webp",
    origen: "docs/art/originals/lote-04/icono-deshacer.png (256 × 256 px, PNG con alfa)",
    consumo: "Deshacer la última jugada.",
    evid: "src/web/iconos.ts:21",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "44-icono-abandonar-webp.png",
    rel: "iconos/icono-abandonar.webp",
    origen: "docs/art/originals/lote-04/icono-abandonar.png (256 × 256 px, PNG con alfa)",
    consumo: "Abandonar la partida en curso.",
    evid: "src/web/iconos.ts:22",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "45-icono-nueva-partida-webp.png",
    rel: "iconos/icono-nueva-partida.webp",
    origen: "docs/art/originals/lote-04/icono-nueva-partida.png (256 × 256 px, PNG con alfa)",
    consumo: "Iniciar una nueva partida.",
    evid: "src/web/iconos.ts:23; src/web/App.vue:48,462",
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
    evid: "src/web/iconos.ts:24; src/web/App.vue:48,408,500",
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
    evid: "src/web/iconos.ts:25",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "48-icono-comprobar-webp.png",
    rel: "iconos/icono-comprobar.webp",
    origen: "docs/art/originals/lote-04/icono-comprobar.png (256 × 256 px, PNG con alfa)",
    consumo: "Comprobar la solución del ejercicio.",
    evid: "src/web/iconos.ts:26",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "49-icono-ver-solucion-webp.png",
    rel: "iconos/icono-ver-solucion.webp",
    origen: "docs/art/originals/lote-04/icono-ver-solucion.png (256 × 256 px, PNG con alfa)",
    consumo: "Mostrar la solución del ejercicio.",
    evid: "src/web/iconos.ts:27",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "50-icono-modalidad-clasica-webp.png",
    rel: "iconos/icono-modalidad-clasica.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-clasica.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad clásica.",
    evid: "src/web/iconos.ts:28",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "51-icono-modalidad-rapida-webp.png",
    rel: "iconos/icono-modalidad-rapida.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-rapida.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad rápida.",
    evid: "src/web/iconos.ts:29",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "52-icono-modalidad-mejor-de-tres-webp.png",
    rel: "iconos/icono-modalidad-mejor-de-tres.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-mejor-de-tres.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad mejor de tres.",
    evid: "src/web/iconos.ts:30",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "53-icono-modalidad-entrenamiento-webp.png",
    rel: "iconos/icono-modalidad-entrenamiento.webp",
    origen: "docs/art/originals/lote-04/icono-modalidad-entrenamiento.png (256 × 256 px, PNG con alfa)",
    consumo: "Modalidad de entrenamiento.",
    evid: "src/web/iconos.ts:31",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "54-icono-estado-victoria-webp.png",
    rel: "iconos/icono-estado-victoria.webp",
    origen: "docs/art/originals/lote-04/icono-estado-victoria.png (256 × 256 px, PNG con alfa)",
    consumo: "Resultado de victoria.",
    evid: "src/web/iconos.ts:32; src/web/App.vue:48,167,437",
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
    evid: "src/web/iconos.ts:33; src/web/App.vue:48,169,437",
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
    evid: "src/web/iconos.ts:34; src/web/App.vue:48,171,437",
    w: 256,
    h: 256,
    alpha: true,
    estado: "en-uso",
  },
  {
    thumb: "57-icono-estado-bloqueado-webp.png",
    rel: "iconos/icono-estado-bloqueado.webp",
    origen: "docs/art/originals/lote-04/icono-estado-bloqueado.png (256 × 256 px, PNG con alfa)",
    consumo: "Contenido o función aún no disponible.",
    evid: "src/web/iconos.ts:35",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  {
    thumb: "58-icono-candado-webp.png",
    rel: "iconos/icono-candado.webp",
    origen: "docs/art/originals/lote-04/icono-candado.png (256 × 256 px, PNG con alfa)",
    consumo: "Candado genérico de bloqueo.",
    evid: "src/web/iconos.ts:36",
    w: 256,
    h: 256,
    alpha: true,
    estado: "reservado",
  },
  // Lote 05: ornamentos y pie (4 recursos WebP con alfa).
  {
    thumb: "59-separador-ornamental-webp.png",
    rel: "ornamentos/separador-ornamental.webp",
    origen: "docs/art/originals/lote-05/separador-ornamental.png (1200 × 120 px, PNG con alfa)",
    consumo:
      "Separador ornamental horizontal entre secciones y filetes; se muestra centrado sobre el pie común de todas las vistas.",
    evid: "src/web/ornamentos.ts:2; src/web/SeparadorOrnamental.vue:4,9-10; src/web/PieFirenze.vue:10; src/web/App.vue:577",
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
    evid: "src/web/ornamentos.ts:3; src/web/EsquinasPanel.vue:9-18; src/web/App.vue:4,357,398,484,516,541; src/web/styles.css:1201-1222",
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
    evid: "src/web/ornamentos.ts:4; src/web/FiligranaCentral.vue:4,9-10; src/web/App.vue:5,399,485,517,542; src/web/styles.css:1175-1183",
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
    evid: "src/web/ornamentos.ts:5; src/web/PieFirenze.vue:5,15; src/web/App.vue:7,577; src/web/styles.css:1717-1725",
    w: 1920,
    h: 640,
    alpha: true,
    estado: "en-uso",
  },
];

// Originales PNG conservados en docs/art/originals/ (lotes 01, 02, 03, 04 y 05; no servidos).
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
    estado: "Origen de public/art/iconos/icono-estado-bloqueado.webp (256 × 256 px)",
  },
  {
    lote: "lote-04",
    name: "icono-candado.png",
    w: 256,
    h: 256,
    alpha: true,
    estado: "Origen de public/art/iconos/icono-candado.webp (256 × 256 px)",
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
      "recursosIconos",
      "boton-icono",
      "PieFirenze",
      "panel-ornamentado",
      "EsquinasPanel",
      "FiligranaCentral",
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
      "'iconos/icono-candado.webp'",
      "ICONO_APARIENCIA",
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
    needles: [
      ".header-art",
      ".header-paisaje",
      ".header-emblema",
      ".boton",
      ".boton-icono",
      ".panel-esquina--sd",
      "scaleX(-1)",
      ".pie-banda",
    ],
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
  const estado = it.estado ?? "en-uso";
  const usoCaja =
    estado === "reservado"
      ? String.raw`{\setlength{\fboxsep}{2pt}\colorbox{fzwarnbg}{\textcolor{fzwarn}{\scriptsize\textbf{Reservado}}}}`
      : String.raw`\colorbox{fzokbg}{\textcolor{fzok}{\scriptsize\textbf{En uso}}}`;
  const consumo =
    estado === "reservado" ? `${it.consumo} Sin consumo todavía.` : it.consumo;
  const anchor = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}}`;
  const row = String.raw`\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/${it.thumb}} & \vspace{0pt}\texttt{\footnotesize ${ab(`art/${it.rel}`)}}\newline {\scriptsize\color{fzmuted} Origen: ${ab(it.origen)}\newline Consumo: ${consumo}\newline Evidencia: ${ab(it.evid)}\par} & $ ${meta.w} \times ${meta.h} $ px\newline ${fmt}\newline ${intTex(bytes)} B\newline ${kib(bytes)} KiB & ${usoCaja} \\`;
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
