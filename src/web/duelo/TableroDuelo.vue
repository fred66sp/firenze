<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { Color, Position, Square } from "../../motor/reversi.ts";
import { legalMoves, squareName } from "../../motor/reversi.ts";
import type { RecursosMateriales } from "../contenido/materiales.ts";
import { baseDocumento, cssUrl, HUECO_TABLERO, MARGEN_HUECO_TABLERO } from "../contenido/materiales.ts";

const props = withDefaults(
  defineProps<{
    position: Position;
    label: string;
    interactive?: boolean;
    showLegal?: boolean;
    /** Tablero de muestra: sin foco ni clics; el de juego nunca se deshabilita para no perder el foco. */
    muestra?: boolean;
    flipped?: readonly Square[];
    ultima?: Square | null;
    sugerida?: Square | null;
    recursos?: RecursosMateriales;
  }>(),
  {
    interactive: true,
    showLegal: true,
    muestra: false,
    flipped: () => [],
    ultima: null,
    sugerida: null,
  },
);

const estiloTablero = computed<Record<string, string>>(() => {
  const recursos = props.recursos;
  if (recursos === undefined) return {};
  const base = baseDocumento();
  return {
    "--marco-tablero": cssUrl(recursos.marcoTablero, base),
    "--ficha-clara": cssUrl(recursos.fichaClara, base),
    "--ficha-oscura": cssUrl(recursos.fichaOscura, base),
    "--textura-marmol": cssUrl(recursos.texturaMarmol, base),
    "--textura-nogal": cssUrl(recursos.texturaNogal, base),
  };
});

const emit = defineEmits<(event: "select", index: number) => void>();

const ROW_INDICES = Array.from({ length: 8 }, (_, index) => index);
const COL_INDICES = Array.from({ length: 8 }, (_, index) => index);
const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const RANKS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

const SQUARES: readonly Square[] = Array.from({ length: 64 }, (_, index) => {
  const name = squareName(index);
  if (name === null) throw new RangeError(`Casilla fuera del tablero: ${index}`);
  return name;
});

const focusIndex = ref(0);
const boardRef = ref<HTMLElement | null>(null);
const volteo = ref(0);

watch(
  () => props.flipped,
  () => {
    volteo.value += 1;
  },
);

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

function isFlipped(index: number): boolean {
  const square = SQUARES[index];
  return square !== undefined && flippedSet.value.has(square);
}

function isUltima(index: number): boolean {
  const square = SQUARES[index];
  return square !== undefined && props.ultima === square;
}

function isSugerida(index: number): boolean {
  const square = SQUARES[index];
  return square !== undefined && props.sugerida === square;
}

function esVolteoAnimado(index: number): boolean {
  return volteo.value > 0 && isFlipped(index);
}

function claveFicha(index: number): string {
  return `${index}-${esVolteoAnimado(index) ? volteo.value : 0}`;
}

function squareLabel(index: number): string {
  const square = SQUARES[index];
  if (square === undefined) return "";
  const cell = cellAt(index);
  let label: string;
  if (cell === "black") label = `${square}, ficha negra, símbolo N`;
  else if (cell === "white") label = `${square}, ficha blanca, símbolo B`;
  else if (!props.showLegal) label = `${square}, vacía`;
  else label = isLegal(index) ? `${square}, vacía, jugada legal` : `${square}, vacía, no legal`;
  if (isFlipped(index)) label = `${label}, volteada`;
  if (isUltima(index)) label = `${label}, última jugada`;
  if (isSugerida(index)) label = `${label}, jugada sugerida`;
  return label;
}

function cellClass(index: number): Record<string, boolean> {
  const cell = cellAt(index);
  return {
    "cell--legal": isLegal(index),
    "cell--black": cell === "black",
    "cell--white": cell === "white",
    "cell--flipped": isFlipped(index),
    "cell--ultima": isUltima(index),
    "cell--sugerida": isSugerida(index),
  };
}

function focusCell(index: number): void {
  const target = Math.min(63, Math.max(0, index));
  focusIndex.value = target;
  boardRef.value?.querySelector<HTMLButtonElement>(`[data-index="${target}"]`)?.focus();
}

function onCellFocus(index: number): void {
  if (!props.muestra) focusIndex.value = index;
}

function onSelect(index: number): void {
  if (props.interactive) emit("select", index);
}

function onBoardKeydown(event: KeyboardEvent): void {
  if (props.muestra) return;
  let row = Math.floor(focusIndex.value / 8);
  let col = focusIndex.value % 8;
  switch (event.key) {
    case "ArrowLeft":
      col = Math.max(0, col - 1);
      break;
    case "ArrowRight":
      col = Math.min(7, col + 1);
      break;
    case "ArrowUp":
      row = Math.max(0, row - 1);
      break;
    case "ArrowDown":
      row = Math.min(7, row + 1);
      break;
    case "Home":
      col = 0;
      break;
    case "End":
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
    <div class="board-marco">
      <div class="files" aria-hidden="true">
        <span v-for="file in FILES" :key="file">{{ file }}</span>
      </div>
      <div class="ranks" aria-hidden="true">
        <span v-for="rank in RANKS" :key="rank">{{ rank }}</span>
      </div>
      <!-- biome-ignore lint/a11y/useSemanticElements: tablero 8x8 de juego sin elemento HTML nativo equivalente para role=grid -->
      <div ref="boardRef" class="board" role="grid" :aria-label="label" @keydown="onBoardKeydown">
        <!-- biome-ignore lint/a11y/useSemanticElements lint/a11y/useFocusableInteractive: row es estructural y no tab stop; el foco lo llevan las casillas button -->
        <div v-for="rowIndex in ROW_INDICES" :key="rowIndex" class="board-row" role="row">
          <!-- biome-ignore lint/a11y/useSemanticElements: no hay elemento nativo para gridcell; button conserva foco y activación -->
          <button
            v-for="colIndex in COL_INDICES"
            :key="colIndex"
            type="button"
            role="gridcell"
            class="cell"
            :class="cellClass(rowIndex * 8 + colIndex)"
            :data-index="rowIndex * 8 + colIndex"
            :tabindex="muestra ? undefined : focusIndex === rowIndex * 8 + colIndex ? 0 : -1"
            :aria-label="squareLabel(rowIndex * 8 + colIndex)"
            :aria-disabled="!interactive || !isLegal(rowIndex * 8 + colIndex) ? 'true' : undefined"
            :disabled="muestra"
            @focus="onCellFocus(rowIndex * 8 + colIndex)"
            @click="onSelect(rowIndex * 8 + colIndex)"
          >
            <span
              v-if="cellAt(rowIndex * 8 + colIndex) !== null"
              :key="claveFicha(rowIndex * 8 + colIndex)"
              class="piece"
              :class="[
                cellAt(rowIndex * 8 + colIndex) === 'black' ? 'piece--black' : 'piece--white',
                { 'piece--volteo': esVolteoAnimado(rowIndex * 8 + colIndex) },
              ]"
              aria-hidden="true"
            ></span>
            <span v-else-if="isLegal(rowIndex * 8 + colIndex)" class="legal-mark" aria-hidden="true"></span>
            <span v-if="isUltima(rowIndex * 8 + colIndex)" class="marca-ultima" aria-hidden="true"></span>
            <span v-if="isSugerida(rowIndex * 8 + colIndex)" class="marca-sugerida" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
