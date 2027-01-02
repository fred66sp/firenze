import type { Partida } from "../../dominio/partida.ts";
import { partidaTerminada, turnoHumano } from "../../dominio/partida.ts";
import type { Color, Square } from "../../motor/reversi.ts";
import { applyMove, legalMoves, score } from "../../motor/reversi.ts";

export type TipoAvisoPosicion = "pase-rival" | "remontada" | "final-proximo" | "jugadas";

export interface AvisoPosicion {
  readonly tipo: TipoAvisoPosicion;
  readonly mensaje: string;
  readonly casilla?: Square;
}

const CASILLAS_FINAL_PROXIMO = 6;

function rivalDe(color: Color): Color {
  return color === "black" ? "white" : "black";
}

/**
 * Aviso de ayuda derivado solo de la posición actual, sin modificar la partida.
 * Prioridad: pase-rival, remontada, final-proximo y jugadas legales.
 */
export function avisoDePosicion(partida: Partida): AvisoPosicion | null {
  if (partidaTerminada(partida) || !turnoHumano(partida)) return null;

  const jugadas = legalMoves(partida.posicion).slice().sort();
  const rival = rivalDe(partida.colorHumano);

  let mejorPase: Square | undefined;
  let masVolteos = -1;
  for (const casilla of jugadas) {
    const resultado = applyMove(partida.posicion, casilla);
    if (!resultado.ok) continue;
    if (resultado.position.over || resultado.passed !== rival) continue;
    if (resultado.flips.length > masVolteos) {
      masVolteos = resultado.flips.length;
      mejorPase = casilla;
    }
  }
  if (mejorPase !== undefined) {
    return Object.freeze({
      tipo: "pase-rival",
      mensaje: `Con ${mejorPase} el rival se queda sin jugada y pasa el turno.`,
      casilla: mejorPase,
    });
  }

  const marcador = score(partida.posicion);
  const propias = partida.colorHumano === "black" ? marcador.black : marcador.white;
  const delRival = partida.colorHumano === "black" ? marcador.white : marcador.black;
  if (propias <= delRival) {
    let mejorRemontada: Square | undefined;
    let masPropias = -1;
    for (const casilla of jugadas) {
      const resultado = applyMove(partida.posicion, casilla);
      if (!resultado.ok) continue;
      const tras = score(resultado.position);
      const propiasTras = partida.colorHumano === "black" ? tras.black : tras.white;
      const rivalTras = partida.colorHumano === "black" ? tras.white : tras.black;
      if (propiasTras > rivalTras && propiasTras > masPropias) {
        masPropias = propiasTras;
        mejorRemontada = casilla;
      }
    }
    if (mejorRemontada !== undefined) {
      return Object.freeze({
        tipo: "remontada",
        mensaje: `Con ${mejorRemontada} pasas a liderar el marcador.`,
        casilla: mejorRemontada,
      });
    }
  }

  const libres = partida.posicion.board.filter((celda) => celda === null).length;
  if (libres <= CASILLAS_FINAL_PROXIMO) {
    return Object.freeze({
      tipo: "final-proximo",
      mensaje: `El final está próximo: quedan ${libres} casillas libres.`,
    });
  }

  return Object.freeze({
    tipo: "jugadas",
    mensaje: `Tienes ${jugadas.length} jugadas legales: ${jugadas.join(", ")}`,
  });
}
