import { resultadoParaHumano } from '../dominio/partida.ts';
import type { Resultado, Partida } from '../dominio/partida.ts';
import { registrarResultado, resultadoSerie, serieTerminada } from '../dominio/serie.ts';
import type { ResultadoSerie, Serie } from '../dominio/serie.ts';
import type { Almacen } from '../persistencia/almacen.ts';
import { calcularEstadisticas } from '../progresion/estadisticas.ts';
import type { Estadisticas } from '../progresion/estadisticas.ts';
import {
  cargarHistorial,
  historialDePersonaje,
  registrarPartida,
} from '../progresion/historial.ts';
import type { OpcionesRegistro, RegistroPartida } from '../progresion/historial.ts';
import { avanceLogro, evaluarYGuardarLogros, vistaLogros } from '../progresion/logros.ts';
import type { AvanceLogro, IdLogro, LogroVista, LogrosPersonaje } from '../progresion/logros.ts';
import { rondaDePartidaId } from './dueloSesion.ts';

export interface InicioPartidaSesion {
  readonly id: string;
  readonly iniciadoEnMs: number;
}

/** Marca en memoria el inicio de una partida creada o reiniciada en esta sesión. */
export function registrarInicioPartida(
  partida: Partida,
  ahoraMs: number = Date.now(),
): InicioPartidaSesion {
  return Object.freeze({ id: partida.id, iniciadoEnMs: ahoraMs });
}

/** Duración real solo si la partida empezó en esta sesión; una reanudada dura 0. */
export function duracionPartida(
  inicio: InicioPartidaSesion | null,
  partida: Partida,
  ahoraMs: number = Date.now(),
): number {
  if (inicio === null || inicio.id !== partida.id) return 0;
  if (!Number.isFinite(inicio.iniciadoEnMs) || !Number.isFinite(ahoraMs)) return 0;
  return Math.max(0, ahoraMs - inicio.iniciadoEnMs);
}

export interface OpcionesFinPartida {
  readonly ahora?: () => Date;
  readonly duracionMs?: number;
  readonly resultadoSerie?: ResultadoSerie;
  readonly serie?: Serie | null;
}

export type EstadoFinPartida = 'registrada' | 'duplicada' | 'no-guardada' | 'no-terminada';

export interface ResultadoFinPartida {
  readonly estado: EstadoFinPartida;
  readonly registro: RegistroPartida | null;
  readonly desbloqueos: readonly IdLogro[];
  readonly serie: Serie | null;
  readonly serieFinal: ResultadoSerie | null;
}

const SIN_DESBLOQUEOS: readonly IdLogro[] = Object.freeze([]);

interface AvanceSerie {
  readonly serie: Serie | null;
  readonly serieFinal: ResultadoSerie | null;
}

function serieTrasCierre(
  partida: Partida,
  serie: Serie | null,
  resultado: Resultado,
): AvanceSerie {
  if (partida.modo !== 'mejor_de_tres' || serie === null) {
    return { serie: null, serieFinal: null };
  }
  const ronda = rondaDePartidaId(partida.id);
  // En Firenze `ronda` es la ronda en curso (1-based) y asciende al cerrar cada una.
  const yaContada = ronda !== null && serie.ronda > ronda;
  const nueva = yaContada ? serie : registrarResultado(serie, resultado);
  return {
    serie: nueva,
    serieFinal: serieTerminada(nueva) ? resultadoSerie(nueva) : null,
  };
}

/**
 * Registra una partida terminada y evalúa sus condecoraciones.
 * Repetir el cierre de la misma partida devuelve `duplicada` sin duplicar datos
 * ni volver a presentar desbloqueos; la serie avanza una sola vez por ronda.
 */
export function registrarFinDePartida(
  almacen: Almacen,
  partida: Partida,
  opciones: OpcionesFinPartida = {},
): ResultadoFinPartida {
  const serieEntrada = opciones.serie ?? null;
  const resultado = resultadoParaHumano(partida);
  if (resultado === null) {
    return Object.freeze({
      estado: 'no-terminada',
      registro: null,
      desbloqueos: SIN_DESBLOQUEOS,
      serie: serieEntrada,
      serieFinal: null,
    });
  }
  const avance = serieTrasCierre(partida, serieEntrada, resultado);
  const resultadoSerieHistorial = avance.serieFinal ?? opciones.resultadoSerie;
  const opcionesRegistro: OpcionesRegistro = {
    ...(opciones.ahora !== undefined ? { ahora: opciones.ahora } : {}),
    ...(opciones.duracionMs !== undefined ? { duracionMs: opciones.duracionMs } : {}),
    ...(resultadoSerieHistorial !== undefined
      ? { resultadoSerie: resultadoSerieHistorial }
      : {}),
  };
  const registrada = registrarPartida(almacen, partida, opcionesRegistro);
  if (registrada.estado === 'no-terminada') {
    return Object.freeze({
      estado: 'no-terminada',
      registro: null,
      desbloqueos: SIN_DESBLOQUEOS,
      serie: serieEntrada,
      serieFinal: null,
    });
  }
  if (registrada.estado === 'no-guardada') {
    return Object.freeze({
      estado: 'no-guardada',
      registro: registrada.registro,
      desbloqueos: SIN_DESBLOQUEOS,
      serie: avance.serie,
      serieFinal: avance.serieFinal,
    });
  }
  if (registrada.estado === 'duplicada') {
    return Object.freeze({
      estado: 'duplicada',
      registro: registrada.registro,
      desbloqueos: SIN_DESBLOQUEOS,
      serie: avance.serie,
      serieFinal: avance.serieFinal,
    });
  }
  const historial = cargarHistorial(almacen);
  const evaluacion = evaluarYGuardarLogros(almacen, registrada.registro.personaje, historial);
  return Object.freeze({
    estado: 'registrada',
    registro: registrada.registro,
    desbloqueos: evaluacion.desbloqueados,
    serie: avance.serie,
    serieFinal: avance.serieFinal,
  });
}

export interface FiltroHistorial {
  readonly personaje: string;
  readonly resultado?: Resultado;
}

/** Filtra por personalidad y resultado, ordenando de más reciente a más antigua. */
export function filtrarHistorial(
  registros: readonly RegistroPartida[],
  filtro: FiltroHistorial,
): readonly RegistroPartida[] {
  return Object.freeze(
    registros
      .filter(
        (registro) =>
          registro.personaje === filtro.personaje &&
          (filtro.resultado === undefined || registro.resultado === filtro.resultado),
      )
      .slice()
      .sort((a, b) => b.fecha.localeCompare(a.fecha)),
  );
}

export const TAMANO_PAGINA_HISTORIAL = 8;
export const PUNTOS_EVOLUCION = 12;

function valorEvolucion(resultado: Resultado): number {
  if (resultado === 'victoria') return 1;
  if (resultado === 'empate') return 0.5;
  return 0;
}

export interface EvolucionProgreso {
  /** Valores de 0 a 1 (1 victoria, 0,5 empate, 0 derrota), de antiguo a reciente. */
  readonly puntos: readonly number[];
  readonly resultados: readonly Resultado[];
  readonly fechas: readonly string[];
}

/**
 * Últimas partidas de una personalidad, de la más antigua a la más reciente,
 * para el gráfico de evolución (como en Jade VI y Connect IV).
 */
export function evolucionProgreso(
  registros: readonly RegistroPartida[],
  personaje: string,
  limite: number = PUNTOS_EVOLUCION,
): EvolucionProgreso {
  const tope = Number.isFinite(limite) ? Math.max(0, Math.trunc(limite)) : PUNTOS_EVOLUCION;
  const propios = filtrarHistorial(registros, { personaje })
    .slice(0, tope)
    .reverse();
  return Object.freeze({
    puntos: Object.freeze(propios.map((registro) => valorEvolucion(registro.resultado))),
    resultados: Object.freeze(propios.map((registro) => registro.resultado)),
    fechas: Object.freeze(propios.map((registro) => registro.fecha)),
  });
}

export interface PaginaHistorial {
  readonly registros: readonly RegistroPartida[];
  readonly total: number;
  readonly pagina: number;
  readonly totalPaginas: number;
}

export function paginarHistorial(
  registros: readonly RegistroPartida[],
  pagina = 1,
  tamano: number = TAMANO_PAGINA_HISTORIAL,
): PaginaHistorial {
  if (!Number.isInteger(tamano) || tamano < 1) {
    throw new Error('El tamaño de página debe ser un entero positivo');
  }
  const total = registros.length;
  const totalPaginas = Math.max(1, Math.ceil(total / tamano));
  const solicitada = Number.isFinite(pagina) ? Math.trunc(pagina) : 1;
  const actual = Math.min(Math.max(1, solicitada), totalPaginas);
  const inicio = (actual - 1) * tamano;
  return Object.freeze({
    registros: Object.freeze(registros.slice(inicio, inicio + tamano)),
    total,
    pagina: actual,
    totalPaginas,
  });
}

export function historialPaginado(
  registros: readonly RegistroPartida[],
  filtro: FiltroHistorial,
  pagina = 1,
  tamano: number = TAMANO_PAGINA_HISTORIAL,
): PaginaHistorial {
  return paginarHistorial(filtrarHistorial(registros, filtro), pagina, tamano);
}

export function estadisticasDePersonaje(
  registros: readonly RegistroPartida[],
  personaje: string,
  hoy: Date = new Date(),
): Estadisticas {
  return calcularEstadisticas(historialDePersonaje(registros, personaje), hoy);
}

export interface LogroVitrina extends LogroVista {
  readonly avance: AvanceLogro;
}

/** Vitrina de los ocho logros con estado persistido y avance real de la personalidad. */
export function vitrinaLogros(
  logros: LogrosPersonaje,
  personaje: string,
  registros: readonly RegistroPartida[],
): readonly LogroVitrina[] {
  const propios = historialDePersonaje(registros, personaje);
  return Object.freeze(
    vistaLogros(logros, personaje).map((entrada) =>
      Object.freeze({
        ...entrada,
        avance: avanceLogro(entrada.id, propios),
      }),
    ),
  );
}

/** Porcentaje sin ceros engañosos: sin partidas devuelve un estado vacío. */
export function formatearPorcentajeVictorias(valor: number | null): string {
  if (valor === null) return 'Sin partidas';
  const redondeado = Math.round(valor * 10) / 10;
  const texto = Number.isInteger(redondeado)
    ? String(redondeado)
    : redondeado.toFixed(1).replace('.', ',');
  return `${texto} %`;
}

export function formatearDuracionMs(ms: number): string {
  const totalSegundos = Math.max(0, Math.round(ms / 1000));
  const minutos = Math.floor(totalSegundos / 60);
  const segundos = totalSegundos % 60;
  return `${minutos}:${String(segundos).padStart(2, '0')}`;
}
