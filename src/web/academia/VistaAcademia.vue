<script setup lang="ts">
import type { IdTratado } from "../contenido/academiaArte.ts";
import Academia from "./Academia.vue";

defineProps<{
  leccionInicial: IdTratado | null;
}>();

const emit = defineEmits<(event: "practicar") => void>();
</script>

<template>
  <Academia :leccion-inicial="leccionInicial" @practicar="emit('practicar')" />
</template>
