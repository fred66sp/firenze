<script setup lang="ts">
import { computed } from "vue";
import { NIVELES_IA } from "../../../ia/niveles.ts";
import type { Preferencias } from "../../../persistencia/preferencias.ts";
import type { Personalidad, SlugElenco } from "../../contenido/elenco.ts";
import {
  adversarioParaNivel,
  esAdversario,
  figuraElenco,
  normalizarPersonalidad,
  PERSONALIDADES,
  recursosElenco,
} from "../../contenido/elenco.ts";
import type { FichaReferencia } from "../../contenido/fichas.ts";

const props = defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<(event: "abrir-ficha", ficha: FichaReferencia) => void>();

const base = import.meta.env.BASE_URL;
const elenco = recursosElenco(base);

const PERSONAJES_VISTA = PERSONALIDADES.map((id) => ({
  id,
  ...figuraElenco(id),
  retrato: elenco.retrato[id],
}));

const RIVALES_VISTA = NIVELES_IA.map((nivel, indice) => {
  const slug = adversarioParaNivel(nivel.id);
  const figura = figuraElenco(slug);
  return {
    id: nivel.id,
    slug,
    nombre: figura.nombre,
    retrato: elenco.retrato[slug],
    nivel: nivel.nombre,
    descripcion: nivel.descripcion,
    puntos: indice + 1,
  };
});

const personaElegida = computed(() => figuraElenco(normalizarPersonalidad(props.preferencias.personaje)));

function abrirFichaPersonaje(personaje: Personalidad): void {
  emit("abrir-ficha", { tipo: "personalidad", id: personaje });
}

function abrirFichaAdversario(adversario: SlugElenco): void {
  if (esAdversario(adversario)) emit("abrir-ficha", { tipo: "adversario", id: adversario });
}
</script>

<template>
  <fieldset class="grupo panel pergamino">
    <legend>Tu personaje</legend>
    <div class="niveles">
      <button
        v-for="personaje in PERSONAJES_VISTA"
        :key="personaje.id"
        type="button"
        class="tarjeta nivel"
        :class="{ seleccionado: personaElegida.slug === personaje.id }"
        :data-personaje="personaje.id"
        :aria-pressed="personaElegida.slug === personaje.id"
        aria-haspopup="dialog"
        @click="abrirFichaPersonaje(personaje.id)"
      >
        <img
          class="nivel-retrato"
          :src="personaje.retrato"
          alt=""
          width="512"
          height="512"
          loading="lazy"
          decoding="async"
        >
        <span class="nivel-cabecera">
          <strong class="nivel-figura">{{ personaje.nombre }}</strong>
        </span>
        <span class="nivel-descripcion">{{ personaje.perfil }}</span>
      </button>
    </div>
  </fieldset>

  <fieldset class="grupo panel pergamino">
    <legend>Rival</legend>
    <div class="niveles">
      <button
        v-for="nivel in RIVALES_VISTA"
        :key="nivel.id"
        type="button"
        class="tarjeta nivel"
        :class="{ seleccionado: preferencias.nivel === nivel.id }"
        :data-nivel="nivel.id"
        :aria-pressed="preferencias.nivel === nivel.id"
        aria-haspopup="dialog"
        @click="abrirFichaAdversario(nivel.slug)"
      >
        <img
          class="nivel-retrato"
          :src="nivel.retrato"
          alt=""
          width="512"
          height="512"
          loading="lazy"
          decoding="async"
        >
        <span class="nivel-cabecera">
          <strong class="nivel-figura">{{ nivel.nombre }}</strong>
          <span class="nivel-nombre">{{ nivel.nivel }}</span>
          <span class="nivel-puntos" aria-hidden="true">
            <i v-for="punto in 5" :key="punto" :class="{ encendido: punto <= nivel.puntos }" />
          </span>
        </span>
        <span class="nivel-descripcion">{{ nivel.descripcion }}</span>
      </button>
    </div>
  </fieldset>
</template>

<style scoped src="./comunes.css"></style>

<style scoped>
.niveles {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.tarjeta.nivel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  width: 100%;
  gap: 6px;
  padding: 10px;
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.nivel-retrato {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  object-position: center 18%;
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-s);
  background: var(--fz-surface-2);
}

.tarjeta.nivel:hover {
  border-color: color-mix(in srgb, var(--fz-accent) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.nivel.seleccionado {
  border-color: var(--fz-accent);
  background: linear-gradient(
    170deg,
    color-mix(in srgb, var(--fz-accent) 12%, var(--fz-surface)),
    var(--fz-surface)
  );
  box-shadow:
    inset 0 0 0 1px var(--fz-accent),
    inset 0 0 18px color-mix(in srgb, var(--fz-accent) 10%, transparent),
    inset 0 0 22px color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.nivel:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 26%, transparent),
    var(--fz-sombra-1);
}

.nivel-cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}

.nivel-figura {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
}

.nivel-nombre {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
}

.nivel-puntos {
  display: inline-flex;
  gap: 3px;
}

.nivel-puntos i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--fz-border);
}

.nivel-puntos i.encendido {
  background: var(--fz-accent);
}

.nivel-descripcion {
  color: var(--fz-text-soft);
  font-size: 0.82rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

@media (max-width: 760px) {
  .niveles {
    grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  .tarjeta.nivel {
    transition: none;
  }
}
</style>
