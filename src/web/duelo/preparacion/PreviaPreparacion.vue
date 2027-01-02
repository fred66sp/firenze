<script setup lang="ts">
import { computed } from "vue";
import type { ColorElegido } from "../../../dominio/partida.ts";
import type { NivelIa } from "../../../ia/niveles.ts";
import { nivelIa } from "../../../ia/niveles.ts";
import type { Position } from "../../../motor/reversi.ts";
import { initialPosition } from "../../../motor/reversi.ts";
import type { Preferencias } from "../../../persistencia/preferencias.ts";
import type { Personalidad, SlugElenco } from "../../contenido/elenco.ts";
import {
  adversarioParaNivel,
  esAdversario,
  figuraElenco,
  normalizarPersonalidad,
  recursosElenco,
} from "../../contenido/elenco.ts";
import type { FichaReferencia } from "../../contenido/fichas.ts";
import { recursosIconos } from "../../contenido/iconos.ts";
import { recursosMateriales } from "../../contenido/materiales.ts";
import type { ModalidadVista } from "../../contenido/modalidades.ts";
import { MODALIDAD_PREDETERMINADA, MODALIDADES } from "../../contenido/modalidades.ts";
import Board from "../TableroDuelo.vue";

const props = defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<{
  (event: "empezar"): void;
  (event: "abrir-ficha", ficha: FichaReferencia): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);
const elenco = recursosElenco(base);

const NOMBRES_COLOR: Readonly<Record<ColorElegido, string>> = {
  negras: "Negras",
  blancas: "Blancas",
  aleatorio: "Aleatorio",
};

const POSICION_PREVIA: Position = initialPosition();

const personaElegida = computed(() => figuraElenco(normalizarPersonalidad(props.preferencias.personaje)));

const nivelElegido = computed<NivelIa>(() => props.preferencias.nivel);
const adversarioElegido = computed<SlugElenco>(() => adversarioParaNivel(props.preferencias.nivel));
const rivalElegido = computed(() => figuraElenco(adversarioElegido.value));

const modalidadElegida = computed<ModalidadVista>(
  () => MODALIDADES.find((modo) => modo.id === props.preferencias.modo) ?? MODALIDAD_PREDETERMINADA,
);

const resumenDatos = computed<readonly { readonly etiqueta: string; readonly valor: string }[]>(() => {
  const ayudas = props.preferencias.ayudas;
  const activas = [ayudas.sugerencias ? "Sugerencias" : null, ayudas.avisos ? "Avisos" : null].filter(
    (valor): valor is string => valor !== null,
  );
  return [
    { etiqueta: "Modalidad", valor: modalidadElegida.value.nombre },
    { etiqueta: "Dificultad", valor: nivelIa(nivelElegido.value).nombre },
    { etiqueta: "Color", valor: NOMBRES_COLOR[props.preferencias.color] },
    { etiqueta: "Ayudas", valor: activas.length > 0 ? activas.join(" y ") : "Ninguna" },
  ];
});

function abrirFichaPersonaje(personaje: Personalidad): void {
  emit("abrir-ficha", { tipo: "personalidad", id: personaje });
}

function abrirFichaAdversario(adversario: SlugElenco): void {
  if (esAdversario(adversario)) emit("abrir-ficha", { tipo: "adversario", id: adversario });
}

function abrirPreviaPersona(): void {
  abrirFichaPersonaje(normalizarPersonalidad(props.preferencias.personaje));
}

function abrirPreviaRival(): void {
  abrirFichaAdversario(adversarioElegido.value);
}

function empezar(): void {
  emit("empezar");
}
</script>

<template>
  <aside class="config-previa panel pergamino" aria-label="Previa del duelo">
    <div class="previa-duelo">
      <div class="previa-personaje">
        <p class="etiqueta">Personaje elegido</p>
        <button
          type="button"
          class="previa-ficha"
          :aria-label="`Abrir la ficha de ${personaElegida.nombre}`"
          aria-haspopup="dialog"
          @click="abrirPreviaPersona"
        >
          <img
            class="previa-retrato"
            :src="elenco.retrato[personaElegida.slug]"
            :alt="`Retrato de ${personaElegida.nombre}`"
            width="512"
            height="512"
            decoding="async"
          >
        </button>
        <h2 class="previa-nombre">{{ personaElegida.nombre }}</h2>
        <p class="previa-desc">{{ personaElegida.perfil }}</p>
      </div>

      <div class="previa-rival">
        <p class="etiqueta">Adversario elegido</p>
        <button
          type="button"
          class="previa-ficha"
          :aria-label="`Abrir la ficha de ${rivalElegido.nombre}`"
          aria-haspopup="dialog"
          @click="abrirPreviaRival"
        >
          <img
            class="previa-retrato"
            :src="elenco.retrato[rivalElegido.slug]"
            :alt="`Retrato de ${rivalElegido.nombre}`"
            width="512"
            height="512"
            decoding="async"
          >
        </button>
        <h2 class="previa-nombre">{{ rivalElegido.nombre }}</h2>
        <span class="previa-nivel">{{ nivelIa(nivelElegido).nombre }}</span>
        <p class="previa-desc">{{ nivelIa(nivelElegido).descripcion }}</p>
      </div>
    </div>

    <figure class="tablero-previa">
      <Board
        :position="POSICION_PREVIA"
        :recursos="recursos"
        :interactive="false"
        :show-legal="false"
        :muestra="true"
        label="Tablero de muestra de una partida de Reversi"
      />
    </figure>

    <dl class="resumen-datos">
      <div v-for="dato in resumenDatos" :key="dato.etiqueta" class="resumen-dato">
        <dt>{{ dato.etiqueta }}</dt>
        <dd>{{ dato.valor }}</dd>
      </div>
    </dl>

    <button type="button" class="boton primario resumen-empezar" @click="empezar">
      <img class="boton-icono" :src="iconos.jugar" alt="" aria-hidden="true" width="256" height="256">
      <span>Comenzar el duelo</span>
    </button>
  </aside>
</template>

<style scoped>
.config-previa {
  position: sticky;
  top: 16px;
  display: grid;
  gap: clamp(0.75rem, 1vw, 0.9rem);
  padding: clamp(1.8rem, 2.2vw, 2.2rem) clamp(0.9rem, 1.1vw, 1.15rem) clamp(0.9rem, 1vw, 1.05rem);
  border-radius: var(--fz-radio-l);
}

.previa-duelo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

.previa-rival,
.previa-personaje {
  display: grid;
  justify-items: center;
  gap: 6px;
  min-width: 0;
  text-align: center;
}

.config-previa .etiqueta {
  margin: 0;
  font-size: 0.8rem;
}

.previa-ficha {
  display: block;
  width: min(200px, 100%);
  padding: 0;
  border: 0;
  border-radius: var(--fz-radio-m);
  background: none;
  line-height: 0;
}

.previa-ficha:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.previa-retrato {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center 18%;
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-m);
  background: var(--fz-surface-2);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--fz-surface) 72%, transparent);
}

.previa-nombre {
  margin: 0;
  color: var(--fz-text);
  font-size: clamp(0.9rem, 1.2vw, 1rem);
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.previa-nivel {
  padding: 0.08rem 0.45rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 60%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-surface-2) 60%, transparent);
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
}

.previa-desc {
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 0.875rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.config-previa .tablero-previa {
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
  padding: clamp(0.4rem, 0.9vw, 0.55rem);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-m);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--fz-marfil) 30%, transparent), transparent 55%),
    color-mix(in srgb, var(--fz-surface-2) 64%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 50%, transparent);
}

.resumen-datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem 1rem;
  margin: 0;
  padding: 0.55rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 48%, transparent);
  border-radius: var(--fz-radio-m);
  background: color-mix(in srgb, var(--fz-surface-2) 55%, transparent);
}

.resumen-dato {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
}

.resumen-dato dt {
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.25;
  text-transform: uppercase;
}

.resumen-dato dd {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.resumen-empezar {
  width: 100%;
  min-height: 52px;
  margin: 0;
  padding: 0.65rem 1.4rem;
  font-size: 1rem;
}

@media (max-width: 980px) {
  .config-previa {
    position: static;
  }
}

@media (max-width: 560px) {
  .previa-duelo {
    gap: 8px;
  }
}
</style>
