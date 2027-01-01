import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PERSONAJE_PREDETERMINADO, crearPartida } from '../dominio/partida.ts';
import type { Partida } from '../dominio/partida.ts';
import { createPosition, initialPosition } from '../motor/reversi.ts';
import type { Board, Cell, Color, Position } from '../motor/reversi.ts';
import { avisoDePosicion } from './ayudas.ts';

function tableroDesdeTexto(filas: readonly string[]): Board {
  const celdas: Cell[] = [];
  for (const fila of filas) {
    assert.equal(fila.length, 8, `fila inválida: ${fila}`);
    for (const simbolo of fila) {
      celdas.push(simbolo === 'X' ? 'black' : simbolo === 'O' ? 'white' : null);
    }
  }
  assert.equal(celdas.length, 64, 'tablero incompleto');
  return celdas;
}

function partidaConTablero(
  filas: readonly string[],
  opciones: {
    readonly color?: 'negras' | 'blancas';
    readonly turno?: Color;
    readonly id?: string;
  } = {},
): Partida {
  const posicion = createPosition(tableroDesdeTexto(filas), opciones.turno ?? 'black');
  return crearPartida({
    id: opciones.id ?? 'partida-aviso',
    modo: 'clasica',
    nivel: 'normal',
    color: opciones.color ?? 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    posicionInicial: posicion,
    azar: () => 0,
  });
}

function partidaConPosicion(
  posicion: Position,
  opciones: { readonly color?: 'negras' | 'blancas'; readonly id?: string } = {},
): Partida {
  return crearPartida({
    id: opciones.id ?? 'partida-aviso',
    modo: 'clasica',
    nivel: 'normal',
    color: opciones.color ?? 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    posicionInicial: posicion,
    azar: () => 0,
  });
}

const TABLERO_PASE_MAS_VOLTEOS = [
  'OXOOXOOX',
  'XX.XO.OX',
  'OXOOOOOX',
  'XOOXXXOX',
  'XXXXXOXO',
  'OXOXXOOO',
  'XXOXXXOX',
  'OXOXXXOO',
] as const;

const TABLERO_PASE_EMPATE = [
  'OO.OXOXX',
  'OXOOXOOO',
  'XXOOXXOO',
  'XXOXXOXX',
  'OOXXXOXX',
  '.OXOXXXO',
  'XOXOXXOO',
  'XXOOXOOO',
] as const;

const TABLERO_REMONTADA_DETRAS = [
  '....O.XO',
  'X....X..',
  '..OXO...',
  '........',
  '.XO.X...',
  'X.......',
  'O......O',
  '..O..OOX',
] as const;

const TABLERO_FINAL_PROXIMO = [
  'OXX.OOXO',
  'XX..OOXX',
  'XXOXOXXX',
  '..OXXXO.',
  'XXXOOXOX',
  'OXXOOXXO',
  'OXXOOOOX',
  'XOOOXOOO',
] as const;

const TABLERO_JUGADAS = [
  '........',
  '..X.....',
  '...OXX..',
  '.X......',
  '...X...X',
  '.O...O..',
  '........',
  '.OX.....',
] as const;

test('avisoDePosicion: pase-rival elige la jugada que más fichas voltea', () => {
  const partida = partidaConTablero(TABLERO_PASE_MAS_VOLTEOS);
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'pase-rival',
    mensaje: 'Con f2 el rival se queda sin jugada y pasa el turno.',
    casilla: 'f2',
  });
});

test('avisoDePosicion: pase-rival desempata por la primera casilla en orden alfabético', () => {
  const partida = partidaConTablero(TABLERO_PASE_EMPATE);
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'pase-rival',
    mensaje: 'Con a6 el rival se queda sin jugada y pasa el turno.',
    casilla: 'a6',
  });
});

test('avisoDePosicion: remontada desde empate desempata por orden alfabético', () => {
  const partida = partidaConPosicion(initialPosition());
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'remontada',
    mensaje: 'Con c4 pasas a liderar el marcador.',
    casilla: 'c4',
  });
});

test('avisoDePosicion: remontada por detrás elige la jugada con más fichas propias', () => {
  const partida = partidaConTablero(TABLERO_REMONTADA_DETRAS);
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'remontada',
    mensaje: 'Con e8 pasas a liderar el marcador.',
    casilla: 'e8',
  });
});

test('avisoDePosicion: final-próximo con seis casillas libres o menos', () => {
  const partida = partidaConTablero(TABLERO_FINAL_PROXIMO);
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'final-proximo',
    mensaje: 'El final está próximo: quedan 6 casillas libres.',
  });
  assert.notEqual(aviso, null);
  if (aviso !== null) assert.equal('casilla' in aviso, false);
});

test('avisoDePosicion: jugadas legales en orden alfabético', () => {
  const partida = partidaConTablero(TABLERO_JUGADAS);
  const aviso = avisoDePosicion(partida);
  assert.deepEqual(aviso, {
    tipo: 'jugadas',
    mensaje: 'Tienes 3 jugadas legales: a8, c3, e4',
  });
  assert.notEqual(aviso, null);
  if (aviso !== null) assert.equal('casilla' in aviso, false);
});

test('avisoDePosicion: null si la partida terminó o no es turno humano', () => {
  const lleno = Array.from({ length: 64 }, (_, indice): Cell =>
    indice % 2 === 0 ? 'black' : 'white',
  );
  const terminada = partidaConPosicion(createPosition(lleno, 'black'));
  assert.equal(terminada.posicion.over, true);
  assert.equal(avisoDePosicion(terminada), null);

  const turnoMaquina = partidaConPosicion(createPosition(initialPosition().board, 'white'));
  assert.equal(turnoMaquina.posicion.over, false);
  assert.equal(avisoDePosicion(turnoMaquina), null);
});

test('avisoDePosicion: no modifica la partida ni registra el contador de avisos', () => {
  const partida = partidaConPosicion(initialPosition());
  const copia = partidaConPosicion(initialPosition());
  const aviso = avisoDePosicion(partida);
  assert.notEqual(aviso, null);
  assert.deepEqual(partida, copia);
  assert.equal(partida.ayudas.avisos, 0);
});
