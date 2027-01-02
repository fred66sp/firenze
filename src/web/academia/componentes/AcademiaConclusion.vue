<script setup lang="ts">
import type { ContenidoTratado } from "../../../academia/contenidos.ts";
import SeparadorOrnamental from "../../comun/SeparadorOrnamental.vue";

defineProps<{
  contenido: ContenidoTratado;
}>();
</script>

<template>
  <section class="academia-conclusion academia-panel panel pergamino" aria-labelledby="titulo-conclusion">
    <h2 id="titulo-conclusion" class="titulo-seccion">Conclusión práctica</h2>
    <SeparadorOrnamental class="academia-conclusion-filete" />
    <p>{{ contenido.conclusion }}</p>
  </section>
</template>

<style scoped>
.academia-conclusion {
  grid-area: conclusion;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  align-self: start;
  min-width: 0;
  gap: 6px;
  padding: clamp(16px, 2.2vw, 24px) clamp(20px, 2.6vw, 30px);
}
.academia-conclusion h2 {
  min-width: 0;
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-conclusion-filete {
  display: block;
  width: 118px;
  max-width: 100%;
  height: 12px;
  margin: 2px 0 0;
  object-fit: contain;
  object-position: left center;
  opacity: 0.62;
  pointer-events: none;
  filter: none;
}
.academia-conclusion p {
  min-width: 0;
  max-width: 78ch;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17px);
  line-height: 1.65;
}

/* En oscuro, el texto de acento usa la tinta adaptativa; se conservan tintes y bordes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia-conclusion .titulo-seccion) {
    color: var(--fz-text);
  }
}
:global(:root[data-apariencia="oscuro"] .academia-conclusion .titulo-seccion) {
  color: var(--fz-text);
}
@media (max-width: 560px) {
  .academia-conclusion {
    padding: 16px;
  }
}
</style>
