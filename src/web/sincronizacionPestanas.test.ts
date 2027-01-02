import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { CLAVES } from "../identidad.ts";
import { PREFERENCIAS_POR_DEFECTO } from "../persistencia/preferencias.ts";
import {
  aplicarCambioPestana,
  cambioDePestana,
  suscribirSincronizacionPestanas,
} from "./comun/sincronizacionPestanas.ts";

test("cambioDePestana solo reconoce las claves propias", () => {
  assert.equal(cambioDePestana(CLAVES.historial), "historial");
  assert.equal(cambioDePestana(CLAVES.logros), "logros");
  assert.equal(cambioDePestana(CLAVES.instantanea), "instantanea");
  assert.equal(cambioDePestana(CLAVES.preferencias), "preferencias");
  assert.equal(cambioDePestana("otra.clave"), "ignorar");
  assert.equal(cambioDePestana(null), "ignorar");
});

test("aplicarCambioPestana ejecuta solo la acción de la clave cambiada", () => {
  const llamadas: string[] = [];
  const acciones = {
    recargarHistorial: () => {
      llamadas.push("historial");
    },
    recargarLogros: () => {
      llamadas.push("logros");
    },
    bloquearInstantanea: () => {
      llamadas.push("instantanea");
    },
    recargarPreferencias: () => {
      llamadas.push("preferencias");
    },
  };

  aplicarCambioPestana(CLAVES.historial, acciones);
  aplicarCambioPestana(CLAVES.logros, acciones);
  aplicarCambioPestana(CLAVES.instantanea, acciones);
  aplicarCambioPestana(CLAVES.preferencias, acciones);
  aplicarCambioPestana("ajena", acciones);
  aplicarCambioPestana(null, acciones);

  assert.deepEqual(llamadas, ["historial", "logros", "instantanea", "preferencias"]);
});

test("sin ventana no registra listeners ni avisa", () => {
  assert.equal(typeof window, "undefined");
  let avisos = 0;
  const detener = suscribirSincronizacionPestanas({
    recargarHistorial: () => {
      avisos += 1;
    },
    recargarLogros: () => {
      avisos += 1;
    },
    bloquearInstantanea: () => {
      avisos += 1;
    },
    recargarPreferencias: () => {
      avisos += 1;
    },
  });
  assert.equal(typeof detener, "function");
  assert.doesNotThrow(() => detener());
  assert.equal(avisos, 0);
});

test("con ventana escucha storage, ignora claves ajenas y deja de escuchar al detener", () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "window");
  type Oyente = (evento: { readonly key: string | null }) => void;
  const oyentes: Oyente[] = [];
  const tipos: string[] = [];
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      addEventListener: (tipo: string, oyente: Oyente) => {
        tipos.push(tipo);
        oyentes.push(oyente);
      },
      removeEventListener: (tipo: string, oyente: Oyente) => {
        tipos.push(tipo);
        const indice = oyentes.indexOf(oyente);
        if (indice >= 0) oyentes.splice(indice, 1);
      },
    },
  });
  try {
    const llamadas: string[] = [];
    const detener = suscribirSincronizacionPestanas({
      recargarHistorial: () => {
        llamadas.push("historial");
      },
      recargarLogros: () => {
        llamadas.push("logros");
      },
      bloquearInstantanea: () => {
        llamadas.push("instantanea");
      },
      recargarPreferencias: () => {
        llamadas.push("preferencias");
      },
    });
    assert.deepEqual(tipos, ["storage"]);
    assert.equal(oyentes.length, 1);

    const oyente = oyentes[0];
    assert.ok(oyente !== undefined);
    oyente({ key: "ajena" });
    oyente({ key: null });
    oyente({ key: CLAVES.preferencias });
    oyente({ key: CLAVES.historial });
    oyente({ key: CLAVES.logros });
    oyente({ key: CLAVES.instantanea });
    assert.deepEqual(llamadas, ["preferencias", "historial", "logros", "instantanea"]);

    detener();
    assert.deepEqual(tipos, ["storage", "storage"]);
    assert.equal(oyentes.length, 0);
  } finally {
    if (anterior !== undefined) Object.defineProperty(globalThis, "window", anterior);
    else delete (globalThis as { window?: unknown }).window;
  }
});

test("mismasPreferencias compara todos los campos de las preferencias", async () => {
  const { mismasPreferencias } = await import("./comun/sincronizacionPestanas.ts");
  const base = PREFERENCIAS_POR_DEFECTO;
  assert.equal(mismasPreferencias(base, { ...base, ayudas: { ...base.ayudas } }), true);
  const distintos = [
    { ...base, apariencia: "oscuro" as const },
    { ...base, sonido: !base.sonido },
    { ...base, nivel: "dificil" as const },
    { ...base, modo: "entrenamiento" as const },
    { ...base, color: "blancas" as const },
    { ...base, ayudas: { ...base.ayudas, sugerencias: !base.ayudas.sugerencias } },
    { ...base, ayudas: { ...base.ayudas, avisos: !base.ayudas.avisos } },
    { ...base, personaje: "humanista" },
    { ...base, animacionFondo: !base.animacionFondo },
  ];
  for (const preferencias of distintos) {
    assert.equal(mismasPreferencias(base, preferencias), false);
  }
});

test("App.vue recarga las preferencias remotas y no reescribe si ya coinciden", () => {
  const app = readFileSync(resolve(process.cwd(), "src/web/app/App.vue"), "utf8");
  assert.match(app, /recargarPreferencias:\s*\(\)\s*=>\s*\{[\s\S]*?cargarPreferencias\(almacen\)/);
  assert.match(app, /function aplicarPreferencias\([\s\S]*?cambiarPreferencias\([\s\S]*?aplicarApariencia\(/);
  for (const campo of [
    "apariencia",
    "sonido",
    "nivel",
    "modo",
    "color",
    "ayudas",
    "personaje",
    "animacionFondo",
  ]) {
    assert.match(app, new RegExp(`if \\(cambio\\.${campo} !== undefined\\)`));
  }
  assert.match(
    app,
    /if \(!mismasPreferencias\(actualizadas, cargarPreferencias\(almacen\)\)\) \{\s*guardarPreferencias\(almacen, actualizadas\);\s*\}/,
  );
});
