import assert from "node:assert/strict";
import { test } from "node:test";
import type { DecisionTecla, EstadoTrampaFoco, EventoTecla } from "./comun/trampaFoco.ts";
import { decidirTecla, destinoTrampaFoco, restaurarFoco } from "./comun/trampaFoco.ts";

function evento(parcial: Partial<EventoTecla> = {}): EventoTecla {
  return {
    key: "a",
    repeat: false,
    defaultPrevented: false,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    enCampoEditable: false,
    ...parcial,
  };
}

function estado(parcial: Partial<EstadoTrampaFoco> = {}): EstadoTrampaFoco {
  return {
    totalEnfocables: 3,
    indiceActivo: 1,
    activoEsRaiz: false,
    activoFuera: false,
    retroceso: false,
    ...parcial,
  };
}

test("decidirTecla: Escape cierra y previene; la repetición no cierra en diálogos", () => {
  assert.deepEqual(decidirTecla(evento({ key: "Escape" })), {
    prevenir: true,
    accion: "cerrar",
  } satisfies DecisionTecla);
  assert.deepEqual(decidirTecla(evento({ key: "Escape", repeat: true })), {
    prevenir: true,
    accion: "ninguna",
  } satisfies DecisionTecla);
  assert.deepEqual(decidirTecla(evento({ key: "Escape", repeat: true }), { ignorarEscapeRepetido: false }), {
    prevenir: true,
    accion: "cerrar",
  } satisfies DecisionTecla);
});

test("decidirTecla: las flechas navegan solo sin modificadores ni campos editables", () => {
  assert.deepEqual(decidirTecla(evento({ key: "ArrowLeft" }), { flechas: true }), {
    prevenir: true,
    accion: "anterior",
  } satisfies DecisionTecla);
  assert.deepEqual(decidirTecla(evento({ key: "ArrowRight" }), { flechas: true }), {
    prevenir: true,
    accion: "siguiente",
  } satisfies DecisionTecla);
  assert.deepEqual(decidirTecla(evento({ key: "ArrowRight" }), { flechas: false }), {
    prevenir: false,
    accion: "ninguna",
  } satisfies DecisionTecla);
  for (const bloqueado of [
    { defaultPrevented: true },
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
    { enCampoEditable: true },
  ]) {
    assert.deepEqual(
      decidirTecla(evento({ key: "ArrowLeft", ...bloqueado }), { flechas: true }),
      { prevenir: false, accion: "ninguna" },
      `debe ignorar la flecha con ${JSON.stringify(bloqueado)}`,
    );
  }
});

test("decidirTecla: Tab pide atrapar el foco y otras teclas se ignoran", () => {
  assert.deepEqual(decidirTecla(evento({ key: "Tab" })), {
    prevenir: false,
    accion: "atrapar-foco",
  });
  assert.deepEqual(decidirTecla(evento({ key: "Enter" })), {
    prevenir: false,
    accion: "ninguna",
  });
});

test("destinoTrampaFoco: cicla en los extremos y entra si el foco está fuera", () => {
  assert.equal(destinoTrampaFoco(estado({ totalEnfocables: 0 })), "raiz");
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: 1 })), null);
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: 2 })), "primero");
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: -1, activoFuera: true })), "primero");
  assert.equal(destinoTrampaFoco(estado({ activoEsRaiz: true })), "primero");
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: 1, retroceso: true })), null);
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: 0, retroceso: true })), "ultimo");
  assert.equal(destinoTrampaFoco(estado({ indiceActivo: -1, activoFuera: true, retroceso: true })), "ultimo");
  assert.equal(destinoTrampaFoco(estado({ activoEsRaiz: true, retroceso: true })), "ultimo");
});

test("restaurarFoco solo enfoca si el elemento anterior sigue conectado", () => {
  let enfocado = 0;
  restaurarFoco({
    isConnected: true,
    focus: () => {
      enfocado += 1;
    },
  });
  assert.equal(enfocado, 1);
  restaurarFoco({
    isConnected: false,
    focus: () => {
      enfocado += 1;
    },
  });
  assert.equal(enfocado, 1);
  restaurarFoco(null);
  assert.equal(enfocado, 1);
});
