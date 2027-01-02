import type { ComputedRef, Ref } from "vue";
import { computed, ref } from "vue";
import type { Partida } from "../../dominio/partida.ts";
import type { InicioPartidaSesion } from "../progreso/progreso.ts";
import { duracionPartida } from "../progreso/progreso.ts";

export function useReloj(
  inicioSesion: Ref<InicioPartidaSesion | null>,
  partida: Ref<Partida>,
): {
  readonly iniciarReloj: () => void;
  readonly detenerReloj: () => void;
  readonly tiempoJugador: ComputedRef<string>;
} {
  // Reloj de la partida como en Connect IV: m:ss desde que empezó en esta sesión.
  const reloj = ref(Date.now());
  let intervaloReloj: number | null = null;

  function iniciarReloj(): void {
    detenerReloj();
    reloj.value = Date.now();
    intervaloReloj = window.setInterval(() => {
      reloj.value = Date.now();
    }, 1000);
  }

  function detenerReloj(): void {
    if (intervaloReloj !== null) {
      window.clearInterval(intervaloReloj);
      intervaloReloj = null;
    }
  }

  function formatearReloj(ms: number): string {
    const total = Math.max(0, Math.floor(ms / 1000));
    const minutos = Math.floor(total / 60);
    const segundos = total % 60;
    return `${minutos}:${String(segundos).padStart(2, "0")}`;
  }

  const tiempoJugador = computed(() =>
    formatearReloj(duracionPartida(inicioSesion.value, partida.value, reloj.value)),
  );

  return { iniciarReloj, detenerReloj, tiempoJugador };
}
