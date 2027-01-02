import assert from "node:assert/strict";
import { test } from "node:test";
import { CLAVES } from "../identidad.ts";
import {
  aplicarCambioPestana,
  cambioDePestana,
  suscribirSincronizacionPestanas,
} from "./comun/sincronizacionPestanas.ts";

test("cambioDePestana solo reconoce las claves propias", () => {
  assert.equal(cambioDePestana(CLAVES.historial), "historial");
  assert.equal(cambioDePestana(CLAVES.logros), "logros");
  assert.equal(cambioDePestana(CLAVES.instantanea), "instantanea");
  assert.equal(cambioDePestana(CLAVES.preferencias), "ignorar");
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
  };

  aplicarCambioPestana(CLAVES.historial, acciones);
  aplicarCambioPestana(CLAVES.logros, acciones);
  aplicarCambioPestana(CLAVES.instantanea, acciones);
  aplicarCambioPestana(CLAVES.preferencias, acciones);
  aplicarCambioPestana("ajena", acciones);
  aplicarCambioPestana(null, acciones);

  assert.deepEqual(llamadas, ["historial", "logros", "instantanea"]);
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
    assert.deepEqual(llamadas, ["historial", "logros", "instantanea"]);

    detener();
    assert.deepEqual(tipos, ["storage", "storage"]);
    assert.equal(oyentes.length, 0);
  } finally {
    if (anterior !== undefined) Object.defineProperty(globalThis, "window", anterior);
    else delete (globalThis as { window?: unknown }).window;
  }
});
