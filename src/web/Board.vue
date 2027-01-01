<script setup lang="ts">
import { computed, ref } from 'vue';
import { legalMoves, squareName } from '../motor/reversi.ts';
import type { Color, Position, Square } from '../motor/reversi.ts';
import { HUECO_TABLERO, MARGEN_HUECO_TABLERO } from './materiales.ts';
import type { RecursosMateriales } from './materiales.ts';

const props = withDefaults(
  defineProps<{
    position: Position;
    label: string;
    interactive?: boolean;
    showLegal?: boolean;
    flipped?: readonly Square[];
    recursos?: RecursosMateriales;
  }>(),
  {
    interactive: true,
    showLegal: true,
    flipped: () => [],
  },
);

const estiloTablero = computed<Record<string, string>>(() => {
  const recursos = props.recursos;
  if (recursos === undefined) return {};
  return {
    '--marco-tablero': `url("${recursos.marcoTablero}")`,
    '--ficha-clara': `url("${recursos.fichaClara}")`,
    '--ficha-oscura': `url("${recursos.fichaOscura}")`,
  };
});

const emit = defineEmits<{
  (event: 'select', index: number): void;
}>();

const ROW_INDICES = Array.from({ length: 8 }, (_, index) => index);
const COL_INDICES = Array.from({ length: 8 }, (_, index) => index);
const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['1', '2', '3', '4', '5', '6', '7', '8'] as const;

const SQUARES: readonly Square[] = Array.from({ length: 64 }, (_, index) => {
  const name = squareName(index);
  if (name === null) throw new RangeError(`Casilla fuera del tablero: ${index}`);
  return name;
});

const focusIndex = ref(0);
const boardRef = ref<HTMLElement | null>(null);

const legalSet = computed(() => {
  if (!props.showLegal) return new Set<Square>();
  return new Set(legalMoves(props.position));
});
const flippedSet = computed(() => new Set(props.flipped));

function cellAt(index: number): Color | null {
  return props.position.board[index] ?? null;
}

function isLegal(index: number): boolean {
  const square = SQUARES[index];
  return square !== undefined && !props.position.over && legalSet.value.has(square);
}

function squareLabel(index: number): string {
  const square = SQUARES[index];
  if (square === undefined) return '';
  const cell = cellAt(index);
  let label: string;
  if (cell === 'black') label = `${square}, ficha negra, símbolo N`;
  else if (cell === 'white') label = `${square}, ficha blanca, símbolo B`;
  else if (!props.showLegal) label = `${square}, vacía`;
  else label = isLegal(index) ? `${square}, vacía, jugada legal` : `${square}, vacía, no legal`;
  return flippedSet.value.has(square) ? `${label}, volteada` : label;
}

function cellClass(index: number): Record<string, boolean> {
  const cell = cellAt(index);
  const square = SQUARES[index];
  return {
    'cell--legal': isLegal(index),
    'cell--black': cell === 'black',
    'cell--white': cell === 'white',
    'cell--flipped': square !== undefined && flippedSet.value.has(square),
  };
}

function focusCell(index: number): void {
  const target = Math.min(63, Math.max(0, index));
  focusIndex.value = target;
  boardRef.value?.querySelector<HTMLButtonElement>(`[data-index="${target}"]`)?.focus();
}

function onCellFocus(index: number): void {
  if (props.interactive) focusIndex.value = index;
}

function onSelect(index: number): void {
  if (props.interactive) emit('select', index);
}

function onBoardKeydown(event: KeyboardEvent): void {
  if (!props.interactive) return;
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

defineExpose({ focusCell });
</script>

<template>
  <section
    class="board-area"
    aria-label="Tablero"
    :style="{
      ...estiloTablero,
      '--margen-hueco-tablero': `${MARGEN_HUECO_TABLERO}%`,
      '--hueco-tablero': `${HUECO_TABLERO}%`,
    }"
  >
    <div class="files" aria-hidden="true">
      <span v-for="file in FILES" :key="file">{{ file }}</span>
    </div>
    <div class="ranks" aria-hidden="true">
      <span v-for="rank in RANKS" :key="rank">{{ rank }}</span>
    </div>
    <div class="board-marco">
      <div
        ref="boardRef"
        class="board"
        role="grid"
        :aria-label="label"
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
            :tabindex="interactive ? (focusIndex === rowIndex * 8 + colIndex ? 0 : -1) : undefined"
            :aria-label="squareLabel(rowIndex * 8 + colIndex)"
            :aria-disabled="isLegal(rowIndex * 8 + colIndex) ? undefined : 'true'"
            :disabled="!interactive"
            @focus="onCellFocus(rowIndex * 8 + colIndex)"
            @click="onSelect(rowIndex * 8 + colIndex)"
          >
            <span
              v-if="cellAt(rowIndex * 8 + colIndex) !== null"
              class="piece"
              :class="cellAt(rowIndex * 8 + colIndex) === 'black' ? 'piece--black' : 'piece--white'"
              aria-hidden="true"
            ></span>
            <span
              v-else-if="isLegal(rowIndex * 8 + colIndex)"
              class="legal-mark"
              aria-hidden="true"
            ></span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
