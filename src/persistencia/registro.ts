import type { Almacen } from './almacen.ts';

export const VERSION_ESQUEMA = 1;

export const CLAVES = {
  preferencias: 'firenze.preferencias',
  instantanea: 'firenze.instantanea',
  historial: 'firenze.historial',
  logros: 'firenze.logros',
} as const;

export type ClaveRegistro = (typeof CLAVES)[keyof typeof CLAVES];

export interface Registro<T> {
  readonly version: number;
  readonly datos: T;
}

export type EstadoRegistro<T> =
  | { readonly estado: 'valida'; readonly version: number; readonly datos: T }
  | { readonly estado: 'ausente' }
  | { readonly estado: 'corrupta' }
  | { readonly estado: 'incompatible'; readonly version: number }
  | { readonly estado: 'no-disponible' };

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function descartar(almacen: Almacen, clave: string): void {
  try {
    almacen.quitar(clave);
  } catch {
    // El descarte es best-effort: un almacén que falla no debe impedir jugar.
  }
}

/** Escribe `{ version, datos }` en la clave indicada; nunca lanza. */
export function guardarRegistro<T>(
  almacen: Almacen,
  clave: string,
  datos: T,
  version: number = VERSION_ESQUEMA,
): boolean {
  try {
    const registro: Registro<T> = { version, datos };
    return almacen.poner(clave, JSON.stringify(registro)) !== false;
  } catch {
    return false;
  }
}

/**
 * Lee y valida un registro versionado sin escribir datos nuevos.
 *
 * - Ausente: `ausente`.
 * - JSON o forma inválidos: `corrupta` y se elimina únicamente esa clave.
 * - Versión distinta de la admitida: `incompatible`, conservando el valor.
 * - Error del almacén: `no-disponible`.
 */
export function cargarRegistro<T>(
  almacen: Almacen,
  clave: string,
  esValido: (datos: unknown) => datos is T,
): EstadoRegistro<T> {
  let bruto: string | null;
  try {
    bruto = almacen.obtener(clave);
  } catch {
    return { estado: 'no-disponible' };
  }
  if (bruto === null || bruto === undefined) return { estado: 'ausente' };
  if (typeof bruto !== 'string') {
    descartar(almacen, clave);
    return { estado: 'corrupta' };
  }

  let analizado: unknown;
  try {
    analizado = JSON.parse(bruto);
  } catch {
    descartar(almacen, clave);
    return { estado: 'corrupta' };
  }
  if (!esObjeto(analizado)) {
    descartar(almacen, clave);
    return { estado: 'corrupta' };
  }

  const version = analizado['version'];
  if (typeof version !== 'number' || !Number.isInteger(version)) {
    descartar(almacen, clave);
    return { estado: 'corrupta' };
  }
  if (version !== VERSION_ESQUEMA) {
    return { estado: 'incompatible', version };
  }

  const datos = analizado['datos'];
  try {
    if (!esValido(datos)) {
      descartar(almacen, clave);
      return { estado: 'corrupta' };
    }
  } catch {
    descartar(almacen, clave);
    return { estado: 'corrupta' };
  }
  return { estado: 'valida', version, datos };
}
