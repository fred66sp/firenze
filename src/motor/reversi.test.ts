import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyMove,
  createPosition,
  initialPosition,
  legalMoves,
  parseSquare,
  play,
  score,
  type Board,
  type Cell,
  type Color,
  type Position,
} from './reversi.ts';

function square(name: string): number {
  const index = parseSquare(name);
  assert.notEqual(index, null, `casilla inválida: ${name}`);
  if (index === null) throw new Error(`casilla inválida: ${name}`);
  return index;
}

function emptyBoard(): Cell[] {
  return Array<Cell>(64).fill(null);
}

function boardWith(black: readonly string[], white: readonly string[]): Board {
  const board = emptyBoard();
  for (const name of black) board[square(name)] = 'black';
  for (const name of white) board[square(name)] = 'white';
  return board;
}

function snapshot(position: Position): { board: Board; turn: Color; over: boolean } {
  return { board: [...position.board], turn: position.turn, over: position.over };
}

test('Apertura: solo d3, c4, f5 y e6 son legales y c4 voltea d4', () => {
  const start = initialPosition();
  assert.deepEqual(legalMoves(start), ['d3', 'c4', 'f5', 'e6']);

  const result = play(start, 'c4');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.position.turn, 'white');
  assert.equal(result.position.board[square('d4')], 'black');
  assert.equal(result.position.board[square('c4')], 'black');
  assert.equal(result.position.over, false);
});

test('Ocho direcciones: d4 voltea las ocho blancas', () => {
  const board = boardWith(
    ['b2', 'd2', 'f2', 'b4', 'f4', 'b6', 'd6', 'f6'],
    ['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'd5', 'e5'],
  );
  const position = createPosition(board, 'black');
  const result = play(position, 'd4');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  for (const name of ['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'd5', 'e5', 'd4']) {
    assert.equal(result.position.board[square(name)], 'black', name);
  }
  // Sin blancas sobre el tablero, ningún bando tiene jugada legal.
  assert.equal(result.position.over, true);
  assert.deepEqual(legalMoves(result.position), []);
});

test('Línea interrumpida por vacío: a1 es ilegal y no altera tablero ni turno', () => {
  const position = createPosition(boardWith(['d1'], ['b1']), 'black');
  const before = snapshot(position);

  const result = play(position, 'a1');
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.position.board, before.board);
  assert.equal(result.position.turn, before.turn);
  assert.deepEqual(snapshot(position), before);
});

test('Línea no cerrada en el borde: f2 es ilegal y no altera tablero ni turno', () => {
  const position = createPosition(boardWith(['g2'], ['g1', 'h2']), 'black');
  const before = snapshot(position);

  const result = play(position, 'f2');
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.position.board, before.board);
  assert.equal(result.position.turn, before.turn);
  assert.deepEqual(snapshot(position), before);
});

test('Un hueco o el borde cortan el volteo aunque la partida siga abierta', () => {
  const cases = [
    { black: ['d1', 'f7'], white: ['b1', 'g7'], move: 'a1' },
    { black: ['g2', 'f7'], white: ['g1', 'h2', 'g7'], move: 'f2' },
  ];
  for (const { black, white, move } of cases) {
    const position = createPosition(boardWith(black, white), 'black');
    assert.ok(legalMoves(position).includes('h7'));
    const result = play(position, move);
    assert.deepEqual(result, { ok: false, reason: 'not-legal', position });
    assert.strictEqual(result.position, position);
  }
});

test('Jugada ilegal en partida abierta devuelve not-legal sin cambios', () => {
  const position = initialPosition();
  const before = snapshot(position);
  const result = play(position, 'a1');
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.reason, 'not-legal');
  assert.deepEqual(snapshot(position), before);
});

test('Casilla ocupada: d4 es ilegal y no altera tablero ni turno', () => {
  const position = initialPosition();
  const before = snapshot(position);

  const result = play(position, 'd4');
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.reason, 'occupied');
  assert.deepEqual(result.position.board, before.board);
  assert.equal(result.position.turn, before.turn);
  assert.deepEqual(snapshot(position), before);
});

test('Pase forzado tras jugar: a1 voltea b1, blancas pasan y negras siguen con a8', () => {
  const board = emptyBoard();
  board[square('b1')] = 'white';
  board[square('b8')] = 'white';
  for (let index = 0; index < 64; index += 1) {
    if (board[index] === null && index !== parseSquare('a1') && index !== parseSquare('a8')) {
      board[index] = 'black';
    }
  }
  const position = createPosition(board, 'black');
  const result = play(position, 'a1');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.position.board[square('b1')], 'black');
  assert.equal(result.position.turn, 'black');
  assert.equal(result.position.over, false);
  assert.ok(legalMoves(result.position).includes('a8'));
});

test('Final con huecos: nadie puede jugar, ganan negras 62–1 y a1 no puntúa', () => {
  const board = emptyBoard();
  board[square('c2')] = 'white';
  for (let index = 0; index < 64; index += 1) {
    if (board[index] === null && index !== parseSquare('a1')) {
      board[index] = 'black';
    }
  }
  const position = createPosition(board, 'black');
  assert.equal(position.over, true);
  assert.deepEqual(legalMoves(position), []);
  assert.deepEqual(score(position), { black: 62, white: 1, winner: 'black' });

  const before = snapshot(position);
  const result = play(position, 'a1');
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.reason, 'game-over');
  assert.deepEqual(result.position.board, before.board);
  assert.equal(result.position.turn, before.turn);
  assert.deepEqual(snapshot(position), before);
});

test('Empate: tablero lleno en damero termina 32–32', () => {
  const board = emptyBoard();
  for (let index = 0; index < 64; index += 1) {
    const row = Math.floor(index / 8);
    const col = index % 8;
    board[index] = (row + col) % 2 === 0 ? 'black' : 'white';
  }
  assert.equal(board[square('a1')], 'black');
  const position = createPosition(board, 'black');
  assert.equal(position.over, true);
  assert.deepEqual(legalMoves(position), []);
  assert.deepEqual(score(position), { black: 32, white: 32, winner: 'draw' });
});

test('Jugada legal no muta la posición de entrada y es determinista', () => {
  const start = initialPosition();
  const before = snapshot(start);
  const first = play(start, 'c4');
  const second = play(start, 'c4');
  assert.deepEqual(snapshot(start), before);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (!first.ok || !second.ok) return;
  assert.deepEqual(first.position, second.position);
  assert.equal(Object.isFrozen(start.board), true);
  assert.equal(Object.isFrozen(first.position.board), true);
});

test('Entradas de jugada mal formadas se rechazan sin alterar tablero ni turno', () => {
  const position = initialPosition();
  const before = snapshot(position);
  for (const move of ['', 'c', 'c40', 'i4', 'c9', 'C4', 'c 4']) {
    const result = play(position, move);
    assert.equal(result.ok, false, move);
    if (result.ok) continue;
    assert.equal(result.reason, 'invalid-move', move);
    assert.deepEqual(snapshot(position), before, move);
  }
});

test('applyMove en la apertura: c4 coloca negra, voltea d4 y pasa a blancas sin pase', () => {
  const start = initialPosition();
  const before = snapshot(start);
  const result = applyMove(start, 'c4');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.placed, 'c4');
  assert.equal(result.color, 'black');
  assert.deepEqual(result.flips, ['d4']);
  assert.equal(result.passed, null);
  assert.equal(result.position.turn, 'white');
  assert.equal(result.position.board[square('c4')], 'black');
  assert.equal(result.position.board[square('d4')], 'black');
  assert.equal(result.position.over, false);
  assert.deepEqual(snapshot(start), before);
  assert.equal(Object.isFrozen(result.position), true);
  assert.equal(Object.isFrozen(result.position.board), true);
  assert.notStrictEqual(result.position, start);
  assert.equal(Object.isFrozen(result.flips), true);
});

test('applyMove devuelve los cuatro motivos de fallo con la misma posición sin mutar', () => {
  const start = initialPosition();
  const startBefore = snapshot(start);
  const invalid = applyMove(start, 'z9');
  assert.deepEqual(invalid, { ok: false, reason: 'invalid-move', position: start });
  assert.strictEqual(invalid.position, start);

  const occupied = applyMove(start, 'd4');
  assert.deepEqual(occupied, { ok: false, reason: 'occupied', position: start });
  assert.strictEqual(occupied.position, start);

  const notLegal = applyMove(start, 'a1');
  assert.deepEqual(notLegal, { ok: false, reason: 'not-legal', position: start });
  assert.strictEqual(notLegal.position, start);
  assert.deepEqual(snapshot(start), startBefore);

  const board = emptyBoard();
  board[square('c2')] = 'white';
  for (let index = 0; index < 64; index += 1) {
    if (board[index] === null && index !== parseSquare('a1')) {
      board[index] = 'black';
    }
  }
  const finished = createPosition(board, 'black');
  const finishedBefore = snapshot(finished);
  const gameOver = applyMove(finished, 'a1');
  assert.deepEqual(gameOver, { ok: false, reason: 'game-over', position: finished });
  assert.strictEqual(gameOver.position, finished);
  assert.deepEqual(snapshot(finished), finishedBefore);
});

test('applyMove registra el pase forzado del rival y mantiene el turno', () => {
  const board = emptyBoard();
  board[square('b1')] = 'white';
  board[square('b8')] = 'white';
  for (let index = 0; index < 64; index += 1) {
    if (board[index] === null && index !== parseSquare('a1') && index !== parseSquare('a8')) {
      board[index] = 'black';
    }
  }
  const position = createPosition(board, 'black');
  const result = applyMove(position, 'a1');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.color, 'black');
  assert.equal(result.placed, 'a1');
  assert.deepEqual(result.flips, ['b1']);
  assert.equal(result.passed, 'white');
  assert.equal(result.position.turn, 'black');
  assert.equal(result.position.over, false);
  assert.equal(result.position.board[square('b1')], 'black');

  const whiteBoard: Cell[] = Array<Cell>(64).fill('white');
  whiteBoard[square('a1')] = null;
  whiteBoard[square('a8')] = null;
  whiteBoard[square('b1')] = 'black';
  whiteBoard[square('b8')] = 'black';
  const whitePosition = createPosition(whiteBoard, 'white');
  const whiteResult = applyMove(whitePosition, 'a1');
  assert.equal(whiteResult.ok, true);
  if (!whiteResult.ok) return;
  assert.equal(whiteResult.color, 'white');
  assert.deepEqual(whiteResult.flips, ['b1']);
  assert.equal(whiteResult.passed, 'black');
  assert.equal(whiteResult.position.turn, 'white');
  assert.equal(whiteResult.position.over, false);
});

test('applyMove que termina la partida marca over, passed null y puntuación', () => {
  const board = boardWith(
    ['b2', 'd2', 'f2', 'b4', 'f4', 'b6', 'd6', 'f6'],
    ['c3', 'd3', 'e3', 'c4', 'e4', 'c5', 'd5', 'e5'],
  );
  const position = createPosition(board, 'black');
  const result = applyMove(position, 'd4');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.placed, 'd4');
  assert.equal(result.color, 'black');
  assert.equal(result.flips.length, 8);
  assert.equal(result.passed, null);
  assert.equal(result.position.over, true);
  assert.deepEqual(score(result.position), { black: 17, white: 0, winner: 'black' });
});

test('play conserva su forma exacta y coincide con applyMove en tablero y turno', () => {
  const start = initialPosition();
  const legal = play(start, 'c4');
  assert.deepEqual(Object.keys(legal).sort(), ['ok', 'position']);
  const detailed = applyMove(start, 'c4');
  assert.equal(legal.ok, true);
  assert.equal(detailed.ok, true);
  if (!legal.ok || !detailed.ok) return;
  assert.deepEqual(legal.position, detailed.position);
  assert.equal(legal.position.turn, detailed.position.turn);

  for (const move of legalMoves(start)) {
    const plain = play(start, move);
    const rich = applyMove(start, move);
    assert.equal(plain.ok, true, move);
    assert.equal(rich.ok, true, move);
    if (!plain.ok || !rich.ok) continue;
    assert.deepEqual(plain.position.board, rich.position.board, move);
    assert.equal(plain.position.turn, rich.position.turn, move);
    assert.equal(plain.position.over, rich.position.over, move);
  }

  const failed = play(start, 'a1');
  assert.deepEqual(Object.keys(failed).sort(), ['ok', 'position', 'reason']);
  assert.deepEqual(failed, { ok: false, reason: 'not-legal', position: start });
});

test('applyMove es determinista y no muta la posición de entrada', () => {
  const start = initialPosition();
  const before = snapshot(start);
  const first = applyMove(start, 'c4');
  const second = applyMove(start, 'c4');
  assert.deepEqual(snapshot(start), before);
  assert.deepEqual(first, second);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (!first.ok || !second.ok) return;
  assert.notStrictEqual(first.position, second.position);
  assert.deepEqual(first.position, second.position);
  assert.equal(Object.isFrozen(first.position.board), true);
  assert.equal(Object.isFrozen(second.position.board), true);
});
