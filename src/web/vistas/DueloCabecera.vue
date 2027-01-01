<script setup lang="ts">
import { computed } from 'vue';
import type { Partida } from '../../dominio/partida.ts';
import { serieTerminada } from '../../dominio/serie.ts';
import type { Serie } from '../../dominio/serie.ts';
import { nivelIa } from '../../ia/niveles.ts';
import { recursosIconos } from '../iconos.ts';
import { NOMBRES_MODO } from '../modalidades.ts';

const props = defineProps<{
  partida: Partida;
  serie: Serie | null;
  nombreColorHumano: string;
}>();

const emit = defineEmits<{
  (event: 'abandonar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);

const rondaSerieMostrada = computed(() => {
  const actual = props.serie;
  if (actual === null) return 1;
  const jugadasSerie = actual.victorias + actual.derrotas + actual.empates;
  return Math.min(3, jugadasSerie + (serieTerminada(actual) ? 0 : 1));
});
</script>

<template>
  <header class="juego-cabecera">
    <div class="juego-titulo-bloque">
      <h2 id="jugar-title" class="juego-titulo">El duelo</h2>
    </div>
    <div class="juego-datos">
      <span class="chip">{{ NOMBRES_MODO[partida.modo] }}</span>
      <span class="chip nivel-chip">{{ nivelIa(partida.nivel).nombre }}</span>
      <span class="chip">Juegas {{ nombreColorHumano }}</span>
      <span v-if="serie" class="chip serie">
        Ronda {{ rondaSerieMostrada }} de 3 · Tú {{ serie.victorias }} ·
        {{ serie.derrotas }} Rival
      </span>
    </div>
    <button
      type="button"
      class="boton-icono destructivo cabecera-salir"
      aria-label="Salir al inicio"
      title="Salir al inicio"
      @click="emit('abandonar')"
    >
      <img
        class="boton-icono"
        :src="iconos.cerrar"
        alt=""
        aria-hidden="true"
        width="24"
        height="24"
      />
    </button>
  </header>
</template>

<style scoped>
/* Cabecera de la arena copiada de Connect IV. */
.juego-cabecera {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  margin-bottom: 6px;
  padding: 0 4px;
}

.juego-titulo-bloque {
  display: grid;
  min-width: 0;
}

.juego-titulo {
  margin: 0;
  color: var(--fz-texto-sobre-oscuro);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.25;
  text-shadow:
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 85%, transparent),
    0 0 14px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent);
}

.juego-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}

.chip.nivel-chip {
  color: var(--fz-accent);
}

.chip.serie {
  color: var(--fz-text-soft);
}

.cabecera-salir {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 62%, var(--fz-border-strong));
  border-radius: var(--fz-radio-m);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 22%, transparent),
      transparent 56%
    ),
    linear-gradient(
      180deg,
      var(--fz-grupo-adversario-claro) 0%,
      var(--fz-grupo-adversario-fondo) 32%,
      var(--fz-grupo-adversario-fondo-2) 100%
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 24%, transparent),
    0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    filter var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva);
}

.cabecera-salir .boton-icono {
  width: 24px;
  height: 24px;
}

.cabecera-salir:hover {
  border-color: var(--fz-grupo-oro);
  filter: brightness(1.13);
}

.cabecera-salir:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 35%, transparent);
}

.cabecera-salir:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}


@media (prefers-reduced-motion: reduce) {
  .cabecera-salir {
    transition: none;
  }

  .cabecera-salir:hover,
  .cabecera-salir:active {
    transform: none;
  }
}

</style>
