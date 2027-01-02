import type { ComputedRef, Ref } from "vue";
import { computed, ref } from "vue";
import type { IdLogro, LogroDefinicion } from "../../progresion/logros.ts";
import { LOGROS } from "../../progresion/logros.ts";

// Mismo resplandor de honores recién conseguidos que Connect IV y Jade VI.
const DURACION_RESPLANDOR_MS = 1100;

export interface Desbloqueos {
  readonly logrosResaltados: Ref<readonly IdLogro[]>;
  readonly desbloqueoActual: ComputedRef<LogroDefinicion | null>;
  readonly restantesDesbloqueos: ComputedRef<number>;
  readonly encolar: (ids: readonly IdLogro[]) => void;
  readonly cerrarDesbloqueo: () => void;
  readonly dispararResplandor: (permitido: boolean) => void;
  readonly cancelarResplandor: () => void;
}

export function useDesbloqueos(): Desbloqueos {
  const colaDesbloqueos = ref<readonly IdLogro[]>([]);
  const logrosResaltados = ref<readonly IdLogro[]>([]);
  let resplandorPendiente: readonly IdLogro[] = [];
  let temporizadorResplandor: number | null = null;

  function cancelarResplandor(): void {
    if (temporizadorResplandor !== null) {
      window.clearTimeout(temporizadorResplandor);
      temporizadorResplandor = null;
    }
    logrosResaltados.value = Object.freeze([]);
    resplandorPendiente = Object.freeze([]);
  }

  function dispararResplandor(permitido: boolean): void {
    if (!permitido || resplandorPendiente.length === 0) return;
    logrosResaltados.value = resplandorPendiente;
    resplandorPendiente = Object.freeze([]);
    if (temporizadorResplandor !== null) window.clearTimeout(temporizadorResplandor);
    temporizadorResplandor = window.setTimeout(() => {
      temporizadorResplandor = null;
      logrosResaltados.value = Object.freeze([]);
    }, DURACION_RESPLANDOR_MS);
  }

  const desbloqueoActual = computed(() => {
    const id = colaDesbloqueos.value[0];
    if (id === undefined) return null;
    return LOGROS.find((logro) => logro.id === id) ?? null;
  });
  const restantesDesbloqueos = computed(() => Math.max(0, colaDesbloqueos.value.length - 1));

  function encolar(ids: readonly IdLogro[]): void {
    if (ids.length === 0) return;
    colaDesbloqueos.value = Object.freeze([...colaDesbloqueos.value, ...ids]);
    resplandorPendiente = Object.freeze([...ids]);
  }

  function cerrarDesbloqueo(): void {
    if (colaDesbloqueos.value.length === 0) return;
    colaDesbloqueos.value = Object.freeze(colaDesbloqueos.value.slice(1));
  }

  return {
    logrosResaltados,
    desbloqueoActual,
    restantesDesbloqueos,
    encolar,
    cerrarDesbloqueo,
    dispararResplandor,
    cancelarResplandor,
  };
}
