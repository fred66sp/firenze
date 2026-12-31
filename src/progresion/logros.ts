import type { NivelIa } from '../ia/niveles.ts';
import type { Almacen } from '../persistencia/almacen.ts';
import { CLAVES, cargarRegistro, guardarRegistro } from '../persistencia/registro.ts';
import { historialDePersonaje } from './historial.ts';
import type { RegistroPartida } from './historial.ts';

export type IdLogro =
  | 'primera_victoria'
  | 'racha_tres'
  | 'victoria_facil'
  | 'victoria_dificil'
  | 'victoria_experto'
  | 'victoria_sin_ayudas'
  | 'diez_partidas'
  | 'serie_ganada';

export type LogrosPersonaje = Readonly<Record<string, readonly IdLogro[]>>;

export interface LogroDefinicion {
  readonly id: IdLogro;
  readonly nombre: string;
  readonly descripcion: string;
  readonly criterio: (registros: readonly RegistroPartida[]) => boolean;
}

export interface LogroVista {
  readonly id: IdLogro;
  readonly nombre: string;
  readonly descripcion: string;
  readonly conseguido: boolean;
}

export interface ResultadoEvaluacionLogros {
  readonly logros: LogrosPersonaje;
  readonly desbloqueados: readonly IdLogro[];
}

const ORDEN_NIVEL: readonly NivelIa[] = Object.freeze([
  'principiante',
  'facil',
  'normal',
  'dificil',
  'experto',
]);

function nivelAlMenos(nivel: NivelIa, minimo: NivelIa): boolean {
  return ORDEN_NIVEL.indexOf(nivel) >= ORDEN_NIVEL.indexOf(minimo);
}

function ordenarPorFecha(registros: readonly RegistroPartida[]): readonly RegistroPartida[] {
  return [...registros].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function tieneRachaDeVictorias(
  registros: readonly RegistroPartida[],
  minimo: number,
): boolean {
  let racha = 0;
  for (const registro of ordenarPorFecha(registros)) {
    if (registro.resultado === 'victoria') {
      racha += 1;
      if (racha >= minimo) return true;
    } else {
      racha = 0;
    }
  }
  return false;
}

function hayVictoria(
  registros: readonly RegistroPartida[],
  condicion: (registro: RegistroPartida) => boolean,
): boolean {
  return registros.some(
    (registro) => registro.resultado === 'victoria' && condicion(registro),
  );
}

/**
 * Ocho tipos compartidos por las cinco personalidades.
 *
 * Propuesta provisional: nombres y criterios pendientes de validación del PO.
 */
export const LOGROS: readonly LogroDefinicion[] = Object.freeze([
  Object.freeze({
    id: 'primera_victoria',
    nombre: 'Primera victoria',
    descripcion: 'Gana al menos una partida terminada.',
    criterio: (registros: readonly RegistroPartida[]) =>
      registros.some((registro) => registro.resultado === 'victoria'),
  }),
  Object.freeze({
    id: 'racha_tres',
    nombre: 'Racha de tres',
    descripcion: 'Encadena tres victorias consecutivas.',
    criterio: (registros: readonly RegistroPartida[]) => tieneRachaDeVictorias(registros, 3),
  }),
  Object.freeze({
    id: 'victoria_facil',
    nombre: 'Victoria fácil',
    descripcion: 'Gana en nivel fácil o superior.',
    criterio: (registros: readonly RegistroPartida[]) =>
      hayVictoria(registros, (registro) => nivelAlMenos(registro.nivel, 'facil')),
  }),
  Object.freeze({
    id: 'victoria_dificil',
    nombre: 'Victoria difícil',
    descripcion: 'Gana en nivel difícil o superior.',
    criterio: (registros: readonly RegistroPartida[]) =>
      hayVictoria(registros, (registro) => nivelAlMenos(registro.nivel, 'dificil')),
  }),
  Object.freeze({
    id: 'victoria_experto',
    nombre: 'Victoria experta',
    descripcion: 'Gana en nivel experto.',
    criterio: (registros: readonly RegistroPartida[]) =>
      hayVictoria(registros, (registro) => registro.nivel === 'experto'),
  }),
  Object.freeze({
    id: 'victoria_sin_ayudas',
    nombre: 'Sin ayudas',
    descripcion: 'Gana sin sugerencias, avisos ni deshaceres.',
    criterio: (registros: readonly RegistroPartida[]) =>
      hayVictoria(
        registros,
        (registro) =>
          registro.ayudas.sugerencias === 0 &&
          registro.ayudas.avisos === 0 &&
          registro.ayudas.deshaceres === 0,
      ),
  }),
  Object.freeze({
    id: 'diez_partidas',
    nombre: 'Diez partidas',
    descripcion: 'Termina diez partidas.',
    criterio: (registros: readonly RegistroPartida[]) => registros.length >= 10,
  }),
  Object.freeze({
    id: 'serie_ganada',
    nombre: 'Serie ganada',
    descripcion: 'Gana una serie al mejor de tres.',
    criterio: (registros: readonly RegistroPartida[]) =>
      registros.some((registro) => registro.resultadoSerie === 'ganada'),
  }),
]);

const IDS_LOGRO: ReadonlySet<IdLogro> = new Set(LOGROS.map((logro) => logro.id));
const SIN_LOGROS: LogrosPersonaje = Object.freeze({});

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esIdLogro(valor: unknown): valor is IdLogro {
  return typeof valor === 'string' && IDS_LOGRO.has(valor as IdLogro);
}

function esLogrosPersonaje(valor: unknown): valor is LogrosPersonaje {
  if (!esObjeto(valor)) return false;
  for (const [personaje, ids] of Object.entries(valor)) {
    if (personaje.trim().length === 0) return false;
    if (!Array.isArray(ids)) return false;
    const vistos = new Set<string>();
    for (const id of ids) {
      if (!esIdLogro(id) || vistos.has(id)) return false;
      vistos.add(id);
    }
  }
  return true;
}

function logrosDe(logros: LogrosPersonaje, personaje: string): readonly IdLogro[] {
  return Object.hasOwn(logros, personaje) ? (logros[personaje] ?? []) : [];
}

/** Evalúa los ocho tipos solo contra el historial de la personalidad indicada. */
export function evaluarLogros(
  personaje: string,
  registros: readonly RegistroPartida[],
): readonly IdLogro[] {
  const propios = historialDePersonaje(registros, personaje);
  return LOGROS.filter((logro) => logro.criterio(propios)).map((logro) => logro.id);
}

export function cargarLogros(almacen: Almacen): LogrosPersonaje {
  const resultado = cargarRegistro(almacen, CLAVES.logros, esLogrosPersonaje);
  return resultado.estado === 'valida' ? resultado.datos : SIN_LOGROS;
}

export function guardarLogros(almacen: Almacen, logros: LogrosPersonaje): boolean {
  if (!esLogrosPersonaje(logros)) return false;
  return guardarRegistro(almacen, CLAVES.logros, logros);
}

/**
 * Evalúa y une los logros sin duplicados; solo escribe si hay cambios.
 * `desbloqueados` contiene los ids nuevos de esta evaluación.
 */
export function evaluarYGuardarLogros(
  almacen: Almacen,
  personaje: string,
  registros: readonly RegistroPartida[],
): ResultadoEvaluacionLogros {
  const cargados = cargarLogros(almacen);
  if (personaje.trim().length === 0) {
    return { logros: cargados, desbloqueados: [] };
  }
  const previos = logrosDe(cargados, personaje);
  const evaluados = evaluarLogros(personaje, registros);
  const desbloqueados = evaluados.filter((id) => !previos.includes(id));
  if (desbloqueados.length === 0) {
    return { logros: cargados, desbloqueados: [] };
  }
  const union = new Set<IdLogro>([...previos, ...evaluados]);
  const lista = LOGROS.map((logro) => logro.id).filter((id) => union.has(id));
  const actualizados: LogrosPersonaje = Object.freeze({
    ...cargados,
    [personaje]: Object.freeze(lista),
  });
  guardarLogros(almacen, actualizados);
  return { logros: actualizados, desbloqueados: Object.freeze(desbloqueados) };
}

/** Devuelve las ocho entradas del catálogo con el estado de la personalidad. */
export function vistaLogros(logros: LogrosPersonaje, personaje: string): readonly LogroVista[] {
  const conseguidos = logrosDe(logros, personaje);
  return Object.freeze(
    LOGROS.map((logro) =>
      Object.freeze({
        id: logro.id,
        nombre: logro.nombre,
        descripcion: logro.descripcion,
        conseguido: conseguidos.includes(logro.id),
      }),
    ),
  );
}
