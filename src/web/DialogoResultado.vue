<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import { recursosIconos } from './iconos.ts';
import type { ClaveIcono } from './iconos.ts';
import type { Resultado } from '../dominio/partida.ts';

const props = withDefaults(
  defineProps<{
    resultado: Resultado;
    titulo: string;
    texto: string;
    motivo: string;
    etiquetaAccion: string;
    serie?: string | null;
    etiquetaCerrar?: string;
  }>(),
  { serie: null, etiquetaCerrar: 'Cerrar' },
);

const emit = defineEmits<{
  (event: 'accion'): void;
  (event: 'cerrar'): void;
}>();

const ICONO_RESULTADO: Readonly<Record<Resultado, ClaveIcono>> = {
  victoria: 'estadoVictoria',
  derrota: 'estadoDerrota',
  empate: 'estadoEmpate',
};

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const iconos = recursosIconos(import.meta.env.BASE_URL);
const idBase = useId();
const idTitulo = `${idBase}-titulo`;
const idDescripcion = `${idBase}-descripcion`;

const dialogo = ref<HTMLElement | null>(null);
let focoPrevio: HTMLElement | null = null;

const icono = computed(() => iconos[ICONO_RESULTADO[props.resultado]]);

function accion(): void {
  emit('accion');
}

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
  <div class="resultado-capa">
    <div class="resultado-fondo" aria-hidden="true"></div>
    <section
      ref="dialogo"
      class="resultado-dialogo panel pergamino panel-ornamentado"
      :class="`resultado-dialogo--${props.resultado}`"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="idTitulo"
      :aria-describedby="idDescripcion"
      tabindex="-1"
      @keydown="alPulsarTecla"
    >
      <EsquinasPanel />
      <FiligranaCentral />
      <p class="resultado-antetitulo">Partida finalizada</p>
      <img
        class="resultado-icono"
        :src="icono"
        alt=""
        aria-hidden="true"
        width="256"
        height="256"
      />
      <h2 :id="idTitulo" class="resultado-titulo">{{ props.titulo }}</h2>
      <div :id="idDescripcion" class="resultado-detalle">
        <p class="resultado-texto">{{ props.texto }}</p>
        <p class="resultado-motivo">Motivo: {{ props.motivo }}</p>
        <p v-if="props.serie" class="resultado-serie">{{ props.serie }}</p>
      </div>
      <div class="resultado-acciones">
        <button type="button" class="boton primario" @click="accion">
          <img
            class="boton-icono"
            :src="iconos.siguiente"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
          />
          <span>{{ props.etiquetaAccion }}</span>
        </button>
        <button type="button" class="boton secundario" @click="cerrar">
          <img
            class="boton-icono"
            :src="iconos.cerrar"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
          />
          <span>{{ props.etiquetaCerrar }}</span>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.resultado-capa {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  overflow-x: hidden;
  overflow-y: auto;
  background: color-mix(in srgb, var(--fz-bg) 82%, transparent);
  animation: resultado-velo var(--fz-duracion-panel) var(--fz-curva) both;
}

.resultado-fondo {
  position: absolute;
  inset: 0;
}

@keyframes resultado-velo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.resultado-dialogo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  width: min(100%, 520px);
  max-height: calc(100dvh - 3rem);
  margin: 0;
  padding: clamp(1.5rem, 4vw, 2.25rem) clamp(1rem, 3.5vw, 2rem);
  overflow-y: auto;
  border: 2px solid color-mix(in srgb, var(--fz-oro-ornamento) 80%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  box-shadow: var(--fz-sombra-2);
  text-align: center;
  animation: resultado-entrada var(--fz-duracion-panel) var(--fz-curva) both;
}

@keyframes resultado-entrada {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.resultado-dialogo:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.resultado-antetitulo {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.resultado-icono {
  display: block;
  width: min(96px, 30vw);
  max-width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
}

.resultado-titulo {
  margin: 0;
  font-size: clamp(1.5rem, 2.8vw, 2rem);
  line-height: 1.3;
  text-wrap: balance;
}

.resultado-dialogo--victoria .resultado-titulo {
  color: var(--fz-victory);
}

.resultado-dialogo--derrota .resultado-titulo {
  color: var(--fz-defeat);
}

.resultado-dialogo--empate .resultado-titulo {
  color: var(--fz-draw);
}

.resultado-detalle {
  display: grid;
  gap: 0.35rem;
  justify-items: center;
}

.resultado-texto {
  margin: 0;
  color: var(--fz-text);
  font-size: 1rem;
  line-height: 1.5;
}

.resultado-motivo {
  margin: 0;
  padding: 0.18rem 0.65rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 60%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-surface-2) 78%, transparent);
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente-numeros);
  font-size: 0.82rem;
  line-height: 1.4;
}

.resultado-serie {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.4;
}

.resultado-acciones {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.55rem;
  margin-top: 0.4rem;
}

.resultado-acciones .boton {
  flex: 1 1 190px;
  max-width: 240px;
}

@media (prefers-reduced-motion: reduce) {
  .resultado-capa,
  .resultado-dialogo {
    animation: none;
  }
}
</style>
