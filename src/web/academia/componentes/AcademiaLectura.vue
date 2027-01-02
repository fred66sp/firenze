<script setup lang="ts">
import type { ContenidoTratado } from "../../../academia/contenidos.ts";
import SeparadorOrnamental from "../../comun/SeparadorOrnamental.vue";

defineProps<{
  contenido: ContenidoTratado;
  capitularPrimera: string | null;
}>();
</script>

<template>
  <article class="academia-lectura academia-panel panel pergamino">
    <header class="academia-ficha-cabecera">
      <p class="etiqueta academia-ficha-etiqueta">Ficha didáctica</p>
      <ul class="academia-conceptos" aria-label="Conceptos clave">
        <li v-for="concepto in contenido.conceptos" :key="concepto" class="academia-concepto">
          {{ concepto }}
        </li>
      </ul>
    </header>
    <SeparadorOrnamental class="academia-filete" />
    <div class="academia-prosa">
      <p
        v-for="(parrafo, indice) in contenido.explicacion"
        :key="indice"
        :class="{ 'parrafo-capitular': indice === 0 && capitularPrimera !== null }"
      >
        <template v-if="indice === 0 && capitularPrimera !== null">
          <span class="sr-only">{{ parrafo }}</span>
          <img
            class="capitular"
            :src="capitularPrimera"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
            decoding="async"
            draggable="false"
          ><span aria-hidden="true" v-text="parrafo.slice(1)"></span>
        </template>
        <template v-else>{{ parrafo }}</template>
      </p>
    </div>
    <blockquote class="academia-principio">
      <span class="academia-principio-etiqueta">Principio estratégico</span>
      <p>{{ contenido.principio }}</p>
    </blockquote>
  </article>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.academia-lectura {
  grid-area: lectura;
  display: grid;
  grid-template-columns: minmax(0, 68ch) minmax(220px, 1fr);
  gap: clamp(14px, 2vw, 24px) clamp(18px, 2.5vw, 30px);
  align-items: start;
  padding: clamp(18px, 2.4vw, 30px);
}
.academia-ficha-cabecera {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  flex-wrap: wrap;
}
.academia-ficha-etiqueta {
  margin: 0;
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-conceptos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.academia-concepto {
  padding: 3px 9px;
  border: 1px solid color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 34%, transparent);
  border-radius: 3px;
  background: color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 7%, transparent);
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
}
.academia-filete {
  grid-column: 1 / -1;
  display: block;
  width: 100%;
  max-width: none;
  height: 14px;
  margin: 0;
  object-fit: contain;
  opacity: 0.58;
  pointer-events: none;
  filter: none;
}
.academia-prosa p {
  margin: 0 0 14px;
  font-size: clamp(16.5px, 1.5vw, 18px);
  line-height: 1.65;
}
.academia-prosa p.parrafo-capitular {
  display: flow-root;
}
.academia-prosa .capitular {
  float: left;
  width: 5.25rem;
  height: auto;
  margin: 0.3rem 0.7rem 0.2rem 0;
  border-radius: 3px;
  filter: drop-shadow(0 3px 5px rgba(8, 4, 2, 0.4));
}
.academia-prosa p:first-child:not(.parrafo-capitular)::first-letter {
  float: left;
  margin: 0.06em 0.1em 0 0;
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 3.05em;
  font-weight: 700;
  line-height: 0.82;
}
.academia-prosa p:last-child {
  margin-bottom: 0;
}
.academia-principio {
  margin: 0;
  padding: 4px 0 4px 16px;
  border: 0;
  border-left: 3px solid var(--academia-acento-papel, var(--fz-accent));
  border-radius: 0;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 8%, transparent),
    transparent 84%
  );
}
.academia-principio-etiqueta {
  display: block;
  margin-bottom: 6px;
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.academia-principio p {
  margin: 0;
  font-size: clamp(16.5px, 1.7vw, 18.5px);
  font-style: italic;
  line-height: 1.55;
}

@media (max-width: 1200px) {
  .academia-lectura {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 560px) {
  .academia-lectura {
    padding: 18px 16px;
  }
}
/* En oscuro, el texto de acento usa la tinta adaptativa; se conservan tintes y bordes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia-ficha-etiqueta),
  :global(:root:not([data-apariencia="claro"]) .academia-concepto),
  :global(:root:not([data-apariencia="claro"]) .academia-principio-etiqueta) {
    color: var(--fz-text);
  }
}
:global(:root[data-apariencia="oscuro"] .academia-ficha-etiqueta),
:global(:root[data-apariencia="oscuro"] .academia-concepto),
:global(:root[data-apariencia="oscuro"] .academia-principio-etiqueta) {
  color: var(--fz-text);
}
</style>
