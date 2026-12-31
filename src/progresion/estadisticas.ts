import { MODOS_JUEGO } from '../dominio/partida.ts';
import type { ModoJuego } from '../dominio/partida.ts';
import { NIVELES_IA } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import type { RegistroPartida } from './historial.ts';

export interface GrupoEstadisticas {
  readonly total: number;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
}

export interface GrupoNivel extends GrupoEstadisticas {
  readonly nivel: NivelIa;
}

export interface GrupoModo extends GrupoEstadisticas {
  readonly modo: ModoJuego;
}

export interface DiaActividad extends GrupoEstadisticas {
  readonly fecha: string;
}

export interface Estadisticas {
  readonly totales: number;
  readonly victorias: number;
  readonly derrotas: number;
  readonly empates: number;
  readonly porcentajeVictorias: number | null;
  readonly rachaActual: number;
  readonly mejorRacha: number;
  readonly duracionMediaMs: number | null;
  readonly partidasConDuracion: number;
  readonly partidasConAyudas: number;
  readonly porNivel: readonly GrupoNivel[];
  readonly porModo: readonly GrupoModo[];
  readonly actividad: readonly DiaActividad[];
}

interface Conteo {
  total: number;
  victorias: number;
  derrotas: number;
  empates: number;
}

function nuevoConteo(): Conteo {
  return { total: 0, victorias: 0, derrotas: 0, empates: 0 };
}

function acumular(conteo: Conteo, registro: RegistroPartida): void {
  conteo.total += 1;
  if (registro.resultado === 'victoria') conteo.victorias += 1;
  else if (registro.resultado === 'derrota') conteo.derrotas += 1;
  else conteo.empates += 1;
}

function ordenarPorFecha(registros: readonly RegistroPartida[]): readonly RegistroPartida[] {
  return [...registros].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function claveDia(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

function contarRachas(registros: readonly RegistroPartida[]): {
  rachaActual: number;
  mejorRacha: number;
} {
  let actual = 0;
  let mejor = 0;
  for (const registro of ordenarPorFecha(registros)) {
    if (registro.resultado === 'victoria') {
      actual += 1;
      if (actual > mejor) mejor = actual;
    } else {
      actual = 0;
    }
  }
  return { rachaActual: actual, mejorRacha: mejor };
}

/** Calcula estadísticas puras a partir del historial real; no muta la entrada. */
export function calcularEstadisticas(
  registros: readonly RegistroPartida[],
  hoy: Date = new Date(),
): Estadisticas {
  const totalesConteo = nuevoConteo();
  const porNivelMap = new Map<NivelIa, Conteo>();
  const porModoMap = new Map<ModoJuego, Conteo>();
  let sumaDurations = 0;
  let partidasConDuracion = 0;
  let partidasConAyudas = 0;

  const fechaHoy = new Date(
    Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate()),
  );
  const porDia = new Map<string, Conteo>();
  for (let i = 13; i >= 0; i -= 1) {
    const dia = new Date(
      Date.UTC(
        fechaHoy.getUTCFullYear(),
        fechaHoy.getUTCMonth(),
        fechaHoy.getUTCDate() - i,
      ),
    );
    porDia.set(claveDia(dia), nuevoConteo());
  }

  for (const registro of registros) {
    acumular(totalesConteo, registro);

    let nivel = porNivelMap.get(registro.nivel);
    if (nivel === undefined) {
      nivel = nuevoConteo();
      porNivelMap.set(registro.nivel, nivel);
    }
    acumular(nivel, registro);

    let modo = porModoMap.get(registro.modo);
    if (modo === undefined) {
      modo = nuevoConteo();
      porModoMap.set(registro.modo, modo);
    }
    acumular(modo, registro);

    if (registro.duracionMs > 0) {
      sumaDurations += registro.duracionMs;
      partidasConDuracion += 1;
    }
    const { sugerencias, avisos, deshaceres } = registro.ayudas;
    if (sugerencias > 0 || avisos > 0 || deshaceres > 0) {
      partidasConAyudas += 1;
    }

    const diaRegistro = porDia.get(registro.fecha.slice(0, 10));
    if (diaRegistro !== undefined) acumular(diaRegistro, registro);
  }

  const rachas = contarRachas(registros);
  const totales = totalesConteo.total;

  const porNivel: GrupoNivel[] = [];
  for (const nivel of NIVELES_IA) {
    const conteo = porNivelMap.get(nivel.id);
    if (conteo === undefined) continue;
    porNivel.push(
      Object.freeze({
        nivel: nivel.id,
        total: conteo.total,
        victorias: conteo.victorias,
        derrotas: conteo.derrotas,
        empates: conteo.empates,
      }),
    );
  }

  const porModo: GrupoModo[] = [];
  for (const modo of MODOS_JUEGO) {
    const conteo = porModoMap.get(modo);
    if (conteo === undefined) continue;
    porModo.push(
      Object.freeze({
        modo,
        total: conteo.total,
        victorias: conteo.victorias,
        derrotas: conteo.derrotas,
        empates: conteo.empates,
      }),
    );
  }

  const actividad: DiaActividad[] = [];
  for (const [fecha, conteo] of porDia) {
    actividad.push(
      Object.freeze({
        fecha,
        total: conteo.total,
        victorias: conteo.victorias,
        derrotas: conteo.derrotas,
        empates: conteo.empates,
      }),
    );
  }

  return Object.freeze({
    totales,
    victorias: totalesConteo.victorias,
    derrotas: totalesConteo.derrotas,
    empates: totalesConteo.empates,
    porcentajeVictorias: totales > 0 ? (totalesConteo.victorias * 100) / totales : null,
    rachaActual: rachas.rachaActual,
    mejorRacha: rachas.mejorRacha,
    duracionMediaMs: partidasConDuracion > 0 ? sumaDurations / partidasConDuracion : null,
    partidasConDuracion,
    partidasConAyudas,
    porNivel: Object.freeze(porNivel),
    porModo: Object.freeze(porModo),
    actividad: Object.freeze(actividad),
  });
}
