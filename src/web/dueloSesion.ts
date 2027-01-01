import {
  aplicarJugadaMaquina,
  crearPartida,
  partidaTerminada,
  turnoMaquina,
} from '../dominio/partida.ts';
import type { Partida } from '../dominio/partida.ts';
import type { ResultadoIa } from '../ia/ia.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { legalMoves } from '../motor/reversi.ts';
import type { Position } from '../motor/reversi.ts';
import type { Preferencias } from '../persistencia/preferencias.ts';
import { normalizarPersonalidad } from './elenco.ts';

export type SolicitarJugada = (
  posicion: Position,
  nivel: NivelIa,
) => Promise<ResultadoIa | null>;

export function crearPartidaNueva(preferencias: Preferencias, id: string): Partida {
  return crearPartida({
    id,
    modo: preferencias.modo,
    nivel: preferencias.nivel,
    color: preferencias.color,
    personaje: normalizarPersonalidad(preferencias.personaje),
  });
}

export interface OpcionesAvance {
  /** Detiene el avance sin aplicar más jugadas (por ejemplo, si la partida se reinició). */
  readonly cancelada?: () => boolean;
  /** Se invoca tras cada jugada de la máquina aplicada, para actualizar la vista o guardar. */
  readonly alAplicar?: (partida: Partida) => void;
}

/** Avanza los turnos de la máquina hasta que vuelve a jugar la persona o la partida acaba. */
export async function avanzarMaquina(
  partida: Partida,
  solicitar: SolicitarJugada,
  opciones: OpcionesAvance = {},
): Promise<Partida> {
  let actual = partida;
  while (!partidaTerminada(actual) && turnoMaquina(actual)) {
    if (opciones.cancelada?.() === true) return actual;
    if (legalMoves(actual.posicion).length === 0) return actual;
    const respuesta = await solicitar(actual.posicion, actual.nivel);
    if (opciones.cancelada?.() === true) return actual;
    if (respuesta === null) return actual;
    const aplicada = aplicarJugadaMaquina(actual, respuesta.jugada);
    if (!aplicada.ok) return actual;
    actual = aplicada.partida;
    opciones.alAplicar?.(actual);
  }
  return actual;
}
