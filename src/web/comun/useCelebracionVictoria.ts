import type { Ref } from "vue";
import { ref } from "vue";

// Misma celebración de victoria que Connect IV y Jade VI.
const DURACION_CELEBRACION_MS = 2400;

export function useCelebracionVictoria(): {
  readonly celebracionVictoria: Ref<boolean>;
  readonly celebrarVictoria: () => void;
  readonly terminarCelebracion: () => void;
} {
  const celebracionVictoria = ref(false);
  let temporizadorCelebracion: number | null = null;

  function terminarCelebracion(): void {
    if (temporizadorCelebracion !== null) {
      window.clearTimeout(temporizadorCelebracion);
      temporizadorCelebracion = null;
    }
    celebracionVictoria.value = false;
  }

  function celebrarVictoria(): void {
    terminarCelebracion();
    celebracionVictoria.value = true;
    temporizadorCelebracion = window.setTimeout(() => {
      temporizadorCelebracion = null;
      celebracionVictoria.value = false;
    }, DURACION_CELEBRACION_MS);
  }

  return { celebracionVictoria, celebrarVictoria, terminarCelebracion };
}
