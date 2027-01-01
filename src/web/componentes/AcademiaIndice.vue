<script setup lang="ts">
import { recursosIconos } from '../iconos.ts';
import type { IdTratado } from '../academiaArte.ts';

interface EntradaCatalogo {
  readonly id: IdTratado;
  readonly numero: string;
  readonly titulo: string;
  readonly resumen: string;
  readonly portada: string;
}

defineProps<{
  catalogo: readonly EntradaCatalogo[];
}>();

const emit = defineEmits<{
  (event: 'abrir-tratado', id: IdTratado): void;
  (event: 'practicar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
</script>

<template>
  <header class="cabecera-seccion">
    <img
      class="cabecera-seccion-icono"
      :src="iconos.academia"
      alt=""
      aria-hidden="true"
      width="256"
      height="256"
    />
    <div class="cabecera-seccion-texto">
      <h1 id="titulo-academia" class="cabecera-seccion-titulo">Academia de Estrategia</h1>
      <p class="cabecera-seccion-descripcion">
        Ocho tratados con demostraciones y ejercicios interactivos.
      </p>
    </div>
  </header>

  <section class="academia-indice" aria-label="Índice de tratados">
    <ul class="academia-catalogo">
      <li v-for="entrada in catalogo" :key="entrada.id" class="academia-volumen">
        <button
          type="button"
          class="libro"
          :class="`libro-${entrada.id}`"
          :aria-label="`Abrir el tratado ${entrada.numero}: ${entrada.titulo}`"
          @click="emit('abrir-tratado', entrada.id)"
        >
          <span class="libro-portada">
            <img
              class="libro-imagen"
              :src="entrada.portada"
              alt=""
              width="600"
              height="800"
              draggable="false"
            />
          </span>
          <span class="libro-cartela">
            <span class="libro-numero" aria-hidden="true">{{ entrada.numero }}</span>
            <span class="libro-textos">
              <span class="libro-titulo">{{ entrada.titulo }}</span>
              <span class="libro-resumen">{{ entrada.resumen }}</span>
            </span>
            <span class="libro-accion">
              Abrir lección
              <img
                class="libro-flecha"
                :src="iconos.siguiente"
                alt=""
                aria-hidden="true"
                width="24"
                height="24"
              />
            </span>
          </span>
        </button>
      </li>
    </ul>
  </section>

  <section
    class="academia-practica academia-panel panel pergamino"
    aria-labelledby="titulo-practicar"
  >
    <div>
      <h2 id="titulo-practicar" class="titulo-seccion">Practicar en una partida</h2>
      <p>Pon en práctica lo aprendido en un duelo local.</p>
    </div>
    <button class="boton primario" type="button" @click="emit('practicar')">
      <img
        class="boton-icono"
        :src="iconos.jugar"
        alt=""
        aria-hidden="true"
        width="24"
        height="24"
      />
      <span>Preparar partida</span>
    </button>
  </section>
</template>

<style scoped>
/* --- Índice: ocho volúmenes con portada y cartela --- */
.academia-indice {
  margin: 0;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-catalogo {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(16px, 2.2vw, 28px);
  align-items: stretch;
  max-width: none;
  margin: 0;
  padding: 0;
  list-style: none;
}
.academia-volumen {
  display: flex;
  width: 100%;
  max-width: 246px;
  min-width: 0;
  justify-self: center;
}
.libro {
  display: flex;
  flex-direction: column;
  gap: 11px;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.libro:focus-visible {
  outline: 2px solid var(--fz-focus);
  outline-offset: 5px;
}
.libro-portada {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
}
.libro-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 13px 16px rgba(8, 4, 2, 0.52)) drop-shadow(0 2px 3px rgba(8, 4, 2, 0.45));
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    filter var(--fz-duracion-micro) var(--fz-curva);
}
.libro-imagen-provisional,
.academia-portada-provisional {
  display: grid;
  place-items: center;
  border: 2px solid var(--fz-oro-ornamento);
  border-radius: 4px;
  background:
    linear-gradient(160deg, rgba(255, 233, 180, 0.16), transparent 52%),
    linear-gradient(
      160deg,
      var(--ui-esmalte-claro),
      var(--ui-esmalte-oscuro)
    );
  color: var(--academia-acento);
  font-family: var(--fz-fuente-titulo);
  font-weight: 700;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.24),
    0 10px 16px -12px rgba(0, 0, 0, 0.7);
}
.libro-imagen-provisional {
  font-size: clamp(28px, 3vw, 44px);
}
.academia-portada-provisional {
  font-size: clamp(15px, 1.6vw, 20px);
}
.libro-cartela {
  display: grid;
  flex: 1;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
  gap: 2px 9px;
  padding: 9px 11px 8px;
  border: 1px solid var(--fz-border);
  border-radius: 3px;
  color: var(--fz-text);
  background:
    radial-gradient(ellipse at 18% 0%, var(--ui-papel-brillo), transparent 58%),
    linear-gradient(
      180deg,
      var(--fz-surface),
      color-mix(in srgb, var(--fz-surface-2) 78%, var(--fz-surface)) 62%,
      var(--fz-surface-2)
    );
  box-shadow:
    inset 0 2px 0 color-mix(
        in srgb,
        var(--academia-acento-papel, var(--fz-accent)) 62%,
        transparent
      ),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 42%, transparent),
    0 6px 12px -9px rgba(8, 4, 2, 0.75);
  transition:
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}
.libro-numero {
  grid-row: 1 / span 2;
  display: grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding: 0 5px;
  border: 1px solid var(--fz-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-surface) 72%, transparent);
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.libro-textos {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.libro-titulo {
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(15px, 1.15vw, 17px);
  font-weight: 700;
  line-height: 1.18;
}
.libro-resumen {
  color: var(--fz-text-tenue);
  font-size: 13.5px;
  line-height: 1.42;
}
.libro-accion {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--fz-border) 34%, transparent);
  color: var(--fz-accent);
  font-family: var(--fz-fuente-titulo);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  line-height: 1.3;
  text-transform: uppercase;
}
.libro-flecha {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
  transition: transform var(--fz-duracion-micro) var(--fz-curva);
}
.libro:hover .libro-imagen,
.libro:focus-visible .libro-imagen {
  transform: translateY(-5px);
  filter: drop-shadow(0 20px 24px rgba(8, 4, 2, 0.6)) drop-shadow(0 4px 5px rgba(8, 4, 2, 0.5))
    brightness(1.05);
}
.libro:hover .libro-cartela,
.libro:focus-visible .libro-cartela {
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 8px 15px -9px rgba(8, 4, 2, 0.82);
}
.libro:hover .libro-flecha,
.libro:focus-visible .libro-flecha {
  transform: translateX(3px);
}

.academia-practica {
  max-width: var(--academia-ancho);
  margin: clamp(18px, 2.4vw, 28px) auto 0;
  padding: clamp(16px, 2.3vw, 24px) clamp(18px, 2.6vw, 28px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
@keyframes academia-entrada {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
.academia-practica p {
  max-width: 62ch;
  margin: 6px 0 0;
  color: var(--fz-text-tenue);
  font-size: 16px;
  line-height: 1.55;
}

.libro-encerrar {
  --academia-acento: var(--fz-academia-doble-amenaza);
  --academia-acento-papel: var(--fz-academia-doble-amenaza-papel);
}
.libro-esquinas {
  --academia-acento: var(--fz-academia-defensa);
  --academia-acento-papel: var(--fz-academia-defensa-papel);
}
.libro-envenenadas {
  --academia-acento: var(--fz-academia-superpuestas);
  --academia-acento-papel: var(--fz-academia-superpuestas-papel);
}
.libro-movilidad {
  --academia-acento: var(--fz-academia-centro);
  --academia-acento-papel: var(--fz-academia-centro-papel);
}
.libro-frontera {
  --academia-acento: var(--fz-academia-doble-amenaza);
  --academia-acento-papel: var(--fz-academia-doble-amenaza-papel);
}
.libro-paridad {
  --academia-acento: var(--fz-academia-iniciativa);
  --academia-acento-papel: var(--fz-academia-iniciativa-papel);
}
.libro-tempo {
  --academia-acento: var(--fz-academia-defensa);
  --academia-acento-papel: var(--fz-academia-defensa-papel);
}
.libro-apertura {
  --academia-acento: var(--fz-academia-analisis);
  --academia-acento-papel: var(--fz-academia-analisis-papel);
}

@media (max-width: 960px) {
  .academia-catalogo {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 560px) {
  .academia-catalogo {
    gap: 14px;
    padding-inline: 0;
  }
  .libro {
    gap: 9px;
  }
  .libro-cartela {
    gap: 2px 7px;
    padding: 8px 9px 7px;
  }
  .libro-resumen {
    font-size: 13px;
  }
  .libro-accion {
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .academia-practica {
    padding: 18px 16px;
  }
  .academia-practica .boton {
    width: 100%;
  }
}
@media (max-width: 380px) {
  .academia-catalogo {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .libro-imagen,
  .libro-cartela,
  .libro-flecha {
    transition: none;
  }
  .libro:hover .libro-imagen,
  .libro:focus-visible .libro-imagen,
  .libro:hover .libro-flecha,
  .libro:focus-visible .libro-flecha {
    transform: none;
  }
  .academia-indice,
  .academia-practica {
    animation: none;
  }
}
</style>
