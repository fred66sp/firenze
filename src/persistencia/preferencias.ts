import {
  PERSONAJE_PREDETERMINADO,
  esColorElegido,
  esModoJuego,
} from '../dominio/partida.ts';
import type { ColorElegido, ModoJuego } from '../dominio/partida.ts';
import { NIVEL_PREDETERMINADO, esNivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import type { Almacen } from './almacen.ts';
import { CLAVES, cargarRegistro, guardarRegistro } from './registro.ts';

export type Apariencia = '' | 'claro' | 'oscuro';

export interface AyudasPreferencias {
  readonly sugerencias: boolean;
  readonly avisos: boolean;
}

export interface Preferencias {
  readonly apariencia: Apariencia;
  readonly sonido: boolean;
  readonly nivel: NivelIa;
  readonly modo: ModoJuego;
  readonly color: ColorElegido;
  readonly ayudas: AyudasPreferencias;
  readonly personaje: string;
  readonly animacionFondo: boolean;
}

type PreferenciasGuardadas = Omit<Preferencias, 'animacionFondo'> & {
  readonly animacionFondo?: boolean;
};

export const PREFERENCIAS_POR_DEFECTO: Preferencias = Object.freeze({
  apariencia: '',
  sonido: true,
  nivel: NIVEL_PREDETERMINADO,
  modo: 'clasica',
  color: 'negras',
  ayudas: Object.freeze({ sugerencias: true, avisos: true }),
  personaje: PERSONAJE_PREDETERMINADO,
  animacionFondo: true,
});

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esApariencia(valor: unknown): valor is Apariencia {
  return valor === '' || valor === 'claro' || valor === 'oscuro';
}

function esPreferencias(valor: unknown): valor is PreferenciasGuardadas {
  if (!esObjeto(valor)) return false;
  if (!esApariencia(valor['apariencia'])) return false;
  if (typeof valor['sonido'] !== 'boolean') return false;
  if (!esNivelIa(valor['nivel'])) return false;
  if (!esModoJuego(valor['modo'])) return false;
  if (!esColorElegido(valor['color'])) return false;
  if (
    'animacionFondo' in valor &&
    typeof valor['animacionFondo'] !== 'boolean'
  ) {
    return false;
  }

  const ayudas = valor['ayudas'];
  if (!esObjeto(ayudas)) return false;
  if (typeof ayudas['sugerencias'] !== 'boolean') return false;
  if (typeof ayudas['avisos'] !== 'boolean') return false;

  const personaje = valor['personaje'];
  return typeof personaje === 'string' && personaje.trim().length > 0;
}

export { esPreferencias };

function normalizarPreferencias(datos: PreferenciasGuardadas): Preferencias {
  return { ...datos, animacionFondo: datos.animacionFondo ?? true };
}

/** Devuelve las preferencias guardadas o las de por defecto ante cualquier fallo. */
export function cargarPreferencias(almacen: Almacen): Preferencias {
  const resultado = cargarRegistro(almacen, CLAVES.preferencias, esPreferencias);
  return resultado.estado === 'valida'
    ? normalizarPreferencias(resultado.datos)
    : PREFERENCIAS_POR_DEFECTO;
}

/** Valida las preferencias antes de escribirlas; devuelve `false` si no son válidas. */
export function guardarPreferencias(almacen: Almacen, preferencias: Preferencias): boolean {
  if (!esPreferencias(preferencias) || typeof preferencias.animacionFondo !== 'boolean') {
    return false;
  }
  return guardarRegistro(almacen, CLAVES.preferencias, preferencias);
}
