<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import { recursosIconos } from './iconos.ts';

const props = withDefaults(
  defineProps<{
    logro: {
      readonly id: string;
      readonly nombre: string;
      readonly descripcion: string;
    };
    imagen: string;
    restantes?: number;
  }>(),
  { restantes: 0 },
);

const emit = defineEmits<{
  (event: 'cerrar'): void;
}>();

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const idBase = useId();
const idTitulo = `${idBase}-titulo`;
const idDescripcion = `${idBase}-descripcion`;

const dialogo = ref<HTMLElement | null>(null);
let focoPrevio: HTMLElement | null = null;

function cerrar(): void {
  emit('cerrar');
}

function atraparFoco(evento: KeyboardEvent): void {
  if (evento.key !== 'Tab') return;
  const raiz = dialogo.value;
  if (raiz === null) return;
  const enfocables = Array.from(raiz.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES));
  const primero = enfocables[0];
  const ultimo = enfocables[enfocables.length - 1];
  if (primero === undefined || ultimo === undefined) {
    evento.preventDefault();
    raiz.focus();
    return;
  }
  const activo = document.activeElement;
  const fuera = !raiz.contains(activo);
  if (evento.shiftKey) {
    if (activo === primero || activo === raiz || fuera) {
      evento.preventDefault();
      ultimo.focus();
    }
  } else if (activo === ultimo || activo === raiz || fuera) {
    evento.preventDefault();
    primero.focus();
  }
}

function alPulsarTecla(evento: KeyboardEvent): void {
  if (evento.key === 'Escape') {
    evento.preventDefault();
    if (!evento.repeat) cerrar();
    return;
  }
  atraparFoco(evento);
}

watch(
  () => props.logro.id,
  () => {
    dialogo.value?.focus();
  },
  { flush: 'post' },
);

onMounted(() => {
  const activo = document.activeElement;
  focoPrevio = activo instanceof HTMLElement ? activo : null;
  dialogo.value?.focus();
});

onBeforeUnmount(() => {
  const previo = focoPrevio;
  focoPrevio = null;
  if (previo instanceof HTMLElement && previo.isConnected) previo.focus();
});
</script>

<template>
  <div class="desbloqueo-capa">
    <div class="desbloqueo-fondo" aria-hidden="true"></div>
    <section
      ref="dialogo"
      class="desbloqueo-dialogo panel pergamino panel-ornamentado"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="idTitulo"
      :aria-describedby="idDescripcion"
      tabindex="-1"
      @keydown="alPulsarTecla"
    >
      <EsquinasPanel />
      <FiligranaCentral />
      <p class="desbloqueo-antetitulo">Condecoración desbloqueada</p>
      <img
        class="desbloqueo-icono"
        :src="props.imagen"
        alt=""
        aria-hidden="true"
        width="800"
        height="960"
      />
      <h2 :id="idTitulo" class="desbloqueo-nombre">{{ props.logro.nombre }}</h2>
      <p :id="idDescripcion" class="desbloqueo-descripcion">{{ props.logro.descripcion }}</p>
      <p v-if="props.restantes > 0" class="desbloqueo-cola">
        {{
          props.restantes === 1
            ? 'Queda 1 desbloqueo por presentar.'
            : `Quedan ${props.restantes} desbloqueos por presentar.`
        }}
      </p>
      <button type="button" class="boton primario desbloqueo-boton" @click="cerrar">
        <img
          class="boton-icono"
          :src="props.restantes > 0 ? iconos.siguiente : iconos.confirmar"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <span>{{ props.restantes > 0 ? 'Siguiente desbloqueo' : 'Cerrar' }}</span>
      </button>
    </section>
  </div>
</template>

<style scoped>
.desbloqueo-capa {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  overflow-x: hidden;
  overflow-y: auto;
  background: color-mix(in srgb, var(--fz-bg) 82%, transparent);
  animation: desbloqueo-velo var(--fz-duracion-panel) var(--fz-curva) both;
}

.desbloqueo-fondo {
  position: absolute;
  inset: 0;
}

@keyframes desbloqueo-velo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.desbloqueo-dialogo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: min(100%, 560px);
  max-height: calc(100dvh - 3rem);
  margin: 0;
  padding: clamp(1.5rem, 4vw, 2.25rem) clamp(1rem, 3.5vw, 2rem);
  overflow-y: auto;
  border: 2px solid color-mix(in srgb, var(--fz-oro-ornamento) 80%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  box-shadow: var(--fz-sombra-2);
  text-align: center;
  animation: desbloqueo-entrada var(--fz-duracion-panel) var(--fz-curva) both;
}

@keyframes desbloqueo-entrada {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.desbloqueo-dialogo:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.desbloqueo-antetitulo {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.desbloqueo-icono {
  display: block;
  width: min(140px, 42vw);
  max-width: 100%;
  height: auto;
  aspect-ratio: 5 / 6;
  object-fit: contain;
}

.desbloqueo-nombre {
  margin: 0;
  font-size: clamp(1.4rem, 2.5vw, 1.9rem);
  line-height: 1.3;
  text-wrap: balance;
}

.desbloqueo-descripcion {
  max-width: 44ch;
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 1rem;
  line-height: 1.55;
}

.desbloqueo-cola {
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 0.875rem;
}

.desbloqueo-boton {
  width: min(100%, 280px);
  margin-top: 0.35rem;
}

@media (prefers-reduced-motion: reduce) {
  .desbloqueo-capa,
  .desbloqueo-dialogo {
    animation: none;
  }
}
</style>
