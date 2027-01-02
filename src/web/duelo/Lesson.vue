<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { ExerciseResult, SequenceStep } from "../../leccion/lesson.ts";
import { DEMO_START, DEMO_STEPS, EXERCISE_START, evaluateExercise } from "../../leccion/lesson.ts";
import type { Position, Square } from "../../motor/reversi.ts";
import { squareName } from "../../motor/reversi.ts";
import { recursosIconos } from "../contenido/iconos.ts";
import { recursosMateriales } from "../contenido/materiales.ts";
import Board from "./Board.vue";

const props = withDefaults(
  defineProps<{
    volverLabel?: string;
  }>(),
  {
    volverLabel: "Volver al duelo",
  },
);

const emit = defineEmits<(event: "close") => void>();

const recursos = recursosMateriales(import.meta.env.BASE_URL);
const iconos = recursosIconos(import.meta.env.BASE_URL);
const titleRef = ref<HTMLElement | null>(null);
const demoIndex = ref(-1);
const attempt = ref<ExerciseResult | null>(null);

const demoStep = computed<SequenceStep | null>(() => DEMO_STEPS[demoIndex.value] ?? null);
const demoPosition = computed<Position>(() => demoStep.value?.position ?? DEMO_START);
const demoDone = computed(() => demoIndex.value >= DEMO_STEPS.length - 1);
const demoFlips = computed<readonly Square[]>(() => demoStep.value?.flips ?? []);

const solved = computed(() => attempt.value?.status === "solved");
const exercisePosition = computed<Position>(() =>
  attempt.value?.status === "solved" ? attempt.value.position : EXERCISE_START,
);
const exerciseFlips = computed<readonly Square[]>(() =>
  attempt.value?.status === "solved" ? attempt.value.flips : [],
);

function formatFlips(flips: readonly Square[]): string {
  if (flips.length <= 1) return flips.join("");
  return `${flips.slice(0, -1).join(", ")} y ${flips.at(-1)}`;
}

const demoMessage = computed(() => {
  const step = demoStep.value;
  if (step === null) {
    return "Pulsa «Ejecutar demostración» para ver cómo las negras juegan d3 y voltean d4.";
  }
  const color = step.color === "black" ? "Las negras" : "Las blancas";
  return `${color} juegan ${step.move} y voltean ${formatFlips(step.flips)}. Una ficha encerrada entre dos propias cambia de color.`;
});

const exerciseMessage = computed(() => {
  const result = attempt.value;
  if (result === null) return "Elige una casilla para las blancas.";
  switch (result.status) {
    case "illegal":
      return `Jugada no legal en ${result.move}. Prueba otra casilla.`;
    case "retry":
      return `Jugada legal en ${result.move}, pero solo voltea ${formatFlips(result.flips)} en ${result.directions} ${result.directions === 1 ? "dirección" : "direcciones"}. Prueba otra casilla.`;
    case "solved":
      return `Objetivo alcanzado: ${result.move} voltea ${formatFlips(result.flips)} en ${result.directions} direcciones.`;
    default: {
      const exhaustive: never = result;
      return exhaustive;
    }
  }
});

function runDemo(): void {
  if (demoDone.value) return;
  demoIndex.value += 1;
}

function onSelect(index: number): void {
  if (solved.value) return;
  const square = squareName(index);
  if (square === null) return;
  attempt.value = evaluateExercise(EXERCISE_START, square);
}

onMounted(() => {
  titleRef.value?.focus();
});
</script>

<template>
  <section class="lesson" aria-labelledby="lesson-title">
    <header class="lesson-header">
      <h2 id="lesson-title" ref="titleRef" class="lesson-title" tabindex="-1">
        Lección: encerrar y voltear fichas
      </h2>
      <button type="button" class="boton lesson-action" @click="emit('close')">
        <img class="boton-icono" :src="iconos.anterior" alt="" aria-hidden="true">
        <span>{{ props.volverLabel }}</span>
      </button>
    </header>

    <p class="lesson-text">
      En Reversi, una ficha rival encerrada entre una ficha propia recién colocada y otra propia cambia de
      color. La demostración parte de la posición inicial; el ejercicio parte tras la secuencia legal d3, c5 y
      c6.
    </p>

    <section class="lesson-step" aria-labelledby="demo-title">
      <h3 id="demo-title">Demostración</h3>
      <Board
        :position="demoPosition"
        :recursos="recursos"
        label="Tablero de la demostración, juegan negras"
        :interactive="false"
        :show-legal="false"
        :muestra="true"
        :flipped="demoFlips"
      />
      <p class="lesson-status" role="status" aria-live="polite" aria-atomic="true">
        {{ demoMessage }}
      </p>
      <button
        type="button"
        class="boton lesson-action"
        :aria-disabled="demoDone ? 'true' : undefined"
        @click="runDemo"
      >
        <img class="boton-icono" :src="iconos.siguiente" alt="" aria-hidden="true">
        <span>{{ demoDone ? "Demostración ejecutada" : "Ejecutar demostración" }}</span>
      </button>
    </section>

    <section class="lesson-step" aria-labelledby="exercise-title">
      <h3 id="exercise-title">Ejercicio</h3>
      <p class="lesson-text">
        Juegan las blancas. Coloca una ficha blanca que voltee fichas negras en dos direcciones. Con teclado:
        flechas para moverte, Intro o Espacio para colocar; también puedes hacer clic.
      </p>
      <Board
        :position="exercisePosition"
        :recursos="recursos"
        label="Tablero de Reversi del ejercicio, juegan las blancas"
        :interactive="true"
        :show-legal="!solved"
        :flipped="exerciseFlips"
        @select="onSelect"
      />
      <p class="lesson-status" role="status" aria-live="polite" aria-atomic="true">
        {{ exerciseMessage }}
      </p>
    </section>
  </section>
</template>
