<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useId } from 'vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import { recursosIconos } from './iconos.ts';

const props = withDefaults(
  defineProps<{
    titulo: string;
    descripcion?: string;
    textoConfirmar?: string;
    textoCancelar?: string;
  }>(),
  {
    descripcion: '',
    textoConfirmar: 'Sí, empezar',
    textoCancelar: 'Seguir jugando',
  },
);

const emit = defineEmits<{
  (event: 'confirmar'): void;
  (event: 'cancelar'): void;
}>();

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const iconos = recursosIconos(import.meta.env.BASE_URL);
const idBase = useId();
const idTitulo = `${idBase}-titulo`;
const idDescripcion = `${idBase}-descripcion`;

const dialogo = ref<HTMLElement | null>(null);
let focoPrevio: HTMLElement | null = null;

function confirmar(): void {
  emit('confirmar');
}

function cancelar(): void {
  emit('cancelar');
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
    if (!evento.repeat) cancelar();
    return;
  }
  atraparFoco(evento);
}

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
  <div class="confirmacion-capa">
    <div class="confirmacion-fondo" aria-hidden="true"></div>
    <section
      ref="dialogo"
      class="confirmacion-dialogo panel pergamino panel-ornamentado"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="idTitulo"
      :aria-describedby="props.descripcion ? idDescripcion : undefined"
      tabindex="-1"
      @keydown="alPulsarTecla"
    >
      <EsquinasPanel />
      <FiligranaCentral />
      <p class="confirmacion-antetitulo">Firenze · El arte de la estrategia</p>
      <h2 :id="idTitulo" class="confirmacion-titulo">{{ props.titulo }}</h2>
      <p v-if="props.descripcion" :id="idDescripcion" class="confirmacion-descripcion">
        {{ props.descripcion }}
      </p>
      <div class="confirmacion-acciones">
        <button type="button" class="boton secundario" @click="cancelar">
          <img
            class="boton-icono"
            :src="iconos.cerrar"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
          />
          <span>{{ props.textoCancelar }}</span>
        </button>
        <button type="button" class="boton primario" @click="confirmar">
          <img
            class="boton-icono"
            :src="iconos.confirmar"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
          />
          <span>{{ props.textoConfirmar }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.confirmacion-capa {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  overflow-x: hidden;
  overflow-y: auto;
  background: color-mix(in srgb, var(--fz-bg) 82%, transparent);
  animation: confirmacion-velo var(--fz-duracion-panel) var(--fz-curva) both;
}

.confirmacion-fondo {
  position: absolute;
  inset: 0;
}

@keyframes confirmacion-velo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.confirmacion-dialogo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: min(100%, 500px);
  max-height: calc(100dvh - 3rem);
  margin: 0;
  padding: clamp(1.5rem, 4vw, 2.25rem) clamp(1rem, 3.5vw, 2rem);
  overflow-y: auto;
  border: 2px solid color-mix(in srgb, var(--fz-oro-ornamento) 80%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  box-shadow: var(--fz-sombra-2);
  text-align: center;
  animation: confirmacion-entrada var(--fz-duracion-panel) var(--fz-curva) both;
}

@keyframes confirmacion-entrada {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.confirmacion-dialogo:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.confirmacion-antetitulo {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.confirmacion-titulo {
  margin: 0;
  font-size: clamp(1.3rem, 2.4vw, 1.7rem);
  line-height: 1.3;
  text-wrap: balance;
}

.confirmacion-descripcion {
  max-width: 44ch;
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 1rem;
  line-height: 1.55;
}

.confirmacion-acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.55rem;
  margin-top: 0.35rem;
}

.confirmacion-acciones .boton {
  flex: 1 1 190px;
  max-width: 240px;
}

@media (prefers-reduced-motion: reduce) {
  .confirmacion-capa,
  .confirmacion-dialogo {
    animation: none;
  }
}
</style>
