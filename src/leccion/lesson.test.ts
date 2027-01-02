import assert from "node:assert/strict";
import { test } from "node:test";
import type { Position } from "../motor/reversi.ts";
import { initialPosition, parseSquare } from "../motor/reversi.ts";
import {
  applySequence,
  countFlippedDirections,
  DEMO_STEPS,
  EXERCISE_START,
  EXERCISE_STEPS,
  evaluateExercise,
} from "./lesson.ts";

function square(name: string): number {
  const index = parseSquare(name);
  assert.notEqual(index, null, `casilla inválida: ${name}`);
  if (index === null) throw new Error(`casilla inválida: ${name}`);
  return index;
}

function snapshot(position: Position) {
  return { board: [...position.board], turn: position.turn, over: position.over };
}

test("La demostración aplica d3 desde el inicio y voltea d4", () => {
  assert.deepEqual(
    DEMO_STEPS.map((step) => step.move),
    ["d3"],
  );
  const [step] = DEMO_STEPS;
  assert.ok(step);
  assert.equal(step.color, "black");
  assert.deepEqual(step.flips, ["d4"]);
  assert.equal(step.position.turn, "white");
  assert.equal(step.position.board[square("d3")], "black");
  assert.equal(step.position.board[square("d4")], "black");
});

test("La secuencia del ejercicio es legal y deja jugar a las blancas", () => {
  assert.deepEqual(
    EXERCISE_STEPS.map((step) => step.move),
    ["d3", "c5", "c6"],
  );
  assert.deepEqual(
    EXERCISE_STEPS.map((step) => step.color),
    ["black", "white", "black"],
  );
  assert.equal(EXERCISE_START.turn, "white");
  assert.equal(EXERCISE_START.over, false);
  assert.equal(EXERCISE_START.board[square("c6")], "black");
  assert.equal(EXERCISE_START.board[square("c5")], "white");
});

test("Una secuencia con una jugada ilegal se rechaza sin avanzar", () => {
  assert.throws(() => applySequence(initialPosition(), ["d3", "d3"]), /no legal/);
});

test("e3 cumple el objetivo: voltea d4 y e4 en dos direcciones", () => {
  const before = snapshot(EXERCISE_START);
  const result = evaluateExercise(EXERCISE_START, "e3");
  assert.equal(result.status, "solved");
  if (result.status !== "solved") return;
  assert.equal(result.directions, 2);
  assert.deepEqual([...result.flips].sort(), ["d4", "e4"]);
  assert.equal(result.position.board[square("e3")], "white");
  assert.equal(result.position.board[square("d4")], "white");
  assert.equal(result.position.board[square("e4")], "white");
  assert.deepEqual(snapshot(EXERCISE_START), before);
});

test("c3 y c7 son legales pero insuficientes y dejan intacta la posición inicial", () => {
  const before = snapshot(EXERCISE_START);
  for (const [move, expectedFlips] of [
    ["c3", ["d4"]],
    ["c7", ["c6"]],
  ] as const) {
    const result = evaluateExercise(EXERCISE_START, move);
    assert.equal(result.status, "retry");
    if (result.status !== "retry") return;
    assert.equal(result.directions, 1);
    assert.deepEqual(result.flips, expectedFlips);
    assert.deepEqual(snapshot(result.position), before);
    assert.equal(result.position, EXERCISE_START);
  }
  assert.deepEqual(snapshot(EXERCISE_START), before);
});

test("Una casilla vacía no legal se rechaza sin alterar la posición", () => {
  const before = snapshot(EXERCISE_START);
  const result = evaluateExercise(EXERCISE_START, "b4");
  assert.equal(result.status, "illegal");
  if (result.status !== "illegal") return;
  assert.equal(result.reason, "not-legal");
  assert.deepEqual(snapshot(result.position), before);
  assert.equal(result.position, EXERCISE_START);

  const malformed = evaluateExercise(EXERCISE_START, "z9");
  assert.equal(malformed.status, "illegal");
  if (malformed.status !== "illegal") return;
  assert.equal(malformed.reason, "invalid-move");
});

test("El recuento de direcciones se deriva de los volteos producidos", () => {
  const placed = square("e3");
  assert.equal(countFlippedDirections(placed, [square("d4")]), 1);
  assert.equal(countFlippedDirections(placed, [square("d4"), square("e4")]), 2);
  assert.equal(countFlippedDirections(placed, [square("d4"), square("d5")]), 1);
  assert.equal(countFlippedDirections(placed, []), 0);
});
