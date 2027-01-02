<script setup lang="ts">
import { computed } from "vue";
import type { Partida } from "../../dominio/partida.ts";
import type { Color } from "../../motor/reversi.ts";
import { recursosIconos } from "../contenido/iconos.ts";

const props = defineProps<{
  partida: Partida;
  textoAreaAyuda: string;
  illegalNotice: string | null;
  avisoMaquina: string | null;
  saveNotice: string | null;
}>();

const PASS_TEXT: Record<Color, string> = {
  white: "Las blancas pasan: no tienen jugada legal. Vuelven a jugar las negras.",
  black: "Las negras pasan: no tienen jugada legal. Vuelven a jugar las blancas.",
};

const passMessages = computed(() =>
  props.partida.historial.flatMap((jugada) => (jugada.passed === null ? [] : [PASS_TEXT[jugada.passed]])),
);

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
</script>

<template>
  <div class="mesa-mensajes" role="status" aria-live="polite">
    <p v-if="textoAreaAyuda" class="aviso aviso-sugerencia mensaje-ayuda">
      <img class="aviso-icono" :src="iconos.sugerencia" alt="" aria-hidden="true">
      <span>{{ textoAreaAyuda }}</span>
    </p>
    <div v-if="passMessages.length > 0" class="mesa-pases aviso">
      <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true">
      <ul class="passes">
        <li v-for="(message, index) in passMessages" :key="index">
          {{ message }}
        </li>
      </ul>
    </div>
    <p v-if="illegalNotice" class="aviso aviso-amenaza" role="alert">
      <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true">
      <span>{{ illegalNotice }}</span>
    </p>
    <p v-if="avisoMaquina" class="aviso aviso-amenaza" role="alert">
      <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true">
      <span>{{ avisoMaquina }}</span>
    </p>
    <p v-if="saveNotice" class="aviso aviso-amenaza" role="alert">
      <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true">
      <span>{{ saveNotice }}</span>
    </p>
  </div>
</template>

<style scoped>
.mesa-mensajes {
  grid-area: mensajes;
  display: grid;
  gap: 8px;
  width: min(86%, 560px);
  margin: clamp(12px, 1.5vw, 16px) auto 0;
  min-width: 0;
}

.mesa-mensajes:empty {
  margin: 0;
}

@media (max-width: 640px) {
  .mesa-mensajes {
    width: 100%;
    margin-top: 0;
  }
}
</style>
