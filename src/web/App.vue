<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import Board from './Board.vue';
import Lesson from './Lesson.vue';
import { playHumanTurn } from '../duelo/duel.ts';
import { browserStorage, restoreDuel, saveDuel } from '../duelo/save.ts';
import { initialPosition, score, squareName } from '../motor/reversi.ts';
import type { Color, Position, Score } from '../motor/reversi.ts';

const CABECERAS = [
  'cabecera-01-arno.webp',
  'cabecera-02-duomo.webp',
  'cabecera-03-palazzo.webp',
  'cabecera-04-jardin.webp',
  'cabecera-05-colinas.webp',
] as const;

const rutaArte = (archivo: string): string => `${import.meta.env.BASE_URL}art/${archivo}`;
const cabeceraUrl = rutaArte(
  CABECERAS[Math.floor(Math.random() * CABECERAS.length)] ?? CABECERAS[0],
);
const emblemaUrl = rutaArte('emblema-firenze.webp');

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
const lessonOpen = ref(false);
const boardRef = ref<InstanceType<typeof Board> | null>(null);
const lessonButtonRef = ref<HTMLButtonElement | null>(null);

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

function playAt(index: number): void {
  const square = squareName(index);
  if (square === null) return;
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

async function restart(): Promise<void> {
  position.value = initialPosition();
  passes.value = [];
  illegalNotice.value = null;
  persist(position.value);
  await nextTick();
  boardRef.value?.focusCell(0);
}

function openLesson(): void {
  lessonOpen.value = true;
}

async function closeLesson(): Promise<void> {
  lessonOpen.value = false;
  await nextTick();
  lessonButtonRef.value?.focus();
}
</script>

<template>
  <main class="app">
    <template v-if="!lessonOpen">
      <header class="header">
        <div class="header-art">
          <img class="header-paisaje" :src="cabeceraUrl" alt="" aria-hidden="true" />
          <img
            class="header-emblema"
            :src="emblemaUrl"
            alt="Firenze. El arte de la estrategia"
          />
        </div>
        <h1 class="visually-hidden">Firenze · Reversi 8×8</h1>
        <p class="meta">Modalidad: Reversi 8×8 · Nivel: Rival básico · Juegas negras</p>
        <button
          ref="lessonButtonRef"
          type="button"
          class="lesson-action"
          @click="openLesson"
        >
          Abrir lección: encerrar y voltear fichas
        </button>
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

      <Board
        ref="boardRef"
        :position="position"
        label="Tablero de Reversi, juegas negras"
        @select="playAt"
      />

      <p class="help">
        Coloca una ficha en las casillas marcadas. Con teclado: flechas para moverte por el
        tablero e Intro para jugar. Las blancas responden al instante.
      </p>
    </template>

    <Lesson v-else @close="closeLesson" />
  </main>
</template>
