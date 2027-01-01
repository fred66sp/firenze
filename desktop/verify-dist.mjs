import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

const [distArg, publicArg] = process.argv.slice(2);
if (!distArg || !publicArg) {
  console.error("Uso: node desktop/verify-dist.mjs <dist> <public>");
  process.exit(1);
}
const distDir = resolve(distArg);
const publicDir = resolve(publicArg);

function fail(message) {
  console.error(`Validación de escritorio: ${message}`);
  process.exit(1);
}

function isFile(path) {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function readText(path) {
  if (!isFile(path)) fail(`falta ${relative(distDir, path)}`);
  const text = readFileSync(path, "utf8");
  if (text.trim() === "") fail(`${relative(distDir, path)} está vacío`);
  return text;
}

function listFiles(dir, base = dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full, base));
    else if (entry.isFile()) files.push(relative(base, full).split(sep).join("/"));
  }
  return files;
}

function resolveLocal(ref, fromDir = "") {
  const clean = ref.split(/[?#]/)[0] ?? "";
  if (clean === "" || clean.startsWith("data:")) return null;
  if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(clean)) {
    fail(`referencia no local: ${ref}`);
  }
  const target = resolve(distDir, clean.startsWith("/") ? clean.slice(1) : join(fromDir, clean));
  if (target !== distDir && !target.startsWith(`${distDir}${sep}`)) {
    fail(`referencia fuera del build: ${ref}`);
  }
  return target;
}

function checkRef(ref, fromDir, owner) {
  const target = resolveLocal(ref, fromDir);
  if (!target) return;
  if (!isFile(target)) fail(`${owner} referencia un recurso ausente: ${ref}`);
}

// Wails sirve el índice en la raíz (http://wails.localhost/), así que las
// referencias "./x" y "/x" se resuelven contra la raíz del build.
function rootPath(ref) {
  const clean = ref.split(/[?#]/)[0] ?? "";
  return clean.startsWith("./") ? clean.slice(1) : clean;
}

const indexPath = join(distDir, "index.html");
const index = readText(indexPath);
if (!index.includes("<title>Firenze · El arte de la estrategia</title>")) {
  fail("index.html no declara el título de Firenze");
}
if (!index.includes('<div id="app"></div>')) {
  fail("index.html no contiene el punto de montaje de Vue");
}
if (/https?:\/\//.test(index) || index.includes("file://")) {
  fail("index.html contiene una URL externa o file://");
}

const refs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1] ?? "");
for (const ref of refs) {
  if (!ref.startsWith("/") && !ref.startsWith("./") && !ref.startsWith("data:") && !ref.startsWith("#")) {
    fail(`index.html debe usar rutas con base / o ./: ${ref}`);
  }
  checkRef(ref, "", "index.html");
}
if (!refs.some((ref) => /^\/assets\/index-[^/]+\.js$/.test(rootPath(ref)))) {
  fail("falta el script de entrada /assets/index-*.js en index.html");
}
if (!refs.some((ref) => /^\/assets\/index-[^/]+\.css$/.test(rootPath(ref)))) {
  fail("falta la hoja de estilos /assets/index-*.css en index.html");
}

const allFiles = listFiles(distDir);
const cssFiles = allFiles.filter((name) => name.endsWith(".css"));
if (cssFiles.length === 0) fail("no hay CSS en el build");
let fontFaces = 0;
const referencedFonts = new Set();
for (const file of cssFiles) {
  const css = readText(join(distDir, file));
  const fromDir = dirname(file);
  fontFaces += css.match(/@font-face\s*\{/g)?.length ?? 0;
  for (const match of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']+))\s*\)/g)) {
    const ref = (match[1] ?? match[2] ?? match[3] ?? "").trim();
    checkRef(ref, fromDir, file);
    const target = resolveLocal(ref, fromDir);
    if (target?.startsWith(`${join(distDir, "fonts")}${sep}`)) referencedFonts.add(target);
  }
}
if (fontFaces === 0 || referencedFonts.size === 0) {
  fail("CSS sin declaraciones de fuentes locales");
}

const assetsDir = join(distDir, "assets");
let assetFiles = [];
try {
  assetFiles = readdirSync(assetsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => entry.name);
} catch {
  fail("falta el directorio desktop/dist/assets");
}

const jsFiles = assetFiles.filter((name) => name.endsWith(".js"));
const entryJs = jsFiles.find((name) => /^index-[^/]+\.js$/.test(name));
const workerJs = jsFiles.find((name) => /^ia\.worker-[^/]+\.js$/.test(name));
if (!entryJs) fail("falta el chunk de entrada index-*.js");
if (!workerJs) fail("falta el Web Worker ia.worker-*.js");

const jsTexts = new Map();
for (const file of jsFiles) {
  const text = readText(join(assetsDir, file));
  jsTexts.set(file, text);
  if (text.includes("serviceWorker")) {
    fail(`${file} menciona serviceWorker; el build de escritorio no debe registrarlo`);
  }
  for (const match of text.matchAll(/\bfrom\s*["']([^"']+)["']/g)) {
    checkRef(match[1] ?? "", "assets", file);
  }
  for (const match of text.matchAll(/\bimport\s*\(\s*["']([^"']+)["']/g)) {
    checkRef(match[1] ?? "", "assets", file);
  }
  for (const match of text.matchAll(/new URL\(\s*["']([^"']+)["']/g)) {
    checkRef(match[1] ?? "", "assets", file);
  }
  for (const match of text.matchAll(/["'](\/assets\/[^"']+)["']/g)) {
    checkRef(match[1] ?? "", "", file);
  }
}
const entryText = jsTexts.get(entryJs) ?? "";
if (!entryText.includes(workerJs)) {
  fail(`la entrada ${entryJs} no referencia el worker ${workerJs}`);
}

const publicFiles = listFiles(publicDir);
for (const rel of publicFiles) {
  const target = join(distDir, rel);
  if (!isFile(target)) fail(`falta la copia pública: ${rel}`);
  if (!readFileSync(join(publicDir, rel)).equals(readFileSync(target))) {
    fail(`la copia pública no coincide: ${rel}`);
  }
}
if (!publicFiles.includes("sw.js") || !isFile(join(distDir, "sw.js"))) {
  fail("falta sw.js en la copia pública");
}

const totalFiles = allFiles.length;
console.log(
  `Validación OK: ${totalFiles} ficheros, ${assetFiles.length} assets, ${publicFiles.length} públicos; ` +
    `entrada=${entryJs}, css=${cssFiles.join(",")}, worker=${workerJs}, fuentes=${referencedFonts.size}`,
);
