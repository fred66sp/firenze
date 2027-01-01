import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AyudasPartida, ModoJuego, Partida, Resultado } from '../dominio/partida.ts';
import {
  PERSONAJE_PREDETERMINADO,
  aplicarJugadaHumana,
  crearPartida,
  registrarAviso,
  registrarSugerencia,
} from '../dominio/partida.ts';
import { crearSerie } from '../dominio/serie.ts';
import type { ResultadoSerie, Serie } from '../dominio/serie.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { createPosition, parseSquare } from '../motor/reversi.ts';
import type { Board, Cell } from '../motor/reversi.ts';
import type { Almacen } from '../persistencia/almacen.ts';
import { crearAlmacenMemoria } from '../persistencia/almacen.ts';
import { CLAVES } from '../persistencia/registro.ts';
import { cargarHistorial } from '../progresion/historial.ts';
import type { RegistroPartida } from '../progresion/historial.ts';
import {
  LOGROS,
  cargarLogros,
  evaluarYGuardarLogros,
} from '../progresion/logros.ts';
import type { LogrosPersonaje } from '../progresion/logros.ts';
import {
  duracionPartida,
  estadisticasDePersonaje,
  evolucionProgreso,
  filtrarHistorial,
  formatearDuracionMs,
  formatearPorcentajeVictorias,
  historialPaginado,
  paginarHistorial,
  registrarFinDePartida,
  registrarInicioPartida,
  vitrinaLogros,
} from './progreso.ts';

import type { ResultadoFinPartida } from './progreso.ts';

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

interface OpcionesPartidaFinal {
  readonly id?: string;
  readonly modo?: ModoJuego;
  readonly nivel?: NivelIa;
  readonly personaje?: string;
  readonly sugerencias?: boolean;
  readonly avisos?: boolean;
}

function partidaFinal(
  resultado: 'victoria' | 'derrota',
  opciones: OpcionesPartidaFinal = {},
): Partida {
  const negras = resultado === 'victoria' ? ['c1', 'd4', 'e4', 'd5', 'e5'] : ['c1'];
  const blancas = resultado === 'victoria' ? ['b1'] : ['b1', 'd4', 'e4', 'd5', 'e5'];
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

function partidaEmpate(id: string, modo: ModoJuego = 'mejor_de_tres'): Partida {
  const posicionInicial = createPosition(
    Array.from({ length: 64 }, (_, indice): Cell => (indice % 2 === 0 ? 'black' : 'white')),
    'black',
  );
  const partida = crearPartida({
    id,
    modo,
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    posicionInicial,
    azar: () => 0,
  });
  assert.equal(partida.posicion.over, true);
  return partida;
}

function serieNoNula(serie: Serie | null): Serie {
  if (serie === null) throw new Error('serie ausente');
  return serie;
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
    fichasNegras: 33,
    fichasBlancas: 31,
  });
  if (datos.resultadoSerie === undefined) return base;
  return Object.freeze({ ...base, resultadoSerie: datos.resultadoSerie });
}

function dia(numero: number): string {
  return `2026-12-${String(numero).padStart(2, '0')}T12:00:00.000Z`;
}

test('registrarFinDePartida: partida terminada una vez con duración y desbloqueos', () => {
  const almacen = crearAlmacenMemoria();
  const enCurso = crearPartida({
    id: 'en-curso',
    modo: 'clasica',
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    azar: () => 0,
  });
  const sinFin = registrarFinDePartida(almacen, enCurso);
  assert.equal(sinFin.estado, 'no-terminada');
  assert.equal(sinFin.registro, null);
  assert.deepEqual(sinFin.desbloqueos, []);
  assert.deepEqual(cargarHistorial(almacen), []);

  const partida = partidaFinal('victoria', {
    id: 'p-1',
    nivel: 'principiante',
    sugerencias: true,
  });
  const inicio = registrarInicioPartida(partida, 1000);
  const fin = registrarFinDePartida(almacen, partida, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
    duracionMs: duracionPartida(inicio, partida, 3500),
  });
  assert.equal(fin.estado, 'registrada');
  assert.notEqual(fin.registro, null);
  if (fin.registro === null) return;
  assert.equal(fin.registro.id, 'p-1');
  assert.equal(fin.registro.fecha, '2027-01-01T10:00:00.000Z');
  assert.equal(fin.registro.duracionMs, 2500);
  assert.deepEqual(fin.desbloqueos, ['primera_victoria']);
  const historial = cargarHistorial(almacen);
  assert.equal(historial.length, 1);
  assert.equal(historial[0]?.id, 'p-1');
  assert.deepEqual(cargarLogros(almacen), {
    [PERSONAJE_PREDETERMINADO]: ['primera_victoria'],
  });
  assert.notEqual(almacen.obtener(CLAVES.historial), null);
  assert.notEqual(almacen.obtener(CLAVES.logros), null);
});

test('repetir el cierre no duplica historial ni logros ni vuelve a desbloquear', () => {
  const almacen = crearAlmacenMemoria();
  const partida = partidaFinal('victoria', {
    id: 'p-1',
    nivel: 'principiante',
    sugerencias: true,
  });
  const primera = registrarFinDePartida(almacen, partida, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
    duracionMs: 2000,
  });
  assert.equal(primera.estado, 'registrada');
  assert.deepEqual(primera.desbloqueos, ['primera_victoria']);
  const brutoHistorial = almacen.obtener(CLAVES.historial);
  const brutoLogros = almacen.obtener(CLAVES.logros);

  const segunda = registrarFinDePartida(almacen, partida, {
    ahora: () => new Date('2027-01-02T10:00:00.000Z'),
    duracionMs: 9999,
  });
  assert.equal(segunda.estado, 'duplicada');
  assert.equal(segunda.registro?.id, 'p-1');
  assert.equal(segunda.registro?.fecha, '2027-01-01T10:00:00.000Z');
  assert.equal(segunda.registro?.duracionMs, 2000);
  assert.deepEqual(segunda.desbloqueos, []);
  assert.equal(cargarHistorial(almacen).length, 1);
  assert.equal(almacen.obtener(CLAVES.historial), brutoHistorial);
  assert.equal(almacen.obtener(CLAVES.logros), brutoLogros);

  const reevaluado = evaluarYGuardarLogros(
    almacen,
    PERSONAJE_PREDETERMINADO,
    cargarHistorial(almacen),
  );
  assert.deepEqual(reevaluado.desbloqueados, []);
  assert.equal(almacen.obtener(CLAVES.historial), brutoHistorial);
  assert.equal(almacen.obtener(CLAVES.logros), brutoLogros);
});

test('serie mejor de tres: dos victorias cierran la serie en la segunda ronda', () => {
  const almacen = crearAlmacenMemoria();
  const serieInicial = crearSerie('normal');
  const primera = partidaFinal('victoria', {
    id: 'serie-2-0-r1',
    modo: 'mejor_de_tres',
  });
  const r1 = registrarFinDePartida(almacen, primera, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
    serie: serieInicial,
  });
  assert.equal(r1.estado, 'registrada');
  assert.deepEqual(r1.serie, {
    nivel: 'normal',
    victorias: 1,
    derrotas: 0,
    empates: 0,
    ronda: 2,
  });
  assert.equal(r1.serieFinal, null);
  assert.equal(r1.registro?.resultadoSerie, undefined);
  const serieRonda2 = serieNoNula(r1.serie);

  const segunda = partidaFinal('victoria', {
    id: 'serie-2-0-r2',
    modo: 'mejor_de_tres',
  });
  const r2 = registrarFinDePartida(almacen, segunda, {
    ahora: () => new Date('2027-01-01T11:00:00.000Z'),
    serie: serieRonda2,
  });
  assert.equal(r2.estado, 'registrada');
  assert.deepEqual(r2.serie, {
    nivel: 'normal',
    victorias: 2,
    derrotas: 0,
    empates: 0,
    ronda: 3,
  });
  assert.equal(r2.serieFinal, 'ganada');
  assert.equal(r2.registro?.resultadoSerie, 'ganada');

  const historial = cargarHistorial(almacen);
  assert.equal(historial.length, 2);
  assert.equal(historial[0]?.resultadoSerie, undefined);
  assert.equal(historial[1]?.resultadoSerie, 'ganada');
});

test('serie mejor de tres: 1-1-1 tras tres rondas da empate', () => {
  const almacen = crearAlmacenMemoria();
  let serie = crearSerie('normal');
  const resultados: readonly Partida[] = [
    partidaFinal('victoria', { id: 'serie-111-r1', modo: 'mejor_de_tres' }),
    partidaFinal('derrota', { id: 'serie-111-r2', modo: 'mejor_de_tres' }),
    partidaEmpate('serie-111-r3'),
  ];
  const cierres: readonly ResultadoFinPartida[] = resultados.map((partida, indice) => {
    const cierre = registrarFinDePartida(almacen, partida, {
      ahora: () => new Date(`2027-01-01T1${indice}:00:00.000Z`),
      serie,
    });
    serie = serieNoNula(cierre.serie);
    return cierre;
  });
  assert.equal(cierres[0]?.serieFinal, null);
  assert.equal(cierres[1]?.serieFinal, null);
  assert.equal(cierres[2]?.serieFinal, 'empate');
  assert.deepEqual(serie, {
    nivel: 'normal',
    victorias: 1,
    derrotas: 1,
    empates: 1,
    ronda: 4,
  });
  const historial = cargarHistorial(almacen);
  assert.deepEqual(
    historial.map((item) => item.resultadoSerie),
    [undefined, undefined, 'empate'],
  );
});

test('serie mejor de tres: dos derrotas cierran perdiendo', () => {
  const almacen = crearAlmacenMemoria();
  const serieInicial = crearSerie('dificil');
  const r1 = registrarFinDePartida(
    almacen,
    partidaFinal('derrota', { id: 'serie-0-2-r1', modo: 'mejor_de_tres' }),
    { serie: serieInicial },
  );
  assert.equal(r1.serieFinal, null);
  assert.equal(r1.serie?.derrotas, 1);
  const r2 = registrarFinDePartida(
    almacen,
    partidaFinal('derrota', { id: 'serie-0-2-r2', modo: 'mejor_de_tres' }),
    { serie: serieNoNula(r1.serie) },
  );
  assert.deepEqual(r2.serie, {
    nivel: 'dificil',
    victorias: 0,
    derrotas: 2,
    empates: 0,
    ronda: 3,
  });
  assert.equal(r2.serieFinal, 'perdida');
  assert.equal(r2.registro?.resultadoSerie, 'perdida');
});

test('serie mejor de tres: cerrar dos veces la misma ronda no duplica ni avanza', () => {
  const almacen = crearAlmacenMemoria();
  const serie = crearSerie('normal');
  const primera = partidaFinal('victoria', { id: 'serie-dup-r1', modo: 'mejor_de_tres' });
  const r1 = registrarFinDePartida(almacen, primera, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
    serie,
  });
  const avanzada = serieNoNula(r1.serie);
  const brutoHistorial = almacen.obtener(CLAVES.historial);

  const duplicada = registrarFinDePartida(almacen, primera, {
    ahora: () => new Date('2027-01-01T11:00:00.000Z'),
    serie,
  });
  assert.equal(duplicada.estado, 'duplicada');
  assert.deepEqual(duplicada.serie, avanzada);
  assert.equal(duplicada.serieFinal, null);
  assert.equal(almacen.obtener(CLAVES.historial), brutoHistorial);

  const reintento = registrarFinDePartida(almacen, primera, {
    ahora: () => new Date('2027-01-01T12:00:00.000Z'),
    serie: avanzada,
  });
  assert.equal(reintento.estado, 'duplicada');
  assert.deepEqual(reintento.serie, avanzada);
  assert.equal(cargarHistorial(almacen).length, 1);

  const segunda = partidaFinal('victoria', { id: 'serie-dup-r2', modo: 'mejor_de_tres' });
  const r2 = registrarFinDePartida(almacen, segunda, { serie: avanzada });
  assert.equal(r2.serieFinal, 'ganada');
  const brutoCierre = almacen.obtener(CLAVES.historial);
  const cierreDuplicado = registrarFinDePartida(almacen, segunda, { serie: avanzada });
  assert.equal(cierreDuplicado.estado, 'duplicada');
  assert.equal(cierreDuplicado.serieFinal, 'ganada');
  assert.deepEqual(cierreDuplicado.serie, r2.serie);
  assert.equal(almacen.obtener(CLAVES.historial), brutoCierre);
  assert.equal(cargarHistorial(almacen).length, 2);
});

test('sin serie, el cierre mantiene el registro sin resultadoSerie y una serie nula', () => {
  const almacen = crearAlmacenMemoria();
  const sinSerie = registrarFinDePartida(
    almacen,
    partidaFinal('victoria', { id: 'sin-serie-1', modo: 'mejor_de_tres' }),
  );
  assert.equal(sinSerie.estado, 'registrada');
  assert.equal(sinSerie.serie, null);
  assert.equal(sinSerie.serieFinal, null);
  assert.equal(sinSerie.registro?.resultadoSerie, undefined);

  const clasica = registrarFinDePartida(
    almacen,
    partidaFinal('victoria', { id: 'clasica-1', modo: 'clasica' }),
    { serie: crearSerie('normal') },
  );
  assert.equal(clasica.estado, 'registrada');
  assert.equal(clasica.serie, null);
  assert.equal(clasica.serieFinal, null);
  assert.equal(clasica.registro?.resultadoSerie, undefined);

  const enCurso = crearPartida({
    id: 'en-curso-serie',
    modo: 'mejor_de_tres',
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    azar: () => 0,
  });
  const noTerminada = registrarFinDePartida(almacen, enCurso, {
    serie: crearSerie('normal'),
  });
  assert.equal(noTerminada.estado, 'no-terminada');
  assert.deepEqual(noTerminada.serie, crearSerie('normal'));
  assert.equal(noTerminada.serieFinal, null);
});

test('personalidades aisladas: cada una registra y desbloquea solo sus partidas', () => {
  const almacen = crearAlmacenMemoria();
  const deEstratega = partidaFinal('victoria', {
    id: 'a-1',
    personaje: 'estratega',
    nivel: 'principiante',
    sugerencias: true,
  });
  const deIngeniosa = partidaFinal('victoria', {
    id: 'b-1',
    personaje: 'ingeniosa',
    nivel: 'principiante',
    sugerencias: true,
  });
  const primera = registrarFinDePartida(almacen, deEstratega, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
  });
  const segunda = registrarFinDePartida(almacen, deIngeniosa, {
    ahora: () => new Date('2027-01-01T11:00:00.000Z'),
  });
  assert.deepEqual(primera.desbloqueos, ['primera_victoria']);
  assert.deepEqual(segunda.desbloqueos, ['primera_victoria']);
  assert.deepEqual(cargarLogros(almacen), {
    estratega: ['primera_victoria'],
    ingeniosa: ['primera_victoria'],
  });
  const historial = cargarHistorial(almacen);
  assert.equal(historial.length, 2);
  assert.equal(filtrarHistorial(historial, { personaje: 'estratega' }).length, 1);
  assert.equal(filtrarHistorial(historial, { personaje: 'ingeniosa' }).length, 1);
  assert.equal(
    estadisticasDePersonaje(historial, 'estratega', new Date('2027-01-01T12:00:00.000Z'))
      .totales,
    1,
  );
  assert.equal(
    estadisticasDePersonaje(historial, 'capitan', new Date('2027-01-01T12:00:00.000Z'))
      .totales,
    0,
  );
});

test('desbloqueo nuevo solo la primera vez que se cumple el criterio', () => {
  const almacen = crearAlmacenMemoria();
  const condiciones = {
    nivel: 'principiante' as const,
    sugerencias: true,
  };
  const p1 = partidaFinal('victoria', { ...condiciones, id: 's-1' });
  const p2 = partidaFinal('victoria', { ...condiciones, id: 's-2' });
  const p3 = partidaFinal('victoria', { ...condiciones, id: 's-3' });
  const r1 = registrarFinDePartida(almacen, p1, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
  });
  const r2 = registrarFinDePartida(almacen, p2, {
    ahora: () => new Date('2027-01-01T11:00:00.000Z'),
  });
  const r3 = registrarFinDePartida(almacen, p3, {
    ahora: () => new Date('2027-01-01T12:00:00.000Z'),
  });
  assert.deepEqual(r1.desbloqueos, ['primera_victoria']);
  assert.deepEqual(r2.desbloqueos, []);
  assert.deepEqual(r3.desbloqueos, ['racha_tres']);
  assert.deepEqual(cargarLogros(almacen), {
    [PERSONAJE_PREDETERMINADO]: ['primera_victoria', 'racha_tres'],
  });
});

test('duración: cronometrada en sesión y cero en partida reanudada', () => {
  const partida = partidaFinal('victoria', {
    id: 'dur-1',
    nivel: 'principiante',
    sugerencias: true,
  });
  assert.equal(duracionPartida(null, partida, 5000), 0);
  assert.equal(duracionPartida(registrarInicioPartida(partida, 2000), partida, 6500), 4500);
  assert.equal(duracionPartida(registrarInicioPartida(partida, 3000), partida, 2500), 0);
  const otra = partidaFinal('derrota', { id: 'dur-2' });
  assert.equal(duracionPartida(registrarInicioPartida(partida, 1000), otra, 5000), 0);

  const almacen = crearAlmacenMemoria();
  const enSesion = registrarFinDePartida(almacen, partida, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
    duracionMs: duracionPartida(registrarInicioPartida(partida, 1000), partida, 3600),
  });
  assert.equal(enSesion.registro?.duracionMs, 2600);

  const reanudada = partidaFinal('derrota', { id: 'dur-3', personaje: 'ingeniosa' });
  const sinInicio = registrarFinDePartida(almacen, reanudada, {
    ahora: () => new Date('2027-01-01T11:00:00.000Z'),
    duracionMs: duracionPartida(null, reanudada, 9999),
  });
  assert.equal(sinInicio.registro?.duracionMs, 0);
});

test('registrarFinDePartida: almacén que rechaza escritura no inventa desbloqueos', () => {
  const almacen: Almacen = {
    obtener: () => null,
    poner: () => false,
    quitar: () => true,
    claves: () => [],
  };
  const partida = partidaFinal('victoria', {
    id: 'p-sin-guardar',
    nivel: 'principiante',
    sugerencias: true,
  });
  const resultado = registrarFinDePartida(almacen, partida, {
    ahora: () => new Date('2027-01-01T10:00:00.000Z'),
  });
  assert.equal(resultado.estado, 'no-guardada');
  assert.equal(resultado.registro?.id, 'p-sin-guardar');
  assert.deepEqual(resultado.desbloqueos, []);
});

test('estadísticasDePersonaje: vacío sin ceros engañosos y datos reales por personalidad', () => {
  const hoy = new Date('2027-01-01T12:00:00.000Z');
  const vacias = estadisticasDePersonaje([], 'estratega', hoy);
  assert.equal(vacias.totales, 0);
  assert.equal(vacias.porcentajeVictorias, null);
  assert.equal(vacias.duracionMediaMs, null);
  assert.equal(vacias.partidasConDuracion, 0);
  assert.deepEqual(vacias.porNivel, []);
  assert.deepEqual(vacias.porModo, []);
  assert.equal(vacias.actividad.length, 14);
  assert.equal(formatearPorcentajeVictorias(vacias.porcentajeVictorias), 'Sin partidas');
  assert.notEqual(formatearPorcentajeVictorias(vacias.porcentajeVictorias), '0 %');
  assert.equal(formatearDuracionMs(65000), '1:05');

  const registros = [
    registro({
      id: 'a1',
      personaje: 'estratega',
      fecha: '2026-12-31T10:00:00.000Z',
      resultado: 'victoria',
      nivel: 'normal',
      modo: 'clasica',
      duracionMs: 2000,
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'a2',
      personaje: 'estratega',
      fecha: '2026-12-31T11:00:00.000Z',
      resultado: 'derrota',
      nivel: 'facil',
      modo: 'rapida',
    }),
    registro({
      id: 'b1',
      personaje: 'ingeniosa',
      fecha: '2026-12-31T10:30:00.000Z',
      resultado: 'victoria',
      nivel: 'experto',
      modo: 'entrenamiento',
      duracionMs: 5000,
    }),
  ];
  const conDatos = estadisticasDePersonaje(registros, 'estratega', hoy);
  assert.equal(conDatos.totales, 2);
  assert.equal(conDatos.victorias, 1);
  assert.equal(conDatos.derrotas, 1);
  assert.equal(conDatos.empates, 0);
  assert.equal(conDatos.porcentajeVictorias, 50);
  assert.equal(conDatos.rachaActual, 0);
  assert.equal(conDatos.mejorRacha, 1);
  assert.equal(conDatos.partidasConDuracion, 1);
  assert.equal(conDatos.duracionMediaMs, 2000);
  assert.equal(conDatos.partidasConAyudas, 1);
  assert.deepEqual(
    conDatos.porNivel.map((grupo) => grupo.nivel),
    ['facil', 'normal'],
  );
  assert.deepEqual(
    conDatos.porModo.map((grupo) => grupo.modo),
    ['clasica', 'rapida'],
  );
  assert.equal(conDatos.actividad[12]?.fecha, '2026-12-31');
  assert.equal(conDatos.actividad[12]?.total, 2);
  assert.equal(formatearPorcentajeVictorias(conDatos.porcentajeVictorias), '50 %');
});

test('filtrarHistorial y paginarHistorial: filtros, orden, páginas y estado vacío', () => {
  const registros = [
    registro({ id: 'r1', personaje: 'A', fecha: dia(1), resultado: 'victoria' }),
    registro({ id: 'r2', personaje: 'A', fecha: dia(2), resultado: 'derrota' }),
    registro({ id: 'r3', personaje: 'A', fecha: dia(3), resultado: 'victoria' }),
    registro({ id: 'r4', personaje: 'A', fecha: dia(4), resultado: 'derrota' }),
    registro({ id: 'r5', personaje: 'A', fecha: dia(5), resultado: 'victoria' }),
    registro({ id: 'r6', personaje: 'A', fecha: dia(6), resultado: 'derrota' }),
    registro({ id: 'r7', personaje: 'A', fecha: dia(7), resultado: 'victoria' }),
    registro({ id: 'b1', personaje: 'B', fecha: dia(8), resultado: 'victoria' }),
  ];
  const propios = filtrarHistorial(registros, { personaje: 'A' });
  assert.deepEqual(
    propios.map((item) => item.id),
    ['r7', 'r6', 'r5', 'r4', 'r3', 'r2', 'r1'],
  );
  const victorias = filtrarHistorial(registros, { personaje: 'A', resultado: 'victoria' });
  assert.deepEqual(
    victorias.map((item) => item.id),
    ['r7', 'r5', 'r3', 'r1'],
  );
  const sinEmpates = filtrarHistorial(registros, { personaje: 'A', resultado: 'empate' });
  assert.deepEqual(sinEmpates, []);

  const pagina1 = paginarHistorial(propios, 1, 3);
  assert.equal(pagina1.total, 7);
  assert.equal(pagina1.totalPaginas, 3);
  assert.deepEqual(
    pagina1.registros.map((item) => item.id),
    ['r7', 'r6', 'r5'],
  );
  const pagina2 = paginarHistorial(propios, 2, 3);
  assert.equal(pagina2.pagina, 2);
  assert.deepEqual(
    pagina2.registros.map((item) => item.id),
    ['r4', 'r3', 'r2'],
  );
  const paginaAlta = paginarHistorial(propios, 99, 3);
  assert.equal(paginaAlta.pagina, 3);
  assert.deepEqual(
    paginaAlta.registros.map((item) => item.id),
    ['r1'],
  );
  const paginaBaja = paginarHistorial(propios, -4, 3);
  assert.equal(paginaBaja.pagina, 1);
  assert.deepEqual(
    paginaBaja.registros.map((item) => item.id),
    ['r7', 'r6', 'r5'],
  );

  const vacia = paginarHistorial([], 1, 3);
  assert.equal(vacia.total, 0);
  assert.equal(vacia.totalPaginas, 1);
  assert.equal(vacia.pagina, 1);
  assert.deepEqual(vacia.registros, []);

  const combinada = historialPaginado(
    registros,
    { personaje: 'A', resultado: 'victoria' },
    2,
    2,
  );
  assert.equal(combinada.total, 4);
  assert.equal(combinada.totalPaginas, 2);
  assert.equal(combinada.pagina, 2);
  assert.deepEqual(
    combinada.registros.map((item) => item.id),
    ['r3', 'r1'],
  );
  const sinCoincidencias = historialPaginado(
    registros,
    { personaje: 'A', resultado: 'empate' },
    1,
    2,
  );
  assert.equal(sinCoincidencias.total, 0);
  assert.deepEqual(sinCoincidencias.registros, []);
});

test('evolucionProgreso: últimas partidas del personaje con fechas y resultados, de antiguo a reciente', () => {
  const registros = [
    registro({ id: 'e1', personaje: 'A', fecha: dia(1), resultado: 'victoria' }),
    registro({ id: 'e2', personaje: 'A', fecha: dia(2), resultado: 'derrota' }),
    registro({ id: 'e3', personaje: 'A', fecha: dia(3), resultado: 'empate' }),
    registro({ id: 'e4', personaje: 'B', fecha: dia(4), resultado: 'victoria' }),
    registro({ id: 'e5', personaje: 'A', fecha: dia(5), resultado: 'victoria' }),
    registro({ id: 'e6', personaje: 'A', fecha: dia(6), resultado: 'victoria' }),
  ];
  const evolucion = evolucionProgreso(registros, 'A');
  assert.deepEqual(evolucion.puntos, [1, 0, 0.5, 1, 1]);
  assert.deepEqual(evolucion.resultados, ['victoria', 'derrota', 'empate', 'victoria', 'victoria']);
  assert.deepEqual(evolucion.fechas, [dia(1), dia(2), dia(3), dia(5), dia(6)]);
  assert.deepEqual(evolucionProgreso(registros, 'A', 3).puntos, [0.5, 1, 1]);
  assert.deepEqual(evolucionProgreso(registros, 'A', 3).fechas, [dia(3), dia(5), dia(6)]);
  assert.deepEqual(evolucionProgreso(registros, 'A', 0).puntos, []);
  assert.deepEqual(evolucionProgreso(registros, 'sin-partidas').puntos, []);

  const muchas = Array.from({ length: 15 }, (_, indice) =>
    registro({
      id: `m${indice}`,
      personaje: 'A',
      fecha: dia(indice + 1),
      resultado: indice % 2 === 0 ? 'derrota' : 'victoria',
    }),
  );
  const evo = evolucionProgreso(muchas, 'A');
  assert.equal(evo.puntos.length, 12);
  assert.deepEqual(evo.puntos, [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]);
});

test('vitrinaLogros: ocho condecoraciones con estado y avance real', () => {
  const registros = [
    registro({
      id: 'v1',
      personaje: 'A',
      fecha: dia(1),
      resultado: 'victoria',
      nivel: 'principiante',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'v2',
      personaje: 'A',
      fecha: dia(2),
      resultado: 'victoria',
      nivel: 'normal',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'v3',
      personaje: 'A',
      fecha: dia(3),
      resultado: 'victoria',
      nivel: 'normal',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'v4',
      personaje: 'A',
      fecha: dia(4),
      resultado: 'derrota',
      nivel: 'normal',
    }),
    registro({
      id: 'v5',
      personaje: 'A',
      fecha: dia(5),
      resultado: 'victoria',
      nivel: 'dificil',
      ayudas: { sugerencias: 1 },
    }),
    registro({
      id: 'v6',
      personaje: 'A',
      fecha: dia(6),
      resultado: 'victoria',
      nivel: 'normal',
      ayudas: { sugerencias: 1 },
      resultadoSerie: 'ganada',
    }),
    registro({
      id: 'v7',
      personaje: 'A',
      fecha: dia(7),
      resultado: 'victoria',
      nivel: 'normal',
    }),
  ];
  const logros: LogrosPersonaje = {
    A: [
      'primera_victoria',
      'racha_tres',
      'victoria_facil',
      'victoria_dificil',
      'victoria_sin_ayudas',
      'serie_ganada',
    ],
  };
  const vitrina = vitrinaLogros(logros, 'A', registros);
  assert.equal(vitrina.length, 8);
  assert.deepEqual(
    vitrina.map((entrada) => entrada.id),
    LOGROS.map((logro) => logro.id),
  );
  const porId = new Map(vitrina.map((entrada) => [entrada.id, entrada]));
  assert.deepEqual(porId.get('primera_victoria')?.avance, {
    actual: 1,
    meta: 1,
    texto: 'Victoria lograda',
  });
  assert.equal(porId.get('primera_victoria')?.conseguido, true);
  assert.deepEqual(porId.get('racha_tres')?.avance, {
    actual: 3,
    meta: 3,
    texto: '3 de 3 victorias seguidas',
  });
  assert.deepEqual(porId.get('victoria_facil')?.avance, {
    actual: 1,
    meta: 1,
    texto: 'Mejor victoria: difícil',
  });
  assert.deepEqual(porId.get('victoria_dificil')?.avance, {
    actual: 1,
    meta: 1,
    texto: 'Mejor victoria: difícil',
  });
  assert.equal(porId.get('victoria_experto')?.conseguido, false);
  assert.deepEqual(porId.get('victoria_experto')?.avance, {
    actual: 0,
    meta: 1,
    texto: 'Mejor victoria: difícil',
  });
  assert.deepEqual(porId.get('victoria_sin_ayudas')?.avance, {
    actual: 1,
    meta: 1,
    texto: 'Victoria sin ayudas lograda',
  });
  assert.equal(porId.get('diez_partidas')?.conseguido, false);
  assert.deepEqual(porId.get('diez_partidas')?.avance, {
    actual: 7,
    meta: 10,
    texto: '7 de 10 partidas',
  });
  assert.deepEqual(porId.get('serie_ganada')?.avance, {
    actual: 1,
    meta: 1,
    texto: 'Serie ganada',
  });

  const bloqueadas = vitrinaLogros({}, 'B', []);
  assert.equal(bloqueadas.length, 8);
  assert.equal(
    bloqueadas.every((entrada) => !entrada.conseguido),
    true,
  );
  assert.deepEqual(bloqueadas[0]?.avance, {
    actual: 0,
    meta: 1,
    texto: 'Sin victorias todavía',
  });
  assert.deepEqual(bloqueadas[1]?.avance, {
    actual: 0,
    meta: 3,
    texto: '0 de 3 victorias seguidas',
  });
  assert.deepEqual(bloqueadas[6]?.avance, {
    actual: 0,
    meta: 10,
    texto: '0 de 10 partidas',
  });
});

test('LOGROS: nombres y descripciones aprobados sin cambiar identificadores', () => {
  const esperados: readonly (readonly [string, string, string])[] = [
    ['primera_victoria', 'Primer lauro', 'Gana una partida terminada.'],
    ['racha_tres', 'Tres lauros seguidos', 'Encadena tres victorias consecutivas.'],
    ['victoria_facil', 'Rival domado', 'Gana en nivel fácil o superior.'],
    ['victoria_dificil', 'Cabeza fría', 'Gana en nivel difícil o superior.'],
    ['victoria_experto', 'Corona del Magnífico', 'Gana en nivel experto.'],
    ['victoria_sin_ayudas', 'A pulso', 'Gana sin sugerencias, avisos ni deshaceres.'],
    ['diez_partidas', 'Veterano del tablero', 'Termina diez partidas.'],
    ['serie_ganada', 'Serie ganada', 'Gana una serie al mejor de tres.'],
  ];
  assert.deepEqual(
    LOGROS.map((logro) => [logro.id, logro.nombre, logro.descripcion]),
    esperados,
  );
});
