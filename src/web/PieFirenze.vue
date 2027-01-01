<script setup lang="ts">
import SeparadorOrnamental from './SeparadorOrnamental.vue';
import { recursosOrnamentos } from './ornamentos.ts';

const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
</script>

<template>
  <footer class="pie">
    <SeparadorOrnamental />
    <img
      class="pie-banda"
      :src="ornamentos.bandaPie"
      alt="Firenze — El arte de cambiar el destino"
      width="1920"
      height="640"
      loading="lazy"
      decoding="async"
    />
  </footer>
</template>
