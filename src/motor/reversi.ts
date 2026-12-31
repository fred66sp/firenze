export type Color = 'black' | 'white';
export type Cell = Color | null;
export type Board = readonly Cell[];
export type Square = string;

export interface Position {
  readonly board: Board;
  readonly turn: Color;
  readonly over: boolean;
}

export type MoveFailureReason =
  | 'invalid-move'
  | 'occupied'
  | 'not-legal'
  | 'game-over';

export type PlayOutcome =
  | { readonly ok: true; readonly position: Position }
  | {
      readonly ok: false;
      readonly reason: MoveFailureReason;
      readonly position: Position;
    };

export interface AppliedMove {
  readonly ok: true;
  readonly position: Position;
  readonly placed: Square;
  readonly color: Color;
  readonly flips: readonly Square[];
  readonly passed: Color | null;
}

export type MoveOutcome =
  | AppliedMove
  | {
      readonly ok: false;
      readonly reason: MoveFailureReason;
      readonly position: Position;
    };

export interface Score {
  readonly black: number;
  readonly white: number;
  readonly winner: Color | 'draw';
}

const SIZE = 8;
const CELL_COUNT = SIZE * SIZE;
const COLUMNS = 'abcdefgh';
const ROWS = '12345678';
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

const other = (color: Color): Color => (color === 'black' ? 'white' : 'black');

/** Parses a square name like "c4"; returns null for anything outside a1-h8. */
export function parseSquare(input: string): number | null {
  if (typeof input !== 'string' || input.length !== 2) return null;
  const col = COLUMNS.indexOf(input[0] ?? '');
  const row = ROWS.indexOf(input[1] ?? '');
  if (col < 0 || row < 0) return null;
  return row * SIZE + col;
}

export function squareName(index: number): Square | null {
  if (!Number.isInteger(index) || index < 0 || index >= CELL_COUNT) return null;
  return `${COLUMNS[index % SIZE]}${ROWS[Math.floor(index / SIZE)]}`;
}

function freezePosition(board: Board, turn: Color): Position {
  const frozenBoard = Object.freeze([...board]);
  const over =
    legalMovesFor(frozenBoard, turn).length === 0 &&
    legalMovesFor(frozenBoard, other(turn)).length === 0;
  return Object.freeze({ board: frozenBoard, turn, over });
}

/** Builds an immutable position from a flat 64-cell board (a1..h1, a2..h2, ...). */
export function createPosition(board: readonly Cell[], turn: Color): Position {
  if (board.length !== CELL_COUNT) {
    throw new RangeError(`El tablero debe tener ${CELL_COUNT} casillas`);
  }
  for (const cell of board) {
    if (cell !== null && cell !== 'black' && cell !== 'white') {
      throw new RangeError('Casilla inválida en el tablero');
    }
  }
  return freezePosition(board, turn);
}

export function initialPosition(): Position {
  const board: Cell[] = Array<Cell>(CELL_COUNT).fill(null);
  board[4 + 3 * SIZE] = 'black'; // e4
  board[3 + 4 * SIZE] = 'black'; // d5
  board[3 + 3 * SIZE] = 'white'; // d4
  board[4 + 4 * SIZE] = 'white'; // e5
  return createPosition(board, 'black');
}

function capturedInDirection(
  board: Board,
  start: number,
  color: Color,
  dr: number,
  dc: number,
): number[] {
  const startRow = Math.floor(start / SIZE);
  const startCol = start % SIZE;
  const captured: number[] = [];
  let row = startRow + dr;
  let col = startCol + dc;
  while (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
    const index = row * SIZE + col;
    const cell = board[index] ?? null;
    if (cell === null) return [];
    if (cell === color) return captured;
    captured.push(index);
    row += dr;
    col += dc;
  }
  return [];
}

function flipsFor(
  board: Board,
  index: number,
  color: Color,
): number[] {
  if (board[index] !== null) return [];
  const flips: number[] = [];
  for (const [dr, dc] of DIRECTIONS) {
    flips.push(...capturedInDirection(board, index, color, dr, dc));
  }
  return flips;
}

export function legalMovesFor(board: Board, color: Color): Square[] {
  const moves: Square[] = [];
  for (let index = 0; index < CELL_COUNT; index += 1) {
    if (flipsFor(board, index, color).length > 0) {
      const name = squareName(index);
      if (name !== null) moves.push(name);
    }
  }
  return moves;
}

export function legalMoves(position: Position): Square[] {
  if (position.over) return [];
  return legalMovesFor(position.board, position.turn);
}

export function applyMove(position: Position, move: string): MoveOutcome {
  if (position.over) {
    return { ok: false, reason: 'game-over', position };
  }
  const index = parseSquare(move);
  if (index === null) {
    return { ok: false, reason: 'invalid-move', position };
  }
  if (position.board[index] !== null) {
    return { ok: false, reason: 'occupied', position };
  }
  const flips = flipsFor(position.board, index, position.turn);
  if (flips.length === 0) {
    return { ok: false, reason: 'not-legal', position };
  }

  const color = position.turn;
  const nextBoard = [...position.board];
  nextBoard[index] = color;
  for (const flip of flips) {
    nextBoard[flip] = color;
  }
  const flipNames = Object.freeze(
    flips.map((flip) => squareName(flip)).filter((name): name is Square => name !== null),
  );

  const opponent = other(color);
  let nextTurn: Color = color;
  let passed: Color | null = null;
  if (legalMovesFor(nextBoard, opponent).length > 0) {
    nextTurn = opponent;
  } else if (legalMovesFor(nextBoard, color).length > 0) {
    passed = opponent; // pase automático del rival
  }

  return {
    ok: true,
    position: freezePosition(nextBoard, nextTurn),
    placed: move,
    color,
    flips: flipNames,
    passed,
  };
}

export function play(position: Position, move: string): PlayOutcome {
  const outcome = applyMove(position, move);
  if (!outcome.ok) {
    return { ok: false, reason: outcome.reason, position: outcome.position };
  }
  return { ok: true, position: outcome.position };
}

export function score(position: Position): Score {
  let black = 0;
  let white = 0;
  for (const cell of position.board) {
    if (cell === 'black') black += 1;
    else if (cell === 'white') white += 1;
  }
  const winner: Color | 'draw' = black === white ? 'draw' : black > white ? 'black' : 'white';
  return { black, white, winner };
}
