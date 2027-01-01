<script setup lang="ts">
import { recursosIconos } from '../iconos.ts';

defineProps<{
  demoPaso: number;
  demoTotal: number;
  demoTexto: string;
  demoCompleta: boolean;
  demoCierre: string;
}>();

const emit = defineEmits<{
  (event: 'ir-a-paso', paso: number): void;
  (event: 'retroceder'): void;
  (event: 'avanzar'): void;
  (event: 'reiniciar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
</script>

<template>
  <div
    id="panel-demostracion"
    role="tabpanel"
    aria-labelledby="tab-demostracion"
    class="academia-fase-contenido"
  >
    <div class="academia-fase-cabecera">
      <h2 class="titulo-seccion">Demostración sobre el tablero</h2>
      <span class="academia-paso">
        {{
          demoPaso > 0
            ? `Paso ${demoPaso} de ${demoTotal}`
            : `${demoTotal} ${demoTotal === 1 ? 'paso' : 'pasos'}`
        }}
      </span>
    </div>
    <fieldset class="academia-demo-indicador" aria-label="Pasos de la demostración">
      <button
        v-for="n in demoTotal"
        :key="n"
        type="button"
        class="academia-demo-segmento"
        :class="{ completo: n <= demoPaso, actual: n === demoPaso }"
        :aria-current="n === demoPaso ? 'step' : undefined"
        :aria-label="`Ver el paso ${n} de ${demoTotal}`"
        @click="emit('ir-a-paso', n)"
      >
        <span aria-hidden="true">{{ n }}</span>
      </button>
    </fieldset>
    <p class="academia-demo-texto" role="status" aria-live="polite">{{ demoTexto }}</p>
    <div class="academia-demo-pie">
      <button
        class="boton secundario academia-demo-anterior"
        type="button"
        :disabled="demoPaso === 0"
        @click="emit('retroceder')"
      >
        Anterior
      </button>
      <button class="boton primario academia-demo-siguiente" type="button" @click="emit('avanzar')">
        {{ demoCompleta ? 'Practicar lo aprendido' : 'Siguiente paso' }}
      </button>
      <button
        class="boton fantasma academia-demo-reiniciar"
        type="button"
        :disabled="demoPaso === 0"
        @click="emit('reiniciar')"
      >
        <img
          class="boton-icono"
          :src="iconos.reiniciar"
          alt=""
          aria-hidden="true"
          width="24"
          height="24"
        />
        <span>Reiniciar</span>
      </button>
    </div>
    <p v-if="demoCompleta" class="academia-demo-cierre">{{ demoCierre }}</p>
  </div>

</template>

<style scoped>
.academia-fase-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
}

.academia-paso {
  color: var(--fz-text-tenue);
  font-family: var(--fz-fuente-numeros);
  font-size: 12.5px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.academia-demo-indicador {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.academia-demo-segmento {
  display: grid;
  place-items: center;
  min-width: 30px;
  min-height: 30px;
  padding: 4px 7px;
  border: 1px solid var(--fz-border-strong);
  border-radius: 4px;
  background:
    radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-marfil) 72%, var(--fz-surface)),
      var(--fz-surface-2)
    );
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 22%, transparent);
  transition:
    color var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva),
    transform var(--fz-duracion-micro) var(--fz-curva);
}
.academia-demo-segmento:hover {
  border-color: var(--academia-acento-papel, var(--fz-accent));
  color: var(--fz-text);
  transform: translateY(-1px);
}
.academia-demo-segmento:focus-visible {
  outline: 2px solid var(--fz-focus);
  outline-offset: 2px;
}
.academia-demo-segmento.completo {
  border-color: var(--fz-oro-ornamento);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 24%, transparent),
      transparent 56%
    ),
    linear-gradient(
      180deg,
      var(--ui-esmalte-claro) 0%,
      var(--ui-esmalte-medio) 55%,
      var(--ui-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-texto-sobre-oscuro) 36%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-oro-ornamento) 22%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent);
  text-shadow: 0 1px 1px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
}
.academia-demo-segmento.actual {
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 55%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-texto-sobre-oscuro) 35%, transparent);
}
.academia-demo-texto {
  min-height: 5.4em;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17.5px);
  line-height: 1.6;
}
.academia-demo-pie {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 44px;
}
.academia-demo-cierre {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--fz-border);
  color: var(--fz-text-tenue);
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
}
/* En oscuro, el brillo de papel y los segmentos usan superficies oscuras existentes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia-demo-segmento:not(.completo)) {
    background:
      radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
      linear-gradient(180deg, var(--fz-surface-3), var(--fz-surface-2));
  }
}
:global(:root[data-apariencia="oscuro"] .academia-demo-segmento:not(.completo)) {
  background:
    radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
    linear-gradient(180deg, var(--fz-surface-3), var(--fz-surface-2));
}

/* Cuando la columna de la fase es estrecha, los controles pasan a rejilla estable. */
@container academia-fase (max-width: 430px) {
  .academia-demo-pie {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      "siguiente siguiente"
      "anterior reiniciar";
  }
  .academia-demo-anterior {
    grid-area: anterior;
  }
  .academia-demo-siguiente {
    grid-area: siguiente;
  }
  .academia-demo-reiniciar {
    grid-area: reiniciar;
  }
  .academia-demo-pie .boton {
    width: 100%;
  }
}
@media (max-width: 560px) {
  .academia-demo-indicador {
    gap: 4px;
  }
  .academia-demo-segmento {
    min-width: 24px;
    min-height: 30px;
    padding: 3px 4px;
    font-size: 11px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .academia-demo-segmento {
    transition: none;
  }
  .academia-demo-segmento:hover {
    transform: none;
  }
}
</style>
