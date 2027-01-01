<script setup lang="ts">
import { computed } from 'vue';
import Board from './Board.vue';
import PanelElenco from './PanelElenco.vue';
import { OPCIONES_APARIENCIA } from './apariencia.ts';
import {
  MODALIDAD_PREDETERMINADA,
  MODALIDADES,
} from './modalidades.ts';
import type { ModalidadVista } from './modalidades.ts';
import {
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
import { nivelIa } from '../ia/niveles.ts';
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

function abrirDesdeElenco(ficha: FichaReferencia): void {
  emit('abrir-ficha', ficha);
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
  <div class="preparacion">
    <div class="preparacion-opciones">
      <fieldset class="seccion panel">
        <legend class="etiqueta">Modalidad</legend>
        <div class="modos">
          <label
            v-for="modo in MODALIDADES"
            :key="modo.id"
            class="tarjeta modo-tarjeta"
            :class="{ seleccionada: preferencias.modo === modo.id }"
            :data-modo="modo.id"
          >
            <input
              class="control"
              type="radio"
              name="modalidad"
              :value="modo.id"
              :checked="preferencias.modo === modo.id"
              @change="emitir({ modo: modo.id })"
            >
            <span class="modo-cabecera">
              <span class="modo-icono" aria-hidden="true">
                <img
                  :src="iconos[modo.icono]"
                  alt=""
                  width="256"
                  height="256"
                  loading="lazy"
                  decoding="async"
                >
              </span>
              <span class="tarjeta-nombre">{{ modo.nombre }}</span>
              <span v-if="preferencias.modo === modo.id" class="distintivo" aria-hidden="true">◆</span>
            </span>
            <span class="tarjeta-desc">{{ modo.descripcion }}</span>
            <span v-if="preferencias.modo === modo.id" class="visually-hidden">Seleccionado</span>
          </label>
        </div>
      </fieldset>

      <fieldset class="seccion panel">
        <legend class="etiqueta">Color de las fichas</legend>
        <div class="color-contenido">
          <div class="colores">
            <label
              v-for="color in COLORES_VISTA"
              :key="color.id"
              class="tarjeta color-tarjeta"
              :class="{ seleccionada: preferencias.color === color.id }"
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
              <span v-if="preferencias.color === color.id" class="distintivo" aria-hidden="true">◆</span>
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
        </div>
      </fieldset>

      <fieldset class="seccion seccion--elenco">
        <legend class="etiqueta">Personalidad</legend>
        <PanelElenco
          grupo="personalidades"
          :seleccion="personaElegida.slug"
          @abrir="abrirDesdeElenco"
        />
      </fieldset>

      <fieldset class="seccion seccion--elenco">
        <legend class="etiqueta">Nivel del rival</legend>
        <PanelElenco
          grupo="adversarios"
          :seleccion="adversarioElegido"
          @abrir="abrirDesdeElenco"
        />
      </fieldset>

      <fieldset class="seccion panel">
        <legend class="etiqueta">Ayudas</legend>
        <div class="ayudas-rejilla">
          <label
            class="interruptor"
            :class="{ seleccionada: preferencias.ayudas.sugerencias }"
          >
            <input
              class="control"
              type="checkbox"
              role="switch"
              name="sugerencias"
              :aria-checked="preferencias.ayudas.sugerencias ? 'true' : 'false'"
              :checked="preferencias.ayudas.sugerencias"
              @change="alCambiarAyuda('sugerencias', $event)"
            >
            <span class="interruptor-texto">
              <span class="opcion-nombre">Sugerencias</span>
              <span class="opcion-desc">Propone una jugada legal cuando la pides.</span>
            </span>
            <span class="interruptor-control">
              <span class="interruptor-pista" aria-hidden="true">
                <span class="interruptor-bola" />
              </span>
            </span>
          </label>

          <label class="interruptor" :class="{ seleccionada: preferencias.ayudas.avisos }">
            <input
              class="control"
              type="checkbox"
              role="switch"
              name="avisos"
              :aria-checked="preferencias.ayudas.avisos ? 'true' : 'false'"
              :checked="preferencias.ayudas.avisos"
              @change="alCambiarAyuda('avisos', $event)"
            >
            <span class="interruptor-texto">
              <span class="opcion-nombre">Avisos</span>
              <span class="opcion-desc">Informa de la posición: pase del rival, remontada, final próximo y jugadas legales.</span>
            </span>
            <span class="interruptor-control">
              <span class="interruptor-pista" aria-hidden="true">
                <span class="interruptor-bola" />
              </span>
            </span>
          </label>
        </div>
        <p class="nota">
          Deshacer una jugada solo está disponible en la modalidad de entrenamiento.
        </p>
      </fieldset>

      <fieldset class="seccion panel">
        <legend class="etiqueta">Ajustes</legend>
        <div class="ajustes-rejilla">
          <label class="interruptor" :class="{ seleccionada: preferencias.sonido }">
            <input
              class="control"
              type="checkbox"
              role="switch"
              name="sonido"
              :aria-checked="preferencias.sonido ? 'true' : 'false'"
              :checked="preferencias.sonido"
              @change="alCambiarSonido"
            >
            <span class="interruptor-texto">
              <span class="opcion-nombre">Sonido</span>
              <span class="opcion-desc">Efectos sintetizados al jugar, sin descargas.</span>
            </span>
            <span class="interruptor-control">
              <span class="interruptor-pista" aria-hidden="true">
                <span class="interruptor-bola" />
              </span>
            </span>
          </label>

          <fieldset class="ajuste-apariencia">
            <legend class="opcion-nombre">Apariencia</legend>
            <div class="segmentado">
              <label
                v-for="opcion in OPCIONES_APARIENCIA"
                :key="opcion.valor || 'auto'"
                class="segmento"
                :class="{ seleccionada: preferencias.apariencia === opcion.valor }"
              >
                <input
                  class="control"
                  type="radio"
                  name="apariencia"
                  :value="opcion.valor"
                  :checked="preferencias.apariencia === opcion.valor"
                  @change="emitir({ apariencia: opcion.valor })"
                >
                <span>{{ opcion.etiqueta }}</span>
              </label>
            </div>
          </fieldset>
        </div>
      </fieldset>
    </div>

    <fieldset class="seccion panel resumen">
      <legend class="etiqueta">El duelo</legend>

      <div class="previa-personajes">
        <figure class="previa-personaje previa-humano">
          <button
            type="button"
            class="previa-retrato-boton"
            :aria-label="`Abrir la ficha de ${personaElegida.nombre}`"
            aria-haspopup="dialog"
            @click="abrirPreviaPersona"
          >
            <img
              class="previa-retrato"
              :src="elenco.medallon[personaElegida.slug]"
              :alt="`Medallón de ${personaElegida.nombre}`"
              width="512"
              height="512"
              decoding="async"
            >
          </button>
          <figcaption class="previa-texto">
            <span class="previa-rol">Tu personalidad</span>
            <strong class="previa-nombre">{{ personaElegida.nombre }}</strong>
            <span class="previa-desc">{{ personaElegida.perfil }}</span>
          </figcaption>
        </figure>

        <figure class="previa-personaje previa-rival">
          <button
            type="button"
            class="previa-retrato-boton"
            :aria-label="`Abrir la ficha de ${rivalElegido.nombre}`"
            aria-haspopup="dialog"
            @click="abrirPreviaRival"
          >
            <img
              class="previa-retrato"
              :src="elenco.medallon[rivalElegido.slug]"
              :alt="`Medallón de ${rivalElegido.nombre}`"
              width="512"
              height="512"
              decoding="async"
            >
          </button>
          <figcaption class="previa-texto">
            <span class="previa-rol">Rival</span>
            <strong class="previa-nombre">{{ rivalElegido.nombre }}</strong>
            <span class="previa-nivel">{{ nivelIa(nivelElegido).nombre }}</span>
            <span class="previa-desc">{{ nivelIa(nivelElegido).descripcion }}</span>
          </figcaption>
        </figure>
      </div>

      <figure class="previa-tablero">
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
        <img class="boton-icono" :src="iconos.jugar" alt="" aria-hidden="true" width="256" height="256">
        <span>Comenzar el duelo</span>
      </button>
    </fieldset>
  </div>
</template>

<style scoped>
.preparacion {
  --prep-panel-1: var(--fz-surface);
  --prep-panel-2: var(--fz-surface-2);
  --prep-panel-3: var(--fz-surface-3);
  --prep-texto: var(--fz-text);
  --prep-texto-suave: var(--fz-text-soft);
  --prep-oro: var(--fz-gold);
  --prep-oro-ornamento: var(--fz-oro-ornamento);
  --prep-foco: var(--fz-focus);
  --prep-radio-s: var(--fz-radio-s);
  --prep-radio-m: var(--fz-radio-m);
  --prep-radio-l: var(--fz-radio-l);
  --prep-dur-micro: var(--fz-duracion-micro);
  --prep-curva: var(--fz-curva);
  --prep-sombra-suave: var(--fz-sombra-1);
  --prep-sombra: var(--fz-sombra-2);
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.72fr);
  align-items: start;
  gap: 0.9rem;
  padding-block: 0.15rem 0.5rem;
  min-width: 0;
  color: var(--prep-texto);
}

.preparacion-opciones {
  display: grid;
  gap: 0.7rem;
  min-width: 0;
}

.preparacion *,
.preparacion *::before,
.preparacion *::after {
  min-width: 0;
}

.seccion {
  margin: 0;
  padding: 0.85rem 0.85rem 0.9rem;
  min-width: 0;
  border-color: color-mix(in srgb, var(--prep-oro-ornamento) 72%, var(--fz-border-strong));
  border-radius: var(--prep-radio-l);
}

.seccion > legend {
  margin: 0 0 0 0.15rem;
  padding: 0.14rem 0.6rem;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 70%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--prep-panel-2) 86%, var(--prep-panel-3));
  color: var(--prep-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  line-height: 1.4;
  text-transform: uppercase;
}

.seccion--elenco {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: none;
  box-shadow: none;
}

.seccion--elenco > legend {
  justify-self: start;
}

.seccion--elenco :deep(.elenco-panel) {
  width: 100%;
}

.nota {
  margin: 0.5rem 0 0;
}

.tarjeta,
.interruptor {
  position: relative;
  display: flex;
  min-width: 0;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 48%, transparent);
  border-radius: var(--prep-radio-m);
  background: color-mix(in srgb, var(--prep-panel-1) 78%, var(--prep-panel-2));
  box-shadow: none;
  color: var(--prep-texto);
  cursor: pointer;
  transition:
    border-color var(--prep-dur-micro) var(--prep-curva),
    background-color var(--prep-dur-micro) var(--prep-curva),
    box-shadow var(--prep-dur-micro) var(--prep-curva),
    transform var(--prep-dur-micro) var(--prep-curva);
}

.tarjeta {
  flex-direction: column;
  min-height: 100%;
}

.tarjeta-nombre {
  color: var(--prep-oro);
  font-family: var(--fz-fuente);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: break-word;
}

.tarjeta-desc,
.opcion-desc,
.nota {
  color: var(--prep-texto-suave);
  font-size: 0.875rem;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.modos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 0.45rem;
}

.modo-tarjeta {
  gap: 0.25rem;
  padding: 0.5rem 0.55rem;
  text-align: left;
}

.modo-cabecera {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}

.modo-icono {
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 70%, transparent);
  border-radius: 50%;
  background: color-mix(in srgb, var(--prep-panel-2) 70%, transparent);
  color: var(--prep-oro);
}

.modo-icono img {
  display: block;
  width: 18px;
  height: 18px;
  object-fit: contain;
}

.modo-cabecera .tarjeta-nombre {
  flex: 1;
  min-width: 0;
}

.distintivo {
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  border: 1px solid var(--prep-oro-ornamento);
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

.color-contenido {
  display: grid;
  gap: 0.55rem;
  min-width: 0;
}

.color-contenido .nota {
  margin: 0;
}

.colores {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 0.45rem;
}

.color-tarjeta {
  position: relative;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.5rem 0.25rem 0.45rem;
  text-align: center;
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

.color-tarjeta .distintivo {
  position: absolute;
  top: 0.28rem;
  right: 0.28rem;
}

.ayudas-rejilla,
.ajustes-rejilla {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

.interruptor {
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  padding: 0.5rem 0.6rem;
  text-align: left;
}

.interruptor-texto {
  display: grid;
  gap: 0.08rem;
  min-width: 0;
}

.opcion-nombre {
  color: var(--prep-oro);
  font-family: var(--fz-fuente);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.3;
}

.interruptor-control {
  display: grid;
  justify-items: center;
  flex: none;
  gap: 0.16rem;
}

.interruptor-pista {
  position: relative;
  display: block;
  width: 44px;
  height: 24px;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 72%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--prep-panel-3) 80%, var(--fz-nogal-profundo));
  box-shadow: inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 35%, transparent);
  transition:
    background-color var(--prep-dur-micro) ease,
    border-color var(--prep-dur-micro) ease;
}

.interruptor-bola {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 25%,
    var(--fz-marfil),
    var(--prep-oro-ornamento) 82%
  );
  box-shadow: 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent);
  transition: transform var(--prep-dur-micro) var(--prep-curva);
}

.interruptor input:checked ~ .interruptor-control .interruptor-pista {
  border-color: var(--prep-oro-ornamento);
  background: color-mix(in srgb, var(--fz-accent) 62%, var(--fz-nogal-profundo));
}

.interruptor input:checked ~ .interruptor-control .interruptor-bola {
  transform: translateX(20px);
}

.ajuste-apariencia {
  display: grid;
  gap: 0.3rem;
  min-width: 0;
  margin: 0;
  padding: 0.45rem 0.55rem 0.55rem;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 48%, transparent);
  border-radius: var(--prep-radio-m);
  background: color-mix(in srgb, var(--prep-panel-2) 60%, transparent);
}

.ajuste-apariencia > legend {
  padding: 0 0.35rem;
}

.segmentado {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.22rem;
  padding: 0.2rem;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 55%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--prep-panel-3) 70%, transparent);
}

.segmento {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 34px;
  padding: 0.25rem 0.35rem;
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--prep-texto-suave);
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
  overflow-wrap: anywhere;
  cursor: pointer;
  transition:
    border-color var(--prep-dur-micro) ease,
    background-color var(--prep-dur-micro) ease,
    color var(--prep-dur-micro) ease;
}

.segmento:hover:not(.seleccionada) {
  border-color: color-mix(in srgb, var(--prep-oro-ornamento) 72%, transparent);
  color: var(--prep-texto);
}

.segmento.seleccionada {
  border-color: var(--prep-oro-ornamento);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-accent) 45%, var(--fz-nogal-profundo)),
    color-mix(in srgb, var(--fz-accent) 22%, var(--fz-nogal-profundo))
  );
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 22%, transparent),
    0 4px 10px -8px color-mix(in srgb, var(--fz-nogal-profundo) 75%, transparent);
  color: var(--fz-texto-sobre-oscuro);
}

.control {
  position: absolute;
  top: 0.35rem;
  left: 0.35rem;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
}

.resumen {
  display: grid;
  gap: 0.85rem;
  align-content: start;
  padding: 0.85rem 0.85rem 0.95rem;
  border-color: color-mix(in srgb, var(--prep-oro-ornamento) 82%, var(--fz-border-strong));
}

.previa-personajes {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: stretch;
  gap: 0.5rem;
}

.previa-personaje {
  --prep-previa-claro: var(--fz-grupo-personalidad-claro);
  --prep-previa-fondo: var(--fz-grupo-personalidad-fondo);
  --prep-previa-fondo-2: var(--fz-grupo-personalidad-fondo-2);
  display: grid;
  justify-items: center;
  align-content: start;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
  padding: 0.6rem 0.4rem 0.65rem;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 82%, var(--fz-border-strong));
  border-radius: var(--prep-radio-m);
  color: var(--fz-texto-sobre-oscuro);
  background-color: var(--prep-previa-fondo);
  background-image:
    var(--art-cuero-tenido),
    var(--fz-grupo-cuero-luz),
    linear-gradient(
      165deg,
      var(--prep-previa-claro) 0%,
      var(--prep-previa-fondo) 52%,
      var(--prep-previa-fondo-2) 100%
    );
  background-position: center;
  background-size: var(--fz-grupo-cuero-tamano), auto, auto;
  background-repeat: repeat, no-repeat, no-repeat;
  background-blend-mode: multiply, normal, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 40%, transparent),
    inset 0 0 0 4px color-mix(in srgb, var(--prep-previa-fondo-2) 82%, transparent),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 34%, transparent),
    inset 0 0 18px color-mix(in srgb, var(--fz-nogal-profundo) 42%, transparent),
    var(--prep-sombra-suave);
  text-align: center;
}

.previa-rival {
  --prep-previa-claro: var(--fz-grupo-adversario-claro);
  --prep-previa-fondo: var(--fz-grupo-adversario-fondo);
  --prep-previa-fondo-2: var(--fz-grupo-adversario-fondo-2);
}

.previa-retrato-boton {
  display: block;
  width: min(100%, 112px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  line-height: 0;
}

.previa-retrato-boton:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.previa-retrato {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: contain;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 72%, transparent);
  border-radius: 50%;
  background: radial-gradient(
    circle at 50% 35%,
    color-mix(in srgb, var(--fz-grupo-oro) 22%, transparent),
    color-mix(in srgb, var(--prep-previa-fondo) 78%, transparent) 70%
  );
  box-shadow: 0 8px 16px -10px color-mix(in srgb, var(--fz-nogal-profundo) 75%, transparent);
}

.previa-texto {
  display: grid;
  justify-items: center;
  gap: 0.18rem;
  min-width: 0;
}

.previa-rol {
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.35;
  text-transform: uppercase;
}

.previa-nombre {
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.previa-nivel {
  padding: 0.04rem 0.38rem;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 62%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--prep-previa-fondo-2) 55%, transparent);
  color: var(--fz-grupo-oro);
  font-size: 0.7rem;
  line-height: 1.35;
}

.previa-desc {
  color: var(--fz-grupo-texto-suave);
  font-size: 0.82rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.previa-tablero {
  display: block;
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
  padding: clamp(0.4rem, 0.9vw, 0.55rem);
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 68%, transparent);
  border-radius: var(--prep-radio-l);
  background:
    var(--ui-grano),
    linear-gradient(
      165deg,
      color-mix(in srgb, var(--prep-panel-1) 82%, transparent),
      color-mix(in srgb, var(--prep-panel-2) 78%, transparent)
    );
  background-blend-mode: soft-light, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 35%, transparent),
    var(--prep-sombra-suave);
}

.previa-tablero :deep(.board-area) {
  width: 100%;
  max-width: 340px;
  margin-inline: auto;
  padding: 0;
  border: 0;
  background: transparent;
  box-shadow: none;
}

.resumen-datos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.35rem 1rem;
  margin: 0;
  padding: 0.55rem 0.7rem;
  border: 1px solid color-mix(in srgb, var(--prep-oro-ornamento) 48%, transparent);
  border-radius: var(--prep-radio-m);
  background: color-mix(in srgb, var(--prep-panel-2) 55%, transparent);
}

.resumen-dato {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
}

.resumen-dato dt {
  color: var(--prep-texto-suave);
  font-family: var(--fz-fuente);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.25;
  text-transform: uppercase;
}

.resumen-dato dd {
  margin: 0;
  color: var(--prep-oro);
  font-family: var(--fz-fuente);
  font-size: 0.92rem;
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

.seccion .tarjeta:hover,
.seccion .interruptor:hover,
.seccion .segmento:hover {
  border-color: color-mix(in srgb, var(--prep-oro-ornamento) 88%, transparent);
}

.tarjeta:hover:not(.seleccionada),
.interruptor:hover:not(.seleccionada) {
  background: color-mix(in srgb, var(--prep-panel-2) 78%, transparent);
  transform: translateY(-1px);
}

.tarjeta:active:not(.seleccionada),
.interruptor:active:not(.seleccionada) {
  transform: translateY(0);
}

.seccion .tarjeta:focus-within,
.seccion .interruptor:focus-within,
.seccion .segmento:focus-within {
  outline: var(--fz-foco-ancho) solid var(--prep-foco);
  outline-offset: 2px;
  z-index: 2;
}

.tarjeta.seleccionada,
.interruptor.seleccionada {
  border-color: var(--prep-oro-ornamento);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-gold) 18%, transparent),
      transparent 58%
    ),
    color-mix(in srgb, var(--prep-panel-1) 86%, var(--fz-gold) 14%);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--prep-oro-ornamento) 62%, transparent),
    inset 0 0 18px color-mix(in srgb, var(--fz-gold) 10%, transparent),
    0 8px 16px -12px color-mix(in srgb, var(--fz-nogal-profundo) 75%, transparent);
}

@media (min-width: 981px) and (min-height: 860px) {
  .resumen {
    position: sticky;
    top: 0.75rem;
  }
}

@media (max-width: 980px) {
  .preparacion {
    grid-template-columns: minmax(0, 1fr);
  }

  .resumen {
    position: static;
  }
}

@media (max-width: 640px) {
  .preparacion {
    gap: 0.75rem;
    padding-block: 0.1rem 1rem;
  }

  .seccion {
    padding: 0.75rem 0.7rem 0.8rem;
  }

  .seccion--elenco {
    padding: 0;
  }

  .ayudas-rejilla,
  .ajustes-rejilla {
    grid-template-columns: minmax(0, 1fr);
  }

  .previa-retrato-boton {
    width: min(100%, 88px);
  }
}

@media (max-width: 460px) {
  .modos {
    grid-template-columns: minmax(0, 1fr);
  }

  .previa-personajes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.4rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tarjeta,
  .interruptor,
  .interruptor-pista,
  .interruptor-bola,
  .segmento {
    transition: none;
  }

  .tarjeta:hover:not(.seleccionada),
  .interruptor:hover:not(.seleccionada) {
    transform: none;
  }
}
</style>
