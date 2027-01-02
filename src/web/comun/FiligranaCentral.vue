<script setup lang="ts">
import { recursosOrnamentos } from "../contenido/ornamentos.ts";

const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
</script>

<template>
  <img
    class="filigrana-central"
    :src="ornamentos.filigrana"
    alt=""
    aria-hidden="true"
    width="640"
    height="72"
    loading="lazy"
    decoding="async"
  >
</template>
