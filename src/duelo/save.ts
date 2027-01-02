import { CLAVE_DUELO_LEGADO } from "../identidad.ts";
import type { Cell, Color, Position } from "../motor/reversi.ts";
import { createPosition, initialPosition, legalMoves } from "../motor/reversi.ts";

export const SAVE_KEY = CLAVE_DUELO_LEGADO;
export const SAVE_VERSION = 1;

const CELL_COUNT = 64;
const openingBoard = initialPosition().board;

export interface DuelStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type RestoreResult =
  | { readonly status: "restored"; readonly position: Position }
  | { readonly status: "empty" }
  | { readonly status: "invalid" }
  | { readonly status: "incompatible" }
  | { readonly status: "unavailable" };

interface StoredDuelV1 {
  readonly version: typeof SAVE_VERSION;
  readonly board: readonly Cell[];
  readonly turn: Color;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function browserStorage(): DuelStorage | null {
  try {
    if (typeof window === "undefined") return null;
    const storage = window.localStorage;
    return {
      getItem(key: string): string | null {
        return storage.getItem(key);
      },
      setItem(key: string, value: string): void {
        storage.setItem(key, value);
      },
    };
  } catch {
    return null;
  }
}

function parseStoredDuel(parsed: unknown): RestoreResult {
  if (!isRecord(parsed)) return { status: "invalid" };

  const version = parsed["version"];
  if (typeof version !== "number" || !Number.isInteger(version)) {
    return { status: "invalid" };
  }
  if (version !== SAVE_VERSION) return { status: "incompatible" };

  const rawBoard = parsed["board"];
  if (!Array.isArray(rawBoard) || rawBoard.length !== CELL_COUNT) {
    return { status: "invalid" };
  }
  const board: Cell[] = [];
  for (let index = 0; index < rawBoard.length; index += 1) {
    const cell: unknown = rawBoard[index];
    if (cell !== null && cell !== "black" && cell !== "white") {
      return { status: "invalid" };
    }
    board.push(cell);
  }

  // Las fichas de apertura pueden cambiar de color, pero sus casillas nunca se vacían.
  if (openingBoard.some((cell, index) => cell !== null && board[index] === null)) {
    return { status: "invalid" };
  }

  const turn = parsed["turn"];
  if (turn !== "black" && turn !== "white") return { status: "invalid" };

  let position: Position;
  try {
    position = createPosition(board, turn);
  } catch {
    return { status: "invalid" };
  }

  if (!position.over) {
    if (position.turn !== "black" || legalMoves(position).length === 0) {
      return { status: "invalid" };
    }
  }

  return { status: "restored", position };
}

/** Lee el único slot de Firenze sin escribir ni borrar nada. */
export function restoreDuel(storage: DuelStorage | null): RestoreResult {
  if (storage === null) return { status: "unavailable" };

  let raw: string | null;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return { status: "unavailable" };
  }
  if (raw === null) return { status: "empty" };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "invalid" };
  }
  return parseStoredDuel(parsed);
}

/** Escribe solo la posición estable en el slot propio de Firenze. */
export function saveDuel(storage: DuelStorage | null, position: Position): boolean {
  if (storage === null) return false;
  const payload: StoredDuelV1 = {
    version: SAVE_VERSION,
    board: [...position.board],
    turn: position.turn,
  };
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}
