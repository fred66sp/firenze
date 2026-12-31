import { esNivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { applyMove, initialPosition, score } from '../motor/reversi.ts';
import type {
  Color,
  MoveFailureReason,
  Position,
  Score,
  Square,
} from '../motor/reversi.ts';

export const MODOS_JUEGO = [
  'clasica',
  'rapida',
  'mejor_de_tres',
  'entrenamiento',
] as const;
export type ModoJuego = (typeof MODOS_JUEGO)[number];

export const COLORES = ['negras', 'blancas', 'aleatorio'] as const;
export type ColorElegido = (typeof COLORES)[number];

export type Resultado = 'victoria' | 'derrota' | 'empate';

export interface AyudasPartida {
  readonly sugerencias: number;
  readonly avisos: number;
  readonly deshaceres: number;
}

export interface JugadaRegistrada {
  readonly casilla: Square;
  readonly color: Color;
  readonly flips: readonly Square[];
  readonly passed: Color | null;
}

export interface OpcionesPartida {
  readonly id: string;
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly color: ColorElegido;
  readonly personaje: string;
  readonly posicionInicial?: Position;
  readonly azar?: () => number;
}

export interface Partida {
  readonly id: string;
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly colorHumano: Color;
  readonly personaje: string;
  readonly posicion: Position;
  readonly historial: readonly JugadaRegistrada[];
  readonly ayudas: AyudasPartida;
  readonly posicionBase: Position;
}

/** Identificador interno provisional; los nombres visibles se concretan con el PO. */
export const PERSONAJE_PREDETERMINADO = 'estratega';

export type MotivoRechazo = 'terminada' | 'turno' | MoveFailureReason;

export type ResultadoJugada =
  | { readonly ok: true; readonly partida: Partida; readonly jugada: JugadaRegistrada }
  | { readonly ok: false; readonly motivo: MotivoRechazo; readonly partida: Partida };

export function esModoJuego(valor: unknown): valor is ModoJuego {
  return typeof valor === 'string' && (MODOS_JUEGO as readonly string[]).includes(valor);
}

export function esColorElegido(valor: unknown): valor is ColorElegido {
  return typeof valor === 'string' && (COLORES as readonly string[]).includes(valor);
}

/** Azar uniforme en [0, 1); por debajo de 0,5 corresponden negras. */
export function resolverColorHumano(
  color: ColorElegido,
  azar: () => number = Math.random,
): Color {
  if (color === 'negras') return 'black';
  if (color === 'blancas') return 'white';
  return azar() < 0.5 ? 'black' : 'white';
}

function textoNoVacio(valor: string): boolean {
  return typeof valor === 'string' && valor.trim().length > 0;
}

export function crearPartida(opciones: OpcionesPartida): Partida {
  if (!textoNoVacio(opciones.id)) {
    throw new Error('El identificador de la partida no puede estar vacío');
  }
  if (!esModoJuego(opciones.modo)) {
    throw new Error(`Modo de juego inválido: ${String(opciones.modo)}`);
  }
  if (!esNivelIa(opciones.nivel)) {
    throw new Error(`Nivel de IA inválido: ${String(opciones.nivel)}`);
  }
  if (!esColorElegido(opciones.color)) {
    throw new Error(`Color inválido: ${String(opciones.color)}`);
  }
  if (!textoNoVacio(opciones.personaje)) {
    throw new Error('El personaje no puede estar vacío');
  }
  const posicion = opciones.posicionInicial ?? initialPosition();
  const ayudas: AyudasPartida = Object.freeze({
    sugerencias: 0,
    avisos: 0,
    deshaceres: 0,
  });
  return Object.freeze({
    id: opciones.id,
    modo: opciones.modo,
    nivel: opciones.nivel,
    colorHumano: resolverColorHumano(opciones.color, opciones.azar),
    personaje: opciones.personaje,
    posicion,
    historial: Object.freeze([]),
    ayudas,
    posicionBase: posicion,
  });
}

export function partidaTerminada(partida: Partida): boolean {
  return partida.posicion.over;
}

export function turnoHumano(partida: Partida): boolean {
  if (partida.posicion.over) return false;
  return partida.posicion.turn === partida.colorHumano;
}

export function turnoMaquina(partida: Partida): boolean {
  if (partida.posicion.over) return false;
  return partida.posicion.turn !== partida.colorHumano;
}

function aplicarJugada(
  partida: Partida,
  casilla: Square,
  colorEsperado: Color,
): ResultadoJugada {
  if (partida.posicion.over) {
    return { ok: false, motivo: 'terminada', partida };
  }
  if (partida.posicion.turn !== colorEsperado) {
    return { ok: false, motivo: 'turno', partida };
  }
  const resultado = applyMove(partida.posicion, casilla);
  if (!resultado.ok) {
    return { ok: false, motivo: resultado.reason, partida };
  }
  const jugada: JugadaRegistrada = Object.freeze({
    casilla: resultado.placed,
    color: resultado.color,
    flips: resultado.flips,
    passed: resultado.passed,
  });
  const partidaNueva: Partida = Object.freeze({
    ...partida,
    posicion: resultado.position,
    historial: Object.freeze([...partida.historial, jugada]),
  });
  return { ok: true, partida: partidaNueva, jugada };
}

export function aplicarJugadaHumana(partida: Partida, casilla: Square): ResultadoJugada {
  return aplicarJugada(partida, casilla, partida.colorHumano);
}

export function aplicarJugadaMaquina(partida: Partida, casilla: Square): ResultadoJugada {
  const colorMaquina: Color = partida.colorHumano === 'black' ? 'white' : 'black';
  return aplicarJugada(partida, casilla, colorMaquina);
}

export function resultadoParaHumano(partida: Partida): Resultado | null {
  if (!partida.posicion.over) return null;
  const { winner } = score(partida.posicion);
  if (winner === 'draw') return 'empate';
  return winner === partida.colorHumano ? 'victoria' : 'derrota';
}

export function puntuacion(partida: Partida): Score {
  return score(partida.posicion);
}

export function puedeDeshacer(partida: Partida): boolean {
  return (
    partida.modo === 'entrenamiento' &&
    partida.historial.some((jugada) => jugada.color === partida.colorHumano)
  );
}

function actualizarAyudas(
  partida: Partida,
  cambio: Partial<AyudasPartida>,
): Partida {
  if (partida.posicion.over) return partida;
  return Object.freeze({
    ...partida,
    ayudas: Object.freeze({ ...partida.ayudas, ...cambio }),
  });
}

export function registrarSugerencia(partida: Partida): Partida {
  return actualizarAyudas(partida, { sugerencias: partida.ayudas.sugerencias + 1 });
}

export function registrarAviso(partida: Partida): Partida {
  return actualizarAyudas(partida, { avisos: partida.ayudas.avisos + 1 });
}

export function deshacerJugada(partida: Partida): Partida | null {
  if (partida.modo !== 'entrenamiento') return null;
  let indice = -1;
  for (let i = partida.historial.length - 1; i >= 0; i -= 1) {
    const jugada = partida.historial[i];
    if (jugada !== undefined && jugada.color === partida.colorHumano) {
      indice = i;
      break;
    }
  }
  if (indice < 0) return null;

  const restante = partida.historial.slice(0, indice);
  let posicion = partida.posicionBase;
  for (const jugada of restante) {
    const resultado = applyMove(posicion, jugada.casilla);
    if (!resultado.ok) {
      throw new Error(
        `No se puede reconstruir la partida: ${jugada.casilla} (${resultado.reason})`,
      );
    }
    posicion = resultado.position;
  }
  return Object.freeze({
    ...partida,
    posicion,
    historial: Object.freeze(restante),
    ayudas: Object.freeze({
      ...partida.ayudas,
      deshaceres: partida.ayudas.deshaceres + 1,
    }),
  });
}
