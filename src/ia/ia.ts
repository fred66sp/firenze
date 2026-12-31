import {
  applyMove,
  legalMoves,
  legalMovesFor,
  parseSquare,
  play,
  score,
} from '../motor/reversi.ts';
import type { Board, Cell, Color, Position, Square } from '../motor/reversi.ts';
import { nivelIa } from './niveles.ts';
import type { ConfiguracionNivel, NivelIa } from './niveles.ts';

export interface OpcionesBusqueda {
  ahora?: () => number;
  azar?: () => number;
  cancelar?: () => boolean;
}

export type MotivoResultadoIa = 'jugada' | 'cancelada' | 'sin-jugada';

export interface ResultadoIa {
  readonly jugada: Square;
  readonly puntuacion: number;
  readonly profundidad: number;
  readonly nodos: number;
  readonly motivo: MotivoResultadoIa;
}

const TAMANO = 8;
const CASILLAS = TAMANO * TAMANO;
const ESQUINAS: readonly number[] = Object.freeze([0, 7, 56, 63]);
const ESQUINAS_SET: ReadonlySet<number> = new Set(ESQUINAS);
const CASILLAS_X: readonly (readonly [number, number])[] = Object.freeze([
  [9, 0],
  [14, 7],
  [49, 56],
  [54, 63],
]);
const CASILLAS_C: readonly (readonly [number, number])[] = Object.freeze([
  [8, 0],
  [1, 0],
  [6, 7],
  [15, 7],
  [48, 56],
  [57, 56],
  [62, 63],
  [55, 63],
]);
const ARISTAS: readonly number[] = Object.freeze(
  Array.from({ length: CASILLAS }, (_, indice) => indice).filter((indice) => {
    const fila = Math.floor(indice / TAMANO);
    const columna = indice % TAMANO;
    const esBorde = fila === 0 || fila === TAMANO - 1 || columna === 0 || columna === TAMANO - 1;
    return esBorde && !ESQUINAS_SET.has(indice);
  }),
);

const PESO_ESQUINA = 120;
const PESO_ESTABLE = 14;
const PESO_MOVILIDAD = 10;
const PESO_BORDE = 6;
const PESO_PARIDAD = 3;
const PESO_X = 28;
const PESO_C = 10;
const PESO_TERMINAL = 10000;

const otro = (color: Color): Color => (color === 'black' ? 'white' : 'black');

interface ContextoBusqueda {
  readonly configuracion: ConfiguracionNivel;
  readonly ahora: () => number;
  readonly azar: () => number;
  readonly cancelar: (() => boolean) | undefined;
  readonly inicio: number;
  nodos: number;
  abortado: boolean;
  cancelado: boolean;
}

interface JugadaCandidata {
  readonly jugada: Square;
  readonly siguiente: Position;
  readonly prioridad: number;
}

function crearContexto(
  configuracion: ConfiguracionNivel,
  opciones: OpcionesBusqueda | undefined,
): ContextoBusqueda {
  const ahora = opciones?.ahora ?? (() => Date.now());
  return {
    configuracion,
    ahora,
    azar: opciones?.azar ?? (() => Math.random()),
    cancelar: opciones?.cancelar,
    inicio: ahora(),
    nodos: 0,
    abortado: false,
    cancelado: false,
  };
}

function debeAbortar(contexto: ContextoBusqueda): boolean {
  if (contexto.abortado) return true;
  if (contexto.cancelar?.() === true) {
    contexto.cancelado = true;
    contexto.abortado = true;
    return true;
  }
  if (
    contexto.ahora() - contexto.inicio >= contexto.configuracion.tiempoMaximoMs ||
    contexto.nodos >= contexto.configuracion.presupuestoNodos
  ) {
    contexto.abortado = true;
    return true;
  }
  return false;
}

function entrarNodo(contexto: ContextoBusqueda): boolean {
  if (debeAbortar(contexto)) return false;
  contexto.nodos += 1;
  return true;
}

function contarEstables(board: Board, color: Color): number {
  const estables = new Set<number>();
  for (const esquina of ESQUINAS) {
    if (board[esquina] !== color) continue;
    estables.add(esquina);
    const fila = Math.floor(esquina / TAMANO);
    const columna = esquina % TAMANO;
    const pasoColumna = columna === 0 ? 1 : -1;
    for (let c = columna + pasoColumna; c >= 0 && c < TAMANO; c += pasoColumna) {
      const indice = fila * TAMANO + c;
      if (board[indice] !== color) break;
      estables.add(indice);
    }
    const pasoFila = fila === 0 ? 1 : -1;
    for (let f = fila + pasoFila; f >= 0 && f < TAMANO; f += pasoFila) {
      const indice = f * TAMANO + columna;
      if (board[indice] !== color) break;
      estables.add(indice);
    }
  }
  return estables.size;
}

function evaluar(posicion: Position): number {
  const board = posicion.board;
  const propias = posicion.turn;
  const rival = otro(propias);
  const recuento = score(posicion);
  const fichasPropias = propias === 'black' ? recuento.black : recuento.white;
  const fichasRival = propias === 'black' ? recuento.white : recuento.black;
  const vacias = CASILLAS - recuento.black - recuento.white;

  if (posicion.over || vacias === 0) {
    return (fichasPropias - fichasRival) * PESO_TERMINAL;
  }

  let valor = 0;
  for (const esquina of ESQUINAS) {
    const celda: Cell = board[esquina] ?? null;
    if (celda === propias) valor += PESO_ESQUINA;
    else if (celda === rival) valor -= PESO_ESQUINA;
  }

  for (const [indice, esquina] of CASILLAS_X) {
    if ((board[esquina] ?? null) !== null) continue;
    const celda: Cell = board[indice] ?? null;
    if (celda === propias) valor -= PESO_X;
    else if (celda === rival) valor += PESO_X;
  }

  for (const [indice, esquina] of CASILLAS_C) {
    if ((board[esquina] ?? null) !== null) continue;
    const celda: Cell = board[indice] ?? null;
    if (celda === propias) valor -= PESO_C;
    else if (celda === rival) valor += PESO_C;
  }

  for (const indice of ARISTAS) {
    const celda: Cell = board[indice] ?? null;
    if (celda === propias) valor += PESO_BORDE;
    else if (celda === rival) valor -= PESO_BORDE;
  }

  valor += (contarEstables(board, propias) - contarEstables(board, rival)) * PESO_ESTABLE;

  const movilidadPropia = legalMovesFor(board, propias).length;
  const movilidadRival = legalMovesFor(board, rival).length;
  valor += (movilidadPropia - movilidadRival) * PESO_MOVILIDAD;

  valor += (vacias % 2 === 1 ? 1 : -1) * PESO_PARIDAD;

  const pesoFichas = vacias <= 12 ? 18 : vacias <= 24 ? 4 : 1;
  valor += (fichasPropias - fichasRival) * pesoFichas;
  return valor;
}

function ordenarJugadas(
  posicion: Position,
  jugadas: readonly Square[],
  contexto: ContextoBusqueda,
): JugadaCandidata[] {
  const color = posicion.turn;
  const rival = otro(color);
  const establesAntes = contarEstables(posicion.board, color);
  const candidatas: JugadaCandidata[] = [];

  for (const jugada of jugadas) {
    const resultado = applyMove(posicion, jugada);
    if (!resultado.ok) continue;
    const siguiente = resultado.position;
    const indice = parseSquare(jugada);
    let prioridad = 0;

    if (indice !== null) {
      const fila = Math.floor(indice / TAMANO);
      const columna = indice % TAMANO;
      const esBorde =
        fila === 0 || fila === TAMANO - 1 || columna === 0 || columna === TAMANO - 1;
      if (ESQUINAS_SET.has(indice)) prioridad += 100000;
      for (const [casillaX, esquina] of CASILLAS_X) {
        if (casillaX === indice && (posicion.board[esquina] ?? null) === null) {
          prioridad -= 30000;
        }
      }
      for (const [casillaC, esquina] of CASILLAS_C) {
        if (casillaC === indice && (posicion.board[esquina] ?? null) === null) {
          prioridad -= 8000;
        }
      }
      if (esBorde) prioridad += 2000;
    }

    prioridad += (contarEstables(siguiente.board, color) - establesAntes) * 150;
    prioridad -= legalMovesFor(siguiente.board, rival).length * 100;
    prioridad += resultado.flips.length * 5;
    candidatas.push({ jugada, siguiente, prioridad });
  }

  candidatas.sort((a, b) => b.prioridad - a.prioridad);
  return candidatas;
}

function negamax(
  posicion: Position,
  profundidad: number,
  alfa: number,
  beta: number,
  contexto: ContextoBusqueda,
): number {
  if (!entrarNodo(contexto)) return 0;
  if (profundidad <= 0) return evaluar(posicion);

  const jugadas = legalMoves(posicion);
  if (jugadas.length === 0) return evaluar(posicion);

  if (debeAbortar(contexto)) return 0;
  const candidatas = ordenarJugadas(posicion, jugadas, contexto);
  let mejor = Number.NEGATIVE_INFINITY;

  for (const candidata of candidatas) {
    if (contexto.abortado) break;
    const valor = -negamax(
      candidata.siguiente,
      profundidad - 1,
      -beta,
      -alfa,
      contexto,
    );
    if (contexto.abortado) break;
    if (valor > mejor) mejor = valor;
    if (mejor > alfa) alfa = mejor;
    if (alfa >= beta) break;
  }

  return mejor;
}

function resultadoCancelado(
  jugada: Square,
  puntuacion: number,
  profundidad: number,
  nodos: number,
): ResultadoIa {
  return {
    jugada,
    puntuacion,
    profundidad,
    nodos,
    motivo: 'cancelada',
  };
}

function elegirConAzar(
  jugadas: readonly Square[],
  contexto: ContextoBusqueda,
): Square | null {
  const sorteo = contexto.azar();
  if (sorteo >= contexto.configuracion.probabilidadAzar) return null;
  const indice = Math.min(
    jugadas.length - 1,
    Math.max(0, Math.floor(contexto.azar() * jugadas.length)),
  );
  return jugadas[indice] ?? null;
}

export function buscarJugada(
  position: Position,
  nivel: NivelIa,
  opciones?: OpcionesBusqueda,
): ResultadoIa | null {
  const jugadas = legalMoves(position);
  if (jugadas.length === 0) return null;

  const configuracion = nivelIa(nivel);
  const contexto = crearContexto(configuracion, opciones);
  let mejorJugada: Square = jugadas[0] ?? '';
  let mejorPuntuacion = 0;
  let mejorProfundidad = 0;

  if (mejorJugada === '') return null;

  if (contexto.cancelar?.() === true) {
    return resultadoCancelado(mejorJugada, 0, 0, 0);
  }

  if (debeAbortar(contexto)) {
    return { jugada: mejorJugada, puntuacion: 0, profundidad: 0, nodos: contexto.nodos, motivo: 'jugada' };
  }

  const candidatas = ordenarJugadas(position, jugadas, contexto);
  if (candidatas.length === 0) return null;

  if (contexto.cancelado) {
    return resultadoCancelado(mejorJugada, 0, 0, contexto.nodos);
  }

  let huboBusqueda = false;
  for (let profundidad = 1; profundidad <= configuracion.profundidadMaxima; profundidad += 1) {
    if (contexto.cancelado) break;
    contexto.abortado = false;
    let alfa = Number.NEGATIVE_INFINITY;
    let mejorIteracion: { jugada: Square; puntuacion: number } | null = null;

    for (const candidata of candidatas) {
      if (contexto.abortado) break;
      const valor = -negamax(
        candidata.siguiente,
        profundidad - 1,
        Number.NEGATIVE_INFINITY,
        -alfa,
        contexto,
      );
      if (contexto.abortado) break;
      if (mejorIteracion === null || valor > mejorIteracion.puntuacion) {
        mejorIteracion = { jugada: candidata.jugada, puntuacion: valor };
      }
      if (valor > alfa) alfa = valor;
    }

    if (contexto.cancelado) {
      if (!huboBusqueda && mejorIteracion !== null) {
        mejorJugada = mejorIteracion.jugada;
        mejorPuntuacion = mejorIteracion.puntuacion;
        mejorProfundidad = profundidad;
      }
      break;
    }

    if (contexto.abortado) {
      if (!huboBusqueda && mejorIteracion !== null) {
        mejorJugada = mejorIteracion.jugada;
        mejorPuntuacion = mejorIteracion.puntuacion;
        mejorProfundidad = profundidad;
      }
      break;
    }

    if (mejorIteracion !== null) {
      mejorJugada = mejorIteracion.jugada;
      mejorPuntuacion = mejorIteracion.puntuacion;
      mejorProfundidad = profundidad;
      huboBusqueda = true;
    }
    if (contexto.nodos >= configuracion.presupuestoNodos) break;
  }

  if (contexto.cancelado) {
    return resultadoCancelado(mejorJugada, mejorPuntuacion, mejorProfundidad, contexto.nodos);
  }

  if (configuracion.probabilidadAzar > 0 && jugadas.length > 1) {
    const aleatoria = elegirConAzar(jugadas, contexto);
    if (aleatoria !== null && aleatoria !== mejorJugada) {
      const resultado = play(position, aleatoria);
      if (resultado.ok) {
        return {
          jugada: aleatoria,
          puntuacion: -evaluar(resultado.position),
          profundidad: mejorProfundidad,
          nodos: contexto.nodos,
          motivo: 'jugada',
        };
      }
    }
  }

  return {
    jugada: mejorJugada,
    puntuacion: mejorPuntuacion,
    profundidad: mejorProfundidad,
    nodos: contexto.nodos,
    motivo: 'jugada',
  };
}
