<script setup lang="ts">
import { computed } from 'vue';
import { contenidoFicha } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import { recursosElenco } from './elenco.ts';

const props = defineProps<{
  ficha: FichaReferencia;
  etiqueta: string;
}>();

const emit = defineEmits<{
  (event: 'abrir', ficha: FichaReferencia): void;
}>();

const base = import.meta.env.BASE_URL;
const recursos = recursosElenco(base);
const contenido = computed(() => contenidoFicha(props.ficha, base));
const medallon = computed(() => recursos.medallon[props.ficha.id]);
</script>

<template>
  <aside
    class="duelo-jugador panel pergamino"
    :class="
      contenido.tipo === 'personalidad'
        ? 'duelo-jugador--personalidad'
        : 'duelo-jugador--adversario'
    "
  >
    <button
      type="button"
      class="duelo-medallon"
      :aria-label="`Abrir la ficha de ${contenido.nombre}`"
      aria-haspopup="dialog"
      @click="emit('abrir', ficha)"
    >
      <img
        class="duelo-medallon-imagen"
        :src="medallon"
        :alt="`Medallón de ${contenido.nombre}`"
        width="512"
        height="512"
        loading="lazy"
        decoding="async"
      />
    </button>
    <div class="duelo-texto">
      <p class="duelo-etiqueta">{{ etiqueta }}</p>
      <h3 class="duelo-nombre">{{ contenido.nombre }}</h3>
      <p v-if="contenido.tipo === 'adversario' && contenido.nivel" class="duelo-nivel">
        Nivel: {{ contenido.nivel }}
      </p>
    </div>
  </aside>
</template>

<style scoped>
.duelo-jugador.panel {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: clamp(0.65rem, 1.8vw, 1rem);
  min-width: 0;
  padding: clamp(0.7rem, 1.6vw, 1rem);
}

.duelo-medallon {
  display: grid;
  place-items: center;
  width: clamp(76px, 9vw, 104px);
  aspect-ratio: 1;
  padding: 0.2rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 70%, var(--fz-border-strong));
  border-radius: 50%;
  background: radial-gradient(
    circle at 50% 35%,
    color-mix(in srgb, var(--fz-oro-ornamento) 18%, transparent),
    color-mix(in srgb, var(--fz-surface-2) 80%, transparent) 70%
  );
  box-shadow: var(--fz-sombra-1);
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva);
}

.duelo-medallon:hover {
  border-color: var(--fz-oro-ornamento);
  transform: translateY(-1px);
}

.duelo-medallon-imagen {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
}

.duelo-texto {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.duelo-etiqueta {
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.35;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}

.duelo-nombre {
  color: var(--fz-text);
  font-size: clamp(1rem, 1.5vw, 1.2rem);
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.duelo-nivel {
  color: var(--fz-text-soft);
  font-size: 0.82rem;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

/* Mismo código de color que los paneles y las fichas: verde inglés o burdeos. */
.duelo-jugador.duelo-jugador--personalidad,
.duelo-jugador.duelo-jugador--adversario {
  --duelo-fondo-claro: var(--fz-grupo-personalidad-claro);
  --duelo-fondo: var(--fz-grupo-personalidad-fondo);
  --duelo-fondo-2: var(--fz-grupo-personalidad-fondo-2);
  color: var(--fz-texto-sobre-oscuro);
  border-color: color-mix(in srgb, var(--fz-grupo-oro) 82%, var(--fz-border-strong));
  background-color: var(--duelo-fondo);
  background-image:
    var(--art-cuero-tenido),
    var(--fz-grupo-cuero-luz),
    linear-gradient(
      165deg,
      var(--duelo-fondo-claro) 0%,
      var(--duelo-fondo) 52%,
      var(--duelo-fondo-2) 100%
    );
  background-position: center;
  background-size: var(--fz-grupo-cuero-tamano), auto, auto;
  background-repeat: repeat, no-repeat, no-repeat;
  background-blend-mode: multiply, normal, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 40%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--duelo-fondo-2) 82%, transparent),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 32%, transparent),
    var(--fz-sombra-1);
}

.duelo-jugador.duelo-jugador--adversario {
  --duelo-fondo-claro: var(--fz-grupo-adversario-claro);
  --duelo-fondo: var(--fz-grupo-adversario-fondo);
  --duelo-fondo-2: var(--fz-grupo-adversario-fondo-2);
}

.duelo-jugador--personalidad .duelo-etiqueta,
.duelo-jugador--adversario .duelo-etiqueta {
  color: var(--fz-grupo-oro);
}

.duelo-jugador--personalidad .duelo-nombre,
.duelo-jugador--adversario .duelo-nombre {
  color: var(--fz-texto-sobre-oscuro);
}

.duelo-jugador--personalidad .duelo-nivel,
.duelo-jugador--adversario .duelo-nivel {
  color: var(--fz-grupo-texto-suave);
}

@media (max-width: 420px) {
  .duelo-medallon {
    width: 64px;
  }
  .duelo-jugador.panel {
    padding: 0.55rem 0.65rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .duelo-medallon {
    transition: none;
  }
  .duelo-medallon:hover {
    transform: none;
  }
}
</style>
