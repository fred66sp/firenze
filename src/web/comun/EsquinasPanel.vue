<script setup lang="ts">
import { recursosOrnamentos } from "../contenido/ornamentos.ts";

const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
</script>

<template>
  <span class="panel-esquina panel-esquina--si" aria-hidden="true">
    <img :src="ornamentos.esquina" alt="" width="240" height="240" loading="lazy" decoding="async">
  </span>
  <span class="panel-esquina panel-esquina--sd" aria-hidden="true">
    <img :src="ornamentos.esquina" alt="" width="240" height="240" loading="lazy" decoding="async">
  </span>
  <span class="panel-esquina panel-esquina--ii" aria-hidden="true">
    <img :src="ornamentos.esquina" alt="" width="240" height="240" loading="lazy" decoding="async">
  </span>
  <span class="panel-esquina panel-esquina--id" aria-hidden="true">
    <img :src="ornamentos.esquina" alt="" width="240" height="240" loading="lazy" decoding="async">
  </span>
</template>
