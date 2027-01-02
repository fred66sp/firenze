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
  score,
} from "../motor/reversi.ts";
import { playHumanTurn } from "./duel.ts";
import { browserStorage, type DuelStorage, restoreDuel, SAVE_KEY, saveDuel } from "./save.ts";

class MemoryStorage implements DuelStorage {
  readonly data = new Map<string, string>();
  readonly writes: string[] = [];

  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.writes.push(key);
    this.data.set(key, value);
  }
}

function boardWith(black: readonly string[], white: readonly string[]): Board {
  const board = Array<Cell>(64).fill(null);
  for (const name of black) {
    const index = parseSquare(name);
    assert.notEqual(index, null, `casilla inválida: ${name}`);
    if (index !== null) board[index] = "black";
  }
  for (const name of white) {
    const index = parseSquare(name);
    assert.notEqual(index, null, `casilla inválida: ${name}`);
    if (index !== null) board[index] = "white";
  }
  return board;
}

test("Round-trip y continuación tras recarga con formato versionado", () => {
  const storage = new MemoryStorage();
  const after = playHumanTurn(initialPosition(), "c4").position;
  assert.equal(saveDuel(storage, after), true);
  assert.deepEqual(storage.writes, [SAVE_KEY]);

  const raw = storage.data.get(SAVE_KEY);
  assert.notEqual(raw, undefined);
  if (raw === undefined) return;
  const parsed: unknown = JSON.parse(raw);
  assert.ok(typeof parsed === "object" && parsed !== null && !Array.isArray(parsed));
  assert.deepEqual(Object.keys(parsed).sort(), ["board", "turn", "version"]);

  const restored = restoreDuel(storage);
  assert.equal(restored.status, "restored");
  if (restored.status !== "restored") return;
  assert.equal(restored.position.turn, "black");
  assert.equal(restored.position.over, false);
  assert.deepEqual(restored.position.board, after.board);

  const move = legalMoves(restored.position)[0];
  assert.notEqual(move, undefined);
  if (move === undefined) return;
  const continued = playHumanTurn(restored.position, move);
  assert.notEqual(continued.position, restored.position);
  assert.equal(continued.position.turn, "black");
  assert.equal(continued.position.over, false);
  assert.equal(saveDuel(storage, continued.position), true);

  const reopened = restoreDuel(storage);
  assert.equal(reopened.status, "restored");
  if (reopened.status !== "restored") return;
  assert.deepEqual(reopened.position.board, continued.position.board);
});

test("Leer dos veces no escribe y conserva el guardado", () => {
  const storage = new MemoryStorage();
  const after = playHumanTurn(initialPosition(), "c4").position;
  assert.equal(saveDuel(storage, after), true);
  const before = storage.data.get(SAVE_KEY);
  storage.writes.length = 0;

  const first = restoreDuel(storage);
  const second = restoreDuel(storage);

  assert.equal(first.status, "restored");
  assert.equal(second.status, "restored");
  assert.deepEqual(storage.writes, []);
  assert.equal(storage.data.get(SAVE_KEY), before);
});

test("Partida terminada: se restaura con resultado derivado y sin escrituras al reabrir", () => {
  const storage = new MemoryStorage();
  const terminal = playHumanTurn(
    createPosition(boardWith(["c1", "d4", "e4", "d5", "e5"], ["b1"]), "black"),
    "a1",
  ).position;
  assert.equal(terminal.over, true);
  assert.equal(saveDuel(storage, terminal), true);
  storage.writes.length = 0;

  const first = restoreDuel(storage);
  const second = restoreDuel(storage);
  assert.equal(first.status, "restored");
  assert.equal(second.status, "restored");
  if (first.status !== "restored" || second.status !== "restored") return;
  assert.equal(first.position.over, true);
  assert.equal(second.position.over, true);
  assert.deepEqual(score(first.position), score(second.position));
  assert.deepEqual(first.position.board, terminal.board);
  assert.deepEqual(storage.writes, []);
});

test("Datos corruptos o incoherentes se rechazan sin escribir ni bloquear", () => {
  const initial = initialPosition();
  const whiteHasMoveOnly = Array<Cell>(64).fill("black");
  whiteHasMoveOnly[parseSquare("a1") ?? 0] = null;
  whiteHasMoveOnly[parseSquare("c1") ?? 0] = "white";

  const badPayloads = [
    "no es json",
    "null",
    "[]",
    JSON.stringify({ version: 1, board: initial.board }),
    JSON.stringify({ version: "1", board: initial.board, turn: "black" }),
    JSON.stringify({ version: 1, board: initial.board.slice(0, 63), turn: "black" }),
    JSON.stringify({
      version: 1,
      board: [...initial.board.slice(0, 63), "red"],
      turn: "black",
    }),
    JSON.stringify({ version: 1, board: initial.board, turn: "blue" }),
    JSON.stringify({ version: 1, board: initial.board, turn: "white" }),
    JSON.stringify({ version: 1, board: whiteHasMoveOnly, turn: "black" }),
    JSON.stringify({ version: 1, board: Array<Cell>(64).fill(null), turn: "black" }),
    JSON.stringify({
      version: 1,
      board: initial.board.map((cell, index) => (index === parseSquare("d4") ? null : cell)),
      turn: "black",
    }),
  ];

  for (const raw of badPayloads) {
    const storage = new MemoryStorage();
    storage.data.set(SAVE_KEY, raw);
    const restored = restoreDuel(storage);
    assert.equal(restored.status, "invalid", raw);
    assert.deepEqual(storage.writes, [], raw);
    assert.equal(storage.data.get(SAVE_KEY), raw, raw);
  }

  const terminal = createPosition(Array<Cell>(64).fill("black"), "white");
  const storage = new MemoryStorage();
  assert.equal(saveDuel(storage, terminal), true);
  const restored = restoreDuel(storage);
  assert.equal(restored.status, "restored");
  if (restored.status !== "restored") return;
  assert.equal(restored.position.over, true);
  assert.equal(restored.position.turn, "white");
});

test("Versión no admitida se detecta y no se sobrescribe al leer", () => {
  for (const version of [0, 2, 99]) {
    const storage = new MemoryStorage();
    const raw = JSON.stringify({ version, board: initialPosition().board, turn: "black" });
    storage.data.set(SAVE_KEY, raw);

    const restored = restoreDuel(storage);
    assert.equal(restored.status, "incompatible", `versión ${version}`);
    assert.deepEqual(storage.writes, [], `versión ${version}`);
    assert.equal(storage.data.get(SAVE_KEY), raw, `versión ${version}`);
  }
});

test("Errores de lectura y escritura se toleran sin lanzar", () => {
  const throwing: DuelStorage = {
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };
  assert.equal(restoreDuel(throwing).status, "unavailable");
  assert.equal(saveDuel(throwing, initialPosition()), false);

  const writeThrows: DuelStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };
  assert.equal(restoreDuel(writeThrows).status, "empty");
  assert.equal(saveDuel(writeThrows, initialPosition()), false);

  assert.equal(restoreDuel(null).status, "unavailable");
  assert.equal(saveDuel(null, initialPosition()), false);
});

test("El getter window.localStorage que lanza no impide obtener almacenamiento", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  try {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        get localStorage(): Storage {
          throw new Error("SecurityError");
        },
      },
    });
    assert.equal(browserStorage(), null);
  } finally {
    if (previous === undefined) Reflect.deleteProperty(globalThis, "window");
    else Object.defineProperty(globalThis, "window", previous);
  }
});

test("Guardar y restaurar solo toca la clave de Firenze y preserva otros juegos", () => {
  const storage = new MemoryStorage();
  storage.data.set("other:game", '{"version":9,"board":"intacto"}');
  const after = playHumanTurn(initialPosition(), "c4").position;
  assert.equal(saveDuel(storage, after), true);

  const restored = restoreDuel(storage);
  assert.equal(restored.status, "restored");
  assert.equal(storage.data.get("other:game"), '{"version":9,"board":"intacto"}');
  assert.deepEqual(storage.writes, [SAVE_KEY]);

  storage.data.set(SAVE_KEY, "{corrupto");
  storage.writes.length = 0;
  assert.equal(restoreDuel(storage).status, "invalid");
  assert.equal(storage.data.get("other:game"), '{"version":9,"board":"intacto"}');
  assert.deepEqual(storage.writes, []);
});

test("Restauración de posición final no contiene over ni resultado guardados", () => {
  const storage = new MemoryStorage();
  const finalPosition: Position = playHumanTurn(
    createPosition(boardWith(["c1"], ["b1"]), "black"),
    "a1",
  ).position;
  assert.equal(saveDuel(storage, finalPosition), true);
  const raw = storage.data.get(SAVE_KEY);
  assert.notEqual(raw, undefined);
  if (raw === undefined) return;
  const parsed: unknown = JSON.parse(raw);
  assert.ok(typeof parsed === "object" && parsed !== null && !Array.isArray(parsed));
  assert.deepEqual(Object.keys(parsed).sort(), ["board", "turn", "version"]);
});
