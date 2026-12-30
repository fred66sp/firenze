<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { playHumanTurn } from '../duelo/duel.ts';
import { browserStorage, restoreDuel, saveDuel } from '../duelo/save.ts';
import { initialPosition, legalMoves, score, squareName } from '../motor/reversi.ts';
import type { Color, Position, Score, Square } from '../motor/reversi.ts';

const ROW_INDICES = Array.from({ length: 8 }, (_, index) => index);
const COL_INDICES = Array.from({ length: 8 }, (_, index) => index);
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

const SQUARES: readonly Square[] = Array.from({ length: 64 }, (_, index) => {
  const name = squareName(index);
  if (name === null) throw new RangeError(`Casilla fuera del tablero: ${index}`);
  return name;
});

const PASS_TEXT: Record<Color, string> = {
  white: 'Las blancas pasan: no tienen jugada legal. Sigues jugando negras.',
  black: 'Las negras pasan: no tienen jugada legal. Las blancas vuelven a jugar.',
};

const storage = browserStorage();
const restored = restoreDuel(storage);
const saveEnabled = restored.status !== 'incompatible' && restored.status !== 'unavailable';

const position = ref<Position>(
  restored.status === 'restored' ? restored.position : initialPosition(),
);
const passes = ref<readonly Color[]>([]);
const illegalNotice = ref<string | null>(null);
const saveNotice = ref<string | null>(
  restored.status === 'incompatible'
    ? 'La partida guardada usa una versión no admitida; no se sobrescribirá ni se guardará esta.'
    : restored.status === 'unavailable'
      ? 'No se puede guardar la partida en este navegador.'
      : null,
);
const focusIndex = ref(0);
const boardRef = ref<HTMLElement | null>(null);

const legalSet = computed(() => new Set(legalMoves(position.value)));
const finalScore = computed(() => score(position.value));
const passMessages = computed(() => passes.value.map((color) => PASS_TEXT[color]));

function outcomeText(winner: Score['winner']): string {
  switch (winner) {
    case 'black':
      return 'Ganan las negras.';
    case 'white':
      return 'Ganan las blancas.';
    case 'draw':
      return 'Empate.';
    default: {
      const exhaustive: never = winner;
      return exhaustive;
    }
  }
}

const statusText = computed<string>(() => {
  const current = position.value;
  if (current.over) {
    const result = finalScore.value;
    return `${outcomeText(result.winner)} Marcador final: negras ${result.black}, blancas ${result.white}.`;
  }
  return current.turn === 'black'
    ? 'Tu turno: juegas negras.'
    : 'Turno de las blancas.';
});

function cellAt(index: number): Color | null {
  return position.value.board[index] ?? null;
}

function isLegal(index: number): boolean {
  const square = SQUARES[index];
  return square !== undefined && !position.value.over && legalSet.value.has(square);
}

function squareLabel(index: number): string {
  const square = SQUARES[index];
  if (square === undefined) return '';
  const cell = cellAt(index);
  if (cell === 'black') return `${square}, ficha negra`;
  if (cell === 'white') return `${square}, ficha blanca`;
  return isLegal(index) ? `${square}, vacía, jugada legal` : `${square}, vacía, no legal`;
}

function cellClass(index: number): Record<string, boolean> {
  const cell = cellAt(index);
  return {
    'cell--legal': isLegal(index),
    'cell--black': cell === 'black',
    'cell--white': cell === 'white',
  };
}

function playAt(index: number): void {
  const square = SQUARES[index];
  if (square === undefined) return;
  if (position.value.over) {
    illegalNotice.value = 'La partida ha terminado. Pulsa «Jugar de nuevo» para repetir.';
    return;
  }
  const result = playHumanTurn(position.value, square);
  if (result.position === position.value) {
    illegalNotice.value = `Jugada no legal en ${square}.`;
    return;
  }
  position.value = result.position;
  passes.value = result.passes;
  illegalNotice.value = null;
  persist(result.position);
}

function persist(next: Position): void {
  if (!saveEnabled) return;
  if (saveDuel(storage, next)) {
    saveNotice.value = null;
  } else {
    saveNotice.value = 'No se pudo guardar la partida en este navegador.';
  }
}

function focusCell(index: number): void {
  const target = Math.min(63, Math.max(0, index));
  focusIndex.value = target;
  boardRef.value?.querySelector<HTMLButtonElement>(`[data-index="${target}"]`)?.focus();
}

function onCellFocus(index: number): void {
  focusIndex.value = index;
}

function onBoardKeydown(event: KeyboardEvent): void {
  let row = Math.floor(focusIndex.value / 8);
  let col = focusIndex.value % 8;
  switch (event.key) {
    case 'ArrowLeft':
      col = Math.max(0, col - 1);
      break;
    case 'ArrowRight':
      col = Math.min(7, col + 1);
      break;
    case 'ArrowUp':
      row = Math.max(0, row - 1);
      break;
    case 'ArrowDown':
      row = Math.min(7, row + 1);
      break;
    case 'Home':
      col = 0;
      break;
    case 'End':
      col = 7;
      break;
    default:
      return;
  }
  event.preventDefault();
  focusCell(row * 8 + col);
}

async function restart(): Promise<void> {
  position.value = initialPosition();
  passes.value = [];
  illegalNotice.value = null;
  persist(position.value);
  await nextTick();
  focusCell(0);
}
</script>

<template>
  <main class="app">
    <header class="header">
      <h1>Firenze · Reversi 8×8</h1>
      <p class="meta">Modalidad: Reversi 8×8 · Nivel: Rival básico · Juegas negras</p>
    </header>

    <section class="panel" aria-label="Marcador y estado">
      <p class="score">
        <span>Negras <strong class="number">{{ finalScore.black }}</strong></span>
        <span aria-hidden="true">·</span>
        <span>Blancas <strong class="number">{{ finalScore.white }}</strong></span>
      </p>
      <div class="status" role="status" aria-live="polite" aria-atomic="true">
        <p class="turn">{{ statusText }}</p>
        <ul v-if="passMessages.length > 0" class="passes">
          <li v-for="(message, index) in passMessages" :key="index">{{ message }}</li>
        </ul>
        <p v-if="illegalNotice" class="notice">{{ illegalNotice }}</p>
        <p v-if="saveNotice" class="notice">{{ saveNotice }}</p>
      </div>
      <button v-if="position.over" type="button" class="restart" @click="restart">
        Jugar de nuevo
      </button>
    </section>

    <section class="board-area" aria-label="Tablero">
      <div class="files" aria-hidden="true">
        <span v-for="file in FILES" :key="file">{{ file }}</span>
      </div>
      <div class="ranks" aria-hidden="true">
        <span v-for="rank in RANKS" :key="rank">{{ rank }}</span>
      </div>
      <div
        ref="boardRef"
        class="board"
        role="grid"
        aria-label="Tablero de Reversi, juegas negras"
        @keydown="onBoardKeydown"
      >
        <div
          v-for="rowIndex in ROW_INDICES"
          :key="rowIndex"
          class="board-row"
          role="row"
        >
          <button
            v-for="colIndex in COL_INDICES"
            :key="colIndex"
            type="button"
            role="gridcell"
            class="cell"
            :class="cellClass(rowIndex * 8 + colIndex)"
            :data-index="rowIndex * 8 + colIndex"
            :tabindex="focusIndex === rowIndex * 8 + colIndex ? 0 : -1"
            :aria-label="squareLabel(rowIndex * 8 + colIndex)"
            :aria-disabled="isLegal(rowIndex * 8 + colIndex) ? undefined : 'true'"
            @focus="onCellFocus(rowIndex * 8 + colIndex)"
            @click="playAt(rowIndex * 8 + colIndex)"
          >
            <span
              v-if="cellAt(rowIndex * 8 + colIndex) !== null"
              class="piece"
              :class="cellAt(rowIndex * 8 + colIndex) === 'black' ? 'piece--black' : 'piece--white'"
              aria-hidden="true"
            >
              {{ cellAt(rowIndex * 8 + colIndex) === 'black' ? 'N' : 'B' }}
            </span>
            <span
              v-else-if="isLegal(rowIndex * 8 + colIndex)"
              class="legal-mark"
              aria-hidden="true"
            ></span>
          </button>
        </div>
      </div>
    </section>

    <p class="help">
      Coloca una ficha en las casillas marcadas. Con teclado: flechas para moverte por el
      tablero e Intro para jugar. Las blancas responden al instante.
    </p>
  </main>
</template>
