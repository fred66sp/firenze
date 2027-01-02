<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { VideoEscena } from "../contenido/escenas.ts";

declare global {
  interface Navigator {
    readonly connection?: { readonly saveData?: boolean };
  }
}

defineProps<{
  video: VideoEscena;
}>();

const videoEl = ref<HTMLVideoElement | null>(null);
const montar = ref(false);
const visible = ref(false);
let cancelarMontaje: (() => void) | null = null;

function ahorroDatos(): boolean {
  return typeof navigator !== "undefined" && navigator.connection?.saveData === true;
}

function programarMontaje(): void {
  if (montar.value || cancelarMontaje !== null) return;
  if (ahorroDatos()) return;
  if (typeof window === "undefined") return;
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(
      () => {
        cancelarMontaje = null;
        montar.value = true;
      },
      { timeout: 600 },
    );
    cancelarMontaje = () => window.cancelIdleCallback(id);
    return;
  }
  const id = window.setTimeout(() => {
    cancelarMontaje = null;
    montar.value = true;
  }, 0);
  cancelarMontaje = () => window.clearTimeout(id);
}

function oculto(): boolean {
  return typeof document !== "undefined" && document.hidden;
}

function reproducir(): void {
  const el = videoEl.value;
  if (el === null || oculto()) return;
  el.muted = true;
  void el.play().catch(() => undefined);
}

function alCambiarVisibilidad(): void {
  if (oculto()) {
    videoEl.value?.pause();
    return;
  }
  if (!montar.value) programarMontaje();
  else reproducir();
}

watch(videoEl, (el) => {
  if (el === null) return;
  el.muted = true;
  reproducir();
});

onMounted(() => {
  if (typeof document === "undefined") return;
  document.addEventListener("visibilitychange", alCambiarVisibilidad);
  if (!document.hidden) programarMontaje();
});

onBeforeUnmount(() => {
  cancelarMontaje?.();
  cancelarMontaje = null;
  if (typeof document !== "undefined") {
    document.removeEventListener("visibilitychange", alCambiarVisibilidad);
  }
  const el = videoEl.value;
  if (el === null) return;
  el.pause();
  el.removeAttribute("poster");
  for (const fuente of el.querySelectorAll("source")) fuente.remove();
  el.load();
});
</script>

<template>
  <video
    v-if="montar"
    ref="videoEl"
    class="fondo-animado"
    :class="{ 'fondo-animado--visible': visible }"
    :poster="video.poster"
    autoplay
    muted
    loop
    playsinline
    preload="none"
    aria-hidden="true"
    tabindex="-1"
    @playing="visible = true"
    @pause="visible = false"
  >
    <source :src="video.webm" type="video/webm">
    <source :src="video.mp4" type="video/mp4">
  </video>
</template>
