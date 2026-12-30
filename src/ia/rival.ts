import { legalMoves, legalMovesFor, play } from '../motor/reversi.ts';
import type { Color, Position, Square } from '../motor/reversi.ts';

const CORNERS: ReadonlySet<Square> = new Set(['a1', 'h1', 'a8', 'h8']);

const other = (color: Color): Color => (color === 'black' ? 'white' : 'black');

/** Elige una jugada legal: esquina primero, luego menor movilidad rival y orden estable del motor. */
export function chooseMove(position: Position): Square | null {
  const moves = legalMoves(position);
  if (moves.length === 0) return null;

  const rival = other(position.turn);
  let best: Square | null = null;
  let bestCorner = false;
  let bestMobility = Number.POSITIVE_INFINITY;

  for (const move of moves) {
    const outcome = play(position, move);
    if (!outcome.ok) continue;
    const corner = CORNERS.has(move);
    const mobility = legalMovesFor(outcome.position.board, rival).length;
    const better =
      best === null ||
      (corner && !bestCorner) ||
      (corner === bestCorner && mobility < bestMobility);
    if (better) {
      best = move;
      bestCorner = corner;
      bestMobility = mobility;
    }
  }

  return best;
}
