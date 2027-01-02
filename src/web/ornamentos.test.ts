import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";
import { ORNAMENTOS, recursosOrnamentos, rutaOrnamento } from "./contenido/ornamentos.ts";

const CLAVES = ["separador", "esquina", "filigrana", "bandaPie"] as const;

test("ORNAMENTOS define las cuatro claves esperadas con rutas únicas", () => {
  assert.deepEqual(Object.keys(ORNAMENTOS).sort(), [...CLAVES].sort());
  const rutas = Object.values(ORNAMENTOS);
  assert.equal(rutas.length, 4);
  assert.equal(new Set(rutas).size, 4);
  for (const ruta of rutas) {
    assert.match(ruta, /^(ornamentos|pie)\/[a-z-]+\.webp$/);
  }
});

test("cada ornamento existe en public/art/ y los directorios coinciden con ORNAMENTOS", () => {
  for (const ruta of Object.values(ORNAMENTOS)) {
    const archivo = resolve(process.cwd(), "public", "art", ruta);
    assert.ok(existsSync(archivo), `Falta ${archivo}`);
  }
  const ornamentos = readdirSync(resolve(process.cwd(), "public", "art", "ornamentos")).sort();
  assert.equal(ornamentos.length, 3);
  const pie = readdirSync(resolve(process.cwd(), "public", "art", "pie")).sort();
  assert.equal(pie.length, 1);
  const declarados = Object.values(ORNAMENTOS)
    .map((ruta) => basename(ruta))
    .sort();
  assert.deepEqual([...ornamentos, ...pie].sort(), declarados);
});

test("los nombres de ORNAMENTOS coinciden con la tabla de 05-ornamentos-y-pie.md", () => {
  const doc = readFileSync(resolve(process.cwd(), "docs", "art-requests", "05-ornamentos-y-pie.md"), "utf8");
  const nombresDoc = [...doc.matchAll(/^\|\s*`([a-z-]+\.png)`\s*\|/gm)]
    .map((match) => match[1]?.replace(/\.png$/, ".webp"))
    .sort();
  assert.equal(nombresDoc.length, 4);
  const declarados = Object.values(ORNAMENTOS)
    .map((ruta) => basename(ruta))
    .sort();
  assert.deepEqual(nombresDoc, declarados);
});

test("rutaOrnamento y recursosOrnamentos usan la base pública", () => {
  assert.equal(rutaOrnamento("/firenze/", "esquina"), "/firenze/art/ornamentos/esquina-ornamental.webp");
  const recursos = recursosOrnamentos("/");
  assert.equal(recursos.bandaPie, "/art/pie/banda-pie.webp");
  assert.equal(Object.keys(recursos).length, 4);
});
