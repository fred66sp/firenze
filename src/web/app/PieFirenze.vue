<script setup lang="ts">
import SeparadorOrnamental from "../comun/SeparadorOrnamental.vue";
import { recursosOrnamentos } from "../contenido/ornamentos.ts";

const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
</script>

<template>
  <div class="separador-pie" aria-hidden="true">
    <SeparadorOrnamental />
  </div>
  <footer class="pie">
    <img
      class="pie-banda"
      :src="ornamentos.bandaPie"
      alt="Firenze — El arte de cambiar el destino"
      width="1920"
      height="640"
      loading="lazy"
      decoding="async"
    >
  </footer>
</template>
