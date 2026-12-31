import { esModoJuego, partidaTerminada, puntuacion, resultadoParaHumano } from '../dominio/partida.ts';
import type { AyudasPartida, ModoJuego, Partida, Resultado } from '../dominio/partida.ts';
import type { ResultadoSerie } from '../dominio/serie.ts';
import { esNivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import type { Almacen } from '../persistencia/almacen.ts';
import { CLAVES, cargarRegistro, guardarRegistro } from '../persistencia/registro.ts';

export interface RegistroPartida {
  readonly id: string;
  readonly fecha: string;
  readonly modo: ModoJuego;
  readonly nivel: NivelIa;
  readonly resultado: Resultado;
  readonly personaje: string;
  readonly movimientos: number;
  readonly ayudas: AyudasPartida;
  readonly duracionMs: number;
  readonly fichasNegras: number;
  readonly fichasBlancas: number;
  readonly resultadoSerie?: ResultadoSerie;
}

export interface OpcionesRegistro {
  readonly ahora?: () => Date;
  readonly duracionMs?: number;
  readonly resultadoSerie?: ResultadoSerie;
}

export type ResultadoRegistroPartida =
  | { readonly estado: 'registrada'; readonly registro: RegistroPartida }
  | { readonly estado: 'duplicada'; readonly registro: RegistroPartida }
  | { readonly estado: 'no-terminada' }
  | { readonly estado: 'no-guardada'; readonly registro: RegistroPartida };

const VACIO: readonly RegistroPartida[] = Object.freeze([]);

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esEnteroNoNegativo(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}

function esFechaUtc(valor: unknown): valor is string {
  if (typeof valor !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(valor)) return false;
  const ms = Date.parse(valor);
  if (Number.isNaN(ms)) return false;
  return new Date(ms).toISOString().slice(0, 19) === valor.slice(0, 19);
}

function esResultado(valor: unknown): valor is Resultado {
  return valor === 'victoria' || valor === 'derrota' || valor === 'empate';
}

function esResultadoSerie(valor: unknown): valor is ResultadoSerie {
  return valor === 'ganada' || valor === 'perdida' || valor === 'empate';
}

function esAyudas(valor: unknown): valor is AyudasPartida {
  if (!esObjeto(valor)) return false;
  return (
    esEnteroNoNegativo(valor['sugerencias']) &&
    esEnteroNoNegativo(valor['avisos']) &&
    esEnteroNoNegativo(valor['deshaceres'])
  );
}

export function esRegistroPartida(valor: unknown): valor is RegistroPartida {
  if (!esObjeto(valor)) return false;
  const id = valor['id'];
  if (typeof id !== 'string' || id.trim().length === 0) return false;
  if (!esFechaUtc(valor['fecha'])) return false;
  if (!esModoJuego(valor['modo'])) return false;
  if (!esNivelIa(valor['nivel'])) return false;
  if (!esResultado(valor['resultado'])) return false;
  const personaje = valor['personaje'];
  if (typeof personaje !== 'string' || personaje.trim().length === 0) return false;
  if (!esEnteroNoNegativo(valor['movimientos'])) return false;
  if (!esAyudas(valor['ayudas'])) return false;
  const duracionMs = valor['duracionMs'];
  if (typeof duracionMs !== 'number' || !Number.isFinite(duracionMs) || duracionMs < 0) {
    return false;
  }
  if (!esEnteroNoNegativo(valor['fichasNegras'])) return false;
  if (!esEnteroNoNegativo(valor['fichasBlancas'])) return false;
  if (valor['resultadoSerie'] !== undefined && !esResultadoSerie(valor['resultadoSerie'])) {
    return false;
  }
  return true;
}

function esHistorial(valor: unknown): valor is readonly RegistroPartida[] {
  if (!Array.isArray(valor)) return false;
  const vistos = new Set<string>();
  for (const item of valor) {
    if (!esRegistroPartida(item)) return false;
    if (vistos.has(item.id)) return false;
    vistos.add(item.id);
  }
  return true;
}

/** Deriva la entrada de historial de una partida terminada; `null` si sigue en curso. */
export function crearRegistro(
  partida: Partida,
  opciones: OpcionesRegistro = {},
): RegistroPartida | null {
  if (!partidaTerminada(partida)) return null;
  const resultado = resultadoParaHumano(partida);
  if (resultado === null) return null;
  const marcador = puntuacion(partida);
  const duracionMs = opciones.duracionMs ?? 0;
  if (!Number.isFinite(duracionMs) || duracionMs < 0) {
    throw new Error('La duración de la partida debe ser un número no negativo');
  }
  const fecha = (opciones.ahora ?? (() => new Date()))().toISOString();
  const ayudas: AyudasPartida = Object.freeze({
    sugerencias: partida.ayudas.sugerencias,
    avisos: partida.ayudas.avisos,
    deshaceres: partida.ayudas.deshaceres,
  });
  const base = {
    id: partida.id,
    fecha,
    modo: partida.modo,
    nivel: partida.nivel,
    resultado,
    personaje: partida.personaje,
    movimientos: partida.historial.length,
    ayudas,
    duracionMs,
    fichasNegras: marcador.black,
    fichasBlancas: marcador.white,
  };
  if (opciones.resultadoSerie === undefined) return Object.freeze(base);
  return Object.freeze({ ...base, resultadoSerie: opciones.resultadoSerie });
}

export function cargarHistorial(almacen: Almacen): readonly RegistroPartida[] {
  const resultado = cargarRegistro(almacen, CLAVES.historial, esHistorial);
  return resultado.estado === 'valida' ? resultado.datos : VACIO;
}

export function guardarHistorial(
  almacen: Almacen,
  registros: readonly RegistroPartida[],
): boolean {
  if (!esHistorial(registros)) return false;
  return guardarRegistro(almacen, CLAVES.historial, registros);
}

/** Registra una partida terminada una sola vez por identificador. */
export function registrarPartida(
  almacen: Almacen,
  partida: Partida,
  opciones: OpcionesRegistro = {},
): ResultadoRegistroPartida {
  const registro = crearRegistro(partida, opciones);
  if (registro === null) return { estado: 'no-terminada' };
  const historial = cargarHistorial(almacen);
  const existente = historial.find((item) => item.id === registro.id);
  if (existente !== undefined) {
    return { estado: 'duplicada', registro: existente };
  }
  const actualizado = Object.freeze([...historial, registro]);
  if (!guardarHistorial(almacen, actualizado)) {
    return { estado: 'no-guardada', registro };
  }
  return { estado: 'registrada', registro };
}

/** Filtra por personalidad sin mutar la lista de entrada. */
export function historialDePersonaje(
  registros: readonly RegistroPartida[],
  personaje: string,
): readonly RegistroPartida[] {
  return registros.filter((registro) => registro.personaje === personaje);
}
