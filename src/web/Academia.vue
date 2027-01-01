<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import Board from './Board.vue';
import SeparadorOrnamental from './SeparadorOrnamental.vue';
import { CONTENIDOS } from '../academia/contenidos.ts';
import { evaluarEjercicio } from '../academia/ejercicio.ts';
import { TRATADOS } from '../academia/tratados.ts';
import type { Tratado } from '../academia/tratados.ts';
import { squareName } from '../motor/reversi.ts';
import type { Color, Square } from '../motor/reversi.ts';
import { rutaCapitularAcademia, rutaPortadaAcademia } from './academiaArte.ts';
import type { IdTratado } from './academiaArte.ts';
import { recursosIconos } from './iconos.ts';
import { recursosMateriales } from './materiales.ts';

type Fase = 'demostracion' | 'practica';
type TipoMensaje = 'info' | 'acierto' | 'error' | 'pista';
type ResultadoEjercicio = ReturnType<typeof evaluarEjercicio>;

const props = withDefaults(
  defineProps<{
    leccionInicial?: IdTratado | null;
  }>(),
  { leccionInicial: null },
);

const emit = defineEmits<{
  (event: 'practicar'): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);

const ETIQUETAS_MENSAJE: Readonly<Record<TipoMensaje, string>> = {
  info: 'Tu turno',
  acierto: 'Correcto',
  error: 'Prueba otra vez',
  pista: 'Pista',
};

function esIdTratado(valor: string | null): valor is IdTratado {
  return valor !== null && TRATADOS.some((tratado) => tratado.id === valor);
}

function nombreColor(color: Color): string {
  return color === 'black' ? 'negras' : 'blancas';
}

const catalogo = TRATADOS.map((tratado) =>
  Object.freeze({
    id: tratado.id,
    numero: tratado.numeroRomano,
    titulo: tratado.titulo,
    resumen: CONTENIDOS[tratado.id].resumen,
    portada: `${base}art/${rutaPortadaAcademia(tratado.id)}`,
  }),
);

const idInicial = esIdTratado(props.leccionInicial) ? props.leccionInicial : null;
const tratadoId = ref<IdTratado | null>(idInicial);
const fase = ref<Fase>('demostracion');
const demoPaso = ref(0);
const resuelto = ref(false);
const resultado = ref<ResultadoEjercicio | null>(null);
const seleccion = ref<Square | null>(null);
const pistaVisible = ref(false);
const mensaje = ref('Elige una casilla en el tablero.');
const tipoMensaje = ref<TipoMensaje>('info');
const tabDemostracion = ref<HTMLButtonElement | null>(null);
const tabPractica = ref<HTMLButtonElement | null>(null);
const tituloLeccion = ref<HTMLElement | null>(null);

const tratado = computed<Tratado | null>(
  () => TRATADOS.find((candidato) => candidato.id === tratadoId.value) ?? null,
);
const contenido = computed(() => (tratado.value ? CONTENIDOS[tratado.value.id] : null));
const indiceTratado = computed(() =>
  TRATADOS.findIndex((candidato) => candidato.id === tratadoId.value),
);
const hayAnterior = computed(() => indiceTratado.value > 0);
const haySiguiente = computed(
  () => indiceTratado.value >= 0 && indiceTratado.value < TRATADOS.length - 1,
);
const portadaLeccion = computed(() =>
  tratado.value ? `${base}art/${rutaPortadaAcademia(tratado.value.id)}` : '',
);

const parrafoCapitular = computed(() => contenido.value?.explicacion[0] ?? null);
const capitularPrimera = computed<string | null>(() => {
  const actual = tratado.value;
  const parrafo = parrafoCapitular.value;
  if (!actual || parrafo === null) return null;
  if (parrafo.charAt(0).toUpperCase() !== actual.inicial) return null;
  return `${base}art/${rutaCapitularAcademia(actual.id)}`;
});

const demoTotal = computed(() => tratado.value?.demo.pasos.length ?? 0);
const demoCompleta = computed(() => demoTotal.value > 0 && demoPaso.value >= demoTotal.value);
const demoPasoActual = computed(() => tratado.value?.demo.pasos[demoPaso.value - 1] ?? null);
const demoPosicion = computed(() =>
  tratado.value ? (demoPasoActual.value?.position ?? tratado.value.demo.inicio) : null,
);
const demoVolteos = computed<readonly Square[]>(() => demoPasoActual.value?.flips ?? []);
const demoUltima = computed<Square | null>(() => demoPasoActual.value?.move ?? null);
const demoTexto = computed(() => {
  const actual = contenido.value;
  if (!actual) return '';
  if (demoPaso.value === 0) return actual.demoInicio;
  return actual.pasos[demoPaso.value - 1] ?? actual.demoInicio;
});
const etiquetaTableroDemo = computed(() => {
  const posicion = demoPosicion.value;
  if (!posicion) return 'Tablero de la demostración';
  return `Tablero de la demostración, juegan las ${nombreColor(posicion.turn)}`;
});

const posicionEjercicio = computed(() => {
  const actual = tratado.value;
  if (!actual) return null;
  if (resuelto.value && resultado.value?.estado === 'resuelto') return resultado.value.posicion;
  return actual.ejercicio.inicio;
});
const volteosEjercicio = computed<readonly Square[]>(() =>
  resuelto.value && resultado.value?.estado === 'resuelto' ? resultado.value.volteos : [],
);
const ultimaEjercicio = computed<Square | null>(() =>
  resuelto.value && resultado.value?.estado === 'resuelto' ? resultado.value.jugada : null,
);
const sugeridaEjercicio = computed<Square | null>(() => {
  const actual = tratado.value;
  if (!actual || resuelto.value || !pistaVisible.value) return null;
  return actual.ejercicio.solucion;
});
const etiquetaTableroEjercicio = computed(() => {
  const posicion = posicionEjercicio.value;
  if (!posicion) return 'Tablero del ejercicio';
  return `Tablero del ejercicio, juegan las ${nombreColor(posicion.turn)}`;
});
const etiquetaMensaje = computed(() => ETIQUETAS_MENSAJE[tipoMensaje.value]);

function enfocarTitulo(): void {
  void nextTick(() => {
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
    tituloLeccion.value?.focus();
  });
}

function abrirTratado(id: IdTratado): void {
  tratadoId.value = id;
  fase.value = 'demostracion';
  iniciarDemo();
  iniciarEjercicio();
  enfocarTitulo();
}

function volverAlIndice(): void {
  tratadoId.value = null;
}

function cambiarFase(nueva: Fase): void {
  fase.value = nueva;
}

function alPulsarFase(evento: KeyboardEvent): void {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(evento.key)) return;
  evento.preventDefault();
  let destino: Fase = fase.value;
  if (evento.key === 'Home') destino = 'demostracion';
  else if (evento.key === 'End') destino = 'practica';
  else if (evento.key === 'ArrowRight') {
    destino = fase.value === 'demostracion' ? 'practica' : 'demostracion';
  } else if (evento.key === 'ArrowLeft') {
    destino = fase.value === 'practica' ? 'demostracion' : 'practica';
  }
  fase.value = destino;
  (destino === 'demostracion' ? tabDemostracion : tabPractica).value?.focus();
}

function practicarLoAprendido(): void {
  fase.value = 'practica';
  void nextTick(() => {
    tabPractica.value?.focus();
  });
}

// --- Demostración ---
function iniciarDemo(): void {
  irAPasoDemo(0);
}

function irAPasoDemo(paso: number): void {
  if (!tratado.value) return;
  demoPaso.value = Math.max(0, Math.min(demoTotal.value, Math.trunc(paso)));
}

function avanzarDemo(): void {
  if (demoCompleta.value) {
    practicarLoAprendido();
    return;
  }
  irAPasoDemo(demoPaso.value + 1);
}

function retrocederDemo(): void {
  irAPasoDemo(demoPaso.value - 1);
}

function reiniciarDemo(): void {
  irAPasoDemo(0);
}

// --- Práctica ---
function iniciarEjercicio(): void {
  if (!tratado.value) return;
  resultado.value = null;
  resuelto.value = false;
  seleccion.value = null;
  pistaVisible.value = false;
  mensaje.value = 'Elige una casilla en el tablero.';
  tipoMensaje.value = 'info';
}

function seleccionarCasilla(indice: number): void {
  if (fase.value !== 'practica' || resuelto.value || !tratado.value) return;
  const casilla = squareName(indice);
  if (casilla === null) return;
  seleccion.value = casilla;
  mensaje.value = `Casilla ${casilla} seleccionada. Pulsa Comprobar.`;
  tipoMensaje.value = 'info';
}

function comprobar(): void {
  const actual = tratado.value;
  const texto = contenido.value;
  if (!actual || !texto || resuelto.value) return;
  const jugada = seleccion.value;
  if (jugada === null) {
    mensaje.value = 'Elige una casilla en el tablero.';
    tipoMensaje.value = 'info';
    return;
  }
  const intento = evaluarEjercicio(actual, jugada);
  resultado.value = intento;
  seleccion.value = null;
  switch (intento.estado) {
    case 'resuelto':
      resuelto.value = true;
      pistaVisible.value = false;
      tipoMensaje.value = 'acierto';
      mensaje.value = texto.acierto;
      break;
    case 'ilegal':
      tipoMensaje.value = 'error';
      mensaje.value = `Jugada no legal en ${intento.jugada}. Prueba otra casilla.`;
      break;
    case 'insuficiente':
      tipoMensaje.value = 'error';
      mensaje.value = `Jugada legal en ${intento.jugada}, pero no cumple el objetivo. Prueba otra casilla.`;
      break;
    default: {
      const exhaustivo: never = intento.estado;
      return exhaustivo;
    }
  }
}

function pedirPista(): void {
  const actual = tratado.value;
  const texto = contenido.value;
  if (!actual || !texto || resuelto.value) return;
  pistaVisible.value = true;
  mensaje.value = texto.pista;
  tipoMensaje.value = 'pista';
}

function verSolucion(): void {
  const actual = tratado.value;
  const texto = contenido.value;
  if (!actual || !texto || resuelto.value) return;
  const intento = evaluarEjercicio(actual, actual.ejercicio.solucion);
  if (intento.estado !== 'resuelto') return;
  resultado.value = intento;
  resuelto.value = true;
  seleccion.value = null;
  pistaVisible.value = false;
  tipoMensaje.value = 'acierto';
  mensaje.value = `Solución aplicada: ${actual.ejercicio.solucion}. ${texto.acierto}`;
}

function reiniciarEjercicio(): void {
  iniciarEjercicio();
}

// --- Navegación entre tratados ---
function tratadoAnterior(): void {
  const anterior = TRATADOS[indiceTratado.value - 1];
  if (anterior) abrirTratado(anterior.id);
}

function tratadoSiguiente(): void {
  const siguiente = TRATADOS[indiceTratado.value + 1];
  if (siguiente) abrirTratado(siguiente.id);
}

function practicar(): void {
  emit('practicar');
}

watch(
  () => props.leccionInicial,
  (nueva) => {
    if (esIdTratado(nueva)) {
      abrirTratado(nueva);
    } else {
      tratadoId.value = null;
    }
  },
);

onMounted(() => {
  if (tratadoId.value !== null) enfocarTitulo();
});
</script>

<template>
  <section
    class="vista academia escena escena-academia"
    :class="tratado ? `academia-tratado-${tratado.id}` : null"
    :aria-labelledby="tratado ? 'titulo-leccion' : 'titulo-academia'"
  >
    <template v-if="!tratado || !contenido">
      <header class="cabecera-seccion">
        <img
          class="cabecera-seccion-icono"
          :src="iconos.academia"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <div class="cabecera-seccion-texto">
          <h1 id="titulo-academia" class="cabecera-seccion-titulo">Academia de Estrategia</h1>
          <p class="cabecera-seccion-descripcion">
            Ocho tratados con demostraciones y ejercicios interactivos.
          </p>
        </div>
      </header>

      <section class="academia-indice" aria-label="Índice de tratados">
        <ul class="academia-catalogo">
          <li v-for="entrada in catalogo" :key="entrada.id" class="academia-volumen">
            <button
              type="button"
              class="libro"
              :class="`libro-${entrada.id}`"
              :aria-label="`Abrir el tratado ${entrada.numero}: ${entrada.titulo}`"
              @click="abrirTratado(entrada.id)"
            >
              <span class="libro-portada">
                <img
                  class="libro-imagen"
                  :src="entrada.portada"
                  alt=""
                  width="600"
                  height="800"
                  draggable="false"
                />
              </span>
              <span class="libro-cartela">
                <span class="libro-numero" aria-hidden="true">{{ entrada.numero }}</span>
                <span class="libro-textos">
                  <span class="libro-titulo">{{ entrada.titulo }}</span>
                  <span class="libro-resumen">{{ entrada.resumen }}</span>
                </span>
                <span class="libro-accion">
                  Abrir lección
                  <img
                    class="libro-flecha"
                    :src="iconos.siguiente"
                    alt=""
                    aria-hidden="true"
                    width="24"
                    height="24"
                  />
                </span>
              </span>
            </button>
          </li>
        </ul>
      </section>

      <section
        class="academia-practica academia-panel panel pergamino"
        aria-labelledby="titulo-practicar"
      >
        <div>
          <h2 id="titulo-practicar" class="titulo-seccion">Practicar en una partida</h2>
          <p>Pon en práctica lo aprendido en un duelo local.</p>
        </div>
        <button class="boton primario" type="button" @click="practicar">
          <img
            class="boton-icono"
            :src="iconos.jugar"
            alt=""
            aria-hidden="true"
            width="24"
            height="24"
          />
          <span>Preparar partida</span>
        </button>
      </section>
    </template>

    <template v-else>
      <div class="academia-leccion">
        <header class="academia-leccion-cabecera">
          <span class="academia-leccion-portada">
            <img
              v-if="portadaLeccion"
              class="academia-leccion-portada-imagen"
              :src="portadaLeccion"
              alt=""
              width="600"
              height="800"
              draggable="false"
            />
            <span
              v-else
              class="academia-leccion-portada-imagen academia-portada-provisional"
              aria-hidden="true"
              >{{ tratado.numeroRomano }}</span
            >
          </span>
          <div class="academia-leccion-identidad">
            <p class="etiqueta academia-leccion-sello">
              <span>Academia de Estrategia</span>
              <span class="academia-leccion-numero">Tratado {{ tratado.numeroRomano }}</span>
            </p>
            <h1
              id="titulo-leccion"
              ref="tituloLeccion"
              class="academia-titulo-leccion"
              tabindex="-1"
            >
              {{ tratado.titulo }}
            </h1>
            <p class="academia-contexto">{{ contenido.resumen }}</p>
          </div>
          <button
            class="boton secundario academia-indice-acceso"
            type="button"
            @click="volverAlIndice"
          >
            <img
              class="boton-icono"
              :src="iconos.academia"
              alt=""
              aria-hidden="true"
              width="24"
              height="24"
            />
            <span>Índice de tratados</span>
          </button>
          <SeparadorOrnamental class="academia-leccion-filete" />
        </header>

        <article class="academia-lectura academia-panel panel pergamino">
          <header class="academia-ficha-cabecera">
            <p class="etiqueta academia-ficha-etiqueta">Ficha didáctica</p>
            <ul class="academia-conceptos" aria-label="Conceptos clave">
              <li v-for="concepto in contenido.conceptos" :key="concepto" class="academia-concepto">
                {{ concepto }}
              </li>
            </ul>
          </header>
          <SeparadorOrnamental class="academia-filete" />
          <div class="academia-prosa">
            <p
              v-for="(parrafo, indice) in contenido.explicacion"
              :key="indice"
              :class="{ 'parrafo-capitular': indice === 0 && capitularPrimera !== null }"
            >
              <template v-if="indice === 0 && capitularPrimera !== null">
                <span class="sr-only">{{ parrafo }}</span>
                <img
                  class="capitular"
                  :src="capitularPrimera"
                  alt=""
                  aria-hidden="true"
                  width="256"
                  height="256"
                  decoding="async"
                  draggable="false"
                /><span aria-hidden="true" v-text="parrafo.slice(1)"></span>
              </template>
              <template v-else>{{ parrafo }}</template>
            </p>
          </div>
          <blockquote class="academia-principio">
            <span class="academia-principio-etiqueta">Principio estratégico</span>
            <p>{{ contenido.principio }}</p>
          </blockquote>
        </article>

        <section
          class="academia-taller academia-panel panel pergamino"
          aria-label="Demostración y práctica"
        >
          <div class="academia-fases" role="tablist" aria-label="Fases del tratado">
            <button
              id="tab-demostracion"
              ref="tabDemostracion"
              type="button"
              role="tab"
              class="academia-fase"
              :class="{ activa: fase === 'demostracion' }"
              :aria-selected="fase === 'demostracion'"
              aria-controls="panel-demostracion"
              :tabindex="fase === 'demostracion' ? 0 : -1"
              @click="cambiarFase('demostracion')"
              @keydown="alPulsarFase($event)"
            >
              <span class="academia-fase-numero" aria-hidden="true">I</span>
              Demostración
            </button>
            <button
              id="tab-practica"
              ref="tabPractica"
              type="button"
              role="tab"
              class="academia-fase"
              :class="{ activa: fase === 'practica' }"
              :aria-selected="fase === 'practica'"
              aria-controls="panel-practica"
              :tabindex="fase === 'practica' ? 0 : -1"
              @click="cambiarFase('practica')"
              @keydown="alPulsarFase($event)"
            >
              <span class="academia-fase-numero" aria-hidden="true">II</span>
              Práctica
            </button>
          </div>

          <div class="academia-tablero">
            <Board
              v-if="fase === 'demostracion' && demoPosicion"
              :position="demoPosicion"
              :recursos="recursos"
              :label="etiquetaTableroDemo"
              :interactive="false"
              :show-legal="false"
              :muestra="true"
              :flipped="demoVolteos"
              :ultima="demoUltima"
            />
            <Board
              v-else-if="fase === 'practica' && posicionEjercicio"
              :position="posicionEjercicio"
              :recursos="recursos"
              :label="etiquetaTableroEjercicio"
              :interactive="!resuelto"
              :show-legal="!resuelto"
              :flipped="volteosEjercicio"
              :ultima="ultimaEjercicio"
              :sugerida="sugeridaEjercicio"
              @select="seleccionarCasilla"
            />
          </div>

          <div
            v-if="fase === 'demostracion'"
            :key="fase"
            id="panel-demostracion"
            role="tabpanel"
            aria-labelledby="tab-demostracion"
            class="academia-fase-contenido"
          >
            <div class="academia-fase-cabecera">
              <h2 class="titulo-seccion">Demostración sobre el tablero</h2>
              <span class="academia-paso">
                {{
                  demoPaso > 0
                    ? `Paso ${demoPaso} de ${demoTotal}`
                    : `${demoTotal} ${demoTotal === 1 ? 'paso' : 'pasos'}`
                }}
              </span>
            </div>
            <fieldset class="academia-demo-indicador" aria-label="Pasos de la demostración">
              <button
                v-for="n in demoTotal"
                :key="n"
                type="button"
                class="academia-demo-segmento"
                :class="{ completo: n <= demoPaso, actual: n === demoPaso }"
                :aria-current="n === demoPaso ? 'step' : undefined"
                :aria-label="`Ver el paso ${n} de ${demoTotal}`"
                @click="irAPasoDemo(n)"
              >
                <span aria-hidden="true">{{ n }}</span>
              </button>
            </fieldset>
            <p class="academia-demo-texto" role="status" aria-live="polite">{{ demoTexto }}</p>
            <div class="academia-demo-pie">
              <button
                class="boton secundario academia-demo-anterior"
                type="button"
                :disabled="demoPaso === 0"
                @click="retrocederDemo"
              >
                Anterior
              </button>
              <button class="boton primario academia-demo-siguiente" type="button" @click="avanzarDemo">
                {{ demoCompleta ? 'Practicar lo aprendido' : 'Siguiente paso' }}
              </button>
              <button
                class="boton fantasma academia-demo-reiniciar"
                type="button"
                :disabled="demoPaso === 0"
                @click="reiniciarDemo"
              >
                <img
                  class="boton-icono"
                  :src="iconos.reiniciar"
                  alt=""
                  aria-hidden="true"
                  width="24"
                  height="24"
                />
                <span>Reiniciar</span>
              </button>
            </div>
            <p v-if="demoCompleta" class="academia-demo-cierre">{{ contenido.demoCierre }}</p>
          </div>

          <div
            v-else
            :key="fase"
            id="panel-practica"
            role="tabpanel"
            aria-labelledby="tab-practica"
            class="academia-fase-contenido"
          >
            <div class="academia-ejercicio-cabecera">
              <h2 class="titulo-seccion">Ejercicio</h2>
            </div>
            <p class="academia-enunciado">{{ contenido.enunciado }}</p>
            <p
              class="academia-mensaje"
              :class="`academia-mensaje-${tipoMensaje}`"
              role="status"
              aria-live="polite"
            >
              <span class="academia-mensaje-cuerpo" :key="`${tipoMensaje}-${mensaje}`">
                <span class="academia-mensaje-etiqueta">{{ etiquetaMensaje }}</span>
                {{ mensaje }}
              </span>
            </p>
            <div class="academia-acciones">
              <button
                class="boton primario"
                type="button"
                :disabled="seleccion === null || resuelto"
                @click="comprobar"
              >
                <img
                  class="boton-icono"
                  :src="iconos.comprobar"
                  alt=""
                  aria-hidden="true"
                  width="24"
                  height="24"
                />
                <span>Comprobar</span>
              </button>
              <button class="boton secundario" type="button" :disabled="resuelto" @click="pedirPista">
                Pista
              </button>
              <button
                class="boton secundario"
                type="button"
                :disabled="resuelto"
                @click="verSolucion"
              >
                <img
                  class="boton-icono"
                  :src="iconos.verSolucion"
                  alt=""
                  aria-hidden="true"
                  width="24"
                  height="24"
                />
                <span>Ver solución</span>
              </button>
              <button class="boton fantasma" type="button" @click="reiniciarEjercicio">
                <img
                  class="boton-icono"
                  :src="iconos.reiniciar"
                  alt=""
                  aria-hidden="true"
                  width="24"
                  height="24"
                />
                <span>Reiniciar</span>
              </button>
            </div>
          </div>
        </section>

        <section
          class="academia-conclusion academia-panel panel pergamino"
          aria-labelledby="titulo-conclusion"
        >
          <h2 id="titulo-conclusion" class="titulo-seccion">Conclusión práctica</h2>
          <SeparadorOrnamental class="academia-conclusion-filete" />
          <p>{{ contenido.conclusion }}</p>
        </section>

        <nav class="academia-navegacion" aria-label="Navegación entre tratados">
          <button
            class="boton secundario"
            type="button"
            :disabled="!hayAnterior"
            @click="tratadoAnterior"
          >
            Tratado anterior
          </button>
          <button
            class="boton secundario"
            type="button"
            :disabled="!haySiguiente"
            @click="tratadoSiguiente"
          >
            Siguiente tratado
          </button>
        </nav>
      </div>
    </template>
  </section>
</template>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Cabecera común de sección: copiada de Connect IV CabeceraSeccion.vue. */
.cabecera-seccion {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: clamp(14px, 1.6vw, 20px);
  width: 100%;
  min-height: 120px;
  margin: 0 auto 28px;
  padding: 22px clamp(24px, 2.4vw, 32px);
  color: var(--fz-texto-sobre-oscuro);
  background:
    var(--ui-grano),
    radial-gradient(
      ellipse 55% 90% at 24% 0%,
      color-mix(in srgb, var(--fz-grupo-oro) 12%, transparent),
      transparent 70%
    ),
    linear-gradient(
      166deg,
      var(--fz-nogal) 0%,
      var(--fz-nogal-profundo) 48%,
      var(--fz-grupo-personalidad-fondo-2) 100%
    );
  background-blend-mode: soft-light, normal, normal;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 85%, var(--fz-border-strong));
  border-radius: var(--fz-radio-m);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 20%, transparent),
    inset 0 0 22px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent),
    inset 0 0 0 4px var(--fz-nogal-profundo),
    inset 0 0 0 5px color-mix(in srgb, var(--fz-grupo-oro) 48%, transparent),
    0 18px 38px -26px color-mix(in srgb, var(--fz-nogal-profundo) 78%, transparent);
}
.cabecera-seccion::before,
.cabecera-seccion::after {
  content: "";
  position: absolute;
  z-index: 0;
  width: 17px;
  height: 17px;
  background: var(--art-esquina) center / contain no-repeat;
  pointer-events: none;
  opacity: 0.72;
}
.cabecera-seccion::before {
  top: 4px;
  left: 4px;
}
.cabecera-seccion::after {
  right: 4px;
  bottom: 4px;
  transform: rotate(180deg);
}
.cabecera-seccion-icono {
  position: relative;
  z-index: 1;
  flex: none;
  width: 60px;
  height: 60px;
  object-fit: contain;
}
.cabecera-seccion-texto {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 5px;
  min-width: 0;
  text-align: left;
}
.cabecera-seccion-titulo {
  margin: 0;
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(24px, 2vw, 28px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.01em;
}
.cabecera-seccion-descripcion {
  margin: 0;
  max-width: 76ch;
  color: var(--fz-texto-sobre-oscuro);
  font-family: var(--fz-fuente);
  font-size: 16px;
  line-height: 1.45;
}

/* Materiales del sistema: copiados de Connect IV Academia.vue con paleta Firenze. */
.academia-panel {
  position: relative;
  color: var(--fz-text);
  background:
    var(--ui-grano),
    radial-gradient(ellipse at 16% 0%, var(--ui-papel-brillo), transparent 56%),
    radial-gradient(ellipse at 100% 100%, var(--ui-papel-sombra), transparent 62%),
    linear-gradient(
      170deg,
      var(--fz-surface) 0%,
      color-mix(in srgb, var(--fz-surface-2) 78%, var(--fz-surface)) 56%,
      var(--fz-surface-2) 100%
    );
  background-blend-mode: soft-light, normal, normal, normal;
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 55%, var(--fz-border-strong));
  border-radius: var(--fz-radio-m);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 61%, transparent),
    inset 0 0 0 3px var(--fz-surface),
    inset 0 0 0 4px color-mix(in srgb, var(--fz-border) 55%, transparent),
    inset 0 0 34px var(--ui-papel-sombra),
    var(--fz-sombra-2);
}
.academia-panel::before,
.academia-panel::after {
  content: "";
  position: absolute;
  width: 24px;
  height: 24px;
  background: var(--art-esquina) center / contain no-repeat;
  pointer-events: none;
  opacity: 0.68;
  filter: drop-shadow(0 1px 1px rgba(58, 34, 18, 0.32));
}
.academia-panel::before {
  top: 5px;
  left: 5px;
}
.academia-panel::after {
  right: 5px;
  bottom: 5px;
  transform: rotate(180deg);
}
.academia-panel > * {
  position: relative;
  z-index: 1;
}

.boton.fantasma {
  background: transparent;
  border-color: transparent;
  color: var(--fz-text-soft);
}
.boton.fantasma:hover:not(:disabled) {
  color: var(--fz-text);
  background: color-mix(in srgb, var(--fz-text) 7%, transparent);
  transform: translateY(-1px);
}
.boton.ancho {
  width: 100%;
}

.etiqueta {
  margin: 0 0 9px;
  color: var(--fz-accent);
  font-family: var(--fz-fuente-titulo);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.4;
  text-transform: uppercase;
}
h1,
h2,
h3 {
  margin: 0;
  font-family: var(--fz-fuente-titulo);
  line-height: 1.2;
}
h1 {
  font-size: clamp(32px, 4.2vw, 50px);
  font-weight: 700;
  letter-spacing: 0.01em;
}
h2 {
  font-size: clamp(21px, 2.4vw, 28px);
  font-weight: 700;
}
h3 {
  font-size: 18px;
  font-weight: 700;
}
.academia {
  --academia-ancho: 840px;
  --academia-acento: var(--fz-accent);
  --academia-acento-papel: var(--fz-accent);
  padding-bottom: clamp(24px, 4vw, 48px);
  min-height: 100svh;
}

.escena-academia {
  display: block;
  padding-block: clamp(14px, 2.4vw, 30px) clamp(34px, 4.5vw, 56px);
  min-height: 100svh;
}
/* Mismo anclaje que .escena; la doble clase vence a .escena::before de styles.css. */
.escena.escena-academia::before {
  inset: 0 0 auto 0;
  height: 100%;
  max-height: 100svh;
}

.titulo-seccion {
  margin: 0;
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(19px, 2.2vw, 24px);
  font-weight: 700;
  line-height: 1.2;
}

.academia-panel {
  position: relative;
}

/* --- Índice: ocho volúmenes con portada y cartela --- */
.academia-indice {
  margin: 0;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-catalogo {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(16px, 2.2vw, 28px);
  align-items: stretch;
  max-width: none;
  margin: 0;
  padding: 0;
  list-style: none;
}
.academia-volumen {
  display: flex;
  width: 100%;
  max-width: 246px;
  min-width: 0;
  justify-self: center;
}
.libro {
  display: flex;
  flex-direction: column;
  gap: 11px;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.libro:focus-visible {
  outline: 2px solid var(--fz-focus);
  outline-offset: 5px;
}
.libro-portada {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
}
.libro-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 13px 16px rgba(8, 4, 2, 0.52)) drop-shadow(0 2px 3px rgba(8, 4, 2, 0.45));
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    filter var(--fz-duracion-micro) var(--fz-curva);
}
.libro-imagen-provisional,
.academia-portada-provisional {
  display: grid;
  place-items: center;
  border: 2px solid var(--fz-oro-ornamento);
  border-radius: 4px;
  background:
    linear-gradient(160deg, rgba(255, 233, 180, 0.16), transparent 52%),
    linear-gradient(
      160deg,
      var(--ui-esmalte-claro),
      var(--ui-esmalte-oscuro)
    );
  color: var(--academia-acento);
  font-family: var(--fz-fuente-titulo);
  font-weight: 700;
  box-shadow:
    inset 0 0 0 1px rgba(255, 233, 180, 0.24),
    0 10px 16px -12px rgba(0, 0, 0, 0.7);
}
.libro-imagen-provisional {
  font-size: clamp(28px, 3vw, 44px);
}
.academia-portada-provisional {
  font-size: clamp(15px, 1.6vw, 20px);
}
.libro-cartela {
  display: grid;
  flex: 1;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
  gap: 2px 9px;
  padding: 9px 11px 8px;
  border: 1px solid var(--fz-border);
  border-radius: 3px;
  color: var(--fz-text);
  background:
    radial-gradient(ellipse at 18% 0%, var(--ui-papel-brillo), transparent 58%),
    linear-gradient(
      180deg,
      var(--fz-surface),
      color-mix(in srgb, var(--fz-surface-2) 78%, var(--fz-surface)) 62%,
      var(--fz-surface-2)
    );
  box-shadow:
    inset 0 2px 0 color-mix(
        in srgb,
        var(--academia-acento-papel, var(--fz-accent)) 62%,
        transparent
      ),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 42%, transparent),
    0 6px 12px -9px rgba(8, 4, 2, 0.75);
  transition:
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}
.libro-numero {
  grid-row: 1 / span 2;
  display: grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding: 0 5px;
  border: 1px solid var(--fz-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-surface) 72%, transparent);
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
}
.libro-textos {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.libro-titulo {
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(15px, 1.15vw, 17px);
  font-weight: 700;
  line-height: 1.18;
}
.libro-resumen {
  color: var(--fz-text-tenue);
  font-size: 13.5px;
  line-height: 1.42;
}
.libro-accion {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
  padding-top: 6px;
  border-top: 1px solid color-mix(in srgb, var(--fz-border) 34%, transparent);
  color: var(--fz-accent);
  font-family: var(--fz-fuente-titulo);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.11em;
  line-height: 1.3;
  text-transform: uppercase;
}
.libro-flecha {
  width: 14px;
  height: 14px;
  flex: 0 0 auto;
  transition: transform var(--fz-duracion-micro) var(--fz-curva);
}
.libro:hover .libro-imagen,
.libro:focus-visible .libro-imagen {
  transform: translateY(-5px);
  filter: drop-shadow(0 20px 24px rgba(8, 4, 2, 0.6)) drop-shadow(0 4px 5px rgba(8, 4, 2, 0.5))
    brightness(1.05);
}
.libro:hover .libro-cartela,
.libro:focus-visible .libro-cartela {
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 8px 15px -9px rgba(8, 4, 2, 0.82);
}
.libro:hover .libro-flecha,
.libro:focus-visible .libro-flecha {
  transform: translateX(3px);
}

/* --- Lección: cabecera compacta y lectura editorial --- */
.academia-leccion {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(260px, 0.85fr);
  grid-template-areas:
    "cabecera cabecera"
    "lectura conclusion"
    "taller taller"
    "navegacion navegacion";
  gap: clamp(14px, 2vw, 22px);
  max-width: 1180px;
  margin-inline: auto;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
.libro-encerrar,
.academia-tratado-encerrar {
  --academia-acento: var(--fz-academia-doble-amenaza);
  --academia-acento-papel: var(--fz-academia-doble-amenaza-papel);
}
.libro-esquinas,
.academia-tratado-esquinas {
  --academia-acento: var(--fz-academia-defensa);
  --academia-acento-papel: var(--fz-academia-defensa-papel);
}
.libro-envenenadas,
.academia-tratado-envenenadas {
  --academia-acento: var(--fz-academia-superpuestas);
  --academia-acento-papel: var(--fz-academia-superpuestas-papel);
}
.libro-movilidad,
.academia-tratado-movilidad {
  --academia-acento: var(--fz-academia-centro);
  --academia-acento-papel: var(--fz-academia-centro-papel);
}
.libro-frontera,
.academia-tratado-frontera {
  --academia-acento: var(--fz-academia-doble-amenaza);
  --academia-acento-papel: var(--fz-academia-doble-amenaza-papel);
}
.libro-paridad,
.academia-tratado-paridad {
  --academia-acento: var(--fz-academia-iniciativa);
  --academia-acento-papel: var(--fz-academia-iniciativa-papel);
}
.libro-tempo,
.academia-tratado-tempo {
  --academia-acento: var(--fz-academia-defensa);
  --academia-acento-papel: var(--fz-academia-defensa-papel);
}
.libro-apertura,
.academia-tratado-apertura {
  --academia-acento: var(--fz-academia-analisis);
  --academia-acento-papel: var(--fz-academia-analisis-papel);
}
/* En tema oscuro el panel deja el pergamino claro: las tintas de papel fijas no
   contrastan y se sustituyen por el acento adaptativo de cada tratado. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .libro-encerrar),
  :global(:root:not([data-apariencia="claro"]) .libro-esquinas),
  :global(:root:not([data-apariencia="claro"]) .libro-envenenadas),
  :global(:root:not([data-apariencia="claro"]) .libro-movilidad),
  :global(:root:not([data-apariencia="claro"]) .libro-frontera),
  :global(:root:not([data-apariencia="claro"]) .libro-paridad),
  :global(:root:not([data-apariencia="claro"]) .libro-tempo),
  :global(:root:not([data-apariencia="claro"]) .libro-apertura),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-encerrar),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-esquinas),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-envenenadas),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-movilidad),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-frontera),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-paridad),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-tempo),
  :global(:root:not([data-apariencia="claro"]) .academia-tratado-apertura) {
    --academia-acento-papel: var(--academia-acento);
  }
}
:global(:root[data-apariencia="oscuro"] .libro-encerrar),
:global(:root[data-apariencia="oscuro"] .libro-esquinas),
:global(:root[data-apariencia="oscuro"] .libro-envenenadas),
:global(:root[data-apariencia="oscuro"] .libro-movilidad),
:global(:root[data-apariencia="oscuro"] .libro-frontera),
:global(:root[data-apariencia="oscuro"] .libro-paridad),
:global(:root[data-apariencia="oscuro"] .libro-tempo),
:global(:root[data-apariencia="oscuro"] .libro-apertura),
:global(:root[data-apariencia="oscuro"] .academia-tratado-encerrar),
:global(:root[data-apariencia="oscuro"] .academia-tratado-esquinas),
:global(:root[data-apariencia="oscuro"] .academia-tratado-envenenadas),
:global(:root[data-apariencia="oscuro"] .academia-tratado-movilidad),
:global(:root[data-apariencia="oscuro"] .academia-tratado-frontera),
:global(:root[data-apariencia="oscuro"] .academia-tratado-paridad),
:global(:root[data-apariencia="oscuro"] .academia-tratado-tempo),
:global(:root[data-apariencia="oscuro"] .academia-tratado-apertura) {
  --academia-acento-papel: var(--academia-acento);
}
/* En oscuro, el brillo de papel y los segmentos usan superficies oscuras existentes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia) {
    --ui-papel-brillo: var(--fz-surface);
  }
  :global(:root:not([data-apariencia="claro"]) .academia-demo-segmento:not(.completo)) {
    background:
      radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
      linear-gradient(180deg, var(--fz-surface-3), var(--fz-surface-2));
  }
}
:global(:root[data-apariencia="oscuro"] .academia) {
  --ui-papel-brillo: var(--fz-surface);
}
:global(:root[data-apariencia="oscuro"] .academia-demo-segmento:not(.completo)) {
  background:
    radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
    linear-gradient(180deg, var(--fz-surface-3), var(--fz-surface-2));
}
/* En oscuro, el texto de acento usa la tinta adaptativa; se conservan tintes y bordes. */
@media (prefers-color-scheme: dark) {
  :global(:root:not([data-apariencia="claro"]) .academia-ficha-etiqueta),
  :global(:root:not([data-apariencia="claro"]) .academia-concepto),
  :global(:root:not([data-apariencia="claro"]) .academia-principio-etiqueta),
  :global(:root:not([data-apariencia="claro"]) .academia-conclusion .titulo-seccion),
  :global(:root:not([data-apariencia="claro"]) .academia-mensaje-info .academia-mensaje-etiqueta) {
    color: var(--fz-text);
  }
}
:global(:root[data-apariencia="oscuro"] .academia-ficha-etiqueta),
:global(:root[data-apariencia="oscuro"] .academia-concepto),
:global(:root[data-apariencia="oscuro"] .academia-principio-etiqueta),
:global(:root[data-apariencia="oscuro"] .academia-conclusion .titulo-seccion),
:global(:root[data-apariencia="oscuro"] .academia-mensaje-info .academia-mensaje-etiqueta) {
  color: var(--fz-text);
}
.academia-leccion-cabecera {
  position: relative;
  grid-area: cabecera;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px 20px;
  flex-wrap: wrap;
  padding: clamp(12px, 1.6vw, 18px) clamp(16px, 2.4vw, 26px);
  border: 1px solid color-mix(in srgb, var(--fz-border) 60%, transparent);
  border-top: 2px solid color-mix(in srgb, var(--academia-acento) 60%, transparent);
  border-radius: 4px;
  background: color-mix(in srgb, var(--fz-bg) 88%, transparent);
  box-shadow: 0 14px 28px -26px rgba(0, 0, 0, 0.8);
}
.academia-leccion-filete {
  position: absolute;
  right: clamp(16px, 2.4vw, 26px);
  bottom: 5px;
  width: 112px;
  max-width: 40%;
  height: 12px;
  margin: 0;
  object-fit: contain;
  opacity: 0.42;
  pointer-events: none;
  filter: none;
}
.academia-leccion-portada {
  flex: 0 0 auto;
  width: clamp(48px, 4.6vw, 62px);
  aspect-ratio: 3 / 4;
  align-self: center;
  filter: drop-shadow(0 6px 8px rgba(8, 4, 2, 0.5));
}
.academia-leccion-portada-imagen {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
}
.academia-leccion-identidad {
  flex: 1 1 320px;
  min-width: 0;
}
.academia-leccion-sello {
  display: flex;
  align-items: center;
  gap: 9px;
  flex-wrap: wrap;
  margin-bottom: 6px;
  color: var(--academia-acento);
}
.academia-leccion-numero {
  padding-left: 9px;
  border-left: 1px solid color-mix(in srgb, currentColor 45%, transparent);
  color: var(--academia-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  letter-spacing: 0.08em;
}
.academia-titulo-leccion {
  margin: 0 0 6px;
  font-size: clamp(28px, 3.4vw, 40px);
  line-height: 1.12;
}
.academia-contexto {
  margin: 0;
  max-width: 68ch;
  color: var(--fz-text-soft);
  font-size: clamp(16px, 1.7vw, 18px);
  font-style: italic;
  line-height: 1.5;
}
.academia-indice-acceso {
  flex: 0 0 auto;
}

.academia-lectura {
  grid-area: lectura;
  display: grid;
  grid-template-columns: minmax(0, 68ch) minmax(220px, 1fr);
  gap: clamp(14px, 2vw, 24px) clamp(18px, 2.5vw, 30px);
  align-items: start;
  padding: clamp(18px, 2.4vw, 30px);
}
.academia-ficha-cabecera {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 16px;
  flex-wrap: wrap;
}
.academia-ficha-etiqueta {
  margin: 0;
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-conceptos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.academia-concepto {
  padding: 3px 9px;
  border: 1px solid color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 34%, transparent);
  border-radius: 3px;
  background: color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 7%, transparent);
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.35;
  text-transform: uppercase;
}
.academia-filete {
  grid-column: 1 / -1;
  display: block;
  width: 100%;
  max-width: none;
  height: 14px;
  margin: 0;
  object-fit: contain;
  opacity: 0.58;
  pointer-events: none;
  filter: none;
}
.academia-prosa p {
  margin: 0 0 14px;
  font-size: clamp(16.5px, 1.5vw, 18px);
  line-height: 1.65;
}
.academia-prosa p.parrafo-capitular {
  display: flow-root;
}
.academia-prosa .capitular {
  float: left;
  width: 5.25rem;
  height: auto;
  margin: 0.3rem 0.7rem 0.2rem 0;
  border-radius: 3px;
  filter: drop-shadow(0 3px 5px rgba(8, 4, 2, 0.4));
}
.academia-prosa p:first-child:not(.parrafo-capitular)::first-letter {
  float: left;
  margin: 0.06em 0.1em 0 0;
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 3.05em;
  font-weight: 700;
  line-height: 0.82;
}
.academia-prosa p:last-child {
  margin-bottom: 0;
}
.academia-principio {
  margin: 0;
  padding: 4px 0 4px 16px;
  border: 0;
  border-left: 3px solid var(--academia-acento-papel, var(--fz-accent));
  border-radius: 0;
  background: linear-gradient(
    90deg,
    color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 8%, transparent),
    transparent 84%
  );
}
.academia-principio-etiqueta {
  display: block;
  margin-bottom: 6px;
  color: var(--academia-acento-papel, var(--fz-accent));
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.academia-principio p {
  margin: 0;
  font-size: clamp(16.5px, 1.7vw, 18.5px);
  font-style: italic;
  line-height: 1.55;
}

/* --- Taller: un tablero protagonista en dos fases --- */
.academia-taller {
  grid-area: taller;
  display: grid;
  grid-template-columns: minmax(410px, min(58%, 112svh - 276px)) minmax(0, 1fr);
  grid-template-areas:
    "fases fases"
    "tablero fase";
  column-gap: 0;
  row-gap: clamp(12px, 1.8vw, 18px);
  padding: clamp(14px, 2vw, 24px);
  border: 0;
  outline: 1px solid var(--fz-border);
  outline-offset: -1px;
}
.academia-fases {
  grid-area: fases;
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  width: fit-content;
  max-width: 100%;
  margin-inline: auto;
  padding: 4px;
  border: 1px solid var(--fz-border);
  border-radius: 4px;
  background: color-mix(in srgb, var(--fz-text) 10%, transparent);
  box-shadow: inset 0 1px 3px color-mix(in srgb, var(--fz-cuero) 20%, transparent);
}
.academia-fase {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  color: var(--fz-text-soft);
  font: inherit;
  font-family: var(--fz-fuente-titulo);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}
.academia-fase-numero {
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  opacity: 0.82;
}
.academia-fase:hover {
  color: var(--fz-text);
  background: color-mix(in srgb, var(--fz-surface) 55%, transparent);
}
.academia-fase.activa {
  border-color: var(--fz-oro-ornamento);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 24%, transparent),
      transparent 56%
    ),
    linear-gradient(
      180deg,
      var(--ui-esmalte-claro) 0%,
      var(--ui-esmalte-medio) 30%,
      color-mix(in srgb, var(--ui-esmalte-oscuro) 72%, var(--fz-nogal-profundo)) 65%,
      var(--ui-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-texto-sobre-oscuro) 36%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-oro-ornamento) 22%, transparent),
    inset 0 -6px 10px color-mix(in srgb, var(--fz-nogal-profundo) 40%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent);
  text-shadow: 0 1px 1px color-mix(in srgb, var(--fz-nogal-profundo) 50%, transparent);
}
.academia-fase:focus-visible {
  outline: 2px solid var(--fz-focus);
  outline-offset: 2px;
}
.academia-tablero {
  grid-area: tablero;
  width: 100%;
  max-width: 700px;
  min-width: 0;
  margin-inline: auto;
}
.academia-tablero :deep(.board-area) {
  width: 100%;
  max-width: none;
  margin: 0;
}
.academia-fase-contenido {
  grid-area: fase;
  display: grid;
  align-self: start;
  gap: 12px;
  min-width: 0;
  padding-inline: clamp(16px, 2vw, 26px);
  padding-block: clamp(8px, 1.2vw, 18px) 0;
  container-type: inline-size;
  container-name: academia-fase;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-fase-cabecera,
.academia-ejercicio-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px 14px;
  flex-wrap: wrap;
}
.academia-ejercicio-cabecera .titulo-seccion {
  flex: 1 1 360px;
  min-width: 0;
}
.academia-paso {
  color: var(--fz-text-tenue);
  font-family: var(--fz-fuente-numeros);
  font-size: 12.5px;
  letter-spacing: 0.06em;
  white-space: nowrap;
}
.academia-enunciado {
  margin: 0;
  color: var(--fz-text);
  font-size: clamp(16px, 1.5vw, 17.5px);
  line-height: 1.6;
}
.academia-demo-indicador {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.academia-demo-segmento {
  display: grid;
  place-items: center;
  min-width: 30px;
  min-height: 30px;
  padding: 4px 7px;
  border: 1px solid var(--fz-border-strong);
  border-radius: 4px;
  background:
    radial-gradient(ellipse at 50% 0%, var(--ui-papel-brillo), transparent 62%),
    linear-gradient(
      180deg,
      color-mix(in srgb, var(--fz-marfil) 72%, var(--fz-surface)),
      var(--fz-surface-2)
    );
  color: var(--fz-text-soft);
  font-family: var(--fz-fuente-numeros);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 55%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 22%, transparent);
  transition:
    color var(--fz-duracion-micro) var(--fz-curva),
    background var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva),
    transform var(--fz-duracion-micro) var(--fz-curva);
}
.academia-demo-segmento:hover {
  border-color: var(--academia-acento-papel, var(--fz-accent));
  color: var(--fz-text);
  transform: translateY(-1px);
}
.academia-demo-segmento:focus-visible {
  outline: 2px solid var(--fz-focus);
  outline-offset: 2px;
}
.academia-demo-segmento.completo {
  border-color: var(--fz-oro-ornamento);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 24%, transparent),
      transparent 56%
    ),
    linear-gradient(
      180deg,
      var(--ui-esmalte-claro) 0%,
      var(--ui-esmalte-medio) 55%,
      var(--ui-esmalte-oscuro) 100%
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-texto-sobre-oscuro) 36%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-oro-ornamento) 22%, transparent),
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 30%, transparent);
  text-shadow: 0 1px 1px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
}
.academia-demo-segmento.actual {
  border-color: var(--fz-oro-ornamento);
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--academia-acento-papel, var(--fz-accent)) 55%, transparent),
    inset 0 1px 0 color-mix(in srgb, var(--fz-texto-sobre-oscuro) 35%, transparent);
}
.academia-demo-texto {
  min-height: 5.4em;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17.5px);
  line-height: 1.6;
}
.academia-demo-pie {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  min-height: 44px;
}
.academia-demo-cierre {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--fz-border);
  color: var(--fz-text-tenue);
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
}
.academia-mensaje {
  min-height: 7.8em;
  margin: 0;
  padding: 12px 14px;
  border: 1px solid var(--fz-border);
  border-left-width: 4px;
  border-radius: 3px;
  background: color-mix(in srgb, var(--fz-surface-2) 32%, transparent);
  font-size: 16px;
  line-height: 1.55;
  transition:
    background-color var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva),
    box-shadow var(--fz-duracion-micro) var(--fz-curva);
}
.academia-mensaje-etiqueta {
  display: block;
  margin-bottom: 4px;
  font-family: var(--fz-fuente-titulo);
  font-size: 11.5px;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.academia-mensaje-cuerpo {
  display: block;
}
.academia-mensaje-info {
  border-left-color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-mensaje-info .academia-mensaje-etiqueta {
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-mensaje-acierto {
  border-left-color: var(--fz-victory);
  background: color-mix(in srgb, var(--fz-victory) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-victory) 18%, transparent);
}
.academia-mensaje-acierto .academia-mensaje-etiqueta {
  color: var(--fz-victory);
}
.academia-mensaje-acierto .academia-mensaje-cuerpo {
  animation: academia-realce var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-mensaje-error {
  border-left-color: var(--fz-danger);
  background: color-mix(in srgb, var(--fz-danger) 9%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fz-danger) 18%, transparent);
}
.academia-mensaje-error .academia-mensaje-etiqueta {
  color: var(--fz-danger);
}
.academia-mensaje-error .academia-mensaje-cuerpo {
  animation: academia-realce var(--fz-duracion-entrada) var(--fz-curva) both;
}
.academia-mensaje-pista {
  border-left-color: var(--fz-gold);
}
.academia-mensaje-pista .academia-mensaje-etiqueta {
  color: var(--fz-gold);
}
.academia-acciones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.academia-ejercicio-conclusion {
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid var(--fz-border);
  color: var(--fz-text-tenue);
  font-size: 16px;
  font-style: italic;
  line-height: 1.6;
}
.academia-conclusion {
  grid-area: conclusion;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  align-self: start;
  min-width: 0;
  gap: 6px;
  padding: clamp(16px, 2.2vw, 24px) clamp(20px, 2.6vw, 30px);
}
.academia-conclusion h2 {
  min-width: 0;
  color: var(--academia-acento-papel, var(--fz-accent));
}
.academia-conclusion-filete {
  display: block;
  width: 118px;
  max-width: 100%;
  height: 12px;
  margin: 2px 0 0;
  object-fit: contain;
  object-position: left center;
  opacity: 0.62;
  pointer-events: none;
  filter: none;
}
.academia-conclusion p {
  min-width: 0;
  max-width: 78ch;
  margin: 0;
  font-size: clamp(16px, 1.5vw, 17px);
  line-height: 1.65;
}
.academia-navegacion {
  grid-area: navegacion;
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.academia-practica {
  max-width: var(--academia-ancho);
  margin: clamp(18px, 2.4vw, 28px) auto 0;
  padding: clamp(16px, 2.3vw, 24px) clamp(18px, 2.6vw, 28px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  animation: academia-entrada var(--fz-duracion-entrada) var(--fz-curva) both;
}
@keyframes academia-entrada {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
}
@keyframes academia-realce {
  from {
    opacity: 0.5;
  }
}
.academia-practica p {
  max-width: 62ch;
  margin: 6px 0 0;
  color: var(--fz-text-tenue);
  font-size: 16px;
  line-height: 1.55;
}

@media (max-width: 1200px) {
  .academia-lectura {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 980px) {
  .academia-leccion {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "cabecera"
      "lectura"
      "taller"
      "conclusion"
      "navegacion";
  }
  .academia-taller {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "fases"
      "tablero"
      "fase";
  }
}
@media (max-width: 960px) {
  .academia-catalogo {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .academia-indice-acceso {
    width: 100%;
  }
  .academia-leccion-cabecera {
    align-items: flex-start;
  }
  .academia-leccion-identidad {
    flex: 1 1 160px;
  }
  .academia-fases {
    width: calc(100% - 28px);
  }
  .academia-fase {
    flex: 1 1 130px;
  }
  .academia-navegacion {
    flex-direction: column-reverse;
  }
  .academia-navegacion .boton {
    width: 100%;
  }
  .academia-acciones .boton {
    flex: 1 1 auto;
  }
}
@media (max-width: 640px) {
  .cabecera-seccion {
    min-height: 0;
    gap: 12px;
    padding: 16px 20px;
  }
  .cabecera-seccion-icono {
    width: 56px;
    height: 56px;
  }
  .cabecera-seccion-titulo {
    font-size: clamp(20px, 5.5vw, 23px);
  }
  .cabecera-seccion-descripcion {
    font-size: 15px;
    line-height: 1.45;
  }
}
@media (max-width: 560px) {
  .academia-leccion-cabecera {
    padding: 16px 15px;
  }
  .academia-leccion-portada {
    width: 44px;
  }
  .academia-catalogo {
    gap: 14px;
    padding-inline: 0;
  }
  .libro {
    gap: 9px;
  }
  .libro-cartela {
    gap: 2px 7px;
    padding: 8px 9px 7px;
  }
  .libro-resumen {
    font-size: 13px;
  }
  .libro-accion {
    font-size: 10px;
    letter-spacing: 0.08em;
  }
  .academia-taller {
    padding: 14px;
  }
  .academia-demo-indicador {
    gap: 4px;
  }
  .academia-demo-segmento {
    min-width: 24px;
    min-height: 30px;
    padding: 3px 4px;
    font-size: 11px;
  }
  .academia-lectura {
    padding: 18px 16px;
  }
  .academia-conclusion {
    padding: 16px;
  }
  .academia-practica {
    padding: 18px 16px;
  }
  .academia-practica .boton {
    width: 100%;
  }
}
@media (max-width: 380px) {
  .academia-catalogo {
    grid-template-columns: minmax(0, 1fr);
  }
}
/* Cuando la columna de la fase es estrecha, los controles pasan a rejilla estable. */
@container academia-fase (max-width: 430px) {
  .academia-demo-pie {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas:
      "siguiente siguiente"
      "anterior reiniciar";
  }
  .academia-demo-anterior {
    grid-area: anterior;
  }
  .academia-demo-siguiente {
    grid-area: siguiente;
  }
  .academia-demo-reiniciar {
    grid-area: reiniciar;
  }
  .academia-demo-pie .boton {
    width: 100%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .libro-imagen,
  .libro-cartela,
  .libro-flecha,
  .academia-fase,
  .academia-mensaje,
  .academia-demo-segmento {
    transition: none;
  }
  .libro:hover .libro-imagen,
  .libro:focus-visible .libro-imagen,
  .libro:hover .libro-flecha,
  .libro:focus-visible .libro-flecha,
  .academia-demo-segmento:hover {
    transform: none;
  }
  .academia-indice,
  .academia-practica,
  .academia-leccion,
  .academia-fase-contenido,
  .academia-mensaje-cuerpo {
    animation: none;
  }
}
</style>
