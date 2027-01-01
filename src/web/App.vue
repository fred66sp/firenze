<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import Board from './Board.vue';
import DialogoDesbloqueo from './DialogoDesbloqueo.vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FichaPersonaje from './FichaPersonaje.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import Lesson from './Lesson.vue';
import PanelDuelo from './PanelDuelo.vue';
import PanelElenco from './PanelElenco.vue';
import PieFirenze from './PieFirenze.vue';
import { ESCENAS, VISTA_ESCENA } from './escenas.ts';
import type { Vista } from './escenas.ts';
import {
  OPCIONES_APARIENCIA,
  aplicarApariencia,
  cargarApariencia,
  guardarApariencia,
  siguienteApariencia,
} from './apariencia.ts';
import { crearAlmacenNavegador } from './almacenNavegador.ts';
import { recursosMateriales } from './materiales.ts';
import { crearReproductorSonido } from './sonido.ts';
import type { EventoSonido } from './sonido.ts';
import { ICONO_APARIENCIA, recursosIconos } from './iconos.ts';
import type { ClaveIcono } from './iconos.ts';
import { recursosCondecoraciones } from './condecoraciones.ts';
import {
  PERSONALIDADES,
  adversarioParaNivel,
  esPersonalidad,
  figuraElenco,
  normalizarPersonalidad,
} from './elenco.ts';
import type { Personalidad } from './elenco.ts';
import { fichaDeNivel, fichaDePersonalidad } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import { avanzarMaquina, crearPartidaNueva } from './dueloSesion.ts';
import {
  duracionPartida,
  estadisticasDePersonaje,
  formatearDuracionMs,
  formatearPorcentajeVictorias,
  historialPaginado,
  registrarFinDePartida,
  registrarInicioPartida,
  vitrinaLogros,
} from './progreso.ts';
import type { InicioPartidaSesion } from './progreso.ts';
import {
  aplicarJugadaHumana,
  partidaTerminada,
  puntuacion,
  resultadoParaHumano,
  turnoHumano,
  turnoMaquina,
} from '../dominio/partida.ts';
import type { ModoJuego, Partida, Resultado } from '../dominio/partida.ts';
import { nivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { crearGestorIa } from '../ia/gestor.ts';
import type { GestorIa } from '../ia/gestor.ts';
import { applyMove, initialPosition, squareName } from '../motor/reversi.ts';
import type { Color, Position } from '../motor/reversi.ts';
import { cargarPreferencias, guardarPreferencias } from '../persistencia/preferencias.ts';
import type { Preferencias } from '../persistencia/preferencias.ts';
import {
  cargarInstantanea,
  crearInstantanea,
  guardarInstantanea,
} from '../persistencia/instantanea.ts';
import { migrarLegado } from '../persistencia/legado.ts';
import { cargarHistorial } from '../progresion/historial.ts';
import type { RegistroPartida } from '../progresion/historial.ts';
import { LOGROS, cargarLogros } from '../progresion/logros.ts';
import type { IdLogro, LogrosPersonaje } from '../progresion/logros.ts';
import type { DiaActividad } from '../progresion/estadisticas.ts';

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
const indiceCabecera = ref(Math.floor(Math.random() * CABECERAS.length));
const cabeceraUrl = computed(() => rutaArte(CABECERAS[indiceCabecera.value] ?? CABECERAS[0]));
const emblemaUrl = rutaArte('emblema-firenze.webp');
const recursos = recursosMateriales(import.meta.env.BASE_URL);
const iconos = recursosIconos(import.meta.env.BASE_URL);
const condecoraciones = recursosCondecoraciones(import.meta.env.BASE_URL);
const estiloRecursos: Record<string, string> = {
  '--art-barra-turno': `url("${recursos.barraTurno}")`,
  '--art-barra-marcador': `url("${recursos.barraMarcador}")`,
  '--art-textura-nogal': `url("${recursos.texturaNogal}")`,
  '--art-textura-marmol': `url("${recursos.texturaMarmol}")`,
  '--art-textura-cuero': `url("${recursos.texturaCuero}")`,
  '--art-cuero-tenido': `url("${recursos.texturaCueroTenido}")`,
  '--art-manuscrito': `url("${recursos.manuscritoBase}")`,
};

function estiloEscena(vista: Vista): Record<string, string> {
  const escena = ESCENAS[VISTA_ESCENA[vista]];
  return {
    '--escena-dia': `url("${rutaArte(escena.dia)}")`,
    '--escena-noche': `url("${rutaArte(escena.noche)}")`,
  };
}

const NOMBRES_MODO: Readonly<Record<ModoJuego, string>> = {
  clasica: 'Clásica',
  rapida: 'Rápida',
  mejor_de_tres: 'Mejor de tres',
  entrenamiento: 'Entrenamiento',
};

const PASS_TEXT: Record<Color, string> = {
  white: 'Las blancas pasan: no tienen jugada legal. Vuelven a jugar las negras.',
  black: 'Las negras pasan: no tienen jugada legal. Vuelven a jugar las blancas.',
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

const almacen = crearAlmacenNavegador();
const apariencia = ref(cargarApariencia(almacen));
aplicarApariencia(apariencia.value, typeof document !== 'undefined' ? document.documentElement : null);
watch(apariencia, (valor) => {
  aplicarApariencia(valor, typeof document !== 'undefined' ? document.documentElement : null);
  guardarApariencia(almacen, valor);
});

migrarLegado(almacen);
const historial = ref<readonly RegistroPartida[]>(cargarHistorial(almacen));
const logros = ref<LogrosPersonaje>(cargarLogros(almacen));
const preferenciasIniciales = cargarPreferencias(almacen);
const sonido = ref(preferenciasIniciales.sonido);
watch(sonido, (valor) => {
  guardarPreferencias(almacen, { ...cargarPreferencias(almacen), sonido: valor });
});
const reproductor = crearReproductorSonido({ activo: () => sonido.value });
function reproducir(evento: EventoSonido): void {
  reproductor.reproducir(evento);
}
const personaje = ref<Personalidad>(normalizarPersonalidad(preferenciasIniciales.personaje));
const nivel = ref<NivelIa>(preferenciasIniciales.nivel);
let secuenciaId = 0;
function nuevoIdPartida(): string {
  secuenciaId += 1;
  return `p-${Date.now().toString(36)}-${secuenciaId.toString(36)}`;
}

const instantaneaInicial = cargarInstantanea(almacen);
const noSobrescribir = instantaneaInicial.estado === 'incompatible';
const almacenNoDisponible = instantaneaInicial.estado === 'no-disponible';
const partidaReanudada =
  instantaneaInicial.estado === 'restaurada' && !partidaTerminada(instantaneaInicial.partida)
    ? instantaneaInicial.partida
    : null;
const partidaInicial =
  partidaReanudada ?? crearPartidaNueva(preferenciasIniciales, nuevoIdPartida());
const inicioSesion = ref<InicioPartidaSesion | null>(
  partidaReanudada === null ? registrarInicioPartida(partidaInicial) : null,
);

const vista = ref<Vista>('inicio');
const partida = ref<Partida>(partidaInicial);
watch([personaje, nivel], () => {
  const actualizadas: Preferencias = {
    ...cargarPreferencias(almacen),
    personaje: personaje.value,
    nivel: nivel.value,
  };
  guardarPreferencias(almacen, actualizadas);
  // Una partida sin jugadas aún no está empezada: adopta la selección nueva.
  const sinEmpezar =
    partida.value.historial.length === 0 &&
    crearInstantanea(partida.value).posicionBase === undefined;
  if (sinEmpezar) {
    // El turno de la máquina en curso pertenece a la partida anterior: se cancela
    // para que su respuesta no sustituya a la nueva.
    cerrarGestor();
    partida.value = crearPartidaNueva(actualizadas, nuevoIdPartida());
    inicioSesion.value = registrarInicioPartida(partida.value);
    persistirPartida(partida.value);
  }
});
const illegalNotice = ref<string | null>(null);
const avisoMaquina = ref<string | null>(null);
const pensando = ref(false);
const saveNotice = ref<string | null>(
  instantaneaInicial.estado === 'incompatible'
    ? 'La partida guardada usa una versión no admitida; no se sobrescribirá ni se guardará esta.'
    : instantaneaInicial.estado === 'no-disponible'
      ? 'No se puede guardar la partida en este navegador.'
      : null,
);
const fichaAbierta = ref<FichaReferencia | null>(null);
const fichaPuedeElegir = ref(false);
const colaDesbloqueos = ref<readonly IdLogro[]>([]);
const desbloqueoActual = computed(() => {
  const id = colaDesbloqueos.value[0];
  if (id === undefined) return null;
  return LOGROS.find((logro) => logro.id === id) ?? null;
});
const restantesDesbloqueos = computed(() => Math.max(0, colaDesbloqueos.value.length - 1));
const modalAbierto = computed(
  () => fichaAbierta.value !== null || desbloqueoActual.value !== null,
);
const personajeProgreso = ref<Personalidad>(personaje.value);
const filtroResultadoHistorial = ref<Resultado | 'todos'>('todos');
const paginaHistorial = ref(1);
const lessonOpen = ref(false);
const lessonOrigin = ref<'jugar' | 'academia'>('jugar');
const boardRef = ref<InstanceType<typeof Board> | null>(null);
const jugarLessonButtonRef = ref<HTMLButtonElement | null>(null);
const academiaLessonButtonRef = ref<HTMLButtonElement | null>(null);

let gestorIa: GestorIa | null = null;
let tokenTurno = 0;

const colorHumano = computed<Color>(() => partida.value.colorHumano);
const colorMaquina = computed<Color>(() => (colorHumano.value === 'black' ? 'white' : 'black'));
const nombreColorHumano = computed(() =>
  colorHumano.value === 'black' ? 'negras' : 'blancas',
);
const nombreColorMaquina = computed(() =>
  colorMaquina.value === 'black' ? 'negras' : 'blancas',
);
const marcador = computed(() => puntuacion(partida.value));
const resultadoHumano = computed<Resultado | null>(() => resultadoParaHumano(partida.value));
const passMessages = computed(() =>
  partida.value.historial.flatMap((jugada) =>
    jugada.passed === null ? [] : [PASS_TEXT[jugada.passed]],
  ),
);
const puedeJugar = computed(() => !pensando.value && turnoHumano(partida.value));
const labelTablero = computed(() => `Tablero de Reversi, juegas ${nombreColorHumano.value}`);
const metaDuelo = computed(() => {
  const nivelActual = nivelIa(partida.value.nivel);
  const adversario = figuraElenco(adversarioParaNivel(partida.value.nivel)).nombre;
  return `Modalidad: ${NOMBRES_MODO[partida.value.modo]} · Rival: ${nivelActual.nombre} · ${adversario} · Juegas ${nombreColorHumano.value}`;
});
const etiquetaAdversario = computed(() => `Adversario · ${nivelIa(partida.value.nivel).nombre}`);
const fichaPersonalidadPartida = computed(() =>
  fichaDePersonalidad(normalizarPersonalidad(partida.value.personaje)),
);
const fichaAdversarioPartida = computed(() => fichaDeNivel(partida.value.nivel));

const estadisticasProgreso = computed(() =>
  estadisticasDePersonaje(historial.value, personajeProgreso.value, new Date()),
);
const paginaHistorialProgreso = computed(() =>
  historialPaginado(
    historial.value,
    filtroResultadoHistorial.value === 'todos'
      ? { personaje: personajeProgreso.value }
      : { personaje: personajeProgreso.value, resultado: filtroResultadoHistorial.value },
    paginaHistorial.value,
  ),
);
const vitrinaProgreso = computed(() =>
  vitrinaLogros(logros.value, personajeProgreso.value, historial.value),
);
const honoresConseguidos = computed(
  () => vitrinaProgreso.value.filter((logro) => logro.conseguido).length,
);
const maxActividad = computed(() => {
  let maximo = 0;
  for (const dia of estadisticasProgreso.value.actividad) {
    if (dia.total > maximo) maximo = dia.total;
  }
  return maximo;
});

const iconoApariencia = computed<string>(() => iconos[ICONO_APARIENCIA[apariencia.value]]);

const iconoResultado = computed<ClaveIcono | null>(() => {
  switch (resultadoHumano.value) {
    case 'victoria':
      return 'estadoVictoria';
    case 'derrota':
      return 'estadoDerrota';
    case 'empate':
      return 'estadoEmpate';
    case null:
      return null;
    default: {
      const exhaustive: never = resultadoHumano.value;
      return exhaustive;
    }
  }
});

function textoResultado(resultado: Resultado): string {
  const marcadorFinal = `Marcador final: negras ${marcador.value.black}, blancas ${marcador.value.white}.`;
  switch (resultado) {
    case 'victoria':
      return `Victoria. ${marcadorFinal}`;
    case 'derrota':
      return `Derrota. ${marcadorFinal}`;
    case 'empate':
      return `Empate. ${marcadorFinal}`;
    default: {
      const exhaustive: never = resultado;
      return exhaustive;
    }
  }
}

const statusText = computed<string>(() => {
  const resultado = resultadoHumano.value;
  if (resultado !== null) return textoResultado(resultado);
  if (pensando.value) return `Las ${nombreColorMaquina.value} piensan…`;
  if (turnoHumano(partida.value)) return `Tu turno: juegas ${nombreColorHumano.value}.`;
  return `Turno de las ${nombreColorMaquina.value}.`;
});

const formateadorFechaHora = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function nombrePersonalidad(slug: string): string {
  return esPersonalidad(slug) ? figuraElenco(slug).nombre : slug;
}

function fechaHistorial(iso: string): string {
  return formateadorFechaHora.format(new Date(iso));
}

function etiquetaResultado(resultado: Resultado): string {
  switch (resultado) {
    case 'victoria':
      return 'Victoria';
    case 'derrota':
      return 'Derrota';
    case 'empate':
      return 'Empate';
    default: {
      const exhaustive: never = resultado;
      return exhaustive;
    }
  }
}

function etiquetaResultadoSerie(valor: 'ganada' | 'perdida' | 'empate'): string {
  switch (valor) {
    case 'ganada':
      return 'Ganada';
    case 'perdida':
      return 'Perdida';
    case 'empate':
      return 'Empate';
    default: {
      const exhaustive: never = valor;
      return exhaustive;
    }
  }
}

function etiquetaActividad(dia: DiaActividad): string {
  return `${dia.fecha}: ${dia.total} partidas, ${dia.victorias} victorias, ${dia.derrotas} derrotas, ${dia.empates} empates.`;
}

function alturaActividad(total: number): string {
  if (maxActividad.value === 0 || total === 0) return '0%';
  return `${Math.max(8, Math.round((total / maxActividad.value) * 100))}%`;
}

function anchoAvance(avance: { readonly actual: number; readonly meta: number }): string {
  if (avance.meta <= 0) return '0%';
  const porcentaje = Math.min(100, Math.max(0, (avance.actual / avance.meta) * 100));
  return `${porcentaje}%`;
}

function irA(destino: Vista): void {
  vista.value = destino;
}

/** Como en Connect IV y Jade VI: pulsar la cabecera rota el paisaje y vuelve a Inicio. */
function irAInicio(): void {
  indiceCabecera.value = (indiceCabecera.value + 1) % CABECERAS.length;
  irA('inicio');
}

function alternarSonido(): void {
  sonido.value = !sonido.value;
  if (sonido.value) reproducir('jugada');
}

function ciclarApariencia(): void {
  apariencia.value = siguienteApariencia(apariencia.value);
}

function abrirFicha(ficha: FichaReferencia, puedeElegir: boolean): void {
  fichaPuedeElegir.value = puedeElegir;
  fichaAbierta.value = ficha;
}

function cerrarFicha(): void {
  fichaAbierta.value = null;
}

function navegarFicha(destino: FichaReferencia): void {
  fichaAbierta.value = destino;
}

function aplicarSeleccion(ficha: FichaReferencia): void {
  if (ficha.tipo === 'personalidad') {
    personaje.value = ficha.id;
    return;
  }
  const nivelFigura = figuraElenco(ficha.id).nivel;
  if (nivelFigura !== undefined) nivel.value = nivelFigura;
}

function elegirFicha(ficha: FichaReferencia): void {
  aplicarSeleccion(ficha);
  cerrarFicha();
}

function persistirPartida(actual: Partida): void {
  if (noSobrescribir || almacenNoDisponible) return;
  if (guardarInstantanea(almacen, actual)) {
    saveNotice.value = null;
  } else {
    saveNotice.value = 'No se pudo guardar la partida en este navegador.';
  }
}

function obtenerGestor(): GestorIa {
  if (gestorIa === null) gestorIa = crearGestorIa();
  return gestorIa;
}

function cerrarGestor(): void {
  tokenTurno += 1;
  const gestor = gestorIa;
  gestorIa = null;
  if (gestor !== null) {
    gestor.cancelar();
    gestor.cerrar();
  }
  pensando.value = false;
}

function iniciarTurnoMaquina(): void {
  if (pensando.value) return;
  if (partidaTerminada(partida.value) || !turnoMaquina(partida.value)) return;
  const token = tokenTurno;
  void jugarMaquina(partida.value, token);
}

async function jugarMaquina(inicial: Partida, token: number): Promise<void> {
  pensando.value = true;
  avisoMaquina.value = null;
  try {
    const final = await avanzarMaquina(
      inicial,
      (posicion, nivel) =>
        token === tokenTurno
          ? obtenerGestor().solicitarJugada(posicion, nivel)
          : Promise.resolve(null),
      {
        cancelada: () => token !== tokenTurno,
        alAplicar: (actual) => {
          if (token !== tokenTurno) return;
          partida.value = actual;
          persistirPartida(actual);
          reproducir('rival');
        },
      },
    );
    if (token === tokenTurno && !partidaTerminada(final) && turnoMaquina(final)) {
      avisoMaquina.value = 'El rival no pudo completar su jugada. Se detiene la espera.';
    }
  } finally {
    if (token === tokenTurno) pensando.value = false;
  }
}

function playAt(index: number): void {
  const square = squareName(index);
  if (square === null) return;
  if (partidaTerminada(partida.value)) {
    illegalNotice.value = 'La partida ha terminado. Pulsa «Jugar de nuevo» para repetir.';
    return;
  }
  if (!puedeJugar.value) return;
  const resultado = aplicarJugadaHumana(partida.value, square);
  if (!resultado.ok) {
    illegalNotice.value = `Jugada no legal en ${square}.`;
    return;
  }
  partida.value = resultado.partida;
  illegalNotice.value = null;
  avisoMaquina.value = null;
  reproducir('jugada');
  persistirPartida(resultado.partida);
  if (turnoMaquina(resultado.partida) && !partidaTerminada(resultado.partida)) {
    iniciarTurnoMaquina();
  }
}

async function restart(): Promise<void> {
  cerrarGestor();
  illegalNotice.value = null;
  avisoMaquina.value = null;
  const preferenciasActuales: Preferencias = {
    ...cargarPreferencias(almacen),
    personaje: personaje.value,
    nivel: nivel.value,
  };
  const nueva = crearPartidaNueva(preferenciasActuales, nuevoIdPartida());
  partida.value = nueva;
  inicioSesion.value = registrarInicioPartida(nueva);
  persistirPartida(nueva);
  await nextTick();
  boardRef.value?.focusCell(0);
  iniciarTurnoMaquina();
}

const partidasCerradas = new Set<string>();

function cerrarPartidaTerminada(actual: Partida): void {
  if (!partidaTerminada(actual)) return;
  if (partidasCerradas.has(actual.id)) return;
  partidasCerradas.add(actual.id);
  const cierre = registrarFinDePartida(almacen, actual, {
    duracionMs: duracionPartida(inicioSesion.value, actual),
  });
  if (cierre.estado === 'registrada' || cierre.estado === 'duplicada') {
    historial.value = cargarHistorial(almacen);
    logros.value = cargarLogros(almacen);
  }
  if (cierre.estado === 'registrada' && cierre.desbloqueos.length > 0) {
    colaDesbloqueos.value = Object.freeze([...colaDesbloqueos.value, ...cierre.desbloqueos]);
  }
}

function cerrarDesbloqueo(): void {
  if (colaDesbloqueos.value.length === 0) return;
  colaDesbloqueos.value = Object.freeze(colaDesbloqueos.value.slice(1));
}

watch(
  resultadoHumano,
  (resultado) => {
    if (resultado !== null) cerrarPartidaTerminada(partida.value);
  },
  { immediate: true },
);

watch(resultadoHumano, (resultado) => {
  if (resultado === null) return;
  reproducir(resultado);
});

watch(desbloqueoActual, (logro) => {
  if (logro !== null) reproducir('desbloqueo');
});

watch(vista, (nueva) => {
  if (nueva === 'jugar') iniciarTurnoMaquina();
  if (nueva === 'progreso') {
    personajeProgreso.value = personaje.value;
    filtroResultadoHistorial.value = 'todos';
    paginaHistorial.value = 1;
    historial.value = cargarHistorial(almacen);
    logros.value = cargarLogros(almacen);
  }
});

watch([personajeProgreso, filtroResultadoHistorial], () => {
  paginaHistorial.value = 1;
});

onBeforeUnmount(() => {
  cerrarGestor();
});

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

    <a
      class="salto-contenido"
      href="#contenido"
      :inert="modalAbierto ? true : undefined"
      >Saltar al contenido</a
    >

    <header
      v-if="!lessonOpen"
      class="cabecera"
      :inert="modalAbierto ? true : undefined"
    >
      <button
        type="button"
        class="marca"
        aria-label="Firenze. El arte de la estrategia. Volver a Inicio"
        @click="irAInicio"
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
            <button
              type="button"
              class="accion-cabecera"
              aria-label="Sonido"
              :aria-pressed="sonido"
              :title="sonido ? 'Desactivar sonido' : 'Activar sonido'"
              @click="alternarSonido"
            >
              <img
                class="boton-icono"
                :src="sonido ? iconos.sonidoActivo : iconos.sonidoSilenciado"
                alt=""
                aria-hidden="true"
                width="24"
                height="24"
              />
            </button>
            <button
              type="button"
              class="accion-cabecera"
              aria-label="Cambiar apariencia"
              @click="ciclarApariencia"
            >
              <img
                class="boton-icono"
                :src="iconoApariencia"
                alt=""
                aria-hidden="true"
                width="24"
                height="24"
              />
            </button>
          </div>
        </div>
      </div>
    </header>

    <main
      id="contenido"
      class="contenido"
      :inert="modalAbierto ? true : undefined"
    >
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

            <section
              class="inicio-seccion inicio-protagonistas"
              aria-labelledby="titulo-protagonistas"
            >
              <h2 id="titulo-protagonistas" class="titulo-seccion">Protagonistas</h2>
              <div class="rejilla-protagonistas">
                <PanelElenco
                  grupo="personalidades"
                  :seleccion="personaje"
                  mostrar-accion
                  @abrir="abrirFicha($event, true)"
                  @configurar="irA('configuracion')"
                />
                <PanelElenco
                  grupo="adversarios"
                  :seleccion="adversarioParaNivel(nivel)"
                  mostrar-accion
                  @abrir="abrirFicha($event, true)"
                  @configurar="irA('configuracion')"
                />
              </div>
            </section>

            <!--
              Contenedores documentados para las secciones pendientes, sin tarjetas ni imágenes
              ficticias:
              .inicio-seccion.inicio-modos > .rejilla-modos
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
              <p class="meta">{{ metaDuelo }}</p>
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

            <div class="jugar-jugadores">
              <PanelDuelo
                :ficha="fichaPersonalidadPartida"
                etiqueta="Tu personalidad"
                @abrir="abrirFicha($event, false)"
              />
              <PanelDuelo
                :ficha="fichaAdversarioPartida"
                :etiqueta="etiquetaAdversario"
                @abrir="abrirFicha($event, false)"
              />
            </div>

            <div class="jugar-disposicion">
              <Board
                ref="boardRef"
                :position="partida.posicion"
                :recursos="recursos"
                :interactive="puedeJugar"
                :label="labelTablero"
                @select="playAt"
              />

              <aside class="jugar-lateral">
                <section class="panel pergamino" aria-label="Marcador y estado">
                  <div class="barra barra--marcador">
                    <p class="score">
                      <span>Negras <strong class="number">{{ marcador.black }}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Blancas <strong class="number">{{ marcador.white }}</strong></span>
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
                    <p v-if="avisoMaquina" class="notice">
                      <img class="boton-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                      <span>{{ avisoMaquina }}</span>
                    </p>
                    <p v-if="saveNotice" class="notice">
                      <img class="boton-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                      <span>{{ saveNotice }}</span>
                    </p>
                  </div>
                  <button
                    v-if="partidaTerminada(partida)"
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
                  tablero e Intro para jugar. El rival responde en cuanto calcula su jugada.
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

              <div class="progreso-selector">
                <label class="progreso-campo">
                  <span class="apariencia-etiqueta">Personalidad</span>
                  <select v-model="personajeProgreso">
                    <option v-for="id in PERSONALIDADES" :key="id" :value="id">
                      {{ figuraElenco(id).nombre }}
                    </option>
                  </select>
                </label>
                <p class="help">
                  Cada personalidad acumula su propio historial y condecoraciones. La elección aquí
                  solo cambia la vista.
                </p>
              </div>

              <section class="progreso-seccion" aria-labelledby="progreso-estadisticas-title">
                <h3 id="progreso-estadisticas-title" class="vitrina-titulo">
                  Estadísticas de {{ nombrePersonalidad(personajeProgreso) }}
                </h3>
                <p v-if="estadisticasProgreso.totales === 0" class="estado-vacio">
                  Todavía no hay partidas terminadas para esta personalidad.
                </p>
                <dl class="estadisticas">
                  <div class="estadistica">
                    <dt>Partidas terminadas</dt>
                    <dd class="number">{{ estadisticasProgreso.totales }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Victorias</dt>
                    <dd class="number">{{ estadisticasProgreso.victorias }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Derrotas</dt>
                    <dd class="number">{{ estadisticasProgreso.derrotas }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Empates</dt>
                    <dd class="number">{{ estadisticasProgreso.empates }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Porcentaje de victorias</dt>
                    <dd class="number">
                      {{ formatearPorcentajeVictorias(estadisticasProgreso.porcentajeVictorias) }}
                    </dd>
                  </div>
                  <div class="estadistica">
                    <dt>Racha actual</dt>
                    <dd class="number">{{ estadisticasProgreso.rachaActual }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Mejor racha</dt>
                    <dd class="number">{{ estadisticasProgreso.mejorRacha }}</dd>
                  </div>
                  <div class="estadistica">
                    <dt>Duración media</dt>
                    <dd class="number">
                      {{
                        estadisticasProgreso.duracionMediaMs === null
                          ? 'Sin partidas cronometradas'
                          : formatearDuracionMs(estadisticasProgreso.duracionMediaMs)
                      }}
                    </dd>
                  </div>
                </dl>

                <div
                  v-if="
                    estadisticasProgreso.porNivel.length > 0 ||
                    estadisticasProgreso.porModo.length > 0
                  "
                  class="progreso-grupos"
                >
                  <div v-if="estadisticasProgreso.porNivel.length > 0" class="progreso-grupo">
                    <h4>Por nivel</h4>
                    <ul class="lista-grupos">
                      <li v-for="grupo in estadisticasProgreso.porNivel" :key="grupo.nivel">
                        <strong>{{ nivelIa(grupo.nivel).nombre }}</strong>
                        <span>
                          {{ grupo.total }} partidas · {{ grupo.victorias }} victorias ·
                          {{ grupo.derrotas }} derrotas · {{ grupo.empates }} empates
                        </span>
                      </li>
                    </ul>
                  </div>
                  <div v-if="estadisticasProgreso.porModo.length > 0" class="progreso-grupo">
                    <h4>Por modalidad</h4>
                    <ul class="lista-grupos">
                      <li v-for="grupo in estadisticasProgreso.porModo" :key="grupo.modo">
                        <strong>{{ NOMBRES_MODO[grupo.modo] }}</strong>
                        <span>
                          {{ grupo.total }} partidas · {{ grupo.victorias }} victorias ·
                          {{ grupo.derrotas }} derrotas · {{ grupo.empates }} empates
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section class="progreso-seccion" aria-labelledby="progreso-actividad-title">
                <h3 id="progreso-actividad-title" class="vitrina-titulo">
                  Actividad de los últimos 14 días
                </h3>
                <ol
                  class="actividad-grafico"
                  aria-label="Partidas terminadas por día en los últimos 14 días"
                >
                  <li
                    v-for="dia in estadisticasProgreso.actividad"
                    :key="dia.fecha"
                    class="actividad-dia"
                  >
                    <span class="actividad-barra" aria-hidden="true">
                      <span
                        class="actividad-relleno"
                        :style="{ height: alturaActividad(dia.total) }"
                      ></span>
                    </span>
                    <span class="actividad-numero number" aria-hidden="true">{{ dia.total }}</span>
                    <span class="actividad-fecha number" aria-hidden="true"
                      >{{ dia.fecha.slice(8, 10) }}/{{ dia.fecha.slice(5, 7) }}</span
                    >
                    <span class="visually-hidden">{{ etiquetaActividad(dia) }}</span>
                  </li>
                </ol>
              </section>

              <section class="progreso-seccion" aria-labelledby="progreso-historial-title">
                <div class="historial-cabecera">
                  <h3 id="progreso-historial-title" class="vitrina-titulo">Historial</h3>
                  <label class="progreso-campo">
                    <span class="apariencia-etiqueta">Resultado</span>
                    <select v-model="filtroResultadoHistorial">
                      <option value="todos">Todos</option>
                      <option value="victoria">Victorias</option>
                      <option value="derrota">Derrotas</option>
                      <option value="empate">Empates</option>
                    </select>
                  </label>
                </div>
                <p v-if="paginaHistorialProgreso.total === 0" class="estado-vacio">
                  {{
                    estadisticasProgreso.totales === 0
                      ? 'Todavía no hay partidas terminadas para esta personalidad.'
                      : 'No hay partidas que coincidan con el filtro seleccionado.'
                  }}
                </p>
                <template v-else>
                  <ol class="historial-lista">
                    <li
                      v-for="item in paginaHistorialProgreso.registros"
                      :key="item.id"
                      class="historial-item"
                    >
                      <div class="historial-item-cabecera">
                        <strong :class="`historial-resultado--${item.resultado}`">
                          {{ etiquetaResultado(item.resultado) }}
                        </strong>
                        <span class="number">{{ fechaHistorial(item.fecha) }}</span>
                      </div>
                      <p class="historial-meta">
                        {{ NOMBRES_MODO[item.modo] }} · Nivel {{ nivelIa(item.nivel).nombre }} ·
                        {{ nombrePersonalidad(item.personaje) }}
                      </p>
                      <p class="historial-datos">
                        Duración:
                        {{
                          item.duracionMs > 0 ? formatearDuracionMs(item.duracionMs) : 'Sin cronometrar'
                        }}
                        · Jugadas: {{ item.movimientos }} · Fichas: negras {{ item.fichasNegras }},
                        blancas {{ item.fichasBlancas }}
                      </p>
                      <p class="historial-datos">
                        Ayudas: {{ item.ayudas.sugerencias }} sugerencias,
                        {{ item.ayudas.avisos }} avisos, {{ item.ayudas.deshaceres }} deshaceres
                      </p>
                      <p v-if="item.resultadoSerie" class="historial-datos">
                        Serie: {{ etiquetaResultadoSerie(item.resultadoSerie) }}
                      </p>
                    </li>
                  </ol>
                  <nav
                    v-if="paginaHistorialProgreso.totalPaginas > 1"
                    class="paginacion"
                    aria-label="Páginas del historial"
                  >
                    <button
                      type="button"
                      class="boton secundario"
                      :disabled="paginaHistorialProgreso.pagina <= 1"
                      @click="paginaHistorial = paginaHistorialProgreso.pagina - 1"
                    >
                      Anterior
                    </button>
                    <p class="number" aria-live="polite">
                      Página {{ paginaHistorialProgreso.pagina }} de
                      {{ paginaHistorialProgreso.totalPaginas }}
                    </p>
                    <button
                      type="button"
                      class="boton secundario"
                      :disabled="paginaHistorialProgreso.pagina >= paginaHistorialProgreso.totalPaginas"
                      @click="paginaHistorial = paginaHistorialProgreso.pagina + 1"
                    >
                      Siguiente
                    </button>
                  </nav>
                </template>
              </section>

              <section class="progreso-seccion" aria-labelledby="progreso-honores-title">
                <h3 id="progreso-honores-title" class="vitrina-titulo">
                  Honores de {{ nombrePersonalidad(personajeProgreso) }} · {{ honoresConseguidos }} de
                  8
                </h3>
                <p class="lesson-text">
                  Ocho tipos de condecoración compartidos por las personalidades. Cada uno se
                  desbloquea una vez por personalidad.
                </p>
                <ul class="vitrina" aria-label="Condecoraciones de la personalidad">
                  <li
                    v-for="logro in vitrinaProgreso"
                    :key="logro.id"
                    class="honor"
                    :class="
                      logro.conseguido ? 'honor--conseguido' : 'honor--bloqueado'
                    "
                  >
                    <img
                      class="honor-imagen"
                      :src="
                        condecoraciones[logro.conseguido ? 'conseguida' : 'bloqueada'][logro.id]
                      "
                      alt=""
                      aria-hidden="true"
                      width="800"
                      height="960"
                      loading="lazy"
                      decoding="async"
                    />
                    <div class="honor-cabecera">
                      <span class="honor-estado">
                        {{ logro.conseguido ? 'Conseguido' : 'Bloqueado' }}
                      </span>
                    </div>
                    <h4>{{ logro.nombre }}</h4>
                    <p>{{ logro.descripcion }}</p>
                    <div class="honor-avance">
                      <div
                        class="honor-barra"
                        role="progressbar"
                        :aria-label="`Avance de ${logro.nombre}`"
                        aria-valuemin="0"
                        :aria-valuemax="logro.avance.meta"
                        :aria-valuenow="logro.avance.actual"
                        :aria-valuetext="logro.avance.texto"
                      >
                        <span
                          class="honor-barra-relleno"
                          :style="{ width: anchoAvance(logro.avance) }"
                        ></span>
                      </div>
                      <p class="honor-texto-avance">{{ logro.avance.texto }}</p>
                    </div>
                  </li>
                </ul>
              </section>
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
              <section class="config-elenco" aria-labelledby="titulo-elenco-config">
                <h3 id="titulo-elenco-config" class="vitrina-titulo">
                  Personalidad y adversario
                </h3>
                <p class="lesson-text">
                  Elige una personalidad o un adversario desde su ficha y confirma la elección; se
                  guarda en este navegador. La personalidad no altera las reglas ni la dificultad, y
                  el adversario corresponde al nivel del rival.
                </p>
                <div class="rejilla-protagonistas">
                  <PanelElenco
                    grupo="personalidades"
                    :seleccion="personaje"
                    @abrir="abrirFicha($event, true)"
                  />
                  <PanelElenco
                    grupo="adversarios"
                    :seleccion="adversarioParaNivel(nivel)"
                    @abrir="abrirFicha($event, true)"
                  />
                </div>
              </section>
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

    <div v-if="!lessonOpen" :inert="modalAbierto ? true : undefined">
      <PieFirenze />
    </div>

    <FichaPersonaje
      v-if="fichaAbierta"
      :ficha="fichaAbierta"
      :puede-elegir="fichaPuedeElegir"
      @cerrar="cerrarFicha"
      @navegar="navegarFicha"
      @elegir="elegirFicha"
    />

    <DialogoDesbloqueo
      v-if="desbloqueoActual"
      :logro="desbloqueoActual"
      :imagen="condecoraciones.conseguida[desbloqueoActual.id]"
      :restantes="restantesDesbloqueos"
      @cerrar="cerrarDesbloqueo"
    />
  </div>
</template>
