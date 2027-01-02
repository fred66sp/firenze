<script setup lang="ts">
/** Vitrina compacta de condecoraciones, con el mismo estado que Progreso. */
import { computed } from "vue";
import type { IdLogro } from "../../progresion/logros.ts";
import { recursosCondecoraciones } from "../contenido/condecoraciones.ts";
import type { LogroVitrina } from "./progreso.ts";

const props = withDefaults(
  defineProps<{
    logros: readonly LogroVitrina[];
    desbloqueados: number;
    resaltados?: readonly IdLogro[];
    titulo?: string;
    subtitulo?: string;
  }>(),
  { resaltados: () => [], titulo: "La vitrina de honores.", subtitulo: "" },
);

const base = import.meta.env.BASE_URL;
const condecoraciones = recursosCondecoraciones(base);

const total = computed(() => props.logros.length);
const resumen = computed(() => `${props.desbloqueados} de ${total.value} condecoraciones conseguidas.`);

function imagen(logro: LogroVitrina): string {
  return condecoraciones[logro.conseguido ? "conseguida" : "bloqueada"][logro.id];
}

function estado(logro: LogroVitrina): string {
  return logro.conseguido ? "Conseguido" : "Bloqueado";
}

function tooltipId(id: IdLogro): string {
  return `vitrina-tooltip-${id}`;
}

function resaltado(id: IdLogro): boolean {
  return props.resaltados.includes(id);
}
</script>

<template>
  <section class="vitrina" :aria-label="titulo">
    <div class="vitrina-cuerpo">
      <header class="vitrina-cabecera">
        <div class="vitrina-titulo-fila">
          <h2 class="vitrina-titulo">{{ titulo }}</h2>
          <span class="vitrina-contador">
            <span aria-hidden="true">{{ desbloqueados }} / {{ total }}</span>
            <span class="vitrina-sr">{{ resumen }}</span>
          </span>
        </div>
        <p v-if="subtitulo" class="vitrina-subtitulo">{{ subtitulo }}</p>
      </header>

      <ul class="vitrina-medallas">
        <li
          v-for="logro in logros"
          :key="logro.id"
          class="vitrina-logro"
          :class="{
            desbloqueada: logro.conseguido,
            bloqueada: !logro.conseguido,
            resplandor: resaltado(logro.id),
          }"
        >
          <button
            class="vitrina-ficha"
            type="button"
            :aria-label="logro.nombre"
            :aria-describedby="tooltipId(logro.id)"
          >
            <span class="vitrina-medalla">
              <span class="vitrina-halo" aria-hidden="true" />
              <img
                class="vitrina-imagen"
                :src="imagen(logro)"
                alt=""
                aria-hidden="true"
                draggable="false"
                width="192"
                height="230"
                loading="lazy"
                decoding="async"
              >
            </span>
          </button>
          <span class="vitrina-tooltip" role="tooltip" :id="tooltipId(logro.id)">
            <strong class="vitrina-tooltip-nombre">{{ logro.nombre }}</strong>
            <span class="vitrina-tooltip-descripcion">{{ logro.descripcion }}</span>
            <span class="vitrina-tooltip-pie">
              <span class="vitrina-tooltip-estado" :class="{ bloqueada: !logro.conseguido }">
                {{ estado(logro) }}
              </span>
              <span class="vitrina-tooltip-progreso">{{ logro.avance.texto }}</span>
            </span>
          </span>
        </li>
      </ul>

      <div v-if="$slots.pie" class="vitrina-pie">
        <slot name="pie" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.vitrina {
  container-name: vitrina;
  container-type: inline-size;
  --vitrina-foco: var(--fz-texto-sobre-oscuro);
  --vitrina-acento-3: var(--fz-grupo-oro);
  --vitrina-papel-tinta: var(--fz-text);
  --vitrina-papel-tinta-suave: var(--fz-text-soft);
  --vitrina-papel-tinta-tenue: var(--fz-text-tenue);
  --vitrina-papel-brillo: color-mix(in srgb, var(--fz-marfil) 34%, transparent);
  --vitrina-papel-brillo-alto: color-mix(in srgb, var(--fz-marfil) 36%, transparent);
  --vitrina-papel-grad-1: var(--fz-surface);
  --vitrina-papel-grad-2: var(--fz-surface-2);
  --vitrina-papel-grad-3: color-mix(in srgb, var(--fz-surface-2) 82%, var(--fz-surface-3));
  --vitrina-papel-borde: var(--fz-border-strong);
  --vitrina-papel-acento: var(--fz-accent);
  position: relative;
  isolation: isolate;
  width: 86%;
  max-width: 602px;
  margin: clamp(22px, 2.6vw, 34px) auto clamp(28px, 3.8vw, 46px);
  padding: clamp(10px, 1.5vw, 14px) clamp(14px, 2.4vw, 24px) clamp(12px, 1.8vw, 16px);
  color: var(--fz-texto-sobre-oscuro);
  background:
    var(--ui-grano),
    radial-gradient(
      ellipse at 50% 0%,
      color-mix(in srgb, var(--fz-grupo-oro) 20%, transparent),
      transparent 58%
    ),
    linear-gradient(
      166deg,
      var(--fz-grupo-personalidad-claro) 0%,
      var(--fz-grupo-personalidad-fondo) 46%,
      var(--fz-grupo-personalidad-fondo-2) 100%
    );
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 80%, var(--fz-border-strong));
  border-radius: var(--fz-radio-s);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 34%, transparent),
    inset 0 0 22px color-mix(in srgb, var(--fz-nogal-profundo) 48%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--fz-grupo-personalidad-fondo-2) 85%, var(--fz-nogal-profundo)),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 42%, transparent),
    0 20px 46px -26px color-mix(in srgb, var(--fz-nogal-profundo) 78%, transparent);
}
.vitrina::before,
.vitrina::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: 42px;
  height: 42px;
  background: var(--art-esquina) center / contain no-repeat;
  pointer-events: none;
  opacity: 0.72;
  filter: drop-shadow(0 1px 1px rgba(58, 34, 18, 0.28));
}
.vitrina::before {
  top: 4px;
  left: 4px;
}
.vitrina::after {
  right: 4px;
  bottom: 4px;
  transform: rotate(180deg);
}

.vitrina-cabecera {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  margin: 0 0 8px;
  padding-inline: 12px;
  text-align: center;
}
.vitrina-titulo-fila {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 2px 10px;
  width: 100%;
}
.vitrina-titulo-fila::before,
.vitrina-titulo-fila::after {
  content: "";
  flex: 0 1 clamp(14px, 8cqi, 48px);
  height: 1px;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--fz-grupo-oro) 70%, transparent));
}
.vitrina-titulo-fila::after {
  background: linear-gradient(90deg, color-mix(in srgb, var(--fz-grupo-oro) 70%, transparent), transparent);
}
.vitrina-subtitulo {
  margin: 0;
  color: var(--fz-grupo-texto-suave);
  font-family: var(--fz-fuente);
  font-size: 13.5px;
  font-style: italic;
  line-height: 1.4;
  letter-spacing: 0.01em;
}
.vitrina-titulo {
  margin-block: 0.83em;
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.15em;
  line-height: 1.3;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.5);
  text-transform: uppercase;
}
.vitrina-contador {
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
  text-shadow: 0 1px 1px rgba(0, 0, 0, 0.45);
  white-space: nowrap;
}
.vitrina-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.vitrina-medallas {
  --vitrina-medalla: clamp(52px, 18cqi, 88px);
  --vitrina-sep-x: clamp(6px, 2.4cqi, 14px);
  --vitrina-sep-y: clamp(8px, 2cqi, 12px);
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: end;
  gap: var(--vitrina-sep-y) var(--vitrina-sep-x);
  margin: 0;
  padding: 0;
  list-style: none;
}
.vitrina-logro {
  position: relative;
  display: grid;
  justify-items: center;
  min-width: 0;
}
.vitrina-ficha {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: var(--fz-radio-s);
  background: transparent;
  appearance: none;
  color: inherit;
  font: inherit;
  cursor: help;
}
.vitrina-ficha:focus-visible {
  outline: 2px solid var(--vitrina-foco);
  outline-offset: 3px;
}
.vitrina-medalla {
  position: relative;
  display: grid;
  place-items: center;
  width: var(--vitrina-medalla);
  max-width: 100%;
  aspect-ratio: 5 / 6;
}
.vitrina-imagen {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.vitrina-logro.bloqueada .vitrina-imagen {
  opacity: 0.92;
}
.vitrina-halo {
  position: absolute;
  inset: -32%;
  z-index: 0;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--vitrina-acento-3) 55%, var(--fz-marfil)) 0%,
    color-mix(in srgb, var(--vitrina-acento-3) 50%, transparent) 42%,
    transparent 72%
  );
  opacity: 0;
  pointer-events: none;
}
.vitrina-logro.resplandor .vitrina-halo {
  animation: resplandor-vitrina var(--fz-duracion-celebracion) var(--fz-curva) 1;
}
.vitrina-logro.desbloqueada.resplandor .vitrina-imagen {
  animation: brillo-vitrina var(--fz-duracion-celebracion) var(--fz-curva) 1;
}
@keyframes resplandor-vitrina {
  0% {
    opacity: 0;
    transform: scale(0.72);
  }
  30% {
    opacity: 1;
    transform: scale(1.05);
  }
  100% {
    opacity: 0;
    transform: scale(1.32);
  }
}
@keyframes brillo-vitrina {
  0%,
  100% {
    filter: drop-shadow(0 0 0 transparent);
  }
  32% {
    filter: drop-shadow(0 0 8px color-mix(in srgb, var(--vitrina-acento-3) 85%, var(--fz-marfil)));
  }
}

.vitrina-tooltip {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 50%;
  z-index: 20;
  display: grid;
  gap: 3px;
  width: max-content;
  max-width: min(210px, 62vw);
  padding: 8px 10px 9px;
  color: var(--vitrina-papel-tinta);
  background:
    radial-gradient(ellipse at 50% 0%, var(--vitrina-papel-brillo-alto), transparent 62%),
    linear-gradient(
      180deg,
      var(--vitrina-papel-grad-1),
      var(--vitrina-papel-grad-2) 60%,
      var(--vitrina-papel-grad-3)
    );
  border: 1px solid var(--vitrina-papel-borde);
  border-radius: var(--fz-radio-s);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--vitrina-papel-brillo) 55%, transparent),
    0 6px 14px -8px rgba(20, 10, 4, 0.7);
  text-align: left;
  transform: translateX(-50%);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity var(--fz-duracion-micro) var(--fz-curva),
    visibility var(--fz-duracion-micro) var(--fz-curva);
}
.vitrina-tooltip::after {
  content: "";
  position: absolute;
  bottom: -5px;
  left: 50%;
  width: 8px;
  height: 8px;
  background: var(--vitrina-papel-grad-3);
  border-right: 1px solid var(--vitrina-papel-borde);
  border-bottom: 1px solid var(--vitrina-papel-borde);
  transform: translateX(-50%) rotate(45deg);
}
.vitrina-logro:hover .vitrina-tooltip,
.vitrina-logro:focus-within .vitrina-tooltip {
  opacity: 1;
  visibility: visible;
}
.vitrina-tooltip-nombre {
  color: var(--vitrina-papel-tinta);
  font-family: var(--fz-fuente-titulo);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.25;
}
.vitrina-tooltip-descripcion {
  color: var(--vitrina-papel-tinta-suave);
  font-size: 12.5px;
  line-height: 1.4;
}
.vitrina-tooltip-pie {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 2px 8px;
  margin-top: 1px;
  font-size: 11.5px;
}
.vitrina-tooltip-estado {
  color: var(--vitrina-papel-acento);
  font-weight: 700;
  letter-spacing: 0.02em;
}
.vitrina-tooltip-estado.bloqueada {
  color: var(--vitrina-papel-tinta-tenue);
}
.vitrina-tooltip-progreso {
  color: var(--vitrina-papel-tinta-tenue);
  font-family: var(--fz-fuente-numeros);
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
}

.vitrina-logro:nth-child(4n + 1) .vitrina-tooltip {
  left: 0;
  transform: none;
}
.vitrina-logro:nth-child(4n + 1) .vitrina-tooltip::after {
  left: 32px;
}
.vitrina-logro:nth-child(4n) .vitrina-tooltip {
  left: auto;
  right: 0;
  transform: none;
}
.vitrina-logro:nth-child(4n) .vitrina-tooltip::after {
  left: auto;
  right: 32px;
}

/* El ancho real de la vitrina decide la rejilla: 2x4, 4x2 (base) u 8x1. */
@container vitrina (width < 350px) {
  .vitrina-medallas {
    --vitrina-medalla: clamp(56px, 30cqi, 92px);
    --vitrina-sep-x: clamp(6px, 3cqi, 16px);
    --vitrina-sep-y: clamp(10px, 3cqi, 16px);
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .vitrina-logro:nth-child(2n + 1) .vitrina-tooltip {
    left: 0;
    transform: none;
  }
  .vitrina-logro:nth-child(2n + 1) .vitrina-tooltip::after {
    left: 32px;
  }
  .vitrina-logro:nth-child(2n) .vitrina-tooltip {
    left: auto;
    right: 0;
    transform: none;
  }
  .vitrina-logro:nth-child(2n) .vitrina-tooltip::after {
    left: auto;
    right: 32px;
  }
}
@container vitrina (width >= 500px) {
  .vitrina-medallas {
    --vitrina-medalla: clamp(44px, 10.4cqi, 88px);
    --vitrina-sep-x: clamp(4px, 1.6cqi, 12px);
    --vitrina-sep-y: clamp(8px, 1.6cqi, 12px);
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
  .vitrina-logro:nth-child(4n + 1):not(:first-child) .vitrina-tooltip,
  .vitrina-logro:nth-child(4n):not(:last-child) .vitrina-tooltip {
    left: 50%;
    right: auto;
    transform: translateX(-50%);
  }
  .vitrina-logro:nth-child(4n + 1):not(:first-child) .vitrina-tooltip::after,
  .vitrina-logro:nth-child(4n):not(:last-child) .vitrina-tooltip::after {
    left: 50%;
    right: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vitrina-halo {
    display: none;
  }
  .vitrina-tooltip {
    transition: none;
  }
  .vitrina-logro.resplandor .vitrina-halo,
  .vitrina-logro.desbloqueada.resplandor .vitrina-imagen {
    animation: none;
  }
}
</style>
