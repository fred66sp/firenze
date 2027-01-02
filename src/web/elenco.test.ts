import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";
import { NIVELES_IA } from "../ia/niveles.ts";
import {
  ADVERSARIO_POR_NIVEL,
  ADVERSARIOS,
  adversarioParaNivel,
  esAdversario,
  esPersonalidad,
  FIGURAS_ADVERSARIOS,
  FIGURAS_ELENCO,
  FIGURAS_PERSONALIDADES,
  figuraElenco,
  normalizarPersonalidad,
  PERSONALIDAD_PREDETERMINADA,
  PERSONALIDADES,
  PIEZAS_ELENCO,
  recursosElenco,
  rutaElenco,
} from "./contenido/elenco.ts";

const DIRECTORIO_ELENCO = resolve(process.cwd(), "public", "art", "elenco");
const SOLICITUD = resolve(process.cwd(), "docs", "art-requests", "06-elenco.md");

test("el elenco tiene cinco personalidades y cinco adversarios con slugs únicos", () => {
  assert.equal(FIGURAS_PERSONALIDADES.length, 5);
  assert.equal(FIGURAS_ADVERSARIOS.length, 5);
  assert.equal(FIGURAS_ELENCO.length, 10);
  assert.deepEqual(
    FIGURAS_PERSONALIDADES.map((figura) => figura.slug),
    [...PERSONALIDADES],
  );
  assert.deepEqual(
    FIGURAS_ADVERSARIOS.map((figura) => figura.slug),
    [...ADVERSARIOS],
  );
  assert.equal(new Set(FIGURAS_ELENCO.map((figura) => figura.slug)).size, 10);
  assert.equal(new Set(FIGURAS_ELENCO.map((figura) => figura.nombre)).size, 10);
  assert.equal(new Set(FIGURAS_ELENCO.map((figura) => figura.cita)).size, 10);
});

test("cada figura tiene perfil, indumentaria, ambientación y cita", () => {
  for (const figura of FIGURAS_ELENCO) {
    for (const campo of ["nombre", "perfil", "indumentaria", "ambientacion", "cita"] as const) {
      assert.ok(figura[campo].trim().length > 0, `${figura.slug}: falta ${campo}`);
    }
  }
  for (const figura of FIGURAS_PERSONALIDADES) {
    assert.equal(figura.nivel, undefined, `${figura.slug}: una personalidad no tiene nivel`);
  }
});

test("los cinco adversarios se corresponden uno a uno con los cinco niveles de IA", () => {
  assert.equal(NIVELES_IA.length, 5);
  assert.deepEqual(Object.keys(ADVERSARIO_POR_NIVEL).sort(), NIVELES_IA.map((n) => n.id).sort());
  const porNivel = new Map<string, string>();
  for (const nivel of NIVELES_IA) {
    const slug = adversarioParaNivel(nivel.id);
    assert.ok(esAdversario(slug));
    assert.equal(porNivel.has(slug), false, `Adversario duplicado en ${nivel.id}`);
    porNivel.set(slug, nivel.id);
    assert.equal(figuraElenco(slug).nivel, nivel.id);
  }
  assert.equal(porNivel.size, 5);
});

test("las guardas distinguen personalidades, adversarios y valores ajenos", () => {
  for (const slug of PERSONALIDADES) {
    assert.ok(esPersonalidad(slug));
    assert.equal(esAdversario(slug), false);
  }
  for (const slug of ADVERSARIOS) {
    assert.ok(esAdversario(slug));
    assert.equal(esPersonalidad(slug), false);
  }
  assert.equal(esPersonalidad("copista"), false);
  assert.equal(normalizarPersonalidad("copista"), PERSONALIDAD_PREDETERMINADA);
  assert.equal(normalizarPersonalidad(undefined), PERSONALIDAD_PREDETERMINADA);
  assert.equal(normalizarPersonalidad("humanista"), "humanista");
});

test("las 30 piezas existen en public/art/elenco/ y el directorio coincide con el catálogo", () => {
  const rutas: string[] = [];
  for (const figura of FIGURAS_ELENCO) {
    for (const pieza of PIEZAS_ELENCO) {
      const ruta = rutaElenco(figura.slug, pieza);
      rutas.push(ruta);
      assert.ok(existsSync(resolve(process.cwd(), "public", "art", ruta)), `Falta ${ruta}`);
    }
  }
  assert.equal(rutas.length, 30);
  assert.equal(new Set(rutas).size, 30);
  const enDisco = readdirSync(DIRECTORIO_ELENCO).sort();
  const declarados = rutas.map((ruta) => basename(ruta)).sort();
  assert.deepEqual(enDisco, declarados);

  const recursos = recursosElenco("/base/");
  assert.equal(recursos.retrato.estratega, "/base/art/elenco/retrato-estratega.webp");
  assert.equal(recursos.medallon.magnifico, "/base/art/elenco/medallon-magnifico.webp");
  assert.equal(recursos.cuerpo.aprendiz, "/base/art/elenco/cuerpo-aprendiz.webp");
});

test("los nombres de archivo del catálogo coinciden con la solicitud 06-elenco.md", () => {
  const doc = readFileSync(SOLICITUD, "utf8");
  const nombresDoc = [...doc.matchAll(/^\|\s*`((?:retrato|medallon|cuerpo)-[a-z]+)\.png`\s*\|/gm)]
    .map((match) => `${match[1]}.webp`)
    .sort();
  assert.equal(nombresDoc.length, 30);
  const declarados = FIGURAS_ELENCO.flatMap((figura) =>
    PIEZAS_ELENCO.map((pieza) => basename(rutaElenco(figura.slug, pieza))),
  ).sort();
  assert.deepEqual(nombresDoc, declarados);
  for (const figura of FIGURAS_ELENCO) {
    assert.ok(doc.includes(figura.nombre), `Nombre fuera de la solicitud: ${figura.nombre}`);
    assert.ok(doc.includes(figura.cita), `Cita fuera de la solicitud: ${figura.slug}`);
  }
});
