import { esNivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import type { Resultado } from './partida.ts';

export type ResultadoSerie = 'ganada' | 'perdida' | 'empate';

export interface Serie {
  readonly nivel: NivelIa;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
  readonly ronda: number;
}

export function crearSerie(nivel: NivelIa): Serie {
  if (!esNivelIa(nivel)) {
    throw new Error(`Nivel de IA inválido: ${String(nivel)}`);
  }
  return Object.freeze({
    nivel,
    victorias: 0,
    derrotas: 0,
    empates: 0,
    ronda: 1,
  });
}

export function serieTerminada(serie: Serie): boolean {
  return (
    serie.victorias >= 2 ||
    serie.derrotas >= 2 ||
    serie.victorias + serie.derrotas + serie.empates >= 3
  );
}

export function registrarResultado(serie: Serie, resultado: Resultado): Serie {
  if (serieTerminada(serie)) return serie;
  if (resultado === 'victoria') {
    return Object.freeze({
      ...serie,
      victorias: serie.victorias + 1,
      ronda: serie.ronda + 1,
    });
  }
  if (resultado === 'derrota') {
    return Object.freeze({
      ...serie,
      derrotas: serie.derrotas + 1,
      ronda: serie.ronda + 1,
    });
  }
  if (resultado === 'empate') {
    return Object.freeze({
      ...serie,
      empates: serie.empates + 1,
      ronda: serie.ronda + 1,
    });
  }
  throw new Error(`Resultado inválido: ${String(resultado)}`);
}

export function resultadoSerie(serie: Serie): ResultadoSerie | null {
  if (!serieTerminada(serie)) return null;
  if (serie.victorias > serie.derrotas) return 'ganada';
  if (serie.derrotas > serie.victorias) return 'perdida';
  return 'empate';
}
