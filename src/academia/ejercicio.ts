import type { Position, Square } from "../motor/reversi.ts";
import { applyMove } from "../motor/reversi.ts";
import type { Tratado } from "./tratados.ts";

export interface ResultadoEjercicio {
  readonly estado: "ilegal" | "insuficiente" | "resuelto";
  readonly posicion: Position;
  readonly volteos: readonly Square[];
  readonly jugada: string;
}

/** Evalúa un intento sobre la posición inicial del ejercicio sin alterarla si no resuelve. */
export function evaluarEjercicio(tratado: Tratado, jugada: string): ResultadoEjercicio {
  const inicio = tratado.ejercicio.inicio;
  const resultado = applyMove(inicio, jugada);
  if (!resultado.ok) {
    return { estado: "ilegal", posicion: inicio, volteos: [], jugada };
  }
  if (jugada !== tratado.ejercicio.solucion) {
    // shortcut: solo admite la solución canónica fijada en tratados.ts; ampliar con criterios del motor si una posición admite varias soluciones válidas.
    return { estado: "insuficiente", posicion: inicio, volteos: [], jugada };
  }
  return { estado: "resuelto", posicion: resultado.position, volteos: resultado.flips, jugada };
}
