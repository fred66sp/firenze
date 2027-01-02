<script setup lang="ts">
import { recursosOrnamentos } from "../contenido/ornamentos.ts";

const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
</script>

<template>
  <img
    class="separador-ornamental"
    :src="ornamentos.separador"
    alt=""
    aria-hidden="true"
    width="1200"
    height="120"
    loading="lazy"
    decoding="async"
  >
</template>
