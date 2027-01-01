<script setup lang="ts">
/** Panel de jugador del duelo, copiado de Connect IV y Jade VI. */
import { computed } from 'vue';
import { contenidoFicha } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import { recursosElenco } from './elenco.ts';
import { recursosMateriales } from './materiales.ts';

const props = withDefaults(
  defineProps<{
    ficha: FichaReferencia;
    etiqueta: string;
    titulo?: string;
    descripcion?: string;
    pieza?: 'black' | 'white' | null;
    textoPiezas?: string;
    datos?: readonly { readonly etiqueta: string; readonly valor: string | number }[];
  }>(),
  {
    titulo: '',
    descripcion: '',
    pieza: null,
    textoPiezas: '',
    datos: () => [],
  },
);

const emit = defineEmits<{
  (event: 'abrir', ficha: FichaReferencia): void;
}>();

const base = import.meta.env.BASE_URL;
const recursos = recursosElenco(base);
const materiales = recursosMateriales(base);
const contenido = computed(() => contenidoFicha(props.ficha, base));
const medallon = computed(() => recursos.medallon[props.ficha.id]);
const nombre = computed(() => (props.titulo.length > 0 ? props.titulo : contenido.value.nombre));
const muestra = computed(() => {
  if (props.pieza === null) return null;
  return props.pieza === 'black' ? materiales.fichaOscura : materiales.fichaClara;
});
</script>

<template>
  <aside
    class="panel-jugador panel pergamino"
    :class="
      contenido.tipo === 'personalidad' ? 'panel-jugador--personalidad' : 'panel-jugador--adversario'
    "
  >
    <span class="etiqueta jugador-rol">{{ etiqueta }}</span>
    <button
      type="button"
      class="jugador-medallon"
      :aria-label="`Abrir la ficha de ${contenido.nombre}`"
      aria-haspopup="dialog"
      @click="emit('abrir', ficha)"
    >
      <img
        class="jugador-medallon-imagen"
        :src="medallon"
        :alt="`Medallón de ${contenido.nombre}`"
        width="512"
        height="512"
        loading="lazy"
        decoding="async"
      />
    </button>
    <h3 class="jugador-nombre">{{ nombre }}</h3>
    <p v-if="descripcion" class="jugador-descripcion">{{ descripcion }}</p>
    <p v-if="muestra !== null" class="jugador-fichas">
      <img
        class="ficha-muestra"
        :src="muestra"
        alt=""
        aria-hidden="true"
        width="256"
        height="256"
        loading="lazy"
        decoding="async"
      />
      <span>{{ textoPiezas }}</span>
    </p>
    <template v-if="datos.length > 0 || $slots.acciones">
      <hr class="separador" />
      <dl v-if="datos.length > 0" class="jugador-datos">
        <div v-for="dato in datos" :key="dato.etiqueta">
          <dt>{{ dato.etiqueta }}</dt>
          <dd>{{ dato.valor }}</dd>
        </div>
      </dl>
      <slot name="acciones" />
    </template>
  </aside>
</template>

<style scoped>
.panel-jugador.panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  min-width: 0;
  padding: 16px 13px 14px;
  text-align: center;
}

.jugador-rol {
  margin: 0;
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.3;
  text-transform: uppercase;
  text-shadow: 0 1px 1px color-mix(in srgb, var(--fz-nogal-profundo) 50%, transparent);
  overflow-wrap: anywhere;
}

.jugador-medallon {
  display: grid;
  place-items: center;
  width: clamp(92px, 9.5vw, 128px);
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    filter var(--fz-duracion-micro) var(--fz-curva);
  filter: drop-shadow(0 6px 12px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent));
}

.jugador-medallon:hover {
  transform: translateY(-1px);
  filter: drop-shadow(0 8px 14px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent));
}

.jugador-medallon:active {
  transform: translateY(1px);
}

.jugador-medallon:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.jugador-medallon-imagen {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
}

.jugador-nombre {
  margin: 1px 0 0;
  color: var(--fz-texto-sobre-oscuro);
  font-size: 20px;
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: anywhere;
}

.jugador-descripcion {
  margin: 0;
  color: var(--fz-grupo-texto-suave);
  font-size: 13px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.jugador-fichas {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  width: 100%;
  margin: 0;
  color: var(--fz-grupo-texto-suave);
  font-size: 13px;
  line-height: 1.35;
}

.ficha-muestra {
  display: block;
  flex: none;
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.separador {
  width: 100%;
  margin: 2px 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 45%, transparent);
}

.jugador-datos {
  display: grid;
  gap: 5px;
  width: 100%;
  margin: 0;
}

.jugador-datos > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  color: var(--fz-text);
  background: linear-gradient(
    180deg,
    var(--fz-surface) 0%,
    var(--fz-surface-2) 58%,
    var(--fz-surface-3) 100%
  );
  border: 1px solid var(--fz-border-strong);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 56%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 35%, transparent);
}

.jugador-datos dt {
  color: var(--fz-text-soft);
  font-size: 12px;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.jugador-datos dd {
  margin: 0;
  color: var(--fz-text);
  font-family: var(--fz-fuente-numeros);
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

/* Mismo código de color que los paneles y las fichas: verde inglés o burdeos. */
.panel-jugador.panel-jugador--personalidad,
.panel-jugador.panel-jugador--adversario {
  --duelo-fondo-claro: var(--fz-grupo-personalidad-claro);
  --duelo-fondo: var(--fz-grupo-personalidad-fondo);
  --duelo-fondo-2: var(--fz-grupo-personalidad-fondo-2);
  color: var(--fz-texto-sobre-oscuro);
  border-color: color-mix(in srgb, var(--fz-grupo-oro) 82%, var(--fz-border-strong));
  background-color: var(--duelo-fondo);
  background-image:
    var(--ui-grano),
    var(--art-cuero-tenido),
    var(--fz-grupo-cuero-luz),
    linear-gradient(
      165deg,
      var(--duelo-fondo-claro) 0%,
      var(--duelo-fondo) 52%,
      var(--duelo-fondo-2) 100%
    );
  background-position: center;
  background-size: auto, var(--fz-grupo-cuero-tamano), auto, auto;
  background-repeat: repeat, repeat, no-repeat, no-repeat;
  background-blend-mode: soft-light, multiply, normal, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 40%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--duelo-fondo-2) 82%, transparent),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 32%, transparent),
    var(--fz-sombra-1);
}

.panel-jugador.panel-jugador--adversario {
  --duelo-fondo-claro: var(--fz-grupo-adversario-claro);
  --duelo-fondo: var(--fz-grupo-adversario-fondo);
  --duelo-fondo-2: var(--fz-grupo-adversario-fondo-2);
}

@media (max-width: 420px) {
  .jugador-medallon {
    width: 96px;
  }
  .panel-jugador.panel {
    padding: 14px 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .jugador-medallon {
    transition: none;
  }
  .jugador-medallon:hover,
  .jugador-medallon:active {
    transform: none;
  }
}
</style>
