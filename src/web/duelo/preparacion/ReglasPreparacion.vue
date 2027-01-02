<script setup lang="ts">
import { computed } from "vue";
import type { ColorElegido } from "../../../dominio/partida.ts";
import type { Preferencias } from "../../../persistencia/preferencias.ts";
import { OPCIONES_APARIENCIA } from "../../comun/apariencia.ts";
import { recursosIconos } from "../../contenido/iconos.ts";
import { recursosMateriales } from "../../contenido/materiales.ts";
import type { ModalidadVista } from "../../contenido/modalidades.ts";
import { MODALIDAD_PREDETERMINADA, MODALIDADES } from "../../contenido/modalidades.ts";

interface ColorVista {
  readonly id: ColorElegido;
  readonly nombre: string;
  readonly piezas: readonly string[];
}

const props = defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<(event: "cambiar", cambio: Partial<Preferencias>) => void>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);

const COLORES_VISTA: readonly ColorVista[] = [
  { id: "negras", nombre: "Negras", piezas: [recursos.fichaOscura] },
  { id: "blancas", nombre: "Blancas", piezas: [recursos.fichaClara] },
  {
    id: "aleatorio",
    nombre: "Aleatorio",
    piezas: [recursos.fichaClara, recursos.fichaOscura],
  },
];

const modalidadElegida = computed<ModalidadVista>(
  () => MODALIDADES.find((modo) => modo.id === props.preferencias.modo) ?? MODALIDAD_PREDETERMINADA,
);

function emitir(cambio: Partial<Preferencias>): void {
  emit("cambiar", cambio);
}
</script>

<template>
  <fieldset class="grupo panel pergamino">
    <legend>Modo</legend>
    <div class="modos-config">
      <label v-for="modo in MODALIDADES" :key="modo.id" class="tarjeta modo-config">
        <input
          class="control"
          type="radio"
          name="modalidad"
          :value="modo.id"
          :checked="preferencias.modo === modo.id"
          @change="emitir({ modo: modo.id })"
        >
        <span class="modo-config-etiqueta">
          <img
            class="modo-icono"
            :src="iconos[modo.icono]"
            alt=""
            aria-hidden="true"
            width="256"
            height="256"
            loading="lazy"
            decoding="async"
          >
          <span>{{ modo.nombre }}</span>
        </span>
      </label>
    </div>
    <p class="nota">{{ modalidadElegida.descripcion }}</p>
  </fieldset>

  <div class="config-ajustes">
    <fieldset class="grupo panel pergamino">
      <legend>Color de las fichas</legend>
      <div class="colores">
        <label
          v-for="color in COLORES_VISTA"
          :key="color.id"
          class="tarjeta color-tarjeta"
          :class="{ seleccionado: preferencias.color === color.id }"
          :data-color="color.id"
        >
          <input
            class="control"
            type="radio"
            name="color"
            :value="color.id"
            :checked="preferencias.color === color.id"
            @change="emitir({ color: color.id })"
          >
          <span v-if="preferencias.color === color.id" class="distintivo" aria-hidden="true">◆</span>
          <span class="color-piezas" aria-hidden="true">
            <img
              v-for="(pieza, indice) in color.piezas"
              :key="indice"
              class="color-pieza"
              :class="{ dual: color.piezas.length > 1 }"
              :src="pieza"
              alt=""
              width="255"
              height="255"
              loading="lazy"
              decoding="async"
            >
          </span>
          <span class="tarjeta-nombre">{{ color.nombre }}</span>
          <span v-if="preferencias.color === color.id" class="visually-hidden"> Seleccionado </span>
        </label>
      </div>
      <p class="nota">
        El color decide con qué fichas abres la partida; no cambia las reglas ni la dificultad.
      </p>
    </fieldset>

    <fieldset class="grupo panel pergamino">
      <legend>Apariencia</legend>
      <div class="segmentado">
        <button
          v-for="opcion in OPCIONES_APARIENCIA"
          :key="opcion.valor || 'auto'"
          type="button"
          :aria-pressed="preferencias.apariencia === opcion.valor"
          @click="emitir({ apariencia: opcion.valor })"
        >
          {{ opcion.etiqueta }}
        </button>
      </div>
    </fieldset>
  </div>
</template>

<style scoped src="./comunes.css"></style>

<style scoped>
.config-ajustes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1rem, 1.8vw, 1.625rem);
}

.tarjeta .control {
  position: absolute;
  top: 0.35rem;
  left: 0.35rem;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}

.modos-config {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.tarjeta.modo-config {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 10px 15px;
  font-size: 0.9rem;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva),
    color var(--fz-duracion-micro) var(--fz-curva);
}

.modo-config-etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.modo-icono {
  display: block;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.tarjeta.modo-config:hover {
  border-color: color-mix(in srgb, var(--fz-accent) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.modo-config:has(.control:checked) {
  border-color: var(--fz-accent);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 85% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 20%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-accent) 78%, var(--fz-marfil)) 0%,
      var(--fz-accent) 48%,
      color-mix(in srgb, var(--fz-accent) 64%, var(--fz-nogal-profundo)) 100%
    );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 72%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    inset 0 0 14px color-mix(in srgb, var(--fz-marfil) 16%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 35%, transparent);
}

.tarjeta.modo-config:has(.control):active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent);
}

.colores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 0.45rem;
}

.tarjeta.color-tarjeta {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  gap: 0.25rem;
  padding: 0.5rem 0.25rem 0.45rem;
  text-align: center;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.tarjeta.color-tarjeta.seleccionado {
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

.color-piezas {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 3.15rem;
}

.color-pieza {
  display: block;
  height: 3rem;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}

.color-pieza.dual {
  height: 2.2rem;
  margin-inline: -0.2rem;
}

.tarjeta-nombre {
  color: var(--fz-text);
  font-family: var(--fz-fuente);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: break-word;
}

.distintivo {
  position: absolute;
  top: 0.28rem;
  right: 0.28rem;
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  border: 1px solid var(--fz-oro-ornamento);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 25%,
    var(--fz-accent),
    color-mix(in srgb, var(--fz-accent) 58%, var(--fz-nogal-profundo)) 70%
  );
  box-shadow: 0 2px 6px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
  color: var(--fz-texto-sobre-oscuro);
  font-size: 0.56rem;
  line-height: 1;
}

.segmentado {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  width: fit-content;
  max-width: 100%;
  padding: 4px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-nogal-profundo) 14%, transparent),
      color-mix(in srgb, var(--fz-marfil) 22%, transparent)
    ),
    color-mix(in srgb, var(--fz-surface-2) 68%, transparent);
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 72%, var(--fz-border-strong));
  border-radius: 6px;
  box-shadow:
    inset 0 1px 3px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent),
    0 1px 0 color-mix(in srgb, var(--fz-marfil) 45%, transparent);
}

.segmentado button {
  min-height: 44px;
  padding: 8px 14px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-papel-brillo) 67%, transparent),
    color-mix(in srgb, var(--fz-border) 12%, transparent)
  );
  border: 1px solid color-mix(in srgb, var(--fz-border-strong) 45%, transparent);
  border-radius: 4px;
  color: var(--fz-text-soft);
  font: inherit;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--ui-papel-brillo) 43%, transparent);
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.segmentado button:hover {
  color: var(--fz-text);
  border-color: var(--fz-border-strong);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-surface) 85%, transparent),
    color-mix(in srgb, var(--fz-border) 18%, transparent)
  );
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 22%, transparent);
}

.segmentado button:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 25%, transparent);
}

.segmentado button[aria-pressed="true"] {
  color: var(--fz-surface);
  background:
    radial-gradient(
      120% 85% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 20%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-accent) 78%, var(--fz-marfil)) 0%,
      var(--fz-accent) 46%,
      color-mix(in srgb, var(--fz-accent) 64%, var(--fz-nogal-profundo)) 100%
    );
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 55%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    0 2px 3px color-mix(in srgb, var(--fz-nogal-profundo) 42%, transparent);
}

.segmentado button[aria-pressed="true"]:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 45%, transparent);
}

.segmentado button:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 2px;
}

@media (max-width: 560px) {
  .config-ajustes {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tarjeta.modo-config,
  .tarjeta.color-tarjeta,
  .segmentado button {
    transition: none;
  }
}
</style>
