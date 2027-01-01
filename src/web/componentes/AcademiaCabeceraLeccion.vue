<script setup lang="ts">
import { ref } from 'vue';
import SeparadorOrnamental from '../SeparadorOrnamental.vue';
import type { ContenidoTratado } from '../../academia/contenidos.ts';
import type { Tratado } from '../../academia/tratados.ts';
import { recursosIconos } from '../iconos.ts';

defineProps<{
  tratado: Tratado;
  contenido: ContenidoTratado;
  portadaLeccion: string;
}>();

const emit = defineEmits<{
  (event: 'volver-al-indice'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const tituloLeccion = ref<HTMLElement | null>(null);

defineExpose({ tituloLeccion });
</script>

<template>
  <header class="academia-leccion-cabecera">
    <span class="academia-leccion-portada">
      <img
        v-if="portadaLeccion"
        class="academia-leccion-portada-imagen"
        :src="portadaLeccion"
        alt=""
        width="600"
        height="800"
        draggable="false"
      />
      <span
        v-else
        class="academia-leccion-portada-imagen academia-portada-provisional"
        aria-hidden="true"
        >{{ tratado.numeroRomano }}</span
      >
    </span>
    <div class="academia-leccion-identidad">
      <p class="etiqueta academia-leccion-sello">
        <span>Academia de Estrategia</span>
        <span class="academia-leccion-numero">Tratado {{ tratado.numeroRomano }}</span>
      </p>
      <h1
        id="titulo-leccion"
        ref="tituloLeccion"
        class="academia-titulo-leccion"
        tabindex="-1"
      >
        {{ tratado.titulo }}
      </h1>
      <p class="academia-contexto">{{ contenido.resumen }}</p>
    </div>
    <button
      class="boton secundario academia-indice-acceso"
      type="button"
      @click="emit('volver-al-indice')"
    >
      <img
        class="boton-icono"
        :src="iconos.academia"
        alt=""
        aria-hidden="true"
        width="24"
        height="24"
      />
      <span>Índice de tratados</span>
    </button>
    <SeparadorOrnamental class="academia-leccion-filete" />
  </header>
</template>

<style scoped>
.academia-leccion-cabecera {
  position: relative;
  grid-area: cabecera;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px 20px;
  flex-wrap: wrap;
  padding: clamp(12px, 1.6vw, 18px) clamp(16px, 2.4vw, 26px);
  border: 1px solid color-mix(in srgb, var(--fz-border) 60%, transparent);
  border-top: 2px solid color-mix(in srgb, var(--academia-acento) 60%, transparent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--fz-bg) 88%, transparent);
  box-shadow: 0 14px 28px -26px rgba(0, 0, 0, 0.8);
}
.academia-leccion-filete {
  position: absolute;
  right: clamp(16px, 2.4vw, 26px);
  bottom: 5px;
  width: 112px;
  max-width: 40%;
  height: 12px;
  margin: 0;
  object-fit: contain;
  opacity: 0.42;
  pointer-events: none;
  filter: none;
}
.academia-leccion-portada {
  flex: 0 0 auto;
  width: clamp(48px, 4.6vw, 62px);
  aspect-ratio: 3 / 4;
  align-self: center;
  filter: drop-shadow(0 6px 8px rgba(8, 4, 2, 0.5));
}
.academia-leccion-portada-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.academia-leccion-identidad {
  flex: 1 1 320px;
  min-width: 0;
}
.academia-leccion-sello {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  margin-bottom: 6px;
  color: var(--academia-acento);
}
.academia-leccion-numero {
  padding-left: 9px;
  border-left: 1px solid color-mix(in srgb, currentColor 45%, transparent);
  color: var(--academia-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  letter-spacing: 0.08em;
}
.academia-titulo-leccion {
  margin: 0 0 6px;
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.12;
}
.academia-contexto {
  margin: 0;
  max-width: 68ch;
  color: var(--fz-text-soft);
  font-size: clamp(16px, 1.7vw, 18px);
  font-style: italic;
  line-height: 1.5;
}
.academia-indice-acceso {
  flex: 0 0 auto;
}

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
.academia-portada-provisional {
  font-size: clamp(15px, 1.6vw, 20px);
}

@media (max-width: 760px) {
  .academia-indice-acceso {
    width: 100%;
  }
  .academia-leccion-cabecera {
    align-items: flex-start;
  }
  .academia-leccion-identidad {
    flex: 1 1 160px;
  }
}
@media (max-width: 560px) {
  .academia-leccion-cabecera {
    padding: 16px 15px;
  }
  .academia-leccion-portada {
    width: 44px;
  }
}
</style>
