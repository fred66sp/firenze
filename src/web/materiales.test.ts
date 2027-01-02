import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { cssUrl, HUECO_TABLERO, MARGEN_HUECO_TABLERO, MATERIALES } from "./contenido/materiales.ts";

const CLAVES = [
  "barraMarcador",
  "barraTurno",
  "fichaClara",
  "fichaOscura",
  "manuscritoBase",
  "marcoTablero",
  "texturaCuero",
  "texturaCueroTenido",
  "texturaMarmol",
  "texturaNogal",
] as const;

test("MATERIALES define las diez claves esperadas con rutas únicas", () => {
  assert.deepEqual(Object.keys(MATERIALES).sort(), [...CLAVES].sort());
  const rutas = Object.values(MATERIALES);
  assert.equal(rutas.length, 10);
  assert.equal(new Set(rutas).size, 10);
  for (const ruta of rutas) {
    assert.match(ruta, /^(tablero|materiales)\/[a-z-]+\.webp$/);
  }
});

test("cada material existe en public/art/", () => {
  for (const ruta of Object.values(MATERIALES)) {
    const archivo = resolve(process.cwd(), "public", "art", ruta);
    assert.ok(existsSync(archivo), `Falta ${archivo}`);
  }
});

test("la geometría del hueco del tablero es coherente", () => {
  assert.equal(MARGEN_HUECO_TABLERO, 11.25);
  assert.equal(HUECO_TABLERO, 77.5);
  assert.equal(MARGEN_HUECO_TABLERO * 2 + HUECO_TABLERO, 100);
});

test("cssUrl resuelve la ruta relativa contra la base del documento", () => {
  assert.equal(
    cssUrl("./art/tablero/ficha-clara.webp", "http://localhost:4197/"),
    'url("http://localhost:4197/art/tablero/ficha-clara.webp")',
  );
  assert.equal(
    cssUrl("./art/escenas/portada-dia.webp", "https://firenze.test/firenze/"),
    'url("https://firenze.test/firenze/art/escenas/portada-dia.webp")',
  );
});

test("App.vue y TableroDuelo.vue no dejan URL relativas en propiedades CSS personalizadas", () => {
  for (const archivo of ["src/web/app/App.vue", "src/web/duelo/TableroDuelo.vue"]) {
    const fuente = readFileSync(resolve(process.cwd(), archivo), "utf8");
    assert.doesNotMatch(fuente, /url\("\$\{/, `${archivo} construye url() con una ruta relativa`);
    assert.match(fuente, /cssUrl\(/, `${archivo} no usa cssUrl`);
  }
});
