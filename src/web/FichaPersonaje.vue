<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import { contenidoFicha, fichasVecinas } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import { recursosIconos } from './iconos.ts';

const props = withDefaults(
  defineProps<{
    ficha: FichaReferencia;
    puedeElegir?: boolean;
  }>(),
  { puedeElegir: false },
);

const emit = defineEmits<{
  (event: 'cerrar'): void;
  (event: 'elegir', ficha: FichaReferencia): void;
  (event: 'navegar', ficha: FichaReferencia): void;
}>();

const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const idBase = useId();
const idTitulo = `${idBase}-titulo`;
const idPerfil = `${idBase}-perfil`;

const dialogo = ref<HTMLElement | null>(null);
const imagenFallida = ref(false);
const navegado = ref(false);
let focoPrevio: HTMLElement | null = null;

const contenido = computed(() => contenidoFicha(props.ficha, base));
const vecinas = computed(() => fichasVecinas(props.ficha));
const etiquetaTipo = computed(() =>
  contenido.value.tipo === 'personalidad' ? 'Personalidad' : 'Adversario',
);
const etiquetaElegir = computed(() =>
  contenido.value.tipo === 'personalidad' ? 'Elegir personalidad' : 'Elegir adversario',
);
const etiquetaAnterior = computed(() =>
  contenido.value.tipo === 'personalidad' ? 'Personalidad anterior' : 'Adversario anterior',
);
const etiquetaSiguiente = computed(() =>
  contenido.value.tipo === 'personalidad' ? 'Personalidad siguiente' : 'Adversario siguiente',
);
const imagenActual = computed(() =>
  imagenFallida.value ? contenido.value.retrato : contenido.value.cuerpo,
);
const altImagen = computed(() =>
  imagenFallida.value
    ? `Retrato de ${contenido.value.nombre}`
    : `Ilustración de cuerpo entero de ${contenido.value.nombre}`,
);
const anchoImagen = computed(() => (imagenFallida.value ? 512 : 1024));
const altoImagen = computed(() => (imagenFallida.value ? 512 : 1536));

function esCampoEditable(objetivo: EventTarget | null): boolean {
  if (!(objetivo instanceof HTMLElement)) return false;
  return (
    objetivo.tagName === 'INPUT' ||
    objetivo.tagName === 'SELECT' ||
    objetivo.tagName === 'TEXTAREA' ||
    objetivo.isContentEditable ||
    objetivo.closest('[contenteditable]:not([contenteditable="false"])') !== null
  );
}

function precargarVecinas(): void {
  if (typeof Image === 'undefined') return;
  for (const vecina of [vecinas.value.anterior, vecinas.value.siguiente]) {
    const imagen = new Image();
    imagen.src = contenidoFicha(vecina, base).cuerpo;
  }
}

function cerrar(): void {
  emit('cerrar');
}

function elegir(): void {
  emit('elegir', props.ficha);
}

function navegar(destino: FichaReferencia): void {
  emit('navegar', destino);
}

function alFallarImagen(): void {
  imagenFallida.value = true;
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
    cerrar();
    return;
  }
  if (evento.key === 'ArrowLeft' || evento.key === 'ArrowRight') {
    if (
      evento.defaultPrevented ||
      evento.altKey ||
      evento.ctrlKey ||
      evento.metaKey ||
      evento.shiftKey ||
      esCampoEditable(evento.target)
    ) {
      return;
    }
    evento.preventDefault();
    navegar(evento.key === 'ArrowLeft' ? vecinas.value.anterior : vecinas.value.siguiente);
    return;
  }
  atraparFoco(evento);
}

watch(
  () => props.ficha,
  () => {
    imagenFallida.value = false;
    navegado.value = true;
    precargarVecinas();
  },
);

onMounted(() => {
  const activo = document.activeElement;
  focoPrevio = activo instanceof HTMLElement ? activo : null;
  dialogo.value?.focus();
  precargarVecinas();
});

onBeforeUnmount(() => {
  const previo = focoPrevio;
  focoPrevio = null;
  if (previo instanceof HTMLElement && previo.isConnected) previo.focus();
});
</script>

<template>
  <div class="ficha-capa">
    <div class="ficha-fondo" aria-hidden="true" @click="cerrar"></div>
    <section
      ref="dialogo"
      class="ficha-dialogo panel pergamino panel-ornamentado"
      :class="
        contenido.tipo === 'personalidad'
          ? 'ficha-dialogo--personalidad'
          : 'ficha-dialogo--adversario'
      "
      role="dialog"
      aria-modal="true"
      :aria-labelledby="idTitulo"
      :aria-describedby="idPerfil"
      tabindex="-1"
      :data-ficha="contenido.id"
      @keydown="alPulsarTecla"
    >
      <EsquinasPanel />

      <button
        type="button"
        class="ficha-cerrar"
        :aria-label="`Cerrar la ficha de ${contenido.nombre}`"
        @click="cerrar"
      >
        <img
          class="ficha-control-icono"
          :src="iconos.cerrar"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
      </button>

      <button
        type="button"
        class="ficha-nav ficha-nav--anterior"
        :aria-label="etiquetaAnterior"
        @click="navegar(vecinas.anterior)"
      >
        <img
          class="ficha-control-icono"
          :src="iconos.anterior"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
      </button>

      <button
        type="button"
        class="ficha-nav ficha-nav--siguiente"
        :aria-label="etiquetaSiguiente"
        @click="navegar(vecinas.siguiente)"
      >
        <img
          class="ficha-control-icono"
          :src="iconos.siguiente"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
      </button>

      <div class="ficha-cuerpo" :class="{ 'ficha-cuerpo--navegado': navegado }">
        <figure class="ficha-ilustracion">
          <img
            :key="`imagen-${contenido.id}`"
            class="ficha-imagen"
            :src="imagenActual"
            :alt="altImagen"
            :width="anchoImagen"
            :height="altoImagen"
            decoding="async"
            @error="alFallarImagen"
          />
        </figure>

        <div class="ficha-contenido">
          <FiligranaCentral />
          <div :key="`texto-${contenido.id}`" class="ficha-narrativa">
            <p class="ficha-tipo">{{ etiquetaTipo }}</p>
            <h2 :id="idTitulo" class="ficha-nombre">{{ contenido.nombre }}</h2>
            <p :id="idPerfil" class="ficha-perfil">{{ contenido.perfil }}</p>
            <dl class="ficha-datos">
              <div>
                <dt>Indumentaria</dt>
                <dd>{{ contenido.indumentaria }}</dd>
              </div>
              <div>
                <dt>Ambientación</dt>
                <dd>{{ contenido.ambientacion }}</dd>
              </div>
            </dl>
            <p v-if="contenido.tipo === 'adversario' && contenido.nivel" class="ficha-nivel">
              Nivel: {{ contenido.nivel }}
            </p>
            <p
              v-if="contenido.tipo === 'adversario' && contenido.dificultad"
              class="ficha-dificultad"
            >
              {{ contenido.dificultad }}
            </p>
            <blockquote class="ficha-cita">
              <p>«{{ contenido.cita }}»</p>
            </blockquote>
          </div>
          <div v-if="puedeElegir" class="ficha-acciones">
            <button type="button" class="boton primario ficha-elegir" @click="elegir">
              <img
                class="boton-icono"
                :src="iconos.confirmar"
                alt=""
                aria-hidden="true"
                width="256"
                height="256"
              />
              <span>{{ etiquetaElegir }}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ficha-capa {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 1.85rem clamp(1.85rem, 2.6vw, 2.4rem);
  overflow-x: hidden;
  overflow-y: auto;
  background: color-mix(in srgb, var(--fz-bg) 82%, transparent);
  animation: ficha-velo var(--fz-duracion-panel) var(--fz-curva) both;
}

.ficha-fondo {
  position: absolute;
  inset: 0;
}

@keyframes ficha-velo {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.ficha-dialogo {
  position: relative;
  width: min(100%, 1040px);
  max-height: min(calc(100dvh - 3.7rem), 820px);
  margin: 0;
  padding: 0;
  overflow: visible;
  border: 2px solid color-mix(in srgb, var(--fz-oro-ornamento) 80%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  box-shadow: var(--fz-sombra-2);
  animation: ficha-entrada var(--fz-duracion-panel) var(--fz-curva) both;
}

@keyframes ficha-entrada {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.ficha-dialogo::after {
  content: "";
  position: absolute;
  inset: 5px;
  z-index: 2;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 62%, var(--fz-marfil));
  border-radius: calc(var(--fz-radio-l) - 4px);
  pointer-events: none;
}

.ficha-dialogo :deep(.panel-esquina) {
  z-index: 3;
}

.ficha-dialogo:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

/* Fondo del grupo en la columna de la ilustración: verde inglés o burdeos. */
.ficha-dialogo--personalidad {
  --ficha-fondo-grupo-claro: var(--fz-grupo-personalidad-claro);
  --ficha-fondo-grupo: var(--fz-grupo-personalidad-fondo);
  --ficha-fondo-grupo-2: var(--fz-grupo-personalidad-fondo-2);
}

.ficha-dialogo--adversario {
  --ficha-fondo-grupo-claro: var(--fz-grupo-adversario-claro);
  --ficha-fondo-grupo: var(--fz-grupo-adversario-fondo);
  --ficha-fondo-grupo-2: var(--fz-grupo-adversario-fondo-2);
}

/* Controles superpuestos en los bordes, como en Jade VI. */
.ficha-cerrar,
.ficha-nav {
  position: absolute;
  z-index: 5;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  min-height: 44px;
  padding: 0.32rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 82%, var(--fz-border-strong));
  border-radius: 999px;
  background: linear-gradient(180deg, var(--fz-surface), var(--fz-surface-2));
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 42%, transparent),
    var(--fz-sombra-1);
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.ficha-cerrar {
  top: -23px;
  left: 50%;
  transform: translateX(-50%);
}

.ficha-nav {
  top: 50%;
  transform: translateY(-50%);
}

.ficha-nav--anterior {
  left: -23px;
}

.ficha-nav--siguiente {
  right: -23px;
}

.ficha-cerrar:hover,
.ficha-nav:hover {
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    var(--fz-sombra-2);
}

.ficha-cerrar:hover {
  transform: translateX(-50%) scale(1.06);
}

.ficha-nav:hover {
  transform: translateY(-50%) scale(1.06);
}

.ficha-cerrar:active {
  transform: translateX(-50%) scale(0.98);
}

.ficha-nav:active {
  transform: translateY(-50%) scale(0.98);
}

.ficha-control-icono {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.ficha-cuerpo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  max-height: inherit;
  min-width: 0;
  overflow-y: auto;
  border-radius: inherit;
  overscroll-behavior: contain;
}

.ficha-ilustracion {
  display: grid;
  place-items: center;
  min-width: 0;
  margin: 0;
  padding: clamp(0.9rem, 2vw, 1.4rem);
  border-right: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 70%, var(--fz-border));
  border-radius: var(--fz-radio-l) 0 0 var(--fz-radio-l);
  background-color: var(--ficha-fondo-grupo);
  background-image:
    var(--art-cuero-tenido),
    var(--fz-grupo-cuero-luz),
    linear-gradient(
      165deg,
      var(--ficha-fondo-grupo-claro) 0%,
      var(--ficha-fondo-grupo) 52%,
      var(--ficha-fondo-grupo-2) 100%
    );
  background-position: center;
  background-size: var(--fz-grupo-cuero-tamano), auto, auto;
  background-repeat: repeat, no-repeat, no-repeat;
  background-blend-mode: multiply, normal, normal;
}

.ficha-imagen {
  display: block;
  width: 100%;
  height: auto;
  max-height: min(86dvh, 760px);
  object-fit: contain;
  object-position: center;
  filter: drop-shadow(0 12px 18px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent));
}

.ficha-contenido {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.85rem;
  min-width: 0;
  padding: clamp(1rem, 2.4vw, 1.85rem);
  padding-top: clamp(2.6rem, 4.6vw, 3.4rem);
  border-radius: 0 var(--fz-radio-l) var(--fz-radio-l) 0;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-surface) 86%, var(--fz-bg-2)),
    color-mix(in srgb, var(--fz-surface-2) 88%, var(--fz-bg-2))
  );
}

.ficha-narrativa {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  text-align: center;
}

.ficha-tipo {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}

.ficha-nombre {
  margin: 0;
  color: var(--fz-text);
  font-size: clamp(1.55rem, 2.8vw, 2.15rem);
  line-height: 1.3;
  text-align: center;
  text-wrap: balance;
}

.ficha-perfil {
  max-width: 48ch;
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 1.02rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.ficha-datos {
  display: grid;
  gap: 0.5rem;
  width: 100%;
  margin: 0.25rem 0 0;
  padding: 0.75rem 0.9rem;
  border-top: 1px solid color-mix(in srgb, var(--fz-border) 70%, transparent);
  border-bottom: 1px solid color-mix(in srgb, var(--fz-border) 70%, transparent);
  text-align: left;
}

.ficha-datos > div {
  display: grid;
  gap: 0.15rem;
}

.ficha-datos dt {
  color: var(--fz-text-tenue);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.ficha-datos dd {
  margin: 0;
  color: var(--fz-text);
  font-size: 0.98rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.ficha-nivel {
  margin: 0;
  color: var(--fz-text);
  font-weight: 700;
}

.ficha-dificultad {
  max-width: 46ch;
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 0.92rem;
  line-height: 1.5;
}

.ficha-cita {
  max-width: 44ch;
  margin: 0.15rem 0 0;
  padding: 0;
  color: var(--fz-accent);
  font-size: 1.05rem;
  font-style: italic;
  font-weight: 600;
  line-height: 1.45;
  text-wrap: balance;
}

.ficha-cita p {
  margin: 0;
}

.ficha-acciones {
  display: flex;
  justify-content: center;
  padding-top: 0.35rem;
}

.ficha-elegir {
  width: min(100%, 360px);
  min-width: 190px;
}

@media (max-width: 760px) {
  .ficha-capa {
    padding: 1.85rem 1.85rem 1rem;
  }
  .ficha-dialogo {
    max-height: min(calc(100dvh - 3.2rem), 92dvh);
  }
  .ficha-cuerpo {
    grid-template-columns: minmax(0, 1fr);
  }
  .ficha-ilustracion {
    padding: 1.75rem 0.75rem 0.5rem;
    border-right: 0;
    border-bottom: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 70%, var(--fz-border));
    border-radius: var(--fz-radio-l) var(--fz-radio-l) 0 0;
  }
  .ficha-imagen {
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: min(38dvh, 340px);
  }
  .ficha-contenido {
    padding: 0.9rem 1rem 1.1rem;
    gap: 0.55rem;
    border-radius: 0 0 var(--fz-radio-l) var(--fz-radio-l);
  }
  .ficha-elegir {
    width: 100%;
    min-width: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ficha-capa,
  .ficha-dialogo,
  .ficha-cerrar,
  .ficha-nav {
    animation: none;
    transition: none;
  }
  .ficha-cerrar:hover,
  .ficha-cerrar:active {
    transform: translateX(-50%);
  }
  .ficha-nav:hover,
  .ficha-nav:active {
    transform: translateY(-50%);
  }
}
</style>
