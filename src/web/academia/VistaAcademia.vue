<script setup lang="ts">
import type { IdTratado } from "../contenido/academiaArte.ts";
import Academia from "./AcademiaContenido.vue";

defineProps<{
  leccionInicial: IdTratado | null;
}>();

const emit = defineEmits<(event: "practicar") => void>();
</script>

<template>
  <Academia :leccion-inicial="leccionInicial" @practicar="emit('practicar')" />
</template>
