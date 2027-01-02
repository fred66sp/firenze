<script setup lang="ts">
import type { Preferencias } from "../../../persistencia/preferencias.ts";

const props = defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<(event: "cambiar", cambio: Partial<Preferencias>) => void>();

function emitir(cambio: Partial<Preferencias>): void {
  emit("cambiar", cambio);
}

function alCambiarAyuda(campo: "sugerencias" | "avisos", evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emit("cambiar", {
    ayudas: { ...props.preferencias.ayudas, [campo]: origen?.checked === true },
  });
}

function alCambiarSonido(evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emitir({ sonido: origen?.checked === true });
}

function alCambiarAnimacionFondo(evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emitir({ animacionFondo: origen?.checked === true });
}
</script>

<template>
  <div class="grupo ajustes panel pergamino">
    <label class="interruptor">
      <input
        class="control"
        type="checkbox"
        role="switch"
        name="sugerencias"
        :aria-checked="preferencias.ayudas.sugerencias ? 'true' : 'false'"
        :checked="preferencias.ayudas.sugerencias"
        @change="alCambiarAyuda('sugerencias', $event)"
      >
      <span class="interruptor-pista" aria-hidden="true"></span>
      <span class="interruptor-texto">
        <span>Sugerencias</span>
        <small>Propone una jugada legal cuando la pides.</small>
      </span>
    </label>

    <label class="interruptor">
      <input
        class="control"
        type="checkbox"
        role="switch"
        name="avisos"
        :aria-checked="preferencias.ayudas.avisos ? 'true' : 'false'"
        :checked="preferencias.ayudas.avisos"
        @change="alCambiarAyuda('avisos', $event)"
      >
      <span class="interruptor-pista" aria-hidden="true"></span>
      <span class="interruptor-texto">
        <span>Avisos</span>
        <small>Informa de la posición: pase del rival, remontada, final próximo y jugadas legales.</small>
      </span>
    </label>

    <label class="interruptor">
      <input
        class="control"
        type="checkbox"
        role="switch"
        name="sonido"
        :aria-checked="preferencias.sonido ? 'true' : 'false'"
        :checked="preferencias.sonido"
        @change="alCambiarSonido"
      >
      <span class="interruptor-pista" aria-hidden="true"></span>
      <span class="interruptor-texto">
        <span>Sonido</span>
        <small>Efectos sintetizados al jugar, sin descargas.</small>
      </span>
    </label>

    <label class="interruptor">
      <input
        class="control"
        type="checkbox"
        role="switch"
        name="animacion-fondo"
        :aria-checked="preferencias.animacionFondo ? 'true' : 'false'"
        :checked="preferencias.animacionFondo"
        @change="alCambiarAnimacionFondo"
      >
      <span class="interruptor-pista" aria-hidden="true"></span>
      <span class="interruptor-texto">
        <span>Animación de la portada</span>
        <small
          >Mueve el fondo nocturno de Inicio con un vídeo ambiental; desactivado deja la ilustración
          fija.</small
        >
      </span>
    </label>

    <p class="nota">Deshacer una jugada solo está disponible en la modalidad de entrenamiento.</p>
  </div>
</template>

<style scoped src="./comunes.css"></style>

<style scoped>
.ajustes {
  gap: 12px;
}

.interruptor {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 11px;
  cursor: pointer;
}

.interruptor .control {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}

.interruptor-pista {
  position: relative;
  flex: none;
  width: 52px;
  height: 28px;
  margin-top: 1px;
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--fz-marfil) 50%, transparent), transparent 48%),
    linear-gradient(
      180deg,
      var(--fz-surface-3),
      color-mix(in srgb, var(--fz-border-strong) 52%, var(--fz-surface-2))
    );
  border: 1px solid var(--fz-border-strong);
  border-radius: 6px;
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 48%, transparent),
    0 1px 0 color-mix(in srgb, var(--fz-marfil) 55%, transparent);
  transition:
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.interruptor-pista::before {
  content: "";
  position: absolute;
  inset: 4px;
  border-radius: 2px;
  border: 1px solid color-mix(in srgb, var(--fz-nogal-profundo) 32%, transparent);
  background: repeating-linear-gradient(
    90deg,
    transparent 0 5px,
    color-mix(in srgb, var(--fz-nogal-profundo) 22%, transparent) 5px 6px
  );
  pointer-events: none;
}

.interruptor-pista::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 4px;
  background:
    radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--fz-marfil) 70%, transparent), transparent 48%),
    linear-gradient(
      135deg,
      var(--fz-marfil),
      color-mix(in srgb, var(--fz-oro-ornamento) 72%, var(--fz-marfil)) 55%,
      color-mix(in srgb, var(--fz-gold) 70%, var(--fz-nogal))
    );
  border: 1px solid color-mix(in srgb, var(--fz-nogal) 75%, var(--fz-border-strong));
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 70%, transparent),
    0 2px 3px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent);
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva);
}

.interruptor:hover .interruptor-pista {
  border-color: var(--fz-border-strong);
}

.interruptor .control:checked + .interruptor-pista {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--fz-marfil) 18%, transparent), transparent 48%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-accent) 78%, var(--fz-marfil)) 0%,
      var(--fz-accent) 55%,
      color-mix(in srgb, var(--fz-accent) 64%, var(--fz-nogal-profundo)) 100%
    );
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 58%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 35%, transparent),
    inset 0 0 8px color-mix(in srgb, var(--fz-marfil) 16%, transparent),
    0 1px 0 color-mix(in srgb, var(--fz-marfil) 40%, transparent);
}

.interruptor .control:checked + .interruptor-pista::after {
  transform: translateX(22px);
  background:
    radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--fz-marfil) 75%, transparent), transparent 48%),
    linear-gradient(
      135deg,
      var(--fz-marfil),
      color-mix(in srgb, var(--fz-oro-ornamento) 80%, var(--fz-marfil)) 55%,
      color-mix(in srgb, var(--fz-gold) 75%, var(--fz-nogal))
    );
}

.interruptor .control:focus-visible + .interruptor-pista {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.interruptor-texto {
  display: grid;
  gap: 3px;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
}

.interruptor-texto small {
  color: var(--fz-text-soft);
  font-size: 0.84rem;
  font-weight: 400;
  line-height: 1.45;
}
@media (prefers-reduced-motion: reduce) {
  .interruptor-pista,
  .interruptor-pista::after {
    transition: none;
  }
}
</style>
