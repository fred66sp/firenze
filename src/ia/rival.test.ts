import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Board,
  type Cell,
  type Color,
  createPosition,
  initialPosition,
  legalMoves,
  legalMovesFor,
  type Position,
  parseSquare,
  play,
} from "../motor/reversi.ts";
import { chooseMove } from "./rival.ts";

function square(name: string): number {
  const index = parseSquare(name);
  assert.notEqual(index, null, `casilla inválida: ${name}`);
  if (index === null) throw new Error(`casilla inválida: ${name}`);
  return index;
}

function boardWith(black: readonly string[], white: readonly string[]): Board {
  const board = Array<Cell>(64).fill(null);
  for (const name of black) board[square(name)] = "black";
  for (const name of white) board[square(name)] = "white";
  return board;
}

function snapshot(position: Position): { board: Board; turn: Color; over: boolean } {
  return { board: [...position.board], turn: position.turn, over: position.over };
}

test("Estrategia: prioriza tomar esquina aunque deje más movilidad rival", () => {
  const position = createPosition(
    boardWith(
      ["a1", "f1", "d3", "h4", "a5", "f5", "g5", "g6", "h6", "f7", "h7", "a8"],
      ["g1", "b4", "b5", "c5", "d6", "e6", "g7"],
    ),
    "black",
  );
  const moves = legalMoves(position);
  assert.ok(moves.includes("h1"));
  const otherMobilities = moves
    .filter((move) => move !== "h1")
    .map((move) => {
      const outcome = play(position, move);
      assert.equal(outcome.ok, true);
      return outcome.ok ? legalMovesFor(outcome.position.board, "white").length : -1;
    });
  const corner = play(position, "h1");
  assert.equal(corner.ok, true);
  if (corner.ok) {
    assert.ok(legalMovesFor(corner.position.board, "white").length > Math.min(...otherMobilities));
  }
  assert.equal(chooseMove(position), "h1");
});

test("Estrategia: sin esquina elige la jugada que minimiza la movilidad rival", () => {
  const position = createPosition(
    boardWith(
      ["f1", "f2", "h3", "a4", "d4", "a5", "f5", "g5", "f6", "h6", "c7", "a8", "b8", "g8", "h8"],
      ["a1", "h4", "c5", "h7", "c8"],
    ),
    "black",
  );
  const moves = legalMoves(position);
  assert.ok(moves.length > 1);
  const mobilities = moves.map((move) => {
    const outcome = play(position, move);
    assert.equal(outcome.ok, true);
    return outcome.ok ? legalMovesFor(outcome.position.board, "white").length : -1;
  });
  const bestMobility = Math.min(...mobilities);
  assert.equal(moves.filter((_, index) => mobilities[index] === bestMobility).length, 1);
  assert.equal(chooseMove(position), "h5");
});

test("Estrategia: empate de prioridad respeta el orden estable del motor", () => {
  const position = initialPosition();
  const moves = legalMoves(position);
  const mobilities = moves.map((move) => {
    const outcome = play(position, move);
    assert.equal(outcome.ok, true);
    return outcome.ok ? legalMovesFor(outcome.position.board, "white").length : -1;
  });
  assert.equal(new Set(mobilities).size, 1);
  assert.equal(chooseMove(position), moves[0]);
});

test("Pase: puntúa movilidad del rival por color, no por el turno resultante", () => {
  const position = createPosition(
    boardWith(
      [
        "b1",
        "c1",
        "d1",
        "e1",
        "f1",
        "g1",
        "h1",
        "a2",
        "b2",
        "c2",
        "d2",
        "e2",
        "f2",
        "g2",
        "h2",
        "a3",
        "b3",
        "c3",
        "d3",
        "e3",
        "f3",
        "g3",
        "h3",
        "a4",
        "b4",
        "c4",
        "d4",
        "e4",
        "f4",
        "g4",
        "a5",
        "b5",
        "c5",
        "d5",
        "e5",
        "a6",
        "b6",
        "c6",
        "d6",
        "g6",
        "h6",
        "a7",
        "b7",
        "d7",
        "e7",
        "f7",
        "g7",
        "h7",
        "a8",
        "b8",
        "c8",
        "d8",
        "e8",
        "f8",
        "g8",
        "h8",
      ],
      ["g5", "h5", "e6", "c7"],
    ),
    "black",
  );
  assert.deepEqual(legalMovesFor(position.board, "white"), []);

  const moves = legalMoves(position);
  assert.deepEqual(moves, ["h4", "f5", "f6"]);
  for (const move of moves) {
    const outcome = play(position, move);
    assert.equal(outcome.ok, true);
    if (!outcome.ok) continue;
    assert.equal(outcome.position.turn, "black");
    assert.deepEqual(legalMovesFor(outcome.position.board, "white"), []);
  }
  const afterH4 = play(position, "h4");
  const afterF5 = play(position, "f5");
  assert.equal(afterH4.ok && afterF5.ok, true);
  if (afterH4.ok && afterF5.ok) {
    assert.equal(legalMovesFor(afterH4.position.board, "black").length, 2);
    assert.equal(legalMovesFor(afterF5.position.board, "black").length, 1);
  }
  assert.equal(chooseMove(position), "h4");
});

test("Final o sin jugadas legales: no propone jugada", () => {
  const board = Array<Cell>(64).fill(null);
  for (let index = 0; index < 64; index += 1) {
    const row = Math.floor(index / 8);
    const col = index % 8;
    board[index] = (row + col) % 2 === 0 ? "black" : "white";
  }
  const over = createPosition(board, "black");
  assert.equal(over.over, true);
  assert.equal(chooseMove(over), null);

  const mustPass = createPosition(boardWith(["g2"], ["g1", "h2"]), "black");
  assert.equal(mustPass.over, false);
  assert.deepEqual(legalMoves(mustPass), []);
  assert.equal(chooseMove(mustPass), null);
});

test("Determinismo e inmutabilidad: misma decisión sin mutar la posición", () => {
  const position = initialPosition();
  const before = snapshot(position);
  const first = chooseMove(position);
  const second = chooseMove(position);
  assert.equal(first, "d3");
  assert.equal(second, first);
  assert.deepEqual(snapshot(position), before);
  assert.equal(position.turn, before.turn);
  assert.equal(position.over, before.over);
  assert.equal(Object.isFrozen(position.board), true);
});

test("Partida completa sin navegador: cada jugada del rival es legal hasta el final", () => {
  let position = initialPosition();
  let plies = 0;

  while (!position.over) {
    const legal = legalMoves(position);
    assert.ok(legal.length > 0, "posición abierta sin jugadas legales");
    const move = chooseMove(position);
    assert.notEqual(move, null, "el rival debe proponer jugada con opciones");
    if (move === null) break;
    assert.ok(legal.includes(move), `jugada no legal: ${move}`);
    const outcome = play(position, move);
    assert.equal(outcome.ok, true, `play rechazó ${move}`);
    if (!outcome.ok) break;
    position = outcome.position;
    plies += 1;
    assert.ok(plies <= 60, "la partida no debe superar 60 jugadas");
  }

  assert.equal(position.over, true);
  assert.deepEqual(legalMoves(position), []);
  assert.equal(chooseMove(position), null);
  assert.ok(plies > 0);
});
