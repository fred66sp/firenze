<script setup lang="ts">
/** Donut de resultados: marco de latón, esmalte por resultado y cifras centrales. Portado de Connect IV. */
import { computed, useId } from 'vue';

type ClaveArco = 'victorias' | 'derrotas' | 'empates';

interface Arco {
  readonly clave: ClaveArco;
  readonly longitud: number;
  readonly desplazamiento: number;
}

const RADIO = 42;
const PERIMETRO = 2 * Math.PI * RADIO;
const SEPARACION = 3;

const props = defineProps<{
  victorias: number;
  derrotas: number;
  empates: number;
  etiqueta: string;
}>();

const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
const idLaton = `donut-laton-${uid}`;
const idCentro = `donut-centro-${uid}`;

const total = computed(() => props.victorias + props.derrotas + props.empates);
const porcentaje = computed(() =>
  total.value === 0 ? 0 : Math.round((props.victorias / total.value) * 100),
);
const arcos = computed<readonly Arco[]>(() => {
  if (total.value === 0) return [];
  const tramos = (
    [
      { clave: 'victorias', valor: props.victorias },
      { clave: 'derrotas', valor: props.derrotas },
      { clave: 'empates', valor: props.empates },
    ] as const
  ).filter((tramo) => tramo.valor > 0);
  let acumulado = 0;
  return tramos.map((tramo) => {
    const bruto = (tramo.valor / total.value) * PERIMETRO;
    const longitud = tramos.length > 1 ? Math.max(0.6, bruto - SEPARACION) : bruto;
    const arco: Arco = { clave: tramo.clave, longitud, desplazamiento: -acumulado };
    acumulado += bruto;
    return arco;
  });
});
const descripcion = computed(
  () =>
    `${props.etiqueta}: ${props.victorias} victorias, ${props.derrotas} derrotas, ${props.empates} empates, ${porcentaje.value}% de victorias`,
);

const COLOR_ARCO: Readonly<Record<ClaveArco, string>> = {
  victorias: 'var(--fz-victory)',
  derrotas: 'var(--fz-defeat)',
  empates: 'var(--fz-draw)',
};
</script>

<template>
  <svg class="donut" viewBox="0 0 120 120" role="img" :aria-label="descripcion" focusable="false">
    <title>{{ etiqueta }}</title>
    <defs>
      <linearGradient :id="idLaton" x1="0.1" y1="0" x2="0.9" y2="1">
        <stop offset="0%" class="laton-claro" />
        <stop offset="46%" class="laton-medio" />
        <stop offset="100%" class="laton-oscuro" />
      </linearGradient>
      <radialGradient :id="idCentro" cx="42%" cy="34%" r="76%">
        <stop offset="0%" class="centro-claro" />
        <stop offset="100%" class="centro-oscuro" />
      </radialGradient>
    </defs>
    <g aria-hidden="true">
      <circle class="donut-cerco-exterior" cx="60" cy="60" r="57" :stroke="`url(#${idLaton})`" />
      <circle class="donut-cerco" cx="60" cy="60" r="54.4" />
      <line
        v-for="marca in 24"
        :key="marca"
        class="donut-marca"
        x1="60"
        y1="5.2"
        x2="60"
        :y2="marca % 6 === 0 ? 10.4 : 8.8"
        :transform="`rotate(${(marca - 1) * 15} 60 60)`"
      />
    </g>
    <circle class="donut-pista" cx="60" cy="60" :r="RADIO" />
    <g transform="rotate(-90 60 60)">
      <circle
        v-for="arco in arcos"
        :key="arco.clave"
        class="donut-arco"
        :class="`arco-${arco.clave}`"
        cx="60"
        cy="60"
        :r="RADIO"
        fill="none"
        :stroke="COLOR_ARCO[arco.clave]"
        stroke-width="12.5"
        :stroke-dasharray="`${arco.longitud} ${PERIMETRO - arco.longitud}`"
        :stroke-dashoffset="arco.desplazamiento"
      />
    </g>
    <circle class="donut-plato" cx="60" cy="60" r="31.5" :fill="`url(#${idCentro})`" />
    <circle class="donut-plato-aro" cx="60" cy="60" r="31.5" />
    <circle class="donut-filete" cx="60" cy="60" r="29" />
    <text class="donut-total" x="60" y="57">{{ total }}</text>
    <line class="donut-separador" x1="50" y1="64" x2="70" y2="64" />
    <text class="donut-porcentaje" x="60" y="76">{{ porcentaje }}%</text>
  </svg>
</template>

<style scoped>
.donut {
  --lat-claro: color-mix(in srgb, var(--fz-oro-ornamento) 62%, var(--fz-marfil));
  --lat-medio: var(--fz-oro-ornamento);
  --lat-oscuro: color-mix(in srgb, var(--fz-oro-ornamento) 44%, var(--fz-nogal-profundo));
  display: block;
  width: 100%;
  max-width: 164px;
  height: auto;
  margin-inline: auto;
}
.laton-claro {
  stop-color: var(--lat-claro);
}
.laton-medio {
  stop-color: var(--lat-medio);
}
.laton-oscuro {
  stop-color: var(--lat-oscuro);
}
.centro-claro {
  stop-color: var(--fz-surface);
}
.centro-oscuro {
  stop-color: var(--fz-surface-2);
}
.donut-cerco-exterior {
  fill: none;
  stroke-width: 1.4;
}
.donut-cerco {
  fill: none;
  stroke: color-mix(in srgb, var(--fz-border-strong) 70%, var(--lat-oscuro));
  stroke-width: 0.8;
}
.donut-marca {
  stroke: color-mix(in srgb, var(--lat-oscuro) 80%, black);
  stroke-width: 0.9;
  opacity: 0.7;
}
.donut-pista {
  fill: none;
  stroke: color-mix(in srgb, var(--fz-gold) 18%, var(--fz-surface-2));
  stroke-width: 12.5;
}
.donut-arco {
  stroke-linecap: butt;
  transition: stroke-dasharray var(--fz-duracion-panel) var(--fz-curva);
}
.donut-plato {
  stroke: none;
}
.donut-plato-aro {
  fill: none;
  stroke: var(--lat-medio);
  stroke-width: 1.6;
}
.donut-filete {
  fill: none;
  stroke: color-mix(in srgb, var(--fz-border-strong) 70%, var(--lat-oscuro));
  stroke-width: 0.7;
  opacity: 0.7;
}
.donut-total {
  fill: var(--fz-text);
  font-family: var(--fz-fuente-titulo);
  font-size: 25px;
  font-weight: 700;
  font-variant-numeric: lining-nums tabular-nums;
  text-anchor: middle;
}
.donut-separador {
  stroke: var(--lat-oscuro);
  stroke-width: 0.8;
  opacity: 0.55;
}
.donut-porcentaje {
  fill: var(--fz-text-soft);
  font-family: var(--fz-fuente-numeros);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  font-variant-numeric: lining-nums tabular-nums;
  text-anchor: middle;
}
@media (prefers-reduced-motion: reduce) {
  .donut-arco {
    transition: none;
  }
}
</style>
