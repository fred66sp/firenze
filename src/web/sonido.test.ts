import assert from "node:assert/strict";
import { test } from "node:test";
import type { ContextoAudio, EventoSonido } from "./comun/sonido.ts";
import { crearReproductorSonido, EVENTOS_SONIDO, MAXIMA_DURACION_TONO_SEGUNDOS } from "./comun/sonido.ts";

interface TonoRegistrado {
  tipo: string;
  frecuencia: number;
  inicio: number;
  fin: number;
}

function crearContextoFalso(): { contexto: ContextoAudio; tonos: TonoRegistrado[] } {
  const tonos: TonoRegistrado[] = [];
  let ultimo: TonoRegistrado | null = null;
  const parametro = () => ({
    value: 0,
    setValueAtTime(_valor: number, _cuando: number): void {},
    exponentialRampToValueAtTime(_valor: number, _cuando: number): void {},
  });
  const contexto: ContextoAudio = {
    currentTime: 2,
    destination: {},
    createOscillator() {
      const oscilador = {
        type: "sine",
        frequency: parametro(),
        connect(_destino: unknown): unknown {
          return undefined;
        },
        start(cuando?: number): void {
          ultimo = {
            tipo: oscilador.type,
            frecuencia: oscilador.frequency.value,
            inicio: cuando ?? 0,
            fin: 0,
          };
          tonos.push(ultimo);
        },
        stop(cuando?: number): void {
          if (ultimo) ultimo.fin = cuando ?? 0;
        },
      };
      return oscilador;
    },
    createGain() {
      return {
        gain: parametro(),
        connect(_destino: unknown): unknown {
          return undefined;
        },
      };
    },
  };
  return { contexto, tonos };
}

test("desactivado no construye el contexto ni programa tonos", () => {
  let creados = 0;
  const reproductor = crearReproductorSonido({
    activo: () => false,
    crearContexto: () => {
      creados += 1;
      return crearContextoFalso().contexto;
    },
  });
  for (const evento of EVENTOS_SONIDO) reproductor.reproducir(evento);
  assert.equal(creados, 0);
});

test("activado construye el contexto una sola vez y programa el tono", () => {
  let creados = 0;
  const { contexto, tonos } = crearContextoFalso();
  const reproductor = crearReproductorSonido({
    activo: () => true,
    crearContexto: () => {
      creados += 1;
      return contexto;
    },
  });
  reproductor.reproducir("jugada");
  const trasPrimera = tonos.length;
  assert.equal(creados, 1);
  assert.ok(trasPrimera > 0);
  reproductor.reproducir("rival");
  assert.equal(creados, 1);
  assert.ok(tonos.length > trasPrimera);
  for (const tono of tonos) {
    assert.ok(tono.frecuencia > 0);
    assert.ok(tono.fin > tono.inicio);
    assert.ok(tono.fin - 2 <= MAXIMA_DURACION_TONO_SEGUNDOS);
  }
});

test("sin Web Audio no lanza al reproducir", () => {
  assert.equal(typeof globalThis.AudioContext, "undefined");
  const reproductor = crearReproductorSonido({ activo: () => true });
  assert.doesNotThrow(() => {
    reproductor.reproducir("jugada");
    reproductor.reproducir("desbloqueo");
  });
});

test("cada evento tiene su propio tono", () => {
  const firmas = new Map<EventoSonido, string>();
  for (const evento of EVENTOS_SONIDO) {
    const { contexto, tonos } = crearContextoFalso();
    const reproductor = crearReproductorSonido({
      activo: () => true,
      crearContexto: () => contexto,
    });
    reproductor.reproducir(evento);
    assert.ok(tonos.length > 0, `el evento ${evento} no programa tonos`);
    firmas.set(evento, JSON.stringify(tonos.map((tono) => [tono.frecuencia, tono.inicio])));
  }
  assert.equal(new Set(firmas.values()).size, EVENTOS_SONIDO.length);
});
