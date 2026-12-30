import { chooseMove } from '../ia/rival.ts';
import { play } from '../motor/reversi.ts';
import type { Color, Position, Square } from '../motor/reversi.ts';

export interface PlayHumanTurnResult {
  readonly position: Position;
  readonly passes: readonly Color[];
}

/** Aplica la jugada negra y resuelve las respuestas blancas hasta devolver el turno a negras o terminar. */
export function playHumanTurn(position: Position, move: Square): PlayHumanTurnResult {
  if (position.over || position.turn !== 'black') {
    return { position, passes: [] };
  }
  const outcome = play(position, move);
  if (!outcome.ok) {
    return { position, passes: [] };
  }

  const passes: Color[] = [];
  let current = outcome.position;
  if (!current.over && current.turn === 'black') {
    passes.push('white');
  }
  while (!current.over && current.turn === 'white') {
    const reply = chooseMove(current);
    if (reply === null) break;
    const next = play(current, reply);
    if (!next.ok) break;
    current = next.position;
    if (!current.over && current.turn === 'white') {
      passes.push('black');
    }
  }
  return { position: current, passes };
}
