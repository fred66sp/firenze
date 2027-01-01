<script setup lang="ts">
import { computed } from 'vue';
import Board from './Board.vue';
import { OPCIONES_APARIENCIA } from './apariencia.ts';
import {
  MODALIDAD_PREDETERMINADA,
  MODALIDADES,
} from './modalidades.ts';
import type { ModalidadVista } from './modalidades.ts';
import {
  PERSONALIDADES,
  adversarioParaNivel,
  esAdversario,
  figuraElenco,
  normalizarPersonalidad,
  recursosElenco,
} from './elenco.ts';
import type { Personalidad, SlugElenco } from './elenco.ts';
import type { FichaReferencia } from './fichas.ts';
import { recursosIconos } from './iconos.ts';
import { recursosMateriales } from './materiales.ts';
import type { RecursosMateriales } from './materiales.ts';
import type { ColorElegido } from '../dominio/partida.ts';
import { NIVELES_IA, nivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { initialPosition } from '../motor/reversi.ts';
import type { Position } from '../motor/reversi.ts';
import type { Preferencias } from '../persistencia/preferencias.ts';

interface ColorVista {
  readonly id: ColorElegido;
  readonly nombre: string;
  readonly piezas: readonly string[];
}

const props = defineProps<{
  preferencias: Preferencias;
}>();

const emit = defineEmits<{
  (event: 'cambiar', cambio: Partial<Preferencias>): void;
  (event: 'empezar'): void;
  (event: 'abrir-ficha', ficha: FichaReferencia): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);
const elenco = recursosElenco(base);

const COLORES_VISTA: readonly ColorVista[] = [
  { id: 'negras', nombre: 'Negras', piezas: [recursos.fichaOscura] },
  { id: 'blancas', nombre: 'Blancas', piezas: [recursos.fichaClara] },
  {
    id: 'aleatorio',
    nombre: 'Aleatorio',
    piezas: [recursos.fichaClara, recursos.fichaOscura],
  },
];

const NOMBRES_COLOR: Readonly<Record<ColorElegido, string>> = {
  negras: 'Negras',
  blancas: 'Blancas',
  aleatorio: 'Aleatorio',
};

const POSICION_PREVIA: Position = initialPosition();

const PERSONAJES_VISTA = PERSONALIDADES.map((id) => ({
  id,
  ...figuraElenco(id),
  retrato: elenco.retrato[id],
}));

const RIVALES_VISTA = NIVELES_IA.map((nivel, indice) => {
  const slug = adversarioParaNivel(nivel.id);
  const figura = figuraElenco(slug);
  return {
    id: nivel.id,
    slug,
    nombre: figura.nombre,
    retrato: elenco.retrato[slug],
    nivel: nivel.nombre,
    descripcion: nivel.descripcion,
    puntos: indice + 1,
  };
});

const personaElegida = computed(() =>
  figuraElenco(normalizarPersonalidad(props.preferencias.personaje)),
);

const nivelElegido = computed<NivelIa>(() => props.preferencias.nivel);
const adversarioElegido = computed<SlugElenco>(() =>
  adversarioParaNivel(props.preferencias.nivel),
);
const rivalElegido = computed(() => figuraElenco(adversarioElegido.value));

const modalidadElegida = computed<ModalidadVista>(
  () =>
    MODALIDADES.find((modo) => modo.id === props.preferencias.modo) ?? MODALIDAD_PREDETERMINADA,
);

const resumenDatos = computed<readonly { readonly etiqueta: string; readonly valor: string }[]>(
  () => {
    const ayudas = props.preferencias.ayudas;
    const activas = [
      ayudas.sugerencias ? 'Sugerencias' : null,
      ayudas.avisos ? 'Avisos' : null,
    ].filter((valor): valor is string => valor !== null);
    return [
      { etiqueta: 'Modalidad', valor: modalidadElegida.value.nombre },
      { etiqueta: 'Dificultad', valor: nivelIa(nivelElegido.value).nombre },
      { etiqueta: 'Color', valor: NOMBRES_COLOR[props.preferencias.color] },
      { etiqueta: 'Ayudas', valor: activas.length > 0 ? activas.join(' y ') : 'Ninguna' },
    ];
  },
);

function emitir(cambio: Partial<Preferencias>): void {
  emit('cambiar', cambio);
}

function alCambiarAyuda(campo: 'sugerencias' | 'avisos', evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emit('cambiar', {
    ayudas: { ...props.preferencias.ayudas, [campo]: origen?.checked === true },
  });
}

function abrirFichaPersonaje(personaje: Personalidad): void {
  emit('abrir-ficha', { tipo: 'personalidad', id: personaje });
}

function abrirFichaAdversario(adversario: SlugElenco): void {
  if (esAdversario(adversario)) emit('abrir-ficha', { tipo: 'adversario', id: adversario });
}

function alCambiarSonido(evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emitir({ sonido: origen?.checked === true });
}

function alCambiarAnimacionFondo(evento: Event): void {
  const origen = evento.target as HTMLInputElement | null;
  emitir({ animacionFondo: origen?.checked === true });
}

function abrirPreviaPersona(): void {
  abrirFichaPersonaje(normalizarPersonalidad(props.preferencias.personaje));
}

function abrirPreviaRival(): void {
  abrirFichaAdversario(adversarioElegido.value);
}

function empezar(): void {
  emit('empezar');
}
</script>

<template>
  <div class="config-rejilla">
    <div class="config-formulario">
      <fieldset class="grupo panel pergamino">
        <legend>Tu personaje</legend>
        <div class="niveles">
          <button
            v-for="personaje in PERSONAJES_VISTA"
            :key="personaje.id"
            type="button"
            class="tarjeta nivel"
            :class="{ seleccionado: personaElegida.slug === personaje.id }"
            :data-personaje="personaje.id"
            :aria-pressed="personaElegida.slug === personaje.id"
            aria-haspopup="dialog"
            @click="abrirFichaPersonaje(personaje.id)"
          >
            <img
              class="nivel-retrato"
              :src="personaje.retrato"
              alt=""
              width="512"
              height="512"
              loading="lazy"
              decoding="async"
            >
            <span class="nivel-cabecera">
              <strong class="nivel-figura">{{ personaje.nombre }}</strong>
            </span>
            <span class="nivel-descripcion">{{ personaje.perfil }}</span>
          </button>
        </div>
      </fieldset>

      <fieldset class="grupo panel pergamino">
        <legend>Rival</legend>
        <div class="niveles">
          <button
            v-for="nivel in RIVALES_VISTA"
            :key="nivel.id"
            type="button"
            class="tarjeta nivel"
            :class="{ seleccionado: preferencias.nivel === nivel.id }"
            :data-nivel="nivel.id"
            :aria-pressed="preferencias.nivel === nivel.id"
            aria-haspopup="dialog"
            @click="abrirFichaAdversario(nivel.slug)"
          >
            <img
              class="nivel-retrato"
              :src="nivel.retrato"
              alt=""
              width="512"
              height="512"
              loading="lazy"
              decoding="async"
            >
            <span class="nivel-cabecera">
              <strong class="nivel-figura">{{ nivel.nombre }}</strong>
              <span class="nivel-nombre">{{ nivel.nivel }}</span>
              <span class="nivel-puntos" aria-hidden="true">
                <i
                  v-for="punto in 5"
                  :key="punto"
                  :class="{ encendido: punto <= nivel.puntos }"
                />
              </span>
            </span>
            <span class="nivel-descripcion">{{ nivel.descripcion }}</span>
          </button>
        </div>
      </fieldset>

      <fieldset class="grupo panel pergamino">
        <legend>Modo</legend>
        <div class="modos-config">
          <label v-for="modo in MODALIDADES" :key="modo.id" class="tarjeta modo-config">
            <input
              class="control"
              type="radio"
              name="modalidad"
              :value="modo.id"
              :checked="preferencias.modo === modo.id"
              @change="emitir({ modo: modo.id })"
            >
            <span class="modo-config-etiqueta">
              <img
                class="modo-icono"
                :src="iconos[modo.icono]"
                alt=""
                aria-hidden="true"
                width="256"
                height="256"
                loading="lazy"
                decoding="async"
              >
              <span>{{ modo.nombre }}</span>
            </span>
          </label>
        </div>
        <p class="nota">{{ modalidadElegida.descripcion }}</p>
      </fieldset>

      <div class="config-ajustes">
        <fieldset class="grupo panel pergamino">
          <legend>Color de las fichas</legend>
          <div class="colores">
            <label
              v-for="color in COLORES_VISTA"
              :key="color.id"
              class="tarjeta color-tarjeta"
              :class="{ seleccionado: preferencias.color === color.id }"
              :data-color="color.id"
            >
              <input
                class="control"
                type="radio"
                name="color"
                :value="color.id"
                :checked="preferencias.color === color.id"
                @change="emitir({ color: color.id })"
              >
              <span v-if="preferencias.color === color.id" class="distintivo" aria-hidden="true"
                >◆</span
              >
              <span class="color-piezas" aria-hidden="true">
                <img
                  v-for="(pieza, indice) in color.piezas"
                  :key="indice"
                  class="color-pieza"
                  :class="{ dual: color.piezas.length > 1 }"
                  :src="pieza"
                  alt=""
                  width="255"
                  height="255"
                  loading="lazy"
                  decoding="async"
                >
              </span>
              <span class="tarjeta-nombre">{{ color.nombre }}</span>
              <span v-if="preferencias.color === color.id" class="visually-hidden">
                Seleccionado
              </span>
            </label>
          </div>
          <p class="nota">
            El color decide con qué fichas abres la partida; no cambia las reglas ni la dificultad.
          </p>
        </fieldset>

        <fieldset class="grupo panel pergamino">
          <legend>Apariencia</legend>
          <div class="segmentado">
            <button
              v-for="opcion in OPCIONES_APARIENCIA"
              :key="opcion.valor || 'auto'"
              type="button"
              :aria-pressed="preferencias.apariencia === opcion.valor"
              @click="emitir({ apariencia: opcion.valor })"
            >
              {{ opcion.etiqueta }}
            </button>
          </div>
        </fieldset>
      </div>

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
            <small>Mueve el fondo nocturno de Inicio con un vídeo ambiental; desactivado deja la ilustración fija.</small>
          </span>
        </label>

        <p class="nota">
          Deshacer una jugada solo está disponible en la modalidad de entrenamiento.
        </p>
      </div>
    </div>

    <aside class="config-previa panel pergamino" aria-label="Previa del duelo">
      <div class="previa-duelo">
        <div class="previa-personaje">
          <p class="etiqueta">Personaje elegido</p>
          <button
            type="button"
            class="previa-ficha"
            :aria-label="`Abrir la ficha de ${personaElegida.nombre}`"
            aria-haspopup="dialog"
            @click="abrirPreviaPersona"
          >
            <img
              class="previa-retrato"
              :src="elenco.retrato[personaElegida.slug]"
              :alt="`Retrato de ${personaElegida.nombre}`"
              width="512"
              height="512"
              decoding="async"
            >
          </button>
          <h2 class="previa-nombre">{{ personaElegida.nombre }}</h2>
          <p class="previa-desc">{{ personaElegida.perfil }}</p>
        </div>

        <div class="previa-rival">
          <p class="etiqueta">Adversario elegido</p>
          <button
            type="button"
            class="previa-ficha"
            :aria-label="`Abrir la ficha de ${rivalElegido.nombre}`"
            aria-haspopup="dialog"
            @click="abrirPreviaRival"
          >
            <img
              class="previa-retrato"
              :src="elenco.retrato[rivalElegido.slug]"
              :alt="`Retrato de ${rivalElegido.nombre}`"
              width="512"
              height="512"
              decoding="async"
            >
          </button>
          <h2 class="previa-nombre">{{ rivalElegido.nombre }}</h2>
          <span class="previa-nivel">{{ nivelIa(nivelElegido).nombre }}</span>
          <p class="previa-desc">{{ nivelIa(nivelElegido).descripcion }}</p>
        </div>
      </div>

      <figure class="tablero-previa">
        <Board
          :position="POSICION_PREVIA"
          :recursos="recursos"
          :interactive="false"
          :show-legal="false"
          :muestra="true"
          label="Tablero de muestra de una partida de Reversi"
        />
      </figure>

      <dl class="resumen-datos">
        <div v-for="dato in resumenDatos" :key="dato.etiqueta" class="resumen-dato">
          <dt>{{ dato.etiqueta }}</dt>
          <dd>{{ dato.valor }}</dd>
        </div>
      </dl>

      <button type="button" class="boton primario resumen-empezar" @click="empezar">
        <img
          class="boton-icono"
          :src="iconos.jugar"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        >
        <span>Comenzar el duelo</span>
      </button>
    </aside>
  </div>
</template>

<style scoped>
/* --- Configuración (Connect IV App.vue 4129-4568) con la paleta de Firenze --- */
.config-rejilla {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(290px, 0.65fr);
  gap: clamp(1rem, 1.8vw, 1.625rem);
  align-items: start;
}

.config-formulario {
  display: grid;
  gap: clamp(1rem, 1.8vw, 1.625rem);
  min-width: 0;
}

.grupo {
  display: grid;
  align-content: start;
  gap: 10px;
  min-width: 0;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
}

.grupo.panel {
  padding: clamp(1rem, 1.4vw, 1.25rem) clamp(0.9rem, 1.3vw, 1.3rem) clamp(0.9rem, 1.1vw, 1.1rem);
  border-radius: var(--fz-radio-l);
}

.grupo legend {
  margin-left: clamp(2rem, 2.2vw, 2.4rem);
  padding: 3px 12px;
  color: var(--fz-text);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--ui-papel-brillo) 67%, transparent), transparent 55%),
    linear-gradient(180deg, var(--fz-surface-2) 0%, var(--fz-surface-3) 100%);
  border: 1px solid var(--ui-borde-oro);
  border-radius: 3px;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 65%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.3;
  text-transform: uppercase;
}

.niveles {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;
}

.tarjeta {
  position: relative;
  color: var(--fz-text);
  background: linear-gradient(
    170deg,
    var(--fz-surface),
    color-mix(in srgb, var(--fz-surface-2) 70%, var(--fz-surface))
  );
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-s);
  box-shadow: var(--fz-sombra-1);
}

.tarjeta .control {
  position: absolute;
  top: 0.35rem;
  left: 0.35rem;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}

.tarjeta.nivel {
  display: grid;
  grid-template-rows: auto 1fr auto;
  width: 100%;
  gap: 6px;
  padding: 10px;
  overflow: hidden;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.nivel-retrato {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  object-position: center 18%;
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-s);
  background: var(--fz-surface-2);
}

.tarjeta.nivel:hover {
  border-color: color-mix(in srgb, var(--fz-accent) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.nivel.seleccionado {
  border-color: var(--fz-accent);
  background: linear-gradient(
    170deg,
    color-mix(in srgb, var(--fz-accent) 12%, var(--fz-surface)),
    var(--fz-surface)
  );
  box-shadow:
    inset 0 0 0 1px var(--fz-accent),
    inset 0 0 18px color-mix(in srgb, var(--fz-accent) 10%, transparent),
    inset 0 0 22px color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.nivel:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 26%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.nivel:focus-visible,
.tarjeta:has(.control:focus-visible),
.modo-config:has(.control:focus-visible) {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.nivel-cabecera {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}

.nivel-figura {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
}

.nivel-nombre {
  font-size: 0.92rem;
  font-weight: 700;
  line-height: 1.3;
}

.nivel-puntos {
  display: inline-flex;
  gap: 3px;
}

.nivel-puntos i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--fz-border);
}

.nivel-puntos i.encendido {
  background: var(--fz-accent);
}

.nivel-descripcion {
  color: var(--fz-text-soft);
  font-size: 0.82rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.nota {
  margin: 2px 0 0;
  color: var(--fz-text-soft);
  font-size: 0.875rem;
  line-height: 1.45;
}

.modos-config {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.tarjeta.modo-config {
  display: inline-flex;
  align-items: center;
  min-height: 52px;
  padding: 10px 15px;
  font-size: 0.9rem;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva),
    color var(--fz-duracion-micro) var(--fz-curva);
}

.modo-config-etiqueta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.modo-icono {
  display: block;
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.tarjeta.modo-config:hover {
  border-color: color-mix(in srgb, var(--fz-accent) 65%, var(--ui-borde-oro));
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.tarjeta.modo-config:has(.control:checked) {
  border-color: var(--fz-accent);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 85% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 20%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-accent) 78%, var(--fz-marfil)) 0%,
      var(--fz-accent) 48%,
      color-mix(in srgb, var(--fz-accent) 64%, var(--fz-nogal-profundo)) 100%
    );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 72%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    inset 0 0 14px color-mix(in srgb, var(--fz-marfil) 16%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 35%, transparent);
}

.tarjeta.modo-config:has(.control):active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent);
}

.config-ajustes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(1rem, 1.8vw, 1.625rem);
}

.colores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 0.45rem;
}

.tarjeta.color-tarjeta {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  gap: 0.25rem;
  padding: 0.5rem 0.25rem 0.45rem;
  text-align: center;
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.tarjeta.color-tarjeta.seleccionado {
  border-color: var(--fz-accent);
  background: linear-gradient(
    170deg,
    color-mix(in srgb, var(--fz-accent) 12%, var(--fz-surface)),
    var(--fz-surface)
  );
  box-shadow:
    inset 0 0 0 1px var(--fz-accent),
    inset 0 0 18px color-mix(in srgb, var(--fz-accent) 10%, transparent),
    inset 0 0 22px color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    var(--fz-sombra-1);
}

.color-piezas {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  height: 3.15rem;
}

.color-pieza {
  display: block;
  height: 3rem;
  width: auto;
  max-width: 100%;
  object-fit: contain;
}

.color-pieza.dual {
  height: 2.2rem;
  margin-inline: -0.2rem;
}

.tarjeta-nombre {
  color: var(--fz-text);
  font-family: var(--fz-fuente);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: break-word;
}

.distintivo {
  position: absolute;
  top: 0.28rem;
  right: 0.28rem;
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  border: 1px solid var(--fz-oro-ornamento);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 25%,
    var(--fz-accent),
    color-mix(in srgb, var(--fz-accent) 58%, var(--fz-nogal-profundo)) 70%
  );
  box-shadow: 0 2px 6px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
  color: var(--fz-texto-sobre-oscuro);
  font-size: 0.56rem;
  line-height: 1;
}

.segmentado {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  width: fit-content;
  max-width: 100%;
  padding: 4px;
  background:
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-nogal-profundo) 14%, transparent),
      color-mix(in srgb, var(--fz-marfil) 22%, transparent)
    ),
    color-mix(in srgb, var(--fz-surface-2) 68%, transparent);
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 72%, var(--fz-border-strong));
  border-radius: 6px;
  box-shadow:
    inset 0 1px 3px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent),
    0 1px 0 color-mix(in srgb, var(--fz-marfil) 45%, transparent);
}

.segmentado button {
  min-height: 44px;
  padding: 8px 14px;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-papel-brillo) 67%, transparent),
    color-mix(in srgb, var(--fz-border) 12%, transparent)
  );
  border: 1px solid color-mix(in srgb, var(--fz-border-strong) 45%, transparent);
  border-radius: 4px;
  color: var(--fz-text-soft);
  font: inherit;
  font-size: 14.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--ui-papel-brillo) 43%, transparent);
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}

.segmentado button:hover {
  color: var(--fz-text);
  border-color: var(--fz-border-strong);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-surface) 85%, transparent),
    color-mix(in srgb, var(--fz-border) 18%, transparent)
  );
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 22%, transparent);
}

.segmentado button:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 25%, transparent);
}

.segmentado button[aria-pressed="true"] {
  color: var(--fz-surface);
  background:
    radial-gradient(
      120% 85% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 20%, transparent),
      transparent 58%
    ),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-accent) 78%, var(--fz-marfil)) 0%,
      var(--fz-accent) 46%,
      color-mix(in srgb, var(--fz-accent) 64%, var(--fz-nogal-profundo)) 100%
    );
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 55%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    0 2px 3px color-mix(in srgb, var(--fz-nogal-profundo) 42%, transparent);
}

.segmentado button[aria-pressed="true"]:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 45%, transparent);
}

.segmentado button:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 2px;
}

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
    linear-gradient(180deg, var(--fz-surface-3), color-mix(in srgb, var(--fz-border-strong) 52%, var(--fz-surface-2)));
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

.config-previa {
  position: sticky;
  top: 16px;
  display: grid;
  gap: clamp(0.75rem, 1vw, 0.9rem);
  padding: clamp(1.8rem, 2.2vw, 2.2rem) clamp(0.9rem, 1.1vw, 1.15rem) clamp(0.9rem, 1vw, 1.05rem);
  border-radius: var(--fz-radio-l);
}

.previa-duelo {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-items: start;
}

.previa-rival,
.previa-personaje {
  display: grid;
  justify-items: center;
  gap: 6px;
  min-width: 0;
  text-align: center;
}

.config-previa .etiqueta {
  margin: 0;
  font-size: 0.8rem;
}

.previa-ficha {
  display: block;
  width: min(200px, 100%);
  padding: 0;
  border: 0;
  border-radius: var(--fz-radio-m);
  background: none;
  line-height: 0;
}

.previa-ficha:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.previa-retrato {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: center 18%;
  border: 2px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-m);
  background: var(--fz-surface-2);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--fz-surface) 72%, transparent);
}

.previa-nombre {
  margin: 0;
  color: var(--fz-text);
  font-size: clamp(0.9rem, 1.2vw, 1rem);
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.previa-nivel {
  padding: 0.08rem 0.45rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 60%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-surface-2) 60%, transparent);
  color: var(--fz-gold);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
}

.previa-desc {
  margin: 0;
  color: var(--fz-text-soft);
  font-size: 0.875rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.config-previa .tablero-previa {
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
  padding: clamp(0.4rem, 0.9vw, 0.55rem);
  border: 1px solid var(--ui-borde-oro);
  border-radius: var(--fz-radio-m);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--fz-marfil) 30%, transparent), transparent 55%),
    color-mix(in srgb, var(--fz-surface-2) 64%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 50%, transparent);
}

.resumen-datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem 1rem;
  margin: 0;
  padding: 0.55rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 48%, transparent);
  border-radius: var(--fz-radio-m);
  background: color-mix(in srgb, var(--fz-surface-2) 55%, transparent);
}

.resumen-dato {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
}

.resumen-dato dt {
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.25;
  text-transform: uppercase;
}

.resumen-dato dd {
  margin: 0;
  color: var(--fz-gold);
  font-family: var(--fz-fuente);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.resumen-empezar {
  width: 100%;
  min-height: 52px;
  margin: 0;
  padding: 0.65rem 1.4rem;
  font-size: 1rem;
}

@media (max-width: 980px) {
  .config-rejilla {
    grid-template-columns: minmax(0, 1fr);
  }

  .config-previa {
    position: static;
  }
}

@media (max-width: 760px) {
  .niveles {
    grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
  }
}

@media (max-width: 560px) {
  .config-ajustes {
    grid-template-columns: minmax(0, 1fr);
  }

  .previa-duelo {
    gap: 8px;
  }
}

@media (max-width: 390px) {
  .grupo.panel {
    padding: 0.9rem 0.85rem 0.85rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tarjeta,
  .tarjeta.nivel,
  .tarjeta.modo-config,
  .tarjeta.color-tarjeta,
  .segmentado button,
  .interruptor-pista,
  .interruptor-pista::after {
    transition: none;
  }

  .tarjeta.nivel:hover,
  .tarjeta.modo-config:hover,
  .segmentado button:hover {
    transform: none;
  }
}
</style>
