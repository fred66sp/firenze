<script setup lang="ts">
import { computed, useId } from 'vue';
import EsquinasPanel from './EsquinasPanel.vue';
import { nivelIa } from '../ia/niveles.ts';
import {
  FIGURAS_ADVERSARIOS,
  FIGURAS_PERSONALIDADES,
  esAdversario,
  esPersonalidad,
  recursosElenco,
} from './elenco.ts';
import type { FiguraElenco, SlugElenco } from './elenco.ts';
import { fichaDeAdversario, fichaDePersonalidad } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import { recursosIconos } from './iconos.ts';

const props = withDefaults(
  defineProps<{
    grupo: 'personalidades' | 'adversarios';
    seleccion: SlugElenco;
    mostrarAccion?: boolean;
  }>(),
  { mostrarAccion: false },
);

const emit = defineEmits<{
  (event: 'abrir', ficha: FichaReferencia): void;
  (event: 'configurar'): void;
}>();

const base = import.meta.env.BASE_URL;
const recursos = recursosElenco(base);
const iconos = recursosIconos(base);
const idTitulo = useId();

const figuras = computed<readonly FiguraElenco[]>(() =>
  props.grupo === 'personalidades' ? FIGURAS_PERSONALIDADES : FIGURAS_ADVERSARIOS,
);
const titulo = computed(() =>
  props.grupo === 'personalidades' ? 'Elige tu personalidad' : 'Desafía a tus adversarios',
);
const descripcion = computed(() =>
  props.grupo === 'personalidades'
    ? 'Cinco figuras que no alteran las reglas ni la dificultad. Cada una acumula su propio historial y sus condecoraciones.'
    : 'Uno por cada nivel del rival. El nivel define su comportamiento en el duelo.',
);
const etiquetaAccion = computed(() =>
  props.grupo === 'personalidades' ? 'Elegir personalidad' : 'Elegir adversario',
);
const iconoGrupo = computed(() =>
  props.grupo === 'personalidades' ? iconos.personaje : iconos.adversario,
);

function esSeleccionada(figura: FiguraElenco): boolean {
  return figura.slug === props.seleccion;
}

function nombreNivel(figura: FiguraElenco): string {
  return figura.nivel === undefined ? '' : nivelIa(figura.nivel).nombre;
}

function abrirFigura(figura: FiguraElenco): void {
  if (props.grupo === 'personalidades' && esPersonalidad(figura.slug)) {
    emit('abrir', fichaDePersonalidad(figura.slug));
    return;
  }
  if (props.grupo === 'adversarios' && esAdversario(figura.slug)) {
    emit('abrir', fichaDeAdversario(figura.slug));
  }
}

function configurar(): void {
  if (props.mostrarAccion) emit('configurar');
}
</script>

<template>
  <section
    class="elenco-panel panel pergamino panel-ornamentado"
    :class="`elenco-panel--${grupo}`"
    :aria-labelledby="idTitulo"
  >
    <EsquinasPanel />
    <header class="elenco-cabecera">
      <img
        class="elenco-icono-grupo"
        :src="iconoGrupo"
        alt=""
        aria-hidden="true"
        width="256"
        height="256"
        loading="lazy"
        decoding="async"
      />
      <h3 :id="idTitulo" class="elenco-titulo">{{ titulo }}</h3>
      <p class="elenco-descripcion">{{ descripcion }}</p>
    </header>

    <ul class="elenco-lista">
      <li
        v-for="figura in figuras"
        :key="figura.slug"
        class="elenco-figura"
        :class="{ 'elenco-figura--seleccionada': esSeleccionada(figura) }"
      >
        <figure class="elenco-ficha">
          <button
            type="button"
            class="elenco-marco"
            :aria-label="`Abrir la ficha de ${figura.nombre}`"
            aria-haspopup="dialog"
            @click="abrirFigura(figura)"
          >
            <span
              v-if="esSeleccionada(figura)"
              class="elenco-distintivo"
              aria-hidden="true"
            >
              <img
                class="boton-icono"
                :src="iconos.confirmar"
                alt=""
                aria-hidden="true"
                width="256"
                height="256"
              />
            </span>
            <img
              class="elenco-retrato"
              :src="recursos.retrato[figura.slug]"
              alt=""
              width="512"
              height="512"
              loading="lazy"
              decoding="async"
            />
          </button>
          <figcaption class="elenco-texto">
            <strong class="elenco-nombre">{{ figura.nombre }}</strong>
            <span v-if="nombreNivel(figura)" class="elenco-nivel">{{ nombreNivel(figura) }}</span>
            <span v-if="esSeleccionada(figura)" class="visually-hidden">Seleccionado</span>
          </figcaption>
        </figure>
      </li>
    </ul>

    <div v-if="mostrarAccion" class="elenco-pie">
      <button type="button" class="boton secundario elenco-accion" @click="configurar">
        <img
          class="boton-icono"
          :src="iconoGrupo"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <span>{{ etiquetaAccion }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.elenco-panel {
  display: flex;
  flex-direction: column;
  gap: clamp(0.7rem, 1.4vw, 1rem);
  min-width: 0;
  padding: clamp(1.1rem, 2.2vw, 1.6rem) clamp(0.75rem, 2vw, 1.25rem);
}

.elenco-cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
  text-align: center;
}

.elenco-icono-grupo {
  display: block;
  width: clamp(34px, 4vw, 46px);
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  margin-bottom: 0.1rem;
  filter: drop-shadow(0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent));
}

.elenco-titulo {
  color: var(--fz-text);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(1.15rem, 1.6vw, 1.35rem);
  line-height: 1.25;
}

.elenco-descripcion {
  color: var(--fz-text-soft);
  font-size: 0.9rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.elenco-lista {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: clamp(4px, 0.8vw, 8px);
  align-items: start;
  margin: 0;
  padding: 0;
  list-style: none;
}

.elenco-figura {
  min-width: 0;
}

.elenco-ficha {
  display: grid;
  justify-items: center;
  gap: 0.35rem;
  min-width: 0;
  margin: 0;
}

.elenco-marco {
  position: relative;
  display: block;
  width: 100%;
  min-width: 0;
  padding: 3px;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 70%, var(--fz-border-strong));
  border-radius: var(--fz-radio-m);
  background: linear-gradient(
    150deg,
    color-mix(in srgb, var(--fz-oro-ornamento) 35%, var(--fz-surface-2)),
    color-mix(in srgb, var(--fz-border-strong) 65%, var(--fz-nogal-profundo))
  );
  box-shadow:
    var(--fz-sombra-1),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 18%, transparent);
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.elenco-marco:hover {
  border-color: var(--fz-oro-ornamento);
  transform: translateY(-1px);
}

.elenco-figura--seleccionada .elenco-marco {
  border-color: var(--fz-accent);
  box-shadow:
    0 0 0 1px var(--fz-accent),
    var(--fz-sombra-1),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-accent) 30%, transparent);
}

.elenco-retrato {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center 18%;
  border-radius: var(--fz-radio-s);
  background: var(--fz-surface-2);
}

.elenco-distintivo {
  position: absolute;
  top: -5px;
  right: -5px;
  z-index: 2;
  display: grid;
  place-items: center;
  width: clamp(20px, 1.8vw, 24px);
  height: clamp(20px, 1.8vw, 24px);
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 70%, var(--fz-marfil));
  border-radius: 50%;
  background: radial-gradient(
    circle at 34% 28%,
    var(--fz-accent) 0%,
    color-mix(in srgb, var(--fz-accent) 62%, var(--fz-nogal-profundo)) 58%,
    var(--fz-nogal-profundo) 100%
  );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-nogal-profundo) 70%, transparent),
    var(--fz-sombra-1);
}

.elenco-distintivo .boton-icono {
  width: 72%;
  height: 72%;
}

.elenco-texto {
  display: grid;
  justify-items: center;
  gap: 2px;
  min-width: 0;
  text-align: center;
}

.elenco-nombre {
  color: var(--fz-text);
  font-size: clamp(0.72rem, 1.1vw, 0.92rem);
  font-weight: 700;
  line-height: 1.25;
  overflow-wrap: break-word;
}

.elenco-nivel {
  max-width: 100%;
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(0.65rem, 0.95vw, 0.78rem);
  letter-spacing: 0.02em;
  line-height: 1.3;
  overflow-wrap: anywhere;
  text-transform: uppercase;
}

.elenco-pie {
  display: flex;
  justify-content: center;
  margin-top: auto;
}

.elenco-accion {
  width: min(100%, 220px);
}

/* Fondo propio de cada grupo: verde inglés para personalidades, burdeos para adversarios. */
.elenco-panel--personalidades,
.elenco-panel--adversarios {
  --elenco-fondo-claro: var(--fz-grupo-personalidad-claro);
  --elenco-fondo: var(--fz-grupo-personalidad-fondo);
  --elenco-fondo-2: var(--fz-grupo-personalidad-fondo-2);
  color: var(--fz-texto-sobre-oscuro);
  border-color: color-mix(in srgb, var(--fz-grupo-oro) 82%, var(--fz-border-strong));
  background-color: var(--elenco-fondo);
  background-image:
    var(--art-cuero-tenido),
    var(--fz-grupo-cuero-luz),
    linear-gradient(
      165deg,
      var(--elenco-fondo-claro) 0%,
      var(--elenco-fondo) 52%,
      var(--elenco-fondo-2) 100%
    );
  background-position: center;
  background-size: var(--fz-grupo-cuero-tamano), auto, auto;
  background-repeat: repeat, no-repeat, no-repeat;
  background-blend-mode: multiply, normal, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 42%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--elenco-fondo-2) 82%, transparent),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 36%, transparent),
    inset 0 0 28px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent),
    var(--fz-sombra-2);
}

.elenco-panel--adversarios {
  --elenco-fondo-claro: var(--fz-grupo-adversario-claro);
  --elenco-fondo: var(--fz-grupo-adversario-fondo);
  --elenco-fondo-2: var(--fz-grupo-adversario-fondo-2);
}

.elenco-panel--personalidades .elenco-titulo,
.elenco-panel--adversarios .elenco-titulo {
  color: var(--fz-grupo-oro);
}

.elenco-panel--personalidades .elenco-descripcion,
.elenco-panel--adversarios .elenco-descripcion {
  color: var(--fz-grupo-texto-suave);
}

.elenco-panel--personalidades .elenco-nombre,
.elenco-panel--adversarios .elenco-nombre {
  color: var(--fz-texto-sobre-oscuro);
}

.elenco-panel--personalidades .elenco-nivel,
.elenco-panel--adversarios .elenco-nivel {
  color: var(--fz-grupo-texto-suave);
}

.elenco-panel--personalidades .elenco-figura--seleccionada .elenco-marco,
.elenco-panel--adversarios .elenco-figura--seleccionada .elenco-marco {
  border-color: var(--fz-grupo-oro);
  box-shadow:
    0 0 0 1px var(--fz-grupo-oro),
    var(--fz-sombra-1),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 32%, transparent);
}

.elenco-panel--personalidades .elenco-distintivo,
.elenco-panel--adversarios .elenco-distintivo {
  border-color: color-mix(in srgb, var(--fz-grupo-oro) 75%, var(--fz-marfil));
  background: radial-gradient(
    circle at 34% 28%,
    var(--fz-nogal) 0%,
    var(--fz-nogal-profundo) 100%
  );
}

@media (max-width: 420px) {
  .elenco-panel {
    padding: 0.85rem 0.75rem;
  }
  /* A 320–420 px los cinco retratos no caben con nombre legible: 3 + 2. */
  .elenco-lista {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.5rem 0.4rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .elenco-marco {
    transition: none;
  }
  .elenco-marco:hover {
    transform: none;
  }
}
</style>
