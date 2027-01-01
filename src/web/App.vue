<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import Board from './Board.vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import Lesson from './Lesson.vue';
import PieFirenze from './PieFirenze.vue';
import { ESCENAS, VISTA_ESCENA } from './escenas.ts';
import type { Vista } from './escenas.ts';
import {
  OPCIONES_APARIENCIA,
  aplicarApariencia,
  cargarApariencia,
  guardarApariencia,
} from './apariencia.ts';
import { crearAlmacenNavegador } from './almacenNavegador.ts';
import { recursosMateriales } from './materiales.ts';
import { ICONO_APARIENCIA, recursosIconos } from './iconos.ts';
import type { ClaveIcono } from './iconos.ts';
import { playHumanTurn } from '../duelo/duel.ts';
import { browserStorage, restoreDuel, saveDuel } from '../duelo/save.ts';
import { applyMove, initialPosition, score, squareName } from '../motor/reversi.ts';
import type { Color, Position, Score } from '../motor/reversi.ts';
import { LOGROS } from '../progresion/logros.ts';

const CABECERAS = [
  'cabecera-01-arno.webp',
  'cabecera-02-duomo.webp',
  'cabecera-03-palazzo.webp',
  'cabecera-04-jardin.webp',
  'cabecera-05-colinas.webp',
] as const;

const VISTAS: readonly { id: Vista; etiqueta: string; icono: ClaveIcono }[] = [
  { id: 'inicio', etiqueta: 'Inicio', icono: 'inicio' },
  { id: 'jugar', etiqueta: 'Jugar', icono: 'jugar' },
  { id: 'academia', etiqueta: 'Academia', icono: 'academia' },
  { id: 'progreso', etiqueta: 'Progreso', icono: 'progreso' },
  { id: 'configuracion', etiqueta: 'Configuración', icono: 'configuracion' },
];

const rutaArte = (archivo: string): string => `${import.meta.env.BASE_URL}art/${archivo}`;
const cabeceraUrl = rutaArte(
  CABECERAS[Math.floor(Math.random() * CABECERAS.length)] ?? CABECERAS[0],
);
const emblemaUrl = rutaArte('emblema-firenze.webp');
const recursos = recursosMateriales(import.meta.env.BASE_URL);
const iconos = recursosIconos(import.meta.env.BASE_URL);
const estiloRecursos: Record<string, string> = {
  '--art-barra-turno': `url("${recursos.barraTurno}")`,
  '--art-barra-marcador': `url("${recursos.barraMarcador}")`,
  '--art-textura-nogal': `url("${recursos.texturaNogal}")`,
  '--art-textura-marmol': `url("${recursos.texturaMarmol}")`,
  '--art-textura-cuero': `url("${recursos.texturaCuero}")`,
  '--art-manuscrito': `url("${recursos.manuscritoBase}")`,
};

function estiloEscena(vista: Vista): Record<string, string> {
  const escena = ESCENAS[VISTA_ESCENA[vista]];
  return {
    '--escena-dia': `url("${rutaArte(escena.dia)}")`,
    '--escena-noche': `url("${rutaArte(escena.noche)}")`,
  };
}

const PASS_TEXT: Record<Color, string> = {
  white: 'Las blancas pasan: no tienen jugada legal. Sigues jugando negras.',
  black: 'Las negras pasan: no tienen jugada legal. Las blancas vuelven a jugar.',
};

// Secuencia legal verificada con src/motor/reversi.ts para la vista previa de portada.
const SECUENCIA_PRESENTACION = [
  'd3',
  'c5',
  'd6',
  'e7',
  'f5',
  'f4',
  'b6',
  'c4',
  'c3',
  'c2',
  'g4',
  'g5',
  'f6',
  'b4',
  'd8',
  'b3',
  'a4',
  'e3',
  'h4',
  'a7',
  'c1',
  'g7',
] as const;

const posicionPresentacion: Position = SECUENCIA_PRESENTACION.reduce<Position>(
  (posicion, jugada) => {
    const resultado = applyMove(posicion, jugada);
    if (!resultado.ok) {
      throw new Error(`Jugada ilegal en la secuencia de presentación: ${jugada}`);
    }
    return resultado.position;
  },
  initialPosition(),
);

const storage = browserStorage();
const restored = restoreDuel(storage);
const saveEnabled = restored.status !== 'incompatible' && restored.status !== 'unavailable';

const almacen = crearAlmacenNavegador();
const apariencia = ref(cargarApariencia(almacen));
aplicarApariencia(apariencia.value, typeof document !== 'undefined' ? document.documentElement : null);
watch(apariencia, (valor) => {
  aplicarApariencia(valor, typeof document !== 'undefined' ? document.documentElement : null);
  guardarApariencia(almacen, valor);
});

const vista = ref<Vista>('inicio');
const position = ref<Position>(
  restored.status === 'restored' ? restored.position : initialPosition(),
);
const passes = ref<readonly Color[]>([]);
const illegalNotice = ref<string | null>(null);
const saveNotice = ref<string | null>(
  restored.status === 'incompatible'
    ? 'La partida guardada usa una versión no admitida; no se sobrescribirá ni se guardará esta.'
    : restored.status === 'unavailable'
      ? 'No se puede guardar la partida en este navegador.'
      : null,
);
const lessonOpen = ref(false);
const lessonOrigin = ref<'jugar' | 'academia'>('jugar');
const boardRef = ref<InstanceType<typeof Board> | null>(null);
const jugarLessonButtonRef = ref<HTMLButtonElement | null>(null);
const academiaLessonButtonRef = ref<HTMLButtonElement | null>(null);

const finalScore = computed(() => score(position.value));
const passMessages = computed(() => passes.value.map((color) => PASS_TEXT[color]));

function irA(destino: Vista): void {
  vista.value = destino;
}

function outcomeText(winner: Score['winner']): string {
  switch (winner) {
    case 'black':
      return 'Ganan las negras.';
    case 'white':
      return 'Ganan las blancas.';
    case 'draw':
      return 'Empate.';
    default: {
      const exhaustive: never = winner;
      return exhaustive;
    }
  }
}

const iconoApariencia = computed<string>(() => iconos[ICONO_APARIENCIA[apariencia.value]]);

const iconoResultado = computed<ClaveIcono | null>(() => {
  if (!position.value.over) return null;
  switch (finalScore.value.winner) {
    case 'black':
      return 'estadoVictoria';
    case 'white':
      return 'estadoDerrota';
    case 'draw':
      return 'estadoEmpate';
    default: {
      const exhaustive: never = finalScore.value.winner;
      return exhaustive;
    }
  }
});

const statusText = computed<string>(() => {
  const current = position.value;
  if (current.over) {
    const result = finalScore.value;
    return `${outcomeText(result.winner)} Marcador final: negras ${result.black}, blancas ${result.white}.`;
  }
  return current.turn === 'black'
    ? 'Tu turno: juegas negras.'
    : 'Turno de las blancas.';
});

function playAt(index: number): void {
  const square = squareName(index);
  if (square === null) return;
  if (position.value.over) {
    illegalNotice.value = 'La partida ha terminado. Pulsa «Jugar de nuevo» para repetir.';
    return;
  }
  const result = playHumanTurn(position.value, square);
  if (result.position === position.value) {
    illegalNotice.value = `Jugada no legal en ${square}.`;
    return;
  }
  position.value = result.position;
  passes.value = result.passes;
  illegalNotice.value = null;
  persist(result.position);
}

function persist(next: Position): void {
  if (!saveEnabled) return;
  if (saveDuel(storage, next)) {
    saveNotice.value = null;
  } else {
    saveNotice.value = 'No se pudo guardar la partida en este navegador.';
  }
}

async function restart(): Promise<void> {
  position.value = initialPosition();
  passes.value = [];
  illegalNotice.value = null;
  persist(position.value);
  await nextTick();
  boardRef.value?.focusCell(0);
}

function openLesson(origin: 'jugar' | 'academia'): void {
  lessonOrigin.value = origin;
  lessonOpen.value = true;
}

async function closeLesson(): Promise<void> {
  lessonOpen.value = false;
  await nextTick();
  const target =
    lessonOrigin.value === 'academia' ? academiaLessonButtonRef.value : jugarLessonButtonRef.value;
  target?.focus();
}
</script>

<template>
  <div class="app" :style="estiloRecursos">
    <div class="ambiente" aria-hidden="true" />

    <a class="salto-contenido" href="#contenido">Saltar al contenido</a>

    <header v-if="!lessonOpen" class="cabecera">
      <button
        type="button"
        class="marca"
        aria-label="Firenze. El arte de la estrategia. Volver a Inicio"
        @click="irA('inicio')"
      >
        <span class="header-art">
          <img
            class="header-paisaje"
            :src="cabeceraUrl"
            alt=""
            aria-hidden="true"
            width="1920"
            height="640"
            fetchpriority="high"
            decoding="async"
          />
          <span class="marca-cartela">
            <img
              class="header-emblema"
              :src="emblemaUrl"
              alt="Firenze. El arte de la estrategia"
              width="1280"
              height="640"
              fetchpriority="high"
              decoding="async"
            />
          </span>
        </span>
      </button>
      <h1 class="visually-hidden">Firenze · El arte de la estrategia</h1>

      <div class="nav-barra">
        <div class="contenedor">
          <nav class="nav" aria-label="Navegación principal">
            <button
              v-for="item in VISTAS"
              :key="item.id"
              type="button"
              class="nav-boton"
              :aria-current="vista === item.id ? 'page' : undefined"
              @click="irA(item.id)"
            >
              <img class="boton-icono" :src="iconos[item.icono]" alt="" aria-hidden="true" />
              <span>{{ item.etiqueta }}</span>
            </button>
          </nav>
          <div class="acciones-cabecera">
            <label class="apariencia-campo">
              <span class="apariencia-etiqueta">
                <img class="boton-icono" :src="iconoApariencia" alt="" aria-hidden="true" />
                <span>Apariencia</span>
              </span>
              <select v-model="apariencia">
                <option
                  v-for="opcion in OPCIONES_APARIENCIA"
                  :key="opcion.valor"
                  :value="opcion.valor"
                >
                  {{ opcion.etiqueta }}
                </option>
              </select>
            </label>
          </div>
        </div>
      </div>
    </header>

    <main id="contenido" class="contenido">
      <template v-if="!lessonOpen">
        <section
          v-if="vista === 'inicio'"
          class="vista vista--inicio"
          aria-labelledby="inicio-title"
          :style="estiloEscena('inicio')"
        >
          <div class="escena escena-inicio">
            <div class="hero">
              <div class="hero-texto">
                <p class="hero-antetitulo etiqueta">FIRENZE · El arte de la estrategia</p>
                <h2 id="inicio-title" class="hero-titulo">El arte de cambiar el destino</h2>
                <p class="hero-descripcion">
                  Reversi 8×8 en la Florencia del Renacimiento. Juega partidas locales sin cuentas
                  ni servidor.
                </p>
                <div class="hero-acciones">
                  <button type="button" class="boton primario restart" @click="irA('jugar')">
                    <img class="boton-icono" :src="iconos.jugar" alt="" aria-hidden="true" />
                    <span>Jugar ahora</span>
                  </button>
                  <button
                    type="button"
                    class="boton secundario lesson-action"
                    @click="irA('academia')"
                  >
                    <img class="boton-icono" :src="iconos.academia" alt="" aria-hidden="true" />
                    <span>Academia de estrategia</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="inicio-cuerpo">
            <section
              class="inicio-seccion inicio-presentacion"
              aria-labelledby="titulo-presentacion"
            >
              <h2 id="titulo-presentacion" class="titulo-seccion">El tablero</h2>
              <div class="inicio-previa panel pergamino">
                <EsquinasPanel />
                <div class="inicio-previa-texto">
                  <p class="etiqueta">Reversi</p>
                  <h3>Un duelo de visión y adaptación.</h3>
                  <p>
                    En cada turno colocas una ficha, capturas las del rival al flanquearlas y
                    cambias el equilibrio del tablero. La partida termina cuando no quedan
                    movimientos, y vence quien controle más casillas.
                  </p>
                </div>
                <div class="hero-tablero tablero-previa">
                  <Board
                    :position="posicionPresentacion"
                    :recursos="recursos"
                    :interactive="false"
                    :show-legal="false"
                    label="Tablero de presentación de una partida de Reversi"
                  />
                </div>
              </div>
            </section>

            <!--
              Contenedores documentados para las secciones pendientes, sin tarjetas ni imágenes
              ficticias:
              .inicio-seccion.inicio-modos > .rejilla-modos
              .inicio-seccion.inicio-protagonistas > .rejilla-protagonistas
              .inicio-seccion.inicio-academia > .rejilla-academia
              .inicio-seccion.inicio-honores > .rejilla-honores
            -->
          </div>
        </section>

        <section
          v-if="vista === 'jugar'"
          class="vista vista--jugar"
          aria-labelledby="jugar-title"
          :style="estiloEscena('jugar')"
        >
          <div class="escena escena-jugar">
            <div class="panel pergamino vista-cabecera panel-ornamentado">
              <EsquinasPanel />
              <FiligranaCentral />
              <h2 id="jugar-title" class="vista-titulo">Jugar</h2>
              <p class="meta">Modalidad: Reversi 8×8 · Nivel: Rival básico · Juegas negras</p>
              <button
                ref="jugarLessonButtonRef"
                type="button"
                class="boton secundario lesson-action"
                @click="openLesson('jugar')"
              >
                <img class="boton-icono" :src="iconos.comoJugar" alt="" aria-hidden="true" />
                <span>Abrir lección: encerrar y voltear fichas</span>
              </button>
            </div>

            <div class="jugar-disposicion">
              <Board
                ref="boardRef"
                :position="position"
                :recursos="recursos"
                label="Tablero de Reversi, juegas negras"
                @select="playAt"
              />

              <aside class="jugar-lateral">
                <section class="panel pergamino" aria-label="Marcador y estado">
                  <div class="barra barra--marcador">
                    <p class="score">
                      <span>Negras <strong class="number">{{ finalScore.black }}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Blancas <strong class="number">{{ finalScore.white }}</strong></span>
                    </p>
                  </div>
                  <div class="status" role="status" aria-live="polite" aria-atomic="true">
                    <div class="barra barra--turno">
                      <p class="turn">
                        <img
                          v-if="iconoResultado"
                          class="boton-icono"
                          :src="iconos[iconoResultado]"
                          alt=""
                          aria-hidden="true"
                        />
                        <span>{{ statusText }}</span>
                      </p>
                    </div>
                    <ul v-if="passMessages.length > 0" class="passes">
                      <li v-for="(message, index) in passMessages" :key="index">{{ message }}</li>
                    </ul>
                    <p v-if="illegalNotice" class="notice">
                      <img class="boton-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                      <span>{{ illegalNotice }}</span>
                    </p>
                    <p v-if="saveNotice" class="notice">
                      <img class="boton-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                      <span>{{ saveNotice }}</span>
                    </p>
                  </div>
                  <button
                    v-if="position.over"
                    type="button"
                    class="boton primario restart"
                    @click="restart"
                  >
                    <img class="boton-icono" :src="iconos.nuevaPartida" alt="" aria-hidden="true" />
                    <span>Jugar de nuevo</span>
                  </button>
                </section>

                <p class="help">
                  Coloca una ficha en las casillas marcadas. Con teclado: flechas para moverte por el
                  tablero e Intro para jugar. Las blancas responden al instante.
                </p>
              </aside>
            </div>
          </div>
        </section>

        <section
          v-if="vista === 'academia'"
          class="vista vista--academia"
          aria-labelledby="academia-title"
          :style="estiloEscena('academia')"
        >
          <div class="escena escena-academia">
            <div class="panel pergamino vista-panel panel-ornamentado">
              <EsquinasPanel />
              <FiligranaCentral />
              <h2 id="academia-title" class="vista-titulo">Academia de estrategia</h2>
              <p class="lesson-text">Primer tratado disponible.</p>
              <article class="tratado" aria-labelledby="tratado-titulo">
                <h3 id="tratado-titulo">Encerrar y voltear fichas</h3>
                <p class="lesson-text">
                  Demostración guiada y ejercicio interactivo sobre cómo una ficha rival encerrada
                  entre dos propias cambia de color.
                </p>
                <button
                  ref="academiaLessonButtonRef"
                  type="button"
                  class="boton secundario lesson-action"
                  @click="openLesson('academia')"
                >
                  <img class="boton-icono" :src="iconos.comoJugar" alt="" aria-hidden="true" />
                  <span>Abrir lección: encerrar y voltear fichas</span>
                </button>
              </article>
            </div>
          </div>
        </section>

        <section
          v-if="vista === 'progreso'"
          class="vista vista--progreso"
          aria-labelledby="progreso-title"
          :style="estiloEscena('progreso')"
        >
          <div class="escena escena-progreso">
            <div class="panel pergamino vista-panel panel-ornamentado">
              <EsquinasPanel />
              <FiligranaCentral />
              <h2 id="progreso-title" class="vista-titulo">Progreso</h2>
              <h3 class="vitrina-titulo">Honores</h3>
              <p class="lesson-text">
                Ocho tipos de condecoración del catálogo, compartidos por las personalidades.
              </p>
              <ul class="vitrina" aria-label="Tipos de condecoración">
                <li v-for="logro in LOGROS" :key="logro.id" class="honor">
                  <h3>{{ logro.nombre }}</h3>
                  <p>{{ logro.descripcion }}</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section
          v-if="vista === 'configuracion'"
          class="vista vista--configuracion"
          aria-labelledby="configuracion-title"
          :style="estiloEscena('configuracion')"
        >
          <div class="escena escena-configuracion">
            <div class="panel pergamino vista-panel panel-ornamentado">
              <EsquinasPanel />
              <FiligranaCentral />
              <h2 id="configuracion-title" class="vista-titulo">Configuración</h2>
              <h3 class="vitrina-titulo">Apariencia</h3>
              <p class="lesson-text">
                Elige cómo se muestra Firenze. «Automático» sigue la preferencia del sistema; la
                elección se guarda en este navegador.
              </p>
              <label class="config-apariencia">
                <span class="apariencia-etiqueta">
                  <img class="boton-icono" :src="iconoApariencia" alt="" aria-hidden="true" />
                  <span>Modo de apariencia</span>
                </span>
                <select v-model="apariencia">
                  <option
                    v-for="opcion in OPCIONES_APARIENCIA"
                    :key="opcion.valor"
                    :value="opcion.valor"
                  >
                    {{ opcion.etiqueta }}
                  </option>
                </select>
              </label>
            </div>
          </div>
        </section>
      </template>

      <div v-else class="contenedor lesson-contenedor">
        <Lesson
          :volver-label="lessonOrigin === 'academia' ? 'Volver a la Academia' : 'Volver a Jugar'"
          @close="closeLesson"
        />
      </div>
    </main>

    <PieFirenze v-if="!lessonOpen" />
  </div>
</template>
