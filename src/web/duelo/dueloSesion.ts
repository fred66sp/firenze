import type { Partida } from "../../dominio/partida.ts";
import { aplicarJugadaMaquina, crearPartida, partidaTerminada, turnoMaquina } from "../../dominio/partida.ts";
import type { Serie } from "../../dominio/serie.ts";
import { crearSerie, serieTerminada } from "../../dominio/serie.ts";
import type { ResultadoIa } from "../../ia/ia.ts";
import type { NivelIa } from "../../ia/niveles.ts";
import type { Position } from "../../motor/reversi.ts";
import { legalMoves } from "../../motor/reversi.ts";
import type { Preferencias } from "../../persistencia/preferencias.ts";
import { normalizarPersonalidad } from "../contenido/elenco.ts";

export type SolicitarJugada = (posicion: Position, nivel: NivelIa) => Promise<ResultadoIa | null>;

export function crearPartidaNueva(preferencias: Preferencias, id: string): Partida {
  return crearPartida({
    id,
    modo: preferencias.modo,
    nivel: preferencias.nivel,
    color: preferencias.color,
    personaje: normalizarPersonalidad(preferencias.personaje),
  });
}

/** Ronda 1-based codificada al final del id de una partida de serie. */
export function rondaDePartidaId(id: string): number | null {
  const coincidencia = /-r(\d+)$/.exec(id);
  if (!coincidencia) return null;
  const ronda = Number(coincidencia[1]);
  return Number.isInteger(ronda) && ronda >= 1 ? ronda : null;
}

export function idPartidaConRonda(base: string, ronda: number | null): string {
  return ronda !== null && ronda >= 1 ? `${base}-r${ronda}` : base;
}

function idBaseDePartida(id: string): string {
  const coincidencia = /-r(\d+)$/.exec(id);
  if (coincidencia === null) return id;
  const ronda = Number(coincidencia[1]);
  if (!Number.isInteger(ronda) || ronda < 1) return id;
  return id.slice(0, coincidencia.index);
}

/** Crea la partida de una ronda con la configuración de la anterior y su id `-rN`. */
export function crearPartidaDeRonda(anterior: Partida, ronda: number): Partida {
  return crearPartida({
    id: idPartidaConRonda(idBaseDePartida(anterior.id), ronda),
    modo: anterior.modo,
    nivel: anterior.nivel,
    color: anterior.colorHumano === "black" ? "negras" : "blancas",
    personaje: anterior.personaje,
  });
}

export interface PartidaConSerie {
  readonly partida: Partida;
  readonly serie: Serie | null;
}

/** Partida nueva según preferencias; en mejor de tres abre serie en la ronda 1. */
export function partidaInicialDeSerie(preferencias: Preferencias, id: string): PartidaConSerie {
  if (preferencias.modo !== "mejor_de_tres") {
    return Object.freeze({
      partida: crearPartidaNueva(preferencias, id),
      serie: null,
    });
  }
  return Object.freeze({
    partida: crearPartidaNueva(preferencias, idPartidaConRonda(id, 1)),
    serie: crearSerie(preferencias.nivel),
  });
}

export interface DecisionInicioSesion extends PartidaConSerie {
  readonly reanudada: boolean;
}

/**
 * Decide con qué partida y serie arranca la sesión al cargar el almacén.
 * Nunca escribe: la reanudación de una serie abierta entre rondas crea la
 * partida siguiente en memoria y deja el guardado para la primera jugada.
 */
export function resolverInicioSesion(
  restaurada: PartidaConSerie | null,
  preferencias: Preferencias,
  nuevoId: () => string,
): DecisionInicioSesion {
  if (restaurada !== null) {
    if (!partidaTerminada(restaurada.partida)) {
      return Object.freeze({
        partida: restaurada.partida,
        serie: restaurada.serie,
        reanudada: true,
      });
    }
    if (restaurada.serie !== null && !serieTerminada(restaurada.serie)) {
      return Object.freeze({
        partida: crearPartidaDeRonda(restaurada.partida, restaurada.serie.ronda),
        serie: restaurada.serie,
        reanudada: false,
      });
    }
  }
  const inicial = partidaInicialDeSerie(preferencias, nuevoId());
  return Object.freeze({ ...inicial, reanudada: false });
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
