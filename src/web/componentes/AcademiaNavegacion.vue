<script setup lang="ts">
defineProps<{
  hayAnterior: boolean;
  haySiguiente: boolean;
}>();

const emit = defineEmits<{
  (event: 'anterior'): void;
  (event: 'siguiente'): void;
}>();
</script>

<template>
  <nav class="academia-navegacion" aria-label="Navegación entre tratados">
    <button
      class="boton secundario"
      type="button"
      :disabled="!hayAnterior"
      @click="emit('anterior')"
    >
      Tratado anterior
    </button>
    <button
      class="boton secundario"
      type="button"
      :disabled="!haySiguiente"
      @click="emit('siguiente')"
    >
      Siguiente tratado
    </button>
  </nav>
</template>

<style scoped>
.academia-navegacion {
  grid-area: navegacion;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
@media (max-width: 760px) {
  .academia-navegacion {
    flex-direction: column-reverse;
  }
  .academia-navegacion .boton {
    width: 100%;
  }
}
</style>
