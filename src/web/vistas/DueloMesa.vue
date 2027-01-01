<script setup lang="ts">
import { computed, ref } from 'vue';
import Board from '../Board.vue';
import { recursosIconos } from '../iconos.ts';
import type { ClaveIcono } from '../iconos.ts';
import { recursosMateriales } from '../materiales.ts';
import { turnoHumano } from '../../dominio/partida.ts';
import type { Partida, Resultado } from '../../dominio/partida.ts';
import type { Score, Square } from '../../motor/reversi.ts';

const props = defineProps<{
  partida: Partida;
  resultadoHumano: Resultado | null;
  marcador: Score;
  pensando: boolean;
  puedeJugar: boolean;
  labelTablero: string;
  sugerenciaCasilla: Square | null;
  statusText: string;
  celebracionVictoria: boolean;
}>();

const emit = defineEmits<{
  (event: 'select', index: number): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);

const ultimaJugada = computed(() => props.partida.historial.at(-1) ?? null);
const casillaUltima = computed<Square | null>(() => ultimaJugada.value?.casilla ?? null);
const casillasVolteadas = computed<readonly Square[]>(() => ultimaJugada.value?.flips ?? []);
const clasesEstadoTurno = computed<Record<string, boolean>>(() => ({
  'turno-adversario': props.resultadoHumano === null && !turnoHumano(props.partida),
  'resultado-victoria': props.resultadoHumano === 'victoria',
  'resultado-derrota': props.resultadoHumano === 'derrota',
  'resultado-empate': props.resultadoHumano === 'empate',
}));
const iconoResultado = computed<ClaveIcono | null>(() => {
  switch (props.resultadoHumano) {
    case 'victoria':
      return 'estadoVictoria';
    case 'derrota':
      return 'estadoDerrota';
    case 'empate':
      return 'estadoEmpate';
    case null:
      return null;
    default: {
      const exhaustive: never = props.resultadoHumano;
      return exhaustive;
    }
  }
});
const particulasVictoria = computed<readonly Record<string, string>[]>(() =>
  Array.from({ length: 14 }, (_, indice) => ({
    '--p-x': `${6 + ((indice * 37 + 11) % 88)}%`,
    '--p-y': `${18 + ((indice * 29 + 7) % 72)}%`,
    '--p-tam': `${2 + (indice % 4)}px`,
    '--p-dx': `${((indice * 17) % 17) - 8}px`,
    '--p-dy': `${-(46 + ((indice * 23) % 42))}px`,
    '--p-retardo': `${(indice * 71) % 360}ms`,
    '--p-dur': `${1400 + ((indice * 137) % 401)}ms`,
  })),
);

const boardRef = ref<InstanceType<typeof Board> | null>(null);

defineExpose({ boardRef });
</script>

<template>
  <div class="mesa-juego">
    <div
      class="estado-turno"
      :class="clasesEstadoTurno"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="estado-turno-zona estado-turno-negras">
        <img
          class="estado-turno-ficha"
          :src="recursos.fichaOscura"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <span class="estado-turno-marcador">
          <span class="estado-turno-etiqueta">Negras</span>
          <span class="estado-turno-valor">{{ marcador.black }}</span>
        </span>
      </div>
      <div class="estado-turno-centro">
        <span class="estado-punto" aria-hidden="true" />
        <div class="estado-turno-estado">
          <span class="estado-turno-rol">{{
            resultadoHumano !== null
              ? 'Resultado'
              : turnoHumano(partida)
                ? 'Tu turno'
                : 'Turno rival'
          }}</span>
          <span class="estado-turno-texto">
            <img
              v-if="iconoResultado"
              class="boton-icono estado-icono"
              :src="iconos[iconoResultado]"
              alt=""
              aria-hidden="true"
            />
            <span>{{ statusText }}</span>
          </span>
        </div>
        <span v-if="pensando" class="chip calculando">Pensando…</span>
      </div>
      <div class="estado-turno-zona estado-turno-blancas">
        <span class="estado-turno-marcador">
          <span class="estado-turno-etiqueta">Blancas</span>
          <span class="estado-turno-valor">{{ marcador.white }}</span>
        </span>
        <img
          class="estado-turno-ficha"
          :src="recursos.fichaClara"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
      </div>
    </div>
    <div class="mesa-tablero">
      <Board
        ref="boardRef"
        :position="partida.posicion"
        :recursos="recursos"
        :interactive="puedeJugar"
        :label="labelTablero"
        :ultima="casillaUltima"
        :flipped="casillasVolteadas"
        :sugerida="sugerenciaCasilla"
        @select="emit('select', $event)"
      />
      <div v-if="celebracionVictoria" class="celebracion-victoria" aria-hidden="true">
        <p class="cartel-victoria">Victoria</p>
        <i
          v-for="(particula, indice) in particulasVictoria"
          :key="indice"
          class="particula"
          :style="particula"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.mesa-juego {
  grid-area: tablero;
  display: grid;
  gap: 10px;
  justify-items: center;
  width: 100%;
  min-width: 0;
  margin-inline: auto;
}

/* Barra de estado de tres zonas, copiada de Jade VI y con las barras de Firenze. */
.estado-turno {
  --barra-acento: var(--fz-grupo-oro);
  --barra-texto: var(--fz-texto-sobre-oscuro);
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  justify-self: center;
  width: min(100%, 700px);
  min-height: 62px;
  margin: 0;
  padding: 0;
  border-style: solid;
  border-color: transparent;
  border-width: 0 46px;
  border-image-source: var(--art-barra-marcador);
  border-image-slice: 0 150 fill;
  border-image-width: 0 46px;
  border-image-repeat: stretch;
  border-radius: 0;
  background: none;
  box-shadow: none;
  color: var(--barra-texto);
  font-family: var(--fz-fuente-titulo);
  font-weight: 700;
  filter: drop-shadow(
    0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent)
  );
  transition: filter var(--fz-duracion-micro) var(--fz-curva);
}

.estado-turno.turno-adversario,
.estado-turno.resultado-derrota {
  border-image-source: var(--art-barra-turno);
}

.estado-turno.resultado-victoria {
  filter:
    drop-shadow(0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--fz-grupo-oro) 55%, transparent));
}

.estado-turno.resultado-derrota {
  filter:
    drop-shadow(0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--fz-grupo-adversario-claro) 65%, transparent));
}

.estado-turno-zona {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 0 8px;
}

.estado-turno-negras {
  justify-self: start;
}

.estado-turno-blancas {
  justify-self: end;
}

.estado-turno-ficha {
  flex: none;
  width: 26px;
  height: 26px;
  object-fit: contain;
  filter: drop-shadow(0 2px 3px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent));
}

.estado-turno-marcador {
  display: grid;
  justify-items: start;
  min-width: 0;
  line-height: 1.1;
}

.estado-turno-blancas .estado-turno-marcador {
  justify-items: end;
}

.estado-turno-etiqueta {
  color: var(--barra-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.15;
  text-transform: uppercase;
  opacity: 0.9;
}

.estado-turno-valor {
  color: var(--barra-texto);
  font-family: var(--fz-fuente-numeros);
  font-size: 1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.estado-turno-centro {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 8px;
  min-width: 0;
  padding: 2px clamp(8px, 1.8vw, 18px);
  border-inline: 1px solid color-mix(in srgb, var(--barra-acento) 32%, transparent);
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--barra-acento) 10%, transparent),
    transparent 72%
  );
}

.estado-turno-estado {
  display: grid;
  justify-items: center;
  gap: 1px;
  min-width: 0;
  text-align: center;
}

.estado-punto {
  flex: none;
  width: 9px;
  height: 9px;
  border: 1px solid var(--barra-acento);
  border-radius: 2px;
  background: var(--barra-acento);
  box-shadow: 0 0 6px color-mix(in srgb, var(--barra-acento) 55%, transparent);
  transform: rotate(45deg);
}

.estado-turno-rol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.42rem;
  border: 1px solid color-mix(in srgb, var(--barra-acento) 44%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-nogal-profundo) 42%, transparent);
  color: var(--barra-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.35;
  text-transform: uppercase;
  white-space: nowrap;
}

.estado-turno-texto {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--barra-texto);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(1rem, 0.94rem + 0.32vw, 1.2rem);
  font-weight: 700;
  line-height: 1.2;
  text-shadow:
    0 1px 4px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent),
    0 0 12px color-mix(in srgb, var(--barra-acento) 24%, transparent);
}

.estado-icono {
  width: 18px;
  height: 18px;
}

.estado-turno .chip {
  padding: 2px 8px;
  border-color: color-mix(in srgb, var(--barra-acento) 60%, transparent);
  background: color-mix(in srgb, var(--fz-nogal-profundo) 48%, transparent);
  color: var(--barra-texto);
  font-size: 11px;
  box-shadow: none;
  text-shadow: none;
}

.mesa-tablero {
  position: relative;
  width: min(100%, 700px);
  margin-inline: auto;
  padding: var(--mesa-padding);
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 56%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  background:
    var(--ui-grano),
    radial-gradient(
      ellipse at 50% 0%,
      color-mix(in srgb, var(--fz-oro-ornamento) 16%, transparent),
      transparent 64%
    ),
    var(--art-textura-nogal) center / 150px repeat,
    color-mix(in srgb, var(--fz-nogal-profundo) 90%, transparent);
  background-blend-mode: soft-light, normal, soft-light, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-oro-ornamento) 26%, transparent),
    var(--fz-sombra-2);
}

/* Celebración de victoria copiada de Connect IV y Jade VI, con los tokens de Firenze. */
.celebracion-victoria {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}

.cartel-victoria {
  position: absolute;
  top: clamp(2px, 1.2vw, 8px);
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 4px clamp(14px, 3vw, 22px);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-surface) 94%, transparent),
    color-mix(in srgb, var(--fz-surface-2) 94%, transparent)
  );
  border: 1px solid var(--fz-border-strong);
  border-radius: var(--fz-radio-s);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 36%, transparent),
    inset 0 0 0 3px color-mix(in srgb, var(--fz-border-strong) 26%, transparent),
    0 4px 12px -6px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent);
  color: var(--fz-text);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(15px, 2.4vw, 22px);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.15;
  text-shadow: 0 1px 0 color-mix(in srgb, var(--fz-marfil) 78%, transparent);
  transform: translateX(-50%);
  animation: cartel-victoria 520ms var(--fz-curva) both;
}

.cartel-victoria::before,
.cartel-victoria::after {
  content: "";
  width: clamp(18px, 4vw, 42px);
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--fz-oro-ornamento));
}

.cartel-victoria::after {
  background: linear-gradient(90deg, var(--fz-oro-ornamento), transparent);
}

@keyframes cartel-victoria {
  from {
    opacity: 0;
    transform: translate(-50%, -6px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

.particula {
  position: absolute;
  left: var(--p-x);
  top: var(--p-y);
  width: var(--p-tam);
  height: var(--p-tam);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    var(--fz-marfil),
    var(--fz-oro-ornamento) 60%,
    var(--fz-grupo-oro)
  );
  box-shadow: 0 0 4px color-mix(in srgb, var(--fz-oro-ornamento) 55%, transparent);
  opacity: 0;
  animation: particula-oro var(--p-dur) ease-out both;
  animation-delay: var(--p-retardo);
}

@keyframes particula-oro {
  0% {
    opacity: 0;
    transform: translate(0, 8px) scale(0.7);
  }
  20% {
    opacity: 0.85;
  }
  70% {
    opacity: 0.65;
  }
  100% {
    opacity: 0;
    transform: translate(var(--p-dx), var(--p-dy)) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartel-victoria,
  .particula {
    animation: none;
  }
  .particula {
    display: none;
  }
}

.mesa-tablero :deep(.board-area) {
  width: 100%;
  max-width: 690px;
  margin-inline: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

@media (max-width: 640px) {
  .estado-turno {
    min-height: 54px;
    border-width: 0 38px;
    border-image-width: 0 38px;
  }

  .estado-turno-zona {
    gap: 5px;
    padding: 0 3px;
  }

  .estado-turno-ficha {
    width: 20px;
    height: 20px;
  }

  .estado-turno-etiqueta {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
  }

  .estado-turno-valor {
    font-size: 0.88rem;
  }

  .estado-turno-centro {
    gap: 3px 5px;
    padding: 1px 4px;
  }

  .estado-turno-rol {
    font-size: 0.5rem;
    padding: 0 0.32rem;
  }

  .estado-turno-texto {
    font-size: 0.92rem;
  }

  .estado-turno .chip {
    padding: 1px 6px;
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .estado-turno {
    transition: none;
  }
}
</style>
