<script setup lang="ts">
/** Evolución cronológica: niveles de resultado, fechas y sentido antiguo → reciente (Jade VI). */
import { computed, useId } from 'vue';
import type { Resultado } from '../dominio/partida.ts';

const ANCHO = 360;
const ALTO = 116;
const MARGEN_IZQ = 48;
const MARGEN_DER = 12;
const MARGEN_SUP = 12;
const BASE = 88;
const ALTO_TRAZADO = BASE - MARGEN_SUP;

interface Nivel {
  readonly clave: Resultado;
  readonly etiqueta: string;
  readonly y: number;
}

const props = withDefaults(
  defineProps<{
    puntos: readonly number[];
    etiqueta: string;
    resultados?: readonly Resultado[];
    fechaInicio?: string;
    fechaFin?: string;
  }>(),
  { resultados: () => [], fechaInicio: '', fechaFin: '' },
);

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
const idGradiente = `linea-grad-${uid}`;

const depurados = computed(() => props.puntos.map((valor) => Math.max(0, Math.min(1, valor))));
const coordenadas = computed<readonly { readonly x: number; readonly y: number }[]>(() => {
  const total = depurados.value.length;
  const anchoTrazado = ANCHO - MARGEN_IZQ - MARGEN_DER;
  return depurados.value.map((valor, indice) => {
    const x =
      total <= 1
        ? MARGEN_IZQ + anchoTrazado / 2
        : MARGEN_IZQ + (indice / (total - 1)) * anchoTrazado;
    const y = BASE - valor * ALTO_TRAZADO;
    return { x, y };
  });
});
const hayVarios = computed(() => props.puntos.length > 1);
const polilinea = computed(() => coordenadas.value.map((punto) => `${punto.x},${punto.y}`).join(' '));
const area = computed(() => {
  const puntos = coordenadas.value;
  const primero = puntos[0];
  const ultimo = puntos.at(-1);
  if (!primero || !ultimo) return '';
  const trazo = puntos.map((punto) => `L ${punto.x} ${punto.y}`).join(' ');
  return `M ${primero.x} ${BASE} ${trazo} L ${ultimo.x} ${BASE} Z`;
});
const marcas = computed(() =>
  [0, 0.25, 0.5, 0.75, 1].map((fraccion) => {
    const x = MARGEN_IZQ + fraccion * (ANCHO - MARGEN_IZQ - MARGEN_DER);
    return { x1: x, x2: x, y1: BASE, y2: BASE + 4 };
  }),
);
const rejillas = computed(() => [1, 0.75, 0.5, 0.25].map((fraccion) => BASE - fraccion * ALTO_TRAZADO));
const niveles: readonly Nivel[] = [
  { clave: 'victoria', etiqueta: 'Victoria', y: BASE - ALTO_TRAZADO },
  { clave: 'empate', etiqueta: 'Empate', y: BASE - ALTO_TRAZADO / 2 },
  { clave: 'derrota', etiqueta: 'Derrota', y: BASE },
];
const centro = (MARGEN_IZQ + ANCHO - MARGEN_DER) / 2;
const puntoUnico = computed(() => (props.puntos.length === 1 ? (coordenadas.value[0] ?? null) : null));
const claseUnico = computed(() => claseResultado(0));
const mostrarFlecha = computed(
  () => Boolean(props.fechaInicio && props.fechaFin && props.fechaInicio !== props.fechaFin),
);
const descripcion = computed(() => {
  if (props.fechaInicio && props.fechaFin) {
    return `${props.etiqueta}: ${props.puntos.length} partidas, de ${props.fechaInicio} a ${props.fechaFin}.`;
  }
  return `${props.etiqueta}: ${props.puntos.length} partidas.`;
});

function claseResultado(indice: number): string {
  const resultado = props.resultados[indice];
  if (resultado === 'victoria' || resultado === 'empate' || resultado === 'derrota') {
    return `resultado-${resultado}`;
  }
  return 'resultado-neutral';
}
</script>

<template>
  <svg
    v-if="puntos.length > 0"
    class="linea"
    :viewBox="`0 0 ${ANCHO} ${ALTO}`"
    role="img"
    :aria-label="descripcion"
    focusable="false"
  >
    <title>{{ etiqueta }}</title>
    <defs>
      <linearGradient :id="idGradiente" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" class="parada-superior" />
        <stop offset="100%" class="parada-inferior" />
      </linearGradient>
    </defs>
    <rect class="marco" x="1" y="1" :width="ANCHO - 2" :height="ALTO - 2" rx="3" />
    <g aria-hidden="true">
      <line
        v-for="(y, indice) in rejillas"
        :key="indice"
        class="rejilla"
        :x1="MARGEN_IZQ"
        :y1="y"
        :x2="ANCHO - MARGEN_DER"
        :y2="y"
      />
    </g>
    <g class="niveles" aria-hidden="true">
      <text
        v-for="nivel in niveles"
        :key="nivel.clave"
        class="nivel-etiqueta"
        :class="`nivel-${nivel.clave}`"
        :x="MARGEN_IZQ - 6"
        :y="nivel.y + 2.8"
        text-anchor="end"
      >
        {{ nivel.etiqueta }}
      </text>
    </g>
    <line class="eje" :x1="MARGEN_IZQ" :y1="BASE" :x2="ANCHO - MARGEN_DER" :y2="BASE" />
    <g aria-hidden="true">
      <line
        v-for="(marca, indice) in marcas"
        :key="indice"
        class="marca-eje"
        :x1="marca.x1"
        :y1="marca.y1"
        :x2="marca.x2"
        :y2="marca.y2"
      />
    </g>
    <path v-if="hayVarios" class="area" :d="area" :fill="`url(#${idGradiente})`" />
    <polyline
      v-if="hayVarios"
      class="trazo-halo"
      :points="polilinea"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    />
    <polyline
      v-if="hayVarios"
      class="trazo"
      :points="polilinea"
      fill="none"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <g v-if="hayVarios" class="puntos" aria-hidden="true">
      <circle
        v-for="(punto, indice) in coordenadas"
        :key="`halo-${indice}`"
        class="punto-halo"
        :class="claseResultado(indice)"
        :cx="punto.x"
        :cy="punto.y"
        r="5.4"
      />
      <circle
        v-for="(punto, indice) in coordenadas"
        :key="indice"
        class="punto-linea"
        :class="claseResultado(indice)"
        :cx="punto.x"
        :cy="punto.y"
        r="2.3"
      />
    </g>
    <g v-if="puntoUnico">
      <circle
        class="punto-halo"
        :class="claseUnico"
        :cx="puntoUnico.x"
        :cy="puntoUnico.y"
        r="8"
        aria-hidden="true"
      />
      <circle class="punto" :class="claseUnico" :cx="puntoUnico.x" :cy="puntoUnico.y" r="4" />
    </g>
    <g v-if="fechaInicio || fechaFin" class="fechas" aria-hidden="true">
      <text class="eje-fecha" :x="MARGEN_IZQ" y="108" text-anchor="start">{{ fechaInicio }}</text>
      <g v-if="mostrarFlecha" class="flecha-tiempo">
        <line :x1="centro - 10" y1="105" :x2="centro + 10" y2="105" />
        <polyline :points="`${centro + 5},100.5 ${centro + 10},105 ${centro + 5},109.5`" />
      </g>
      <text class="eje-fecha" :x="ANCHO - MARGEN_DER" y="108" text-anchor="end">{{ fechaFin }}</text>
    </g>
  </svg>
</template>

<style scoped>
.linea {
  display: block;
  width: 100%;
  height: auto;
}
.marco {
  fill: none;
  stroke: var(--fz-border-strong);
  stroke-width: 0.8;
  opacity: 0.5;
}
.rejilla {
  stroke: var(--fz-border);
  stroke-width: 0.8;
  stroke-dasharray: 2 3;
  opacity: 0.65;
}
.eje {
  stroke: var(--fz-border-strong);
  stroke-width: 1.3;
}
.marca-eje {
  stroke: var(--fz-border-strong);
  stroke-width: 1.2;
  opacity: 0.8;
}
.nivel-etiqueta,
.eje-fecha {
  fill: var(--fz-text-soft);
  font-family: var(--fz-fuente-numeros);
  font-size: 8px;
  font-variant-numeric: lining-nums tabular-nums;
  letter-spacing: 0.02em;
}
.nivel-etiqueta {
  font-weight: 600;
}
.parada-superior {
  stop-color: var(--fz-gold);
  stop-opacity: 0.24;
}
.parada-inferior {
  stop-color: var(--fz-gold);
  stop-opacity: 0.02;
}
.trazo-halo {
  stroke: var(--fz-gold);
  stroke-width: 6.5;
  opacity: 0.16;
}
.trazo {
  stroke: var(--fz-gold);
  stroke-width: 2.4;
}
.flecha-tiempo line,
.flecha-tiempo polyline {
  fill: none;
  stroke: var(--fz-text-tenue);
  stroke-width: 1;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.punto-halo {
  fill: var(--fz-draw);
  opacity: 0.2;
}
.punto,
.punto-linea {
  fill: var(--fz-draw);
  stroke: var(--fz-surface);
  stroke-width: 1;
}
.punto {
  stroke-width: 1.2;
}
.punto-halo.resultado-victoria {
  fill: var(--fz-victory);
}
.punto-halo.resultado-derrota {
  fill: var(--fz-defeat);
}
.punto-halo.resultado-empate {
  fill: var(--fz-draw);
}
.punto.resultado-victoria,
.punto-linea.resultado-victoria {
  fill: var(--fz-victory);
}
.punto.resultado-derrota,
.punto-linea.resultado-derrota {
  fill: var(--fz-defeat);
}
.punto.resultado-empate,
.punto-linea.resultado-empate {
  fill: var(--fz-draw);
}
</style>
