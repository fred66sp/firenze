<script setup lang="ts">
import type { Preferencias } from "../../persistencia/preferencias.ts";
import type { FichaReferencia } from "../contenido/fichas.ts";
import ElencoPreparacion from "./preparacion/ElencoPreparacion.vue";
import PreferenciasPreparacion from "./preparacion/PreferenciasPreparacion.vue";
import PreviaPreparacion from "./preparacion/PreviaPreparacion.vue";
import ReglasPreparacion from "./preparacion/ReglasPreparacion.vue";

defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<{
  (event: "cambiar", cambio: Partial<Preferencias>): void;
  (event: "empezar"): void;
  (event: "abrir-ficha", ficha: FichaReferencia): void;
}>();
</script>

<template>
  <div class="config-rejilla">
    <div class="config-formulario">
      <ElencoPreparacion :preferencias="preferencias" @abrir-ficha="emit('abrir-ficha', $event)" />
      <ReglasPreparacion :preferencias="preferencias" @cambiar="emit('cambiar', $event)" />
      <PreferenciasPreparacion :preferencias="preferencias" @cambiar="emit('cambiar', $event)" />
    </div>

    <PreviaPreparacion
      :preferencias="preferencias"
      @abrir-ficha="emit('abrir-ficha', $event)"
      @empezar="emit('empezar')"
    />
  </div>
</template>

<style scoped>
/* --- Configuración (Connect IV App.vue 4129-4568) con la paleta de Firenze --- */
.config-rejilla {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.65fr);
  gap: clamp(1rem, 1.8vw, 1.625rem);
  align-items: start;
}

.config-formulario {
  display: grid;
  gap: clamp(1rem, 1.8vw, 1.625rem);
  min-width: 0;
}

@media (max-width: 980px) {
  .config-rejilla {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
