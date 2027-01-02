import type { Position } from "../motor/reversi.ts";
import type { ResultadoIa } from "./ia.ts";
import { buscarJugada } from "./ia.ts";
import type { NivelIa } from "./niveles.ts";

export interface SolicitudTrabajoIa {
  readonly id: number;
  readonly position: Position;
  readonly nivel: NivelIa;
}

export interface RespuestaTrabajoIa {
  readonly id: number;
  readonly resultado: ResultadoIa | null;
}

interface AmbitoWorker {
  onmessage: ((evento: MessageEvent<SolicitudTrabajoIa>) => void) | null;
  postMessage(mensaje: RespuestaTrabajoIa): void;
}

const ambito = self as unknown as AmbitoWorker;

ambito.onmessage = (evento) => {
  const { id, position, nivel } = evento.data;
  const resultado = buscarJugada(position, nivel);
  ambito.postMessage({ id, resultado });
};
