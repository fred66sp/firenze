import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Board,
  type Cell,
  createPosition,
  initialPosition,
  legalMoves,
  type Position,
  parseSquare,
  play,
  score,
} from "../motor/reversi.ts";
import { playHumanTurn } from "./duel.ts";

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

test("Apertura: negras juega c4, blancas responden c3 y el turno vuelve a negras", () => {
  const start = initialPosition();
  const result = playHumanTurn(start, "c4");

  assert.deepEqual(result.passes, []);
  assert.notEqual(result.position, start);
  assert.equal(result.position.turn, "black");
  assert.equal(result.position.over, false);
  assert.equal(result.position.board[square("c3")], "white");
  assert.equal(result.position.board[square("c4")], "black");
  assert.equal(result.position.board[square("d4")], "white");
  assert.equal(result.position.board[square("d5")], "black");
  assert.equal(result.position.board[square("e4")], "black");
  assert.equal(result.position.board[square("e5")], "white");
});

test("Entradas ilegales, fuera de turno o final: posición idéntica y sin pases", () => {
  const start = initialPosition();
  const before = [...start.board];

  for (const move of ["z9", "d4", "a1"]) {
    const result = playHumanTurn(start, move);
    assert.equal(result.position, start, move);
    assert.deepEqual(result.passes, [], move);
  }

  const whiteTurn = createPosition(start.board, "white");
  const whiteMove = legalMoves(whiteTurn)[0];
  assert.notEqual(whiteMove, undefined);
  if (whiteMove !== undefined) {
    const result = playHumanTurn(whiteTurn, whiteMove);
    assert.equal(result.position, whiteTurn);
    assert.deepEqual(result.passes, []);
  }

  const finished = createPosition(Array<Cell>(64).fill("black"), "black");
  const finishedResult = playHumanTurn(finished, "a1");
  assert.equal(finishedResult.position, finished);
  assert.deepEqual(finishedResult.passes, []);
  assert.deepEqual([...start.board], before);
});

test("Pase de blancas tras jugada humana: se informa y negras repite turno", () => {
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
  const expected = play(position, "h4");
  assert.equal(expected.ok, true);
  if (!expected.ok) return;

  const result = playHumanTurn(position, "h4");
  assert.deepEqual(result.passes, ["white"]);
  assert.equal(result.position.turn, "black");
  assert.equal(result.position.over, false);
  assert.deepEqual(result.position.board, expected.position.board);
});

test("Pase humano con repetición de blancas: negras pasa y blancas juega dos veces", () => {
  let position: Position = initialPosition();
  for (const move of ["d3", "f5", "d1"]) {
    const step = playHumanTurn(position, move);
    assert.deepEqual(step.passes, [], move);
    assert.equal(step.position.turn, "black", move);
    position = step.position;
  }

  const result = playHumanTurn(position, "b2");
  assert.deepEqual(result.passes, ["black"]);
  assert.equal(result.position.turn, "black");
  assert.equal(result.position.over, false);
  // Tras b2 blancas juega c1, negras pasa y blancas repite con a3.
  assert.equal(result.position.board[square("c1")], "white");
  assert.equal(result.position.board[square("b2")], "white");
  assert.equal(result.position.board[square("a3")], "white");
});

test("Final de partida: jugada humana que cierra el duelo no informa pase", () => {
  const position = createPosition(boardWith(["c1"], ["b1"]), "black");
  const result = playHumanTurn(position, "a1");

  assert.deepEqual(result.passes, []);
  assert.equal(result.position.over, true);
  assert.deepEqual(legalMoves(result.position), []);
  assert.deepEqual(score(result.position), { black: 3, white: 0, winner: "black" });
});

test("Duelo completo determinista: todas las jugadas legales hasta el marcador final", () => {
  const playGame = () => {
    let position: Position = initialPosition();
    const passes: string[] = [];
    let turns = 0;
    const seen = new Set<string>();

    while (!position.over) {
      assert.equal(position.turn, "black");
      const move = legalMoves(position)[0];
      assert.notEqual(move, undefined, "posición abierta sin jugadas legales");
      if (move === undefined) break;
      const key = `${position.board.join("")}:${move}`;
      assert.equal(seen.has(key), false, "el duelo no debe repetir estado");
      seen.add(key);

      const result = playHumanTurn(position, move);
      assert.ok(result.position !== position, "jugada válida debe avanzar");
      passes.push(...result.passes);
      position = result.position;
      turns += 1;
      assert.ok(turns <= 60, "el duelo no debe superar 60 turnos humanos");
    }

    return { position, passes, turns };
  };

  const first = playGame();
  const second = playGame();
  assert.equal(first.position.over, true);
  assert.deepEqual(legalMoves(first.position), []);
  assert.ok(first.turns > 0);
  assert.ok(first.passes.every((color) => color === "black" || color === "white"));
  assert.deepEqual(first.position.board, second.position.board);
  assert.equal(first.position.turn, second.position.turn);
  assert.deepEqual(first.passes, second.passes);
  const finalScore = score(first.position);
  assert.ok(finalScore.winner === "black" || finalScore.winner === "white" || finalScore.winner === "draw");
  assert.equal(
    finalScore.black + finalScore.white,
    64 - first.position.board.filter((cell) => cell === null).length,
  );
});
