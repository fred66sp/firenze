<script setup lang="ts">
import type { ContenidoTratado } from '../../academia/contenidos.ts';
import { recursosIconos } from '../iconos.ts';
import type { Square } from '../../motor/reversi.ts';

defineProps<{
  contenido: ContenidoTratado;
  tipoMensaje: 'info' | 'acierto' | 'error' | 'pista';
  mensaje: string;
  etiquetaMensaje: string;
  seleccion: Square | null;
  resuelto: boolean;
}>();

const emit = defineEmits<{
  (event: 'comprobar'): void;
  (event: 'pista'): void;
  (event: 'solucion'): void;
  (event: 'reiniciar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
</script>

<template>
  <div
    id="panel-practica"
    role="tabpanel"
    aria-labelledby="tab-practica"
    class="academia-fase-contenido"
  >
    <div class="academia-ejercicio-cabecera">
      <h2 class="titulo-seccion">Ejercicio</h2>
    </div>
    <p class="academia-enunciado">{{ contenido.enunciado }}</p>
    <p
      class="academia-mensaje"
      :class="`academia-mensaje-${tipoMensaje}`"
      role="status"
      aria-live="polite"
    >
      <span class="academia-mensaje-cuerpo" :key="`${tipoMensaje}-${mensaje}`">
        <span class="academia-mensaje-etiqueta">{{ etiquetaMensaje }}</span>
        {{ mensaje }}
      </span>
    </p>
    <div class="academia-acciones">
      <button
        class="boton primario"
        type="button"
        :disabled="seleccion === null || resuelto"
        @click="emit('comprobar')"
      >
        <img
          class="boton-icono"
          :src="iconos.comprobar"
          alt=""
          aria-hidden="true"
          width="24"
          height="24"
        />
        <span>Comprobar</span>
      </button>
      <button class="boton secundario" type="button" :disabled="resuelto" @click="emit('pista')">
        Pista
      </button>
      <button
        class="boton secundario"
        type="button"
        :disabled="resuelto"
        @click="emit('solucion')"
      >
        <img
          class="boton-icono"
          :src="iconos.verSolucion"
          alt=""
          aria-hidden="true"
          width="24"
          height="24"
        />
        <span>Ver solución</span>
      </button>
      <button class="boton fantasma" type="button" @click="emit('reiniciar')">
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
  </div>
</template>

<style scoped>
.academia-ejercicio-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
}
.academia-ejercicio-cabecera .titulo-seccion {
  flex: 1 1 360px;
  min-width: 0;
}
.academia-enunciado {
  margin: 0;
  color: var(--fz-text);
  font-size: clamp(16px, 1.5vw, 17.5px);
  line-height: 1.6;
}
.academia-mensaje {
  min-height: 7.8em;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--fz-border);
  border-left-width: 4px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--fz-surface-2) 32%, transparent);
  font-size: 16px;
  line-height: 1.55;
  transition:
    background-color var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}
.academia-mensaje-etiqueta {
  display: block;
  margin-bottom: 4px;
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.academia-mensaje-cuerpo {
  display: block;
}
.academia-mensaje-info {
  border-left-color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-mensaje-info .academia-mensaje-etiqueta {
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-mensaje-acierto {
  border-left-color: var(--fz-victory);
  background: color-mix(in srgb, var(--fz-victory) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-victory) 18%, transparent);
}
.academia-mensaje-acierto .academia-mensaje-etiqueta {
  color: var(--fz-victory);
}
.academia-mensaje-acierto .academia-mensaje-cuerpo {
  animation: academia-realce var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-mensaje-error {
  border-left-color: var(--fz-danger);
  background: color-mix(in srgb, var(--fz-danger) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-danger) 18%, transparent);
}
.academia-mensaje-error .academia-mensaje-etiqueta {
  color: var(--fz-danger);
}
.academia-mensaje-error .academia-mensaje-cuerpo {
  animation: academia-realce var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-mensaje-pista {
  border-left-color: var(--fz-gold);
}
.academia-mensaje-pista .academia-mensaje-etiqueta {
  color: var(--fz-gold);
}
.academia-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
@keyframes academia-realce {
  from {
    opacity: 0.5;
  }
}

/* En oscuro, el texto de acento usa la tinta adaptativa; se conservan tintes y bordes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia-mensaje-info .academia-mensaje-etiqueta) {
    color: var(--fz-text);
  }
}
:global(:root[data-apariencia="oscuro"] .academia-mensaje-info .academia-mensaje-etiqueta) {
  color: var(--fz-text);
}

@media (max-width: 760px) {
  .academia-acciones .boton {
    flex: 1 1 auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .academia-mensaje {
    transition: none;
  }
  .academia-mensaje-cuerpo {
    animation: none;
  }
}
</style>
