import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ComputedRef, Ref } from 'vue';
import type { Apariencia } from '../../persistencia/preferencias.ts';
import { esTemaOscuro } from '../apariencia.ts';

export interface MedioVisual {
  readonly oscuro: ComputedRef<boolean>;
  readonly movimientoReducido: Ref<boolean>;
}

export function useMedioVisual(apariencia: Ref<Apariencia>): MedioVisual {
  const tieneMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function';
  const consultaMovimiento = tieneMatchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const consultaOscuro = tieneMatchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  const movimientoReducido = ref(consultaMovimiento?.matches ?? false);
  const prefiereOscuro = ref(consultaOscuro?.matches ?? false);
  const oscuro = computed(() => esTemaOscuro(apariencia.value, prefiereOscuro.value));

  const alCambiarMovimiento = (evento: MediaQueryListEvent): void => {
    movimientoReducido.value = evento.matches;
  };
  const alCambiarOscuro = (evento: MediaQueryListEvent): void => {
    prefiereOscuro.value = evento.matches;
  };

  onMounted(() => {
    if (consultaMovimiento !== null) {
      movimientoReducido.value = consultaMovimiento.matches;
      consultaMovimiento.addEventListener('change', alCambiarMovimiento);
    }
    if (consultaOscuro !== null) {
      prefiereOscuro.value = consultaOscuro.matches;
      consultaOscuro.addEventListener('change', alCambiarOscuro);
    }
  });

  onBeforeUnmount(() => {
    consultaMovimiento?.removeEventListener('change', alCambiarMovimiento);
    consultaOscuro?.removeEventListener('change', alCambiarOscuro);
  });

  return { oscuro, movimientoReducido };
}
