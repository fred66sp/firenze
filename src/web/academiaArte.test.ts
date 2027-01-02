import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { TRATADOS } from "../academia/tratados.ts";
import type { IdTratado } from "./contenido/academiaArte.ts";
import {
  CAPITULARES_ACADEMIA,
  PORTADAS_ACADEMIA,
  portadasTratados,
  rutaCapitularAcademia,
  rutaPortadaAcademia,
} from "./contenido/academiaArte.ts";

test("los ocho tratados tienen portada declarada, única y sin capitulares", () => {
  assert.equal(TRATADOS.length, 8);
  assert.equal(Object.keys(PORTADAS_ACADEMIA).length, 8);
  assert.deepEqual(Object.keys(PORTADAS_ACADEMIA).sort(), TRATADOS.map((tratado) => tratado.id).sort());
  const rutas = Object.values(PORTADAS_ACADEMIA);
  assert.equal(new Set(rutas).size, 8);
  for (const [indice, tratado] of TRATADOS.entries()) {
    const ruta = rutaPortadaAcademia(tratado.id);
    assert.match(ruta, /^academia\/academia-0[1-8]-[a-z-]+\.webp$/);
    assert.doesNotMatch(ruta, /capitular/);
    assert.ok(ruta.startsWith(`academia/academia-${String(indice + 1).padStart(2, "0")}-`));
  }
});

test("cada portada declarada existe en public/art/academia/", () => {
  for (const ruta of Object.values(PORTADAS_ACADEMIA)) {
    const archivo = resolve(process.cwd(), "public", "art", ruta);
    assert.ok(existsSync(archivo), `Falta public/art/${ruta}`);
  }
});

test("los ocho tratados tienen capitular declarada, única y acorde a su inicial", () => {
  assert.equal(Object.keys(CAPITULARES_ACADEMIA).length, 8);
  assert.deepEqual(Object.keys(CAPITULARES_ACADEMIA).sort(), TRATADOS.map((tratado) => tratado.id).sort());
  const rutas = Object.values(CAPITULARES_ACADEMIA);
  assert.equal(new Set(rutas).size, 8);
  for (const tratado of TRATADOS) {
    const ruta = rutaCapitularAcademia(tratado.id);
    assert.equal(ruta, `academia/capitular-${tratado.inicial.toLowerCase()}.webp`);
    assert.ok(existsSync(resolve(process.cwd(), "public", "art", ruta)), `Falta public/art/${ruta}`);
  }
});

test("cada tratado usa el acento de la familia de color de su portada en Academia e Inicio", () => {
  const acentoEsperado: Readonly<Record<IdTratado, string>> = {
    encerrar: "doble-amenaza",
    esquinas: "defensa",
    envenenadas: "amenazas-superpuestas",
    movilidad: "centro",
    frontera: "doble-amenaza",
    paridad: "iniciativa",
    tempo: "defensa",
    apertura: "analisis",
  };
  const familiaPortada: Readonly<Record<IdTratado, string>> = {
    encerrar: "rojo",
    esquinas: "verde",
    envenenadas: "azul",
    movilidad: "verde azulado",
    frontera: "rojo",
    paridad: "morado",
    tempo: "verde",
    apertura: "azul",
  };
  const familiaAcento: Readonly<Record<string, string>> = {
    "doble-amenaza": "rojo",
    defensa: "verde",
    "amenazas-superpuestas": "azul",
    centro: "verde azulado",
    finales: "rojo",
    iniciativa: "morado",
    paridad: "marrón",
    analisis: "azul",
  };
  const app = readFileSync(resolve(process.cwd(), "src/web/app/VistaInicio.vue"), "utf8");
  const academia = readFileSync(resolve(process.cwd(), "src/web/academia/AcademiaContenido.vue"), "utf8");
  const indiceAcademia = readFileSync(
    resolve(process.cwd(), "src/web/academia/componentes/AcademiaIndice.vue"),
    "utf8",
  );
  const estilosInicio = readFileSync(resolve(process.cwd(), "src/web/estilos/21-home.css"), "utf8");
  const mapaInicio = /const ACENTOS_TRATADO[^=]*=\s*\{([\s\S]*?)\};/.exec(app)?.[1] ?? "";
  const acentoInicio: Record<string, string> = {};
  for (const par of mapaInicio.matchAll(/(\w+):\s*(?:"([^"]+)"|'([^']+)')/g)) {
    const valor = par[2] ?? par[3];
    if (par[1] && valor) acentoInicio[par[1]] = valor;
  }

  assert.deepEqual(Object.keys(acentoInicio).sort(), TRATADOS.map((tratado) => tratado.id).sort());
  for (const tratado of TRATADOS) {
    const acento = acentoEsperado[tratado.id];
    assert.ok(acento, `${tratado.id}: acento esperado`);
    assert.equal(acentoInicio[tratado.id], acento, `${tratado.id}: acento en Inicio`);
    assert.equal(
      familiaAcento[acento],
      familiaPortada[tratado.id],
      `${tratado.id}: acento ${acento} debe coincidir con su portada`,
    );
    const token = acento === "amenazas-superpuestas" ? "superpuestas" : acento;
    const bloqueTratado = new RegExp(`\\.academia-tratado-${tratado.id}\\s*\\{([^}]*)\\}`).exec(academia);
    const bloqueLibro = new RegExp(`\\.libro-${tratado.id}\\s*\\{([^}]*)\\}`).exec(indiceAcademia);
    assert.ok(bloqueTratado, `${tratado.id}: bloque de acento del tratado en AcademiaContenido.vue`);
    assert.ok(bloqueLibro, `${tratado.id}: bloque de acento del libro en AcademiaIndice.vue`);
    for (const bloque of [bloqueTratado, bloqueLibro]) {
      assert.match(
        bloque?.[1] ?? "",
        new RegExp(`--academia-acento:\\s*var\\(--fz-academia-${token}\\)`),
        `${tratado.id}: token CSS ${token}`,
      );
    }
    assert.ok(
      estilosInicio.includes(`.inicio-tratado-${acento} {`),
      `${tratado.id}: clase de acento en Inicio`,
    );
  }
});

test("portadasTratados lee número romano y título de TRATADOS en orden fijo", () => {
  const portadas = portadasTratados("/base/");
  assert.equal(portadas.length, 8);
  assert.deepEqual(
    portadas.map((portada) => portada.numeroRomano),
    ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"],
  );
  for (const [indice, portada] of portadas.entries()) {
    const tratado = TRATADOS[indice];
    assert.ok(tratado);
    assert.equal(portada.id, tratado.id);
    assert.equal(portada.titulo, tratado.titulo);
    assert.equal(portada.portada, `/base/art/${rutaPortadaAcademia(tratado.id)}`);
    assert.doesNotMatch(portada.portada, /capitular/);
  }
});
