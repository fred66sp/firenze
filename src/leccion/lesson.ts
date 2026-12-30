import { initialPosition, parseSquare, play, squareName } from '../motor/reversi.ts';
import type {
  Board,
  Color,
  PlayOutcome,
  Position,
  Square,
} from '../motor/reversi.ts';

export const DEMO_MOVES: readonly Square[] = ['d3'];
export const EXERCISE_MOVES: readonly Square[] = ['d3', 'c5', 'c6'];
export const REQUIRED_DIRECTIONS = 2;

const SIZE = 8;
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

export type InvalidMoveReason = Extract<PlayOutcome, { readonly ok: false }>['reason'];

export interface SequenceStep {
  readonly move: Square;
  readonly color: Color;
  readonly flips: readonly Square[];
  readonly position: Position;
}

export type ExerciseResult =
  | {
      readonly status: 'illegal';
      readonly move: string;
      readonly reason: InvalidMoveReason;
      readonly position: Position;
    }
  | {
      readonly status: 'retry';
      readonly move: Square;
      readonly flips: readonly Square[];
      readonly directions: number;
      readonly position: Position;
    }
  | {
      readonly status: 'solved';
      readonly move: Square;
      readonly flips: readonly Square[];
      readonly directions: number;
      readonly position: Position;
    };

function nameOf(index: number): Square {
  const name = squareName(index);
  if (name === null) throw new RangeError(`Casilla fuera del tablero: ${index}`);
  return name;
}

function flippedIndices(before: Board, after: Board, placed: number): number[] {
  const indices: number[] = [];
  for (let index = 0; index < before.length; index += 1) {
    if (index !== placed && before[index] !== after[index]) indices.push(index);
  }
  return indices;
}

/** Cuenta las direcciones vigilando las casillas que el motor ha volteado. */
export function countFlippedDirections(placed: number, flips: readonly number[]): number {
  const flipped = new Set(flips);
  const startRow = Math.floor(placed / SIZE);
  const startCol = placed % SIZE;
  let directions = 0;
  for (const [dr, dc] of DIRECTIONS) {
    let row = startRow + dr;
    let col = startCol + dc;
    while (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
      if (flipped.has(row * SIZE + col)) {
        directions += 1;
        break;
      }
      row += dr;
      col += dc;
    }
  }
  return directions;
}

/** Aplica la secuencia desde la posición dada y registra cada jugada y sus volteos. */
export function applySequence(start: Position, moves: readonly Square[]): readonly SequenceStep[] {
  const steps: SequenceStep[] = [];
  let current = start;
  for (const move of moves) {
    const placed = parseSquare(move);
    const outcome = play(current, move);
    if (!outcome.ok || placed === null) {
      throw new Error(`Jugada de la lección no legal: ${move}`);
    }
    const flips = flippedIndices(current.board, outcome.position.board, placed).map(nameOf);
    steps.push({
      move,
      color: current.turn,
      flips,
      position: outcome.position,
    });
    current = outcome.position;
  }
  return steps;
}

export const DEMO_STEPS = applySequence(initialPosition(), DEMO_MOVES);
export const DEMO_START: Position = initialPosition();
export const EXERCISE_STEPS = applySequence(initialPosition(), EXERCISE_MOVES);
export const EXERCISE_START: Position = EXERCISE_STEPS.at(-1)?.position ?? initialPosition();

/** Evalúa un intento sobre la posición inicial del ejercicio sin alterarla si falla. */
export function evaluateExercise(start: Position, move: string): ExerciseResult {
  const outcome = play(start, move);
  if (!outcome.ok) {
    return { status: 'illegal', move, reason: outcome.reason, position: start };
  }
  const placed = parseSquare(move);
  if (placed === null) {
    throw new RangeError(`Casilla inválida: ${move}`);
  }
  const indices = flippedIndices(start.board, outcome.position.board, placed);
  const directions = countFlippedDirections(placed, indices);
  const flips = indices.map(nameOf);
  if (directions < REQUIRED_DIRECTIONS) {
    return { status: 'retry', move, flips, directions, position: start };
  }
  return { status: 'solved', move, flips, directions, position: outcome.position };
}
