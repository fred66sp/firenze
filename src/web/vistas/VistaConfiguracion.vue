<script setup lang="ts">
import PreparacionPartida from '../PreparacionPartida.vue';
import type { FichaReferencia } from '../fichas.ts';
import type { RecursosIconos } from '../iconos.ts';
import type { Preferencias } from '../../persistencia/preferencias.ts';

defineProps<{
  iconos: RecursosIconos;
  preferencias: Preferencias;
}>();

const emit = defineEmits<{
  (event: 'cambiar', cambio: Partial<Preferencias>): void;
  (event: 'empezar'): void;
  (event: 'abrir-ficha', ficha: FichaReferencia): void;
}>();
</script>

<template>
  <section
    class="vista vista--configuracion"
    aria-labelledby="configuracion-title"
  >
    <div class="escena escena-configuracion">
      <header class="cabecera-seccion">
        <img
          class="cabecera-seccion-icono"
          :src="iconos.configuracion"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <div class="cabecera-seccion-texto">
          <h1 id="configuracion-title" class="cabecera-seccion-titulo">
            Prepara la partida
          </h1>
          <p class="cabecera-seccion-descripcion">
            Elige tu personaje, adversario, modalidad y ayudas de juego.
          </p>
        </div>
      </header>

      <PreparacionPartida
        :preferencias="preferencias"
        @cambiar="emit('cambiar', $event)"
        @empezar="emit('empezar')"
        @abrir-ficha="emit('abrir-ficha', $event)"
      />
    </div>
  </section>
</template>
