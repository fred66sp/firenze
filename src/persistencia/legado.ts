import { PERSONAJE_PREDETERMINADO } from '../dominio/partida.ts';
import { restoreDuel } from '../duelo/save.ts';
import type { DuelStorage } from '../duelo/save.ts';
import type { Almacen } from './almacen.ts';
import type { InstantaneaGuardada } from './instantanea.ts';
import { CLAVES, VERSION_ESQUEMA, guardarRegistro } from './registro.ts';

export type EstadoMigracion =
  | 'migrada'
  | 'ya-existe-nueva'
  | 'sin-legado'
  | 'legado-invalido'
  | 'legado-incompatible'
  | 'no-disponible';

/**
 * Migra el guardado de la PoC (`firenze:duel`) a la instantánea versionada.
 *
 * Es no destructiva (nunca modifica ni borra el legado), validada (reutiliza la
 * validación de `src/duelo/save.ts`) e idempotente (si ya hay cualquier valor
 * en `firenze.instantanea` no escribe nada).
 */
export function migrarLegado(almacen: Almacen): EstadoMigracion {
  let existente: string | null;
  try {
    existente = almacen.obtener(CLAVES.instantanea);
  } catch {
    return 'no-disponible';
  }
  if (existente !== null && existente !== undefined) return 'ya-existe-nueva';

  const soloLectura: DuelStorage = {
    getItem(clave: string): string | null {
      return almacen.obtener(clave);
    },
    setItem(): void {
      // La migración nunca escribe en el guardado de la PoC.
    },
  };

  const restaurado = restoreDuel(soloLectura);
  switch (restaurado.status) {
    case 'empty':
      return 'sin-legado';
    case 'invalid':
      return 'legado-invalido';
    case 'incompatible':
      return 'legado-incompatible';
    case 'unavailable':
      return 'no-disponible';
    case 'restored':
      break;
  }

  const posicion = restaurado.position;
  const datos: InstantaneaGuardada = {
    id: 'legado-poc',
    modo: 'clasica',
    nivel: 'normal',
    colorElegido: 'negras',
    colorHumano: 'black',
    personaje: PERSONAJE_PREDETERMINADO,
    historial: [],
    ayudas: { sugerencias: 0, avisos: 0, deshaceres: 0 },
    posicionBase: { board: [...posicion.board], turn: posicion.turn },
    origen: 'poc',
  };
  return guardarRegistro(almacen, CLAVES.instantanea, datos, VERSION_ESQUEMA)
    ? 'migrada'
    : 'no-disponible';
}
