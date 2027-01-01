import { esColorElegido, esModoJuego } from '../dominio/partida.ts';
import type {
  AyudasPartida,
  ColorElegido,
  JugadaRegistrada,
  ModoJuego,
  Partida,
} from '../dominio/partida.ts';
import type { Serie } from '../dominio/serie.ts';
import { esNivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { applyMove, createPosition, initialPosition } from '../motor/reversi.ts';
import type { Cell, Color, Position, Square } from '../motor/reversi.ts';
import type { Almacen } from './almacen.ts';
import { CLAVES, VERSION_ESQUEMA, cargarRegistro, guardarRegistro } from './registro.ts';

export interface PosicionBaseGuardada {
  readonly board: readonly Cell[];
  readonly turn: Color;
}

export interface InstantaneaGuardada {
  readonly id: string;
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly colorElegido: ColorElegido;
  readonly colorHumano: Color;
  readonly personaje: string;
  readonly historial: readonly Square[];
  readonly ayudas: AyudasPartida;
  readonly posicionBase?: PosicionBaseGuardada;
  readonly origen?: 'poc';
  readonly serie?: Serie;
}

export type ResultadoInstantanea =
  | { readonly estado: 'restaurada'; readonly partida: Partida; readonly serie: Serie | null }
  | { readonly estado: 'ausente' }
  | { readonly estado: 'invalida' }
  | { readonly estado: 'incompatible'; readonly version: number }
  | { readonly estado: 'no-disponible' };

const CELDAS = 64;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esColor(valor: unknown): valor is Color {
  return valor === 'black' || valor === 'white';
}

function esAyudas(valor: unknown): valor is AyudasPartida {
  if (!esObjeto(valor)) return false;
  for (const campo of ['sugerencias', 'avisos', 'deshaceres']) {
    const contador = valor[campo];
    if (typeof contador !== 'number' || !Number.isInteger(contador) || contador < 0) {
      return false;
    }
  }
  return true;
}

function esEnteroNoNegativo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}

function esSerie(valor: unknown): valor is Serie {
  if (!esObjeto(valor)) return false;
  if (!esNivelIa(valor['nivel'])) return false;
  if (!esEnteroNoNegativo(valor['victorias'])) return false;
  if (!esEnteroNoNegativo(valor['derrotas'])) return false;
  if (!esEnteroNoNegativo(valor['empates'])) return false;
  const ronda = valor['ronda'];
  return typeof ronda === 'number' && Number.isInteger(ronda) && ronda >= 1;
}

function copiarSerie(serie: Serie): Serie {
  return Object.freeze({
    nivel: serie.nivel,
    victorias: serie.victorias,
    derrotas: serie.derrotas,
    empates: serie.empates,
    ronda: serie.ronda,
  });
}

function normalizarSerie(serie: Serie | undefined): Serie | null {
  return serie === undefined ? null : copiarSerie(serie);
}

function esPosicionBase(valor: unknown): valor is PosicionBaseGuardada {
  if (!esObjeto(valor)) return false;
  const board = valor['board'];
  const turn = valor['turn'];
  if (!Array.isArray(board) || board.length !== CELDAS || !esColor(turn)) return false;
  for (const cell of board) {
    if (cell !== null && cell !== 'black' && cell !== 'white') return false;
  }
  try {
    createPosition(board as readonly Cell[], turn);
    return true;
  } catch {
    return false;
  }
}

function posicionEsInicial(posicion: Position): boolean {
  const inicial = initialPosition();
  if (posicion.turn !== inicial.turn) return false;
  if (posicion.board.length !== inicial.board.length) return false;
  return inicial.board.every((cell, index) => posicion.board[index] === cell);
}

function reconstruir(datos: InstantaneaGuardada): Partida | null {
  let posicionBase: Position;
  try {
    posicionBase =
      datos.posicionBase === undefined
        ? initialPosition()
        : createPosition(datos.posicionBase.board, datos.posicionBase.turn);
  } catch {
    return null;
  }

  let posicion = posicionBase;
  const historial: JugadaRegistrada[] = [];
  for (const casilla of datos.historial) {
    const resultado = applyMove(posicion, casilla);
    if (!resultado.ok) return null;
    historial.push(
      Object.freeze({
        casilla: resultado.placed,
        color: resultado.color,
        flips: Object.freeze([...resultado.flips]),
        passed: resultado.passed,
      }),
    );
    posicion = resultado.position;
  }

  return Object.freeze({
    id: datos.id,
    modo: datos.modo,
    nivel: datos.nivel,
    colorHumano: datos.colorHumano,
    personaje: datos.personaje,
    posicion,
    historial: Object.freeze(historial),
    ayudas: Object.freeze({
      sugerencias: datos.ayudas.sugerencias,
      avisos: datos.ayudas.avisos,
      deshaceres: datos.ayudas.deshaceres,
    }),
    posicionBase,
  });
}

function esInstantanea(valor: unknown): valor is InstantaneaGuardada {
  if (!esObjeto(valor)) return false;
  const id = valor['id'];
  if (typeof id !== 'string' || id.trim().length === 0) return false;
  if (!esModoJuego(valor['modo'])) return false;
  if (!esNivelIa(valor['nivel'])) return false;
  if (!esColorElegido(valor['colorElegido'])) return false;
  const colorHumano = valor['colorHumano'];
  if (!esColor(colorHumano)) return false;
  if (valor['colorElegido'] === 'negras' && colorHumano !== 'black') return false;
  if (valor['colorElegido'] === 'blancas' && colorHumano !== 'white') return false;
  const personaje = valor['personaje'];
  if (typeof personaje !== 'string' || personaje.trim().length === 0) return false;
  if (!esAyudas(valor['ayudas'])) return false;

  const historial = valor['historial'];
  if (!Array.isArray(historial)) return false;
  for (const casilla of historial) {
    if (typeof casilla !== 'string') return false;
  }

  if (valor['posicionBase'] !== undefined && !esPosicionBase(valor['posicionBase'])) {
    return false;
  }
  if (valor['origen'] !== undefined && valor['origen'] !== 'poc') return false;
  if (valor['serie'] !== undefined && !esSerie(valor['serie'])) return false;

  return reconstruir(valor as unknown as InstantaneaGuardada) !== null;
}

/**
 * Construye la instantánea compacta de una partida.
 *
 * El tablero y el turno actuales no se guardan: se reconstruyen aplicando el
 * historial desde `posicionBase` o desde la posición inicial. La partida de
 * dominio no conserva si el color se eligió como aleatorio, por lo que
 * `colorElegido` refleja el color humano ya resuelto.
 */
export function crearInstantanea(
  partida: Partida,
  serie?: Serie | null,
): InstantaneaGuardada {
  const base: {
    id: string;
    modo: ModoJuego;
    nivel: NivelIa;
    colorElegido: ColorElegido;
    colorHumano: Color;
    personaje: string;
    historial: readonly Square[];
    ayudas: AyudasPartida;
    posicionBase?: PosicionBaseGuardada;
    serie?: Serie;
  } = {
    id: partida.id,
    modo: partida.modo,
    nivel: partida.nivel,
    colorElegido: partida.colorHumano === 'black' ? 'negras' : 'blancas',
    colorHumano: partida.colorHumano,
    personaje: partida.personaje,
    historial: Object.freeze(partida.historial.map((jugada) => jugada.casilla)),
    ayudas: Object.freeze({
      sugerencias: partida.ayudas.sugerencias,
      avisos: partida.ayudas.avisos,
      deshaceres: partida.ayudas.deshaceres,
    }),
  };
  const datos: typeof base =
    serie === undefined || serie === null
      ? base
      : { ...base, serie: copiarSerie(serie) };
  if (!posicionEsInicial(partida.posicionBase)) {
    return Object.freeze({
      ...datos,
      posicionBase: Object.freeze({
        board: Object.freeze([...partida.posicionBase.board]),
        turn: partida.posicionBase.turn,
      }),
    });
  }
  return Object.freeze(datos);
}

/** Guarda la instantánea de la partida; devuelve `false` si no se pudo escribir. */
export function guardarInstantanea(
  almacen: Almacen,
  partida: Partida,
  serie?: Serie | null,
): boolean {
  const datos = crearInstantanea(partida, serie);
  if (!esInstantanea(datos)) return false;
  return guardarRegistro(almacen, CLAVES.instantanea, datos, VERSION_ESQUEMA);
}

/** Carga la instantánea y la reconstruye con el motor; nunca escribe datos nuevos. */
export function cargarInstantanea(almacen: Almacen): ResultadoInstantanea {
  const registro = cargarRegistro(almacen, CLAVES.instantanea, esInstantanea);
  switch (registro.estado) {
    case 'valida': {
      const partida = reconstruir(registro.datos);
      if (partida === null) return { estado: 'invalida' };
      return {
        estado: 'restaurada',
        partida,
        serie: normalizarSerie(registro.datos.serie),
      };
    }
    case 'ausente':
      return { estado: 'ausente' };
    case 'corrupta':
      return { estado: 'invalida' };
    case 'incompatible':
      return { estado: 'incompatible', version: registro.version };
    case 'no-disponible':
      return { estado: 'no-disponible' };
  }
}

/** Elimina únicamente la instantánea guardada. */
export function borrarInstantanea(almacen: Almacen): boolean {
  try {
    return almacen.quitar(CLAVES.instantanea) !== false;
  } catch {
    return false;
  }
}
