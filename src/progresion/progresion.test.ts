import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PERSONAJE_PREDETERMINADO,
  aplicarJugadaHumana,
  crearPartida,
  registrarAviso,
  registrarSugerencia,
} from '../dominio/partida.ts';
import type { AyudasPartida, ModoJuego, Partida, Resultado } from '../dominio/partida.ts';
import type { ResultadoSerie } from '../dominio/serie.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { createPosition, parseSquare } from '../motor/reversi.ts';
import type { Board, Cell } from '../motor/reversi.ts';
import { crearAlmacenMemoria } from '../persistencia/almacen.ts';
import type { Almacen } from '../persistencia/almacen.ts';
import { CLAVES, VERSION_ESQUEMA } from '../persistencia/registro.ts';
import {
  cargarHistorial,
  crearRegistro,
  esRegistroPartida,
  guardarHistorial,
  historialDePersonaje,
  registrarPartida,
} from './historial.ts';
import type { RegistroPartida } from './historial.ts';
import { calcularEstadisticas } from './estadisticas.ts';
import {
  LOGROS,
  cargarLogros,
  evaluarLogros,
  evaluarYGuardarLogros,
  guardarLogros,
  vistaLogros,
} from './logros.ts';
import type { IdLogro, LogrosPersonaje } from './logros.ts';

interface Operacion {
  readonly tipo: 'obtener' | 'poner' | 'quitar';
  readonly clave: string;
}

function espiar(almacen: Almacen): { almacen: Almacen; operaciones: Operacion[] } {
  const operaciones: Operacion[] = [];
  const envuelto: Almacen = {
    obtener(clave: string): string | null {
      operaciones.push({ tipo: 'obtener', clave });
      return almacen.obtener(clave);
    },
    poner(clave: string, valor: string): boolean {
      operaciones.push({ tipo: 'poner', clave });
      return almacen.poner(clave, valor);
    },
    quitar(clave: string): boolean {
      operaciones.push({ tipo: 'quitar', clave });
      return almacen.quitar(clave);
    },
    claves(): readonly string[] {
      return almacen.claves();
    },
  };
  return { almacen: envuelto, operaciones };
}

function almacenQueFalla(): Almacen {
  return {
    obtener(): string | null {
      throw new Error('lectura denegada');
    },
    poner(): boolean {
      throw new Error('escritura denegada');
    },
    quitar(): boolean {
      throw new Error('borrado denegado');
    },
    claves(): readonly string[] {
      throw new Error('claves denegadas');
    },
  };
}

function tablero(negras: readonly string[], blancas: readonly string[]): Board {
  const board = Array<Cell>(64).fill(null);
  for (const nombre of negras) {
    const indice = parseSquare(nombre);
    assert.notEqual(indice, null, `casilla inválida: ${nombre}`);
    if (indice !== null) board[indice] = 'black';
  }
  for (const nombre of blancas) {
    const indice = parseSquare(nombre);
    assert.notEqual(indice, null, `casilla inválida: ${nombre}`);
    if (indice !== null) board[indice] = 'white';
  }
  return board;
}

function partidaFinal(
  resultado: 'victoria' | 'derrota',
  opciones: {
    id?: string;
    modo?: ModoJuego;
    nivel?: NivelIa;
    personaje?: string;
    sugerencias?: boolean;
    avisos?: boolean;
  } = {},
): Partida {
  const negras = resultado === 'victoria' ? ['c1', 'd4', 'e4', 'd5', 'e5'] : ['c1'];
  const blancas =
    resultado === 'victoria' ? ['b1'] : ['b1', 'd4', 'e4', 'd5', 'e5'];
  const posicionInicial = createPosition(tablero(negras, blancas), 'black');
  let partida = crearPartida({
    id: opciones.id ?? `partida-${resultado}`,
    modo: opciones.modo ?? 'clasica',
    nivel: opciones.nivel ?? 'normal',
    color: 'negras',
    personaje: opciones.personaje ?? PERSONAJE_PREDETERMINADO,
    posicionInicial,
    azar: () => 0,
  });
  if (opciones.sugerencias === true) partida = registrarSugerencia(partida);
  if (opciones.avisos === true) partida = registrarAviso(partida);
  const jugada = aplicarJugadaHumana(partida, 'a1');
  assert.equal(jugada.ok, true);
  if (!jugada.ok) throw new Error('jugada terminal rechazada');
  assert.equal(jugada.partida.posicion.over, true);
  return jugada.partida;
}

interface DatosRegistro {
  readonly id?: string;
  readonly fecha?: string;
  readonly modo?: ModoJuego;
  readonly nivel?: NivelIa;
  readonly resultado?: Resultado;
  readonly personaje?: string;
  readonly movimientos?: number;
  readonly ayudas?: Partial<AyudasPartida>;
  readonly duracionMs?: number;
  readonly fichasNegras?: number;
  readonly fichasBlancas?: number;
  readonly resultadoSerie?: ResultadoSerie;
}

let secuenciaRegistros = 0;

function registro(datos: DatosRegistro = {}): RegistroPartida {
  secuenciaRegistros += 1;
  const ayudas: AyudasPartida = Object.freeze({
    sugerencias: datos.ayudas?.sugerencias ?? 0,
    avisos: datos.ayudas?.avisos ?? 0,
    deshaceres: datos.ayudas?.deshaceres ?? 0,
  });
  const base: RegistroPartida = Object.freeze({
    id: datos.id ?? `registro-${secuenciaRegistros}`,
    fecha: datos.fecha ?? '2026-12-01T12:00:00.000Z',
    modo: datos.modo ?? 'clasica',
    nivel: datos.nivel ?? 'normal',
    resultado: datos.resultado ?? 'victoria',
    personaje: datos.personaje ?? 'A',
    movimientos: datos.movimientos ?? 10,
    ayudas,
    duracionMs: datos.duracionMs ?? 0,
    fichasNegras: datos.fichasNegras ?? 33,
    fichasBlancas: datos.fichasBlancas ?? 31,
  });
  if (datos.resultadoSerie === undefined) return base;
  return Object.freeze({ ...base, resultadoSerie: datos.resultadoSerie });
}

function dia(numero: number): string {
  return `2026-12-${String(numero).padStart(2, '0')}T12:00:00.000Z`;
}

// --- Historial ---

test('crearRegistro: solo partidas terminadas y datos derivados del dominio', () => {
  const enCurso = crearPartida({
    id: 'en-curso',
    modo: 'clasica',
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    azar: () => 0,
  });
  assert.equal(crearRegistro(enCurso), null);

  const victoria = partidaFinal('victoria', {
    id: 'victoria-1',
    sugerencias: true,
    avisos: true,
  });
  const creado = crearRegistro(victoria, {
    ahora: () => new Date('2026-12-31T10:20:30.000Z'),
    duracionMs: 4500,
  });
  assert.notEqual(creado, null);
  if (creado === null) return;
  assert.equal(creado.id, 'victoria-1');
  assert.equal(creado.fecha, '2026-12-31T10:20:30.000Z');
  assert.equal(creado.modo, 'clasica');
  assert.equal(creado.nivel, 'normal');
  assert.equal(creado.resultado, 'victoria');
  assert.equal(creado.personaje, PERSONAJE_PREDETERMINADO);
  assert.equal(creado.movimientos, victoria.historial.length);
  assert.deepEqual(creado.ayudas, { sugerencias: 1, avisos: 1, deshaceres: 0 });
  assert.equal(creado.duracionMs, 4500);
  assert.equal(creado.fichasNegras, 7);
  assert.equal(creado.fichasBlancas, 0);
  assert.equal(creado.resultadoSerie, undefined);
  assert.equal(esRegistroPartida(creado), true);

  const conSerie = crearRegistro(victoria, {
    ahora: () => new Date('2026-12-31T10:20:30.000Z'),
    resultadoSerie: 'ganada',
  });
  assert.equal(conSerie?.resultadoSerie, 'ganada');

  const derrota = crearRegistro(partidaFinal('derrota', { id: 'derrota-1' }), {
    ahora: () => new Date('2026-12-31T11:00:00.000Z'),
    duracionMs: 0,
  });
  assert.equal(derrota?.resultado, 'derrota');
  assert.equal(derrota?.fichasNegras, 3);
  assert.equal(derrota?.fichasBlancas, 4);
  assert.equal(derrota?.duracionMs, 0);
});

test('esRegistroPartida: valida forma, tipos, fecha UTC y resultadoSerie opcional', () => {
  const valido = registro({ resultadoSerie: 'empate' });
  assert.equal(esRegistroPartida(valido), true);
  assert.equal(esRegistroPartida(registro()), true);

  const invalidos: unknown[] = [
    null,
    [],
    'registro',
    { ...valido, id: '' },
    { ...valido, id: '   ' },
    { ...valido, fecha: 'ayer' },
    { ...valido, fecha: '2026-12-31T10:00:00' },
    { ...valido, fecha: '2026-02-31T10:00:00.000Z' },
    { ...valido, modo: 'desconocido' },
    { ...valido, nivel: 'imposible' },
    { ...valido, resultado: 'tablas' },
    { ...valido, personaje: '  ' },
    { ...valido, movimientos: -1 },
    { ...valido, movimientos: 1.5 },
    { ...valido, ayudas: { sugerencias: -1, avisos: 0, deshaceres: 0 } },
    { ...valido, ayudas: { sugerencias: 0, avisos: 0 } },
    { ...valido, duracionMs: -1 },
    { ...valido, duracionMs: Number.POSITIVE_INFINITY },
    { ...valido, fichasNegras: 1.2 },
    { ...valido, fichasBlancas: -1 },
    { ...valido, resultadoSerie: 'invalida' },
  ];
  for (const invalido of invalidos) {
    assert.equal(esRegistroPartida(invalido), false, JSON.stringify(invalido));
  }
});

test('Historial: round-trip versionado, validación y descarte aislado', () => {
  const almacen = crearAlmacenMemoria();
  assert.deepEqual(cargarHistorial(almacen), []);

  const primero = registro({ id: 'r-1' });
  const segundo = registro({ id: 'r-2', resultado: 'derrota' });
  assert.equal(guardarHistorial(almacen, [primero, segundo]), true);
  const bruto = almacen.obtener(CLAVES.historial);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    assert.deepEqual(JSON.parse(bruto), {
      version: VERSION_ESQUEMA,
      datos: [primero, segundo],
    });
  }
  assert.deepEqual(cargarHistorial(almacen), [primero, segundo]);

  const antes = almacen.obtener(CLAVES.historial);
  const invalido = [{ ...primero, id: '' }] as unknown as readonly RegistroPartida[];
  assert.equal(guardarHistorial(almacen, invalido), false);
  assert.equal(almacen.obtener(CLAVES.historial), antes);

  const duplicados = [primero, { ...primero }] as readonly RegistroPartida[];
  assert.equal(guardarHistorial(almacen, duplicados), false);
  assert.equal(almacen.obtener(CLAVES.historial), antes);

  const caido = almacenQueFalla();
  assert.deepEqual(cargarHistorial(caido), []);
  assert.equal(guardarHistorial(caido, [primero]), false);

  for (const crudo of [
    '{corrupto',
    JSON.stringify({ version: 1, datos: [{ ...primero, id: '' }] }),
    JSON.stringify({ version: 1, datos: [primero, primero] }),
  ]) {
    const otro = crearAlmacenMemoria();
    otro.poner('otra:clave', '{"version":9,"dato":"intacto"}');
    const logrosBrutos = JSON.stringify({ version: 1, datos: {} });
    otro.poner(CLAVES.logros, logrosBrutos);
    otro.poner(CLAVES.historial, crudo);

    assert.deepEqual(cargarHistorial(otro), []);
    assert.equal(otro.obtener(CLAVES.historial), null);
    assert.equal(otro.obtener('otra:clave'), '{"version":9,"dato":"intacto"}');
    assert.equal(otro.obtener(CLAVES.logros), logrosBrutos);
  }

  for (const version of [0, 2]) {
    const incompatible = crearAlmacenMemoria();
    const crudo = JSON.stringify({ version, datos: [primero] });
    incompatible.poner(CLAVES.historial, crudo);
    assert.deepEqual(cargarHistorial(incompatible), []);
    assert.equal(incompatible.obtener(CLAVES.historial), crudo);
  }
});

test('registrarPartida: distingue no terminada, registrada, duplicada y no guardada', () => {
  const almacen = crearAlmacenMemoria();
  const espia = espiar(almacen);
  const enCurso = crearPartida({
    id: 'en-curso',
    modo: 'clasica',
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    azar: () => 0,
  });
  assert.deepEqual(registrarPartida(espia.almacen, enCurso), { estado: 'no-terminada' });
  assert.equal(espia.operaciones.some((o) => o.tipo === 'poner'), false);
  assert.deepEqual(almacen.claves(), []);

  const primera = partidaFinal('victoria', { id: 'p-1' });
  const opciones = {
    ahora: () => new Date('2026-12-31T12:00:00.000Z'),
    duracionMs: 1200,
  };
  const resultado = registrarPartida(espia.almacen, primera, opciones);
  assert.equal(resultado.estado, 'registrada');
  if (resultado.estado === 'registrada') {
    assert.equal(resultado.registro.id, 'p-1');
    assert.equal(resultado.registro.fecha, '2026-12-31T12:00:00.000Z');
  }
  assert.equal(cargarHistorial(almacen).length, 1);
  const bruto = almacen.obtener(CLAVES.historial);

  espia.operaciones.length = 0;
  const duplicada = registrarPartida(espia.almacen, primera, {
    ahora: () => new Date('2027-01-01T00:00:00.000Z'),
    duracionMs: 9999,
  });
  assert.equal(duplicada.estado, 'duplicada');
  if (duplicada.estado === 'duplicada') {
    assert.equal(duplicada.registro.fecha, '2026-12-31T12:00:00.000Z');
    assert.equal(duplicada.registro.duracionMs, 1200);
  }
  assert.equal(cargarHistorial(almacen).length, 1);
  assert.equal(almacen.obtener(CLAVES.historial), bruto);
  assert.equal(espia.operaciones.some((o) => o.tipo === 'poner'), false);

  const segunda = partidaFinal('derrota', { id: 'p-2', personaje: 'copista' });
  const anexada = registrarPartida(almacen, segunda, {
    ahora: () => new Date('2026-12-31T13:00:00.000Z'),
  });
  assert.equal(anexada.estado, 'registrada');
  const historial = cargarHistorial(almacen);
  assert.deepEqual(
    historial.map((item) => item.id),
    ['p-1', 'p-2'],
  );

  const sinEscritura: Almacen = {
    obtener: () => null,
    poner: () => false,
    quitar: () => true,
    claves: () => [],
  };
  const noGuardada = registrarPartida(sinEscritura, primera, opciones);
  assert.equal(noGuardada.estado, 'no-guardada');
  if (noGuardada.estado === 'no-guardada') {
    assert.equal(noGuardada.registro.id, 'p-1');
  }
});

test('historialDePersonaje filtra sin mutar la lista original', () => {
  const registros = Object.freeze([
    registro({ id: 'a-1', personaje: 'A' }),
    registro({ id: 'b-1', personaje: 'B' }),
    registro({ id: 'a-2', personaje: 'A', resultado: 'derrota' }),
  ]);
  const copia = [...registros];
  const propios = historialDePersonaje(registros, 'A');
  assert.deepEqual(
    propios.map((item) => item.id),
    ['a-1', 'a-2'],
  );
  assert.deepEqual(registros, copia);
  assert.equal(registros.length, 3);
});

// --- Estadísticas ---

test('calcularEstadisticas: vacío sin porcentajes ni ceros engañosos', () => {
  const estadisticas = calcularEstadisticas([], new Date('2026-12-31T23:00:00.000Z'));
  assert.equal(estadisticas.totales, 0);
  assert.equal(estadisticas.victorias, 0);
  assert.equal(estadisticas.derrotas, 0);
  assert.equal(estadisticas.empates, 0);
  assert.equal(estadisticas.porcentajeVictorias, null);
  assert.equal(estadisticas.rachaActual, 0);
  assert.equal(estadisticas.mejorRacha, 0);
  assert.equal(estadisticas.duracionMediaMs, null);
  assert.equal(estadisticas.partidasConDuracion, 0);
  assert.equal(estadisticas.partidasConAyudas, 0);
  assert.deepEqual(estadisticas.porNivel, []);
  assert.deepEqual(estadisticas.porModo, []);
  assert.equal(estadisticas.actividad.length, 14);
  assert.equal(estadisticas.actividad[0]?.fecha, '2026-12-18');
  assert.equal(estadisticas.actividad[13]?.fecha, '2026-12-31');
  assert.equal(estadisticas.actividad.every((diaActivo) => diaActivo.total === 0), true);
});

test('calcularEstadisticas: totales, porcentaje, rachas, grupos y ayudas', () => {
  const registros = Object.freeze([
    registro({
      id: 'r7',
      fecha: dia(7),
      resultado: 'empate',
      nivel: 'normal',
      modo: 'clasica',
    }),
    registro({
      id: 'r1',
      fecha: dia(1),
      resultado: 'victoria',
      nivel: 'normal',
      modo: 'clasica',
      duracionMs: 1000,
    }),
    registro({
      id: 'r2',
      fecha: dia(2),
      resultado: 'victoria',
      nivel: 'normal',
      modo: 'clasica',
      duracionMs: 3000,
    }),
    registro({
      id: 'r3',
      fecha: dia(3),
      resultado: 'derrota',
      nivel: 'facil',
      modo: 'rapida',
      duracionMs: 0,
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'r4',
      fecha: dia(4),
      resultado: 'victoria',
      nivel: 'dificil',
      modo: 'mejor_de_tres',
      resultadoSerie: 'ganada',
    }),
    registro({
      id: 'r5',
      fecha: dia(5),
      resultado: 'victoria',
      nivel: 'dificil',
      modo: 'mejor_de_tres',
    }),
    registro({
      id: 'r6',
      fecha: dia(6),
      resultado: 'victoria',
      nivel: 'normal',
      modo: 'entrenamiento',
      ayudas: { deshaceres: 1 },
    }),
  ]);
  const copia = [...registros];
  const estadisticas = calcularEstadisticas(
    registros,
    new Date('2026-12-31T23:30:00.000Z'),
  );

  assert.equal(estadisticas.totales, 7);
  assert.equal(estadisticas.victorias, 5);
  assert.equal(estadisticas.derrotas, 1);
  assert.equal(estadisticas.empates, 1);
  assert.equal(estadisticas.porcentajeVictorias, (5 * 100) / 7);
  assert.equal(estadisticas.rachaActual, 0);
  assert.equal(estadisticas.mejorRacha, 3);
  assert.equal(estadisticas.partidasConDuracion, 2);
  assert.equal(estadisticas.duracionMediaMs, 2000);
  assert.equal(estadisticas.partidasConAyudas, 2);

  assert.deepEqual(estadisticas.porNivel, [
    { nivel: 'facil', total: 1, victorias: 0, derrotas: 1, empates: 0 },
    { nivel: 'normal', total: 4, victorias: 3, derrotas: 0, empates: 1 },
    { nivel: 'dificil', total: 2, victorias: 2, derrotas: 0, empates: 0 },
  ]);
  assert.deepEqual(estadisticas.porModo, [
    { modo: 'clasica', total: 3, victorias: 2, derrotas: 0, empates: 1 },
    { modo: 'rapida', total: 1, victorias: 0, derrotas: 1, empates: 0 },
    { modo: 'mejor_de_tres', total: 2, victorias: 2, derrotas: 0, empates: 0 },
    { modo: 'entrenamiento', total: 1, victorias: 1, derrotas: 0, empates: 0 },
  ]);
  assert.deepEqual(registros, copia);
});

test('calcularEstadisticas: racha actual tras victoria y corte por empate', () => {
  const rachaViva = calcularEstadisticas(
    [
      registro({ fecha: dia(1), resultado: 'derrota' }),
      registro({ fecha: dia(2), resultado: 'victoria' }),
      registro({ fecha: dia(3), resultado: 'victoria' }),
    ],
    new Date('2026-12-31T10:00:00.000Z'),
  );
  assert.equal(rachaViva.rachaActual, 2);
  assert.equal(rachaViva.mejorRacha, 2);

  const cortada = calcularEstadisticas(
    [
      registro({ fecha: dia(1), resultado: 'victoria' }),
      registro({ fecha: dia(2), resultado: 'victoria' }),
      registro({ fecha: dia(3), resultado: 'victoria' }),
      registro({ fecha: dia(4), resultado: 'empate' }),
      registro({ fecha: dia(5), resultado: 'victoria' }),
    ],
    new Date('2026-12-31T10:00:00.000Z'),
  );
  assert.equal(cortada.rachaActual, 1);
  assert.equal(cortada.mejorRacha, 3);
});

test('calcularEstadisticas: duración media solo con duraciones positivas', () => {
  const conCeros = calcularEstadisticas(
    [
      registro({ duracionMs: 1000 }),
      registro({ duracionMs: 0 }),
      registro({ duracionMs: 3000 }),
    ],
    new Date('2026-12-31T10:00:00.000Z'),
  );
  assert.equal(conCeros.partidasConDuracion, 2);
  assert.equal(conCeros.duracionMediaMs, 2000);

  const todosCero = calcularEstadisticas(
    [registro({ duracionMs: 0 }), registro({ duracionMs: 0 })],
    new Date('2026-12-31T10:00:00.000Z'),
  );
  assert.equal(todosCero.partidasConDuracion, 0);
  assert.equal(todosCero.duracionMediaMs, null);
});

test('calcularEstadisticas: actividad de 14 días UTC ordenada de antiguo a reciente', () => {
  const hoy = new Date('2026-12-31T23:30:00.000Z');
  const registros = [
    registro({ fecha: '2026-12-18T00:00:00.000Z', resultado: 'victoria' }),
    registro({ fecha: '2026-12-30T23:59:59.999Z', resultado: 'derrota' }),
    registro({ fecha: '2026-12-31T00:10:00.000Z', resultado: 'victoria' }),
    registro({ fecha: '2026-12-31T23:20:00.000Z', resultado: 'empate' }),
    registro({ fecha: '2026-12-17T23:59:59.999Z', resultado: 'victoria' }),
    registro({ fecha: '2027-01-01T00:00:00.000Z', resultado: 'victoria' }),
  ];
  const estadisticas = calcularEstadisticas(registros, hoy);
  assert.equal(estadisticas.actividad.length, 14);
  assert.equal(estadisticas.actividad[0]?.fecha, '2026-12-18');
  assert.equal(estadisticas.actividad[0]?.total, 1);
  assert.equal(estadisticas.actividad[12]?.fecha, '2026-12-30');
  assert.equal(estadisticas.actividad[12]?.derrotas, 1);
  assert.deepEqual(estadisticas.actividad[13], {
    fecha: '2026-12-31',
    total: 2,
    victorias: 1,
    derrotas: 0,
    empates: 1,
  });
  assert.equal(
    estadisticas.actividad.reduce((suma, diaActivo) => suma + diaActivo.total, 0),
    4,
  );
  const fechas = estadisticas.actividad.map((diaActivo) => diaActivo.fecha);
  assert.deepEqual(fechas, [...fechas].sort());
  assert.equal(new Set(fechas).size, 14);
});

// --- Logros ---

test('LOGROS: catálogo de ocho tipos compartidos con textos y criterios', () => {
  const ids: readonly IdLogro[] = [
    'primera_victoria',
    'racha_tres',
    'victoria_facil',
    'victoria_dificil',
    'victoria_experto',
    'victoria_sin_ayudas',
    'diez_partidas',
    'serie_ganada',
  ];
  assert.equal(LOGROS.length, 8);
  assert.deepEqual(
    LOGROS.map((logro) => logro.id),
    ids,
  );
  assert.equal(new Set(LOGROS.map((logro) => logro.id)).size, 8);
  for (const logro of LOGROS) {
    assert.ok(logro.nombre.trim().length > 0);
    assert.ok(logro.descripcion.trim().length > 0);
    assert.equal(typeof logro.criterio, 'function');
  }
});

test('evaluarLogros: cada tipo con casos que cumplen y que no cumplen', () => {
  const evalua = (id: IdLogro, registros: readonly RegistroPartida[]): boolean =>
    evaluarLogros('A', registros).includes(id);

  assert.equal(evalua('primera_victoria', [registro({ resultado: 'victoria' })]), true);
  assert.equal(
    evalua('primera_victoria', [
      registro({ resultado: 'derrota' }),
      registro({ resultado: 'empate' }),
    ]),
    false,
  );

  assert.equal(
    evalua('racha_tres', [
      registro({ fecha: dia(1) }),
      registro({ fecha: dia(2) }),
      registro({ fecha: dia(3) }),
    ]),
    true,
  );
  assert.equal(
    evalua('racha_tres', [
      registro({ fecha: dia(1) }),
      registro({ fecha: dia(2) }),
      registro({ fecha: dia(3), resultado: 'derrota' }),
      registro({ fecha: dia(4) }),
    ]),
    false,
  );

  assert.equal(
    evalua('victoria_facil', [registro({ nivel: 'facil', resultado: 'victoria' })]),
    true,
  );
  assert.equal(
    evalua('victoria_facil', [
      registro({ nivel: 'principiante', resultado: 'victoria' }),
    ]),
    false,
  );

  assert.equal(
    evalua('victoria_dificil', [registro({ nivel: 'dificil', resultado: 'victoria' })]),
    true,
  );
  assert.equal(
    evalua('victoria_dificil', [registro({ nivel: 'normal', resultado: 'victoria' })]),
    false,
  );

  assert.equal(
    evalua('victoria_experto', [registro({ nivel: 'experto', resultado: 'victoria' })]),
    true,
  );
  assert.equal(
    evalua('victoria_experto', [registro({ nivel: 'dificil', resultado: 'victoria' })]),
    false,
  );

  assert.equal(
    evalua('victoria_sin_ayudas', [registro({ resultado: 'victoria' })]),
    true,
  );
  for (const ayudas of [
    { sugerencias: 1, avisos: 0, deshaceres: 0 },
    { sugerencias: 0, avisos: 1, deshaceres: 0 },
    { sugerencias: 0, avisos: 0, deshaceres: 1 },
  ]) {
    assert.equal(
      evalua('victoria_sin_ayudas', [registro({ resultado: 'victoria', ayudas })]),
      false,
      JSON.stringify(ayudas),
    );
  }

  const diez = Array.from({ length: 10 }, (_, indice) =>
    registro({ id: `d-${indice}`, resultado: 'derrota' }),
  );
  assert.equal(evalua('diez_partidas', diez), true);
  assert.equal(evalua('diez_partidas', diez.slice(0, 9)), false);

  assert.equal(
    evalua('serie_ganada', [registro({ resultadoSerie: 'ganada' })]),
    true,
  );
  assert.equal(
    evalua('serie_ganada', [
      registro({ resultadoSerie: 'perdida' }),
      registro({ resultadoSerie: 'empate' }),
      registro(),
    ]),
    false,
  );
});

test('evaluarLogros: aislamiento por personalidad', () => {
  const registros = [
    registro({
      id: 'a-1',
      personaje: 'A',
      fecha: dia(1),
      nivel: 'experto',
      resultado: 'victoria',
    }),
    registro({
      id: 'a-2',
      personaje: 'A',
      fecha: dia(2),
      nivel: 'experto',
      resultado: 'victoria',
    }),
    registro({
      id: 'a-3',
      personaje: 'A',
      fecha: dia(3),
      nivel: 'experto',
      resultado: 'victoria',
    }),
  ];
  const deA = evaluarLogros('A', registros);
  assert.ok(deA.includes('primera_victoria'));
  assert.ok(deA.includes('racha_tres'));
  assert.ok(deA.includes('victoria_experto'));
  assert.deepEqual(evaluarLogros('B', registros), []);

  const soloDerrota = [
    registro({ personaje: 'C', resultado: 'derrota' }),
    ...registros,
  ];
  assert.deepEqual(evaluarLogros('C', soloDerrota), []);
});

test('Logros: persistencia versionada, validación, descarte aislado e incompatibilidad', () => {
  const almacen = crearAlmacenMemoria();
  assert.deepEqual(cargarLogros(almacen), {});
  assert.deepEqual(cargarLogros(almacenQueFalla()), {});

  const logros: LogrosPersonaje = {
    A: ['primera_victoria', 'serie_ganada'],
    B: [],
  };
  assert.equal(guardarLogros(almacen, logros), true);
  const bruto = almacen.obtener(CLAVES.logros);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    assert.deepEqual(JSON.parse(bruto), { version: VERSION_ESQUEMA, datos: logros });
  }
  assert.deepEqual(cargarLogros(almacen), logros);
  assert.equal(guardarLogros(almacenQueFalla(), logros), false);

  const antes = almacen.obtener(CLAVES.logros);
  const invalidos: unknown[] = [
    { A: ['inexistente'] },
    { A: ['primera_victoria', 'primera_victoria'] },
    { A: 'primera_victoria' },
    { '  ': ['primera_victoria'] },
    [],
    null,
  ];
  for (const invalido of invalidos) {
    assert.equal(
      guardarLogros(almacen, invalido as unknown as LogrosPersonaje),
      false,
      JSON.stringify(invalido),
    );
  }
  assert.equal(almacen.obtener(CLAVES.logros), antes);

  for (const crudo of [
    '{corrupto',
    JSON.stringify({ version: 1, datos: { A: ['inexistente'] } }),
    JSON.stringify({
      version: 1,
      datos: { A: ['primera_victoria', 'primera_victoria'] },
    }),
  ]) {
    const otro = crearAlmacenMemoria();
    otro.poner('otra:clave', 'intacta');
    otro.poner(CLAVES.historial, '{"version":1,"datos":[]}');
    otro.poner(CLAVES.logros, crudo);
    assert.deepEqual(cargarLogros(otro), {});
    assert.equal(otro.obtener(CLAVES.logros), null);
    assert.equal(otro.obtener('otra:clave'), 'intacta');
    assert.equal(otro.obtener(CLAVES.historial), '{"version":1,"datos":[]}');
  }

  const incompatible = crearAlmacenMemoria();
  const crudoFuturo = JSON.stringify({
    version: 2,
    datos: { A: ['primera_victoria'] },
  });
  incompatible.poner(CLAVES.logros, crudoFuturo);
  assert.deepEqual(cargarLogros(incompatible), {});
  assert.equal(incompatible.obtener(CLAVES.logros), crudoFuturo);
});

test('evaluarYGuardarLogros: unión sin duplicados, escritura solo si cambia e idempotencia', () => {
  const almacen = crearAlmacenMemoria();
  const partidasA = [
    registro({
      id: 'a-1',
      personaje: 'A',
      fecha: dia(1),
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
  ];
  const primera = evaluarYGuardarLogros(almacen, 'A', partidasA);
  assert.deepEqual(primera.desbloqueados, ['primera_victoria']);
  assert.deepEqual(primera.logros, { A: ['primera_victoria'] });
  assert.deepEqual(cargarLogros(almacen), primera.logros);
  const bruto = almacen.obtener(CLAVES.logros);

  const espia = espiar(almacen);
  const segunda = evaluarYGuardarLogros(espia.almacen, 'A', partidasA);
  assert.deepEqual(segunda.desbloqueados, []);
  assert.deepEqual(segunda.logros, primera.logros);
  assert.equal(almacen.obtener(CLAVES.logros), bruto);
  assert.equal(espia.operaciones.some((o) => o.tipo === 'poner'), false);

  const tresVictorias = [
    registro({
      id: 'a-1',
      personaje: 'A',
      fecha: dia(1),
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'a-2',
      personaje: 'A',
      fecha: dia(2),
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'a-3',
      personaje: 'A',
      fecha: dia(3),
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
  ];
  const tercera = evaluarYGuardarLogros(almacen, 'A', tresVictorias);
  assert.deepEqual(tercera.desbloqueados, ['racha_tres']);
  assert.deepEqual(tercera.logros, { A: ['primera_victoria', 'racha_tres'] });
  assert.deepEqual(cargarLogros(almacen), tercera.logros);
  assert.equal(almacen.obtener(CLAVES.logros), JSON.stringify({
    version: VERSION_ESQUEMA,
    datos: { A: ['primera_victoria', 'racha_tres'] },
  }));

  const aislamiento = evaluarYGuardarLogros(almacen, 'B', partidasA);
  assert.deepEqual(aislamiento.desbloqueados, []);
  assert.deepEqual(aislamiento.logros, { A: ['primera_victoria', 'racha_tres'] });
  assert.equal(almacen.obtener(CLAVES.logros), JSON.stringify({
    version: VERSION_ESQUEMA,
    datos: { A: ['primera_victoria', 'racha_tres'] },
  }));

  const previos = crearAlmacenMemoria();
  assert.equal(
    guardarLogros(previos, { C: ['serie_ganada'] }),
    true,
  );
  const union = evaluarYGuardarLogros(previos, 'C', [
    registro({
      personaje: 'C',
      resultado: 'victoria',
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
  ]);
  assert.deepEqual(union.desbloqueados, ['primera_victoria']);
  assert.deepEqual(union.logros, {
    C: ['primera_victoria', 'serie_ganada'],
  });
  assert.deepEqual(cargarLogros(previos), union.logros);

  const vacio = crearAlmacenMemoria();
  assert.equal(
    guardarLogros(vacio, {}),
    true,
  );
  assert.equal(
    evaluarYGuardarLogros(vacio, '   ', partidasA).desbloqueados.length,
    0,
  );
});

test('vistaLogros: ocho entradas del catálogo con estado real por personalidad', () => {
  const logros: LogrosPersonaje = { A: ['primera_victoria', 'serie_ganada'] };
  const vistaA = vistaLogros(logros, 'A');
  assert.equal(vistaA.length, 8);
  assert.deepEqual(
    vistaA.map((entrada) => entrada.id),
    LOGROS.map((logro) => logro.id),
  );
  assert.deepEqual(
    vistaA.filter((entrada) => entrada.conseguido).map((entrada) => entrada.id),
    ['primera_victoria', 'serie_ganada'],
  );
  for (const entrada of vistaA) {
    assert.ok(entrada.nombre.trim().length > 0);
    assert.ok(entrada.descripcion.trim().length > 0);
  }

  assert.equal(
    vistaLogros(logros, 'B').every((entrada) => !entrada.conseguido),
    true,
  );
  assert.equal(
    vistaLogros({}, 'toString').every((entrada) => !entrada.conseguido),
    true,
  );
});
