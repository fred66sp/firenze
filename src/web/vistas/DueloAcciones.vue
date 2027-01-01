<script setup lang="ts">
import { ref } from 'vue';
import { partidaTerminada } from '../../dominio/partida.ts';
import type { Partida } from '../../dominio/partida.ts';
import { recursosIconos } from '../iconos.ts';
import type { AyudasPreferencias } from '../../persistencia/preferencias.ts';

defineProps<{
  partida: Partida;
  ayudas: AyudasPreferencias;
  serieAbierta: boolean;
  sugerirDisponible: boolean;
  avisoDisponible: boolean;
  puedeDeshacerVista: boolean;
}>();

const emit = defineEmits<{
  (event: 'abrir-leccion'): void;
  (event: 'sugerir'): void;
  (event: 'aviso'): void;
  (event: 'deshacer'): void;
  (event: 'accion-resultado'): void;
  (event: 'nueva-partida'): void;
  (event: 'abandonar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const jugarLessonButtonRef = ref<HTMLButtonElement | null>(null);

defineExpose({ jugarLessonButtonRef });
</script>

<template>
  <section class="acciones-panel" aria-labelledby="titulo-acciones">
    <h4 id="titulo-acciones" class="acciones-titulo">Acciones</h4>
    <div class="juego-acciones">
      <button
        ref="jugarLessonButtonRef"
        type="button"
        class="boton secundario accion-ayuda"
        @click="emit('abrir-leccion')"
      >
        <img
          class="boton-icono"
          :src="iconos.comoJugar"
          alt=""
          aria-hidden="true"
        />
        <span>Encerrar y voltear fichas</span>
      </button>
      <button
        v-if="ayudas.sugerencias"
        class="boton secundario accion-ayuda"
        type="button"
        :disabled="!sugerirDisponible"
        @click="emit('sugerir')"
      >
        <img
          class="boton-icono"
          :src="iconos.sugerencia"
          alt=""
          aria-hidden="true"
        />
        <span>Sugerir jugada</span>
      </button>
      <button
        v-if="ayudas.avisos"
        class="boton secundario accion-ayuda"
        type="button"
        :disabled="!avisoDisponible"
        @click="emit('aviso')"
      >
        <img
          class="boton-icono"
          :src="iconos.aviso"
          alt=""
          aria-hidden="true"
        />
        <span>Aviso</span>
      </button>
      <button
        v-if="partida.modo === 'entrenamiento' && puedeDeshacerVista"
        class="boton secundario accion-ayuda"
        type="button"
        @click="emit('deshacer')"
      >
        <img
          class="boton-icono"
          :src="iconos.deshacer"
          alt=""
          aria-hidden="true"
        />
        <span>Deshacer</span>
      </button>
      <hr class="acciones-divisor" aria-hidden="true" />
      <button
        v-if="partidaTerminada(partida)"
        class="boton primario accion-gestion"
        type="button"
        @click="emit('accion-resultado')"
      >
        <img
          class="boton-icono"
          :src="serieAbierta ? iconos.siguiente : iconos.nuevaPartida"
          alt=""
          aria-hidden="true"
        />
        <span>{{ serieAbierta ? 'Siguiente ronda' : 'Jugar de nuevo' }}</span>
      </button>
      <button
        class="boton secundario madera accion-gestion"
        type="button"
        @click="emit('nueva-partida')"
      >
        <img
          class="boton-icono"
          :src="iconos.nuevaPartida"
          alt=""
          aria-hidden="true"
        />
        <span>Nueva partida</span>
      </button>
      <button
        class="boton destructivo accion-gestion"
        type="button"
        @click="emit('abandonar')"
      >
        <img
          class="boton-icono"
          :src="iconos.abandonar"
          alt=""
          aria-hidden="true"
        />
        <span>Salir al inicio</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.acciones-panel {
  display: grid;
  gap: 6px;
  width: 100%;
  min-width: 0;
}

.acciones-titulo {
  margin: 0;
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.3;
  text-align: center;
  text-transform: uppercase;
}

.juego-acciones {
  display: grid;
  gap: 7px;
  width: 100%;
  min-width: 0;
}

.juego-acciones .boton {
  justify-content: flex-start;
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: 9px 13px;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: left;
}

.juego-acciones .boton .boton-icono {
  width: 20px;
  height: 20px;
}

.acciones-divisor {
  width: 100%;
  margin: 2px 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 38%, transparent);
}
</style>
