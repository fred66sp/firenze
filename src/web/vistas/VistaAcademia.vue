<script setup lang="ts">
import Academia from '../Academia.vue';
import type { IdTratado } from '../academiaArte.ts';

defineProps<{
  leccionInicial: IdTratado | null;
}>();

const emit = defineEmits<{
  (event: 'practicar'): void;
}>();
</script>

<template>
  <Academia :leccion-inicial="leccionInicial" @practicar="emit('practicar')" />
</template>
