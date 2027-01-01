<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import Board from './Board.vue';
import DialogoConfirmacion from './DialogoConfirmacion.vue';
import DialogoDesbloqueo from './DialogoDesbloqueo.vue';
import DialogoResultado from './DialogoResultado.vue';
import EsquinasPanel from './EsquinasPanel.vue';
import FichaPersonaje from './FichaPersonaje.vue';
import FiligranaCentral from './FiligranaCentral.vue';
import Lesson from './Lesson.vue';
import PanelDuelo from './PanelDuelo.vue';
import PanelElenco from './PanelElenco.vue';
import PieFirenze from './PieFirenze.vue';
import PreparacionPartida from './PreparacionPartida.vue';
import SeparadorOrnamental from './SeparadorOrnamental.vue';
import VitrinaHonores from './VitrinaHonores.vue';
import { MODALIDADES, NOMBRES_MODO } from './modalidades.ts';
import { avisoDePosicion } from './ayudas.ts';
import { portadasTratados } from './academiaArte.ts';
import type { IdTratado } from './academiaArte.ts';
import { TRATADOS } from '../academia/tratados.ts';
import { ESCENAS, VISTA_ESCENA } from './escenas.ts';
import type { Vista } from './escenas.ts';
import { aplicarApariencia, siguienteApariencia } from './apariencia.ts';
import { crearAlmacenNavegador } from './almacenNavegador.ts';
import { recursosMateriales } from './materiales.ts';
import { recursosOrnamentos } from './ornamentos.ts';
import { crearReproductorSonido } from './sonido.ts';
import type { EventoSonido } from './sonido.ts';
import { ICONO_APARIENCIA, recursosIconos } from './iconos.ts';
import type { ClaveIcono } from './iconos.ts';
import { recursosCondecoraciones } from './condecoraciones.ts';
import {
  ADVERSARIOS,
  PERSONALIDADES,
  adversarioParaNivel,
  esPersonalidad,
  figuraElenco,
  normalizarPersonalidad,
  recursosElenco,
} from './elenco.ts';
import type { Personalidad } from './elenco.ts';
import { fichaDeNivel, fichaDePersonalidad } from './fichas.ts';
import type { FichaReferencia } from './fichas.ts';
import {
  partidaInicialDeSerie,
  resolverInicioSesion,
  avanzarMaquina,
  crearPartidaDeRonda,
  crearPartidaNueva,
} from './dueloSesion.ts';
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
  MODOS_JUEGO,
  aplicarJugadaHumana,
  deshacerJugada,
  partidaTerminada,
  puedeDeshacer,
  puntuacion,
  registrarAviso,
  registrarSugerencia,
  resultadoParaHumano,
  turnoHumano,
  turnoMaquina,
} from '../dominio/partida.ts';
import type { ColorElegido, ModoJuego, Partida, Resultado } from '../dominio/partida.ts';
import { resultadoSerie, serieTerminada } from '../dominio/serie.ts';
import type { Serie } from '../dominio/serie.ts';
import { nivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { crearGestorIa } from '../ia/gestor.ts';
import type { GestorIa } from '../ia/gestor.ts';
import { applyMove, initialPosition, squareName } from '../motor/reversi.ts';
import type { Color, Position, Square } from '../motor/reversi.ts';
import { cargarPreferencias, guardarPreferencias } from '../persistencia/preferencias.ts';
import type { Apariencia, AyudasPreferencias, Preferencias } from '../persistencia/preferencias.ts';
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
const elenco = recursosElenco(import.meta.env.BASE_URL);
const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
const estiloRecursos: Record<string, string> = {
  '--art-barra-turno': `url("${recursos.barraTurno}")`,
  '--art-barra-marcador': `url("${recursos.barraMarcador}")`,
  '--art-textura-nogal': `url("${recursos.texturaNogal}")`,
  '--art-textura-marmol': `url("${recursos.texturaMarmol}")`,
  '--art-textura-cuero': `url("${recursos.texturaCuero}")`,
  '--art-cuero-tenido': `url("${recursos.texturaCueroTenido}")`,
  '--art-manuscrito': `url("${recursos.manuscritoBase}")`,
  '--art-esquina': `url("${ornamentos.esquina}")`,
};

function estiloEscena(vista: Vista): Record<string, string> {
  const escena = ESCENAS[VISTA_ESCENA[vista]];
  return {
    '--escena-dia': `url("${rutaArte(escena.dia)}")`,
    '--escena-noche': `url("${rutaArte(escena.noche)}")`,
  };
}

const MODOS_PORTADA = MODALIDADES;

const INDICADORES_PORTADA = [
  { clave: 'personalidades', valor: PERSONALIDADES.length, etiqueta: 'Personalidades' },
  { clave: 'adversarios', valor: ADVERSARIOS.length, etiqueta: 'Adversarios' },
  { clave: 'modos', valor: MODOS_JUEGO.length, etiqueta: 'Modos' },
  { clave: 'tratados', valor: TRATADOS.length, etiqueta: 'Tratados' },
  { clave: 'condecoraciones', valor: LOGROS.length, etiqueta: 'Condecoraciones' },
] as const;

const tratadosPortada = portadasTratados(import.meta.env.BASE_URL);

const ACENTOS_TRATADO: Readonly<Record<IdTratado, string>> = {
  encerrar: 'centro',
  esquinas: 'doble-amenaza',
  envenenadas: 'amenazas-superpuestas',
  movilidad: 'paridad',
  frontera: 'defensa',
  paridad: 'iniciativa',
  tempo: 'finales',
  apertura: 'analisis',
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
migrarLegado(almacen);
const historial = ref<readonly RegistroPartida[]>(cargarHistorial(almacen));
const logros = ref<LogrosPersonaje>(cargarLogros(almacen));
const preferenciasIniciales = cargarPreferencias(almacen);
const apariencia = ref<Apariencia>(preferenciasIniciales.apariencia);
const sonido = ref(preferenciasIniciales.sonido);
const personaje = ref<Personalidad>(normalizarPersonalidad(preferenciasIniciales.personaje));
const nivel = ref<NivelIa>(preferenciasIniciales.nivel);
const modo = ref<ModoJuego>(preferenciasIniciales.modo);
const color = ref<ColorElegido>(preferenciasIniciales.color);
const ayudas = ref<AyudasPreferencias>(preferenciasIniciales.ayudas);
aplicarApariencia(apariencia.value, typeof document !== 'undefined' ? document.documentElement : null);
const preferenciasActuales = computed<Preferencias>(() => ({
  apariencia: apariencia.value,
  sonido: sonido.value,
  nivel: nivel.value,
  modo: modo.value,
  color: color.value,
  ayudas: ayudas.value,
  personaje: personaje.value,
}));
const reproductor = crearReproductorSonido({ activo: () => sonido.value });
function reproducir(evento: EventoSonido): void {
  reproductor.reproducir(evento);
}
let secuenciaId = 0;
function nuevoIdPartida(): string {
  secuenciaId += 1;
  return `p-${Date.now().toString(36)}-${secuenciaId.toString(36)}`;
}

const instantaneaInicial = cargarInstantanea(almacen);
const noSobrescribir = instantaneaInicial.estado === 'incompatible';
const almacenNoDisponible = instantaneaInicial.estado === 'no-disponible';
const restaurada =
  instantaneaInicial.estado === 'restaurada'
    ? { partida: instantaneaInicial.partida, serie: instantaneaInicial.serie }
    : null;
const decisionInicial = resolverInicioSesion(
  restaurada,
  preferenciasIniciales,
  nuevoIdPartida,
);
const partidaInicial = decisionInicial.partida;
const serie = ref<Serie | null>(decisionInicial.serie);
const inicioSesion = ref<InicioPartidaSesion | null>(
  decisionInicial.reanudada ? null : registrarInicioPartida(partidaInicial),
);

const vista = ref<Vista>('inicio');
const partida = ref<Partida>(partidaInicial);
watch(preferenciasActuales, (actualizadas, anteriores) => {
  aplicarApariencia(actualizadas.apariencia, typeof document !== 'undefined' ? document.documentElement : null);
  guardarPreferencias(almacen, actualizadas);
  const cambioJuego =
    actualizadas.personaje !== anteriores.personaje ||
    actualizadas.nivel !== anteriores.nivel ||
    actualizadas.modo !== anteriores.modo ||
    actualizadas.color !== anteriores.color ||
    actualizadas.ayudas.sugerencias !== anteriores.ayudas.sugerencias ||
    actualizadas.ayudas.avisos !== anteriores.ayudas.avisos;
  if (!cambioJuego) return;
  // Una partida sin jugadas aún no está empezada: adopta la selección nueva.
  const sinEmpezar =
    partida.value.historial.length === 0 &&
    crearInstantanea(partida.value).posicionBase === undefined;
  if (sinEmpezar) {
    // El turno de la máquina en curso pertenece a la partida anterior: se cancela
    // para que su respuesta no sustituya a la nueva.
    cerrarGestor();
    const nueva = partidaInicialDeSerie(actualizadas, nuevoIdPartida());
    partida.value = nueva.partida;
    serie.value = nueva.serie;
    inicioSesion.value = registrarInicioPartida(nueva.partida);
    persistirPartida(nueva.partida);
  }
});
const illegalNotice = ref<string | null>(null);
const avisoMaquina = ref<string | null>(null);
const pensando = ref(false);
const mensajeAyuda = ref<string | null>(null);
const sugerenciaCasilla = ref<Square | null>(null);
const sugerenciaPensando = ref(false);
let tokenSugerencia = 0;
const confirmacionNueva = ref(false);
const resultadoPendiente = ref(false);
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
// Mismo resplandor de honores recién conseguidos que Connect IV y Jade VI.
const DURACION_RESPLANDOR_MS = 1100;
// Misma celebración de victoria que Connect IV y Jade VI.
const DURACION_CELEBRACION_MS = 2400;
const celebracionVictoria = ref(false);
let temporizadorCelebracion: number | null = null;

function terminarCelebracion(): void {
  if (temporizadorCelebracion !== null) {
    window.clearTimeout(temporizadorCelebracion);
    temporizadorCelebracion = null;
  }
  celebracionVictoria.value = false;
}

function celebrarVictoria(): void {
  terminarCelebracion();
  celebracionVictoria.value = true;
  temporizadorCelebracion = window.setTimeout(() => {
    temporizadorCelebracion = null;
    celebracionVictoria.value = false;
  }, DURACION_CELEBRACION_MS);
}

const particulasVictoria = computed<readonly Record<string, string>[]>(() =>
  Array.from({ length: 14 }, (_, indice) => ({
    '--p-x': `${6 + ((indice * 37 + 11) % 88)}%`,
    '--p-y': `${18 + ((indice * 29 + 7) % 72)}%`,
    '--p-tam': `${2 + (indice % 4)}px`,
    '--p-dx': `${((indice * 17) % 17) - 8}px`,
    '--p-dy': `${-(46 + ((indice * 23) % 42))}px`,
    '--p-retardo': `${(indice * 71) % 360}ms`,
    '--p-dur': `${1400 + ((indice * 137) % 401)}ms`,
  })),
);
const logrosResaltados = ref<readonly IdLogro[]>([]);
let resplandorPendiente: readonly IdLogro[] = [];
let temporizadorResplandor: number | null = null;

function cancelarResplandor(): void {
  if (temporizadorResplandor !== null) {
    window.clearTimeout(temporizadorResplandor);
    temporizadorResplandor = null;
  }
  logrosResaltados.value = Object.freeze([]);
  resplandorPendiente = Object.freeze([]);
}

function dispararResplandor(): void {
  if (vista.value !== 'jugar' || modalAbierto.value || resplandorPendiente.length === 0) return;
  logrosResaltados.value = resplandorPendiente;
  resplandorPendiente = Object.freeze([]);
  if (temporizadorResplandor !== null) window.clearTimeout(temporizadorResplandor);
  temporizadorResplandor = window.setTimeout(() => {
    temporizadorResplandor = null;
    logrosResaltados.value = Object.freeze([]);
  }, DURACION_RESPLANDOR_MS);
}
const desbloqueoActual = computed(() => {
  const id = colaDesbloqueos.value[0];
  if (id === undefined) return null;
  return LOGROS.find((logro) => logro.id === id) ?? null;
});
const restantesDesbloqueos = computed(() => Math.max(0, colaDesbloqueos.value.length - 1));
const resultadoAbierto = computed(
  () =>
    resultadoPendiente.value &&
    resultadoHumano.value !== null &&
    desbloqueoActual.value === null &&
    !confirmacionNueva.value &&
    fichaAbierta.value === null,
);
const modalAbierto = computed(
  () =>
    fichaAbierta.value !== null ||
    desbloqueoActual.value !== null ||
    confirmacionNueva.value ||
    resultadoAbierto.value,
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
const ultimaJugada = computed(() => partida.value.historial.at(-1) ?? null);
const casillaUltima = computed<Square | null>(() => ultimaJugada.value?.casilla ?? null);
const casillasVolteadas = computed<readonly Square[]>(() => ultimaJugada.value?.flips ?? []);
const puedeDeshacerVista = computed(() => puedeDeshacer(partida.value));
const hayPartidaEnCurso = computed(
  () => partida.value.historial.length > 0 && !partidaTerminada(partida.value),
);
const sugerirDisponible = computed(
  () => puedeJugar.value && !sugerenciaPensando.value && preferenciasActuales.value.ayudas.sugerencias,
);
const avisoDisponible = computed(
  () => puedeJugar.value && preferenciasActuales.value.ayudas.avisos,
);
const serieAbierta = computed(() => serie.value !== null && !serieTerminada(serie.value));
const rondaSerieMostrada = computed(() => {
  const actual = serie.value;
  if (actual === null) return 1;
  const jugadasSerie = actual.victorias + actual.derrotas + actual.empates;
  return Math.min(3, jugadasSerie + (serieTerminada(actual) ? 0 : 1));
});
function textoResultadoSerie(actual: Serie): string {
  const resultado = resultadoSerie(actual);
  if (resultado === null) return '';
  const titulo =
    resultado === 'ganada'
      ? 'Serie ganada'
      : resultado === 'perdida'
        ? 'Serie perdida'
        : 'Serie empatada';
  return `${titulo}: ${actual.victorias} ${actual.victorias === 1 ? 'victoria' : 'victorias'}, ${actual.derrotas} ${actual.derrotas === 1 ? 'derrota' : 'derrotas'}, ${actual.empates} ${actual.empates === 1 ? 'empate' : 'empates'}.`;
}
const textoSerieTerminadaVista = computed(() => {
  const actual = serie.value;
  if (actual === null || !serieTerminada(actual)) return '';
  return textoResultadoSerie(actual);
});
const textoAreaAyuda = computed(() => {
  if (sugerenciaPensando.value) return 'Calculando jugada…';
  return mensajeAyuda.value ?? '';
});
const motivoResultado = computed(() =>
  partida.value.posicion.board.every((celda) => celda !== null)
    ? 'Tablero completo.'
    : 'Ninguno de los bandos tiene jugada legal.',
);
const clasesEstadoTurno = computed<Record<string, boolean>>(() => ({
  'turno-adversario': resultadoHumano.value === null && !turnoHumano(partida.value),
  'resultado-victoria': resultadoHumano.value === 'victoria',
  'resultado-derrota': resultadoHumano.value === 'derrota',
  'resultado-empate': resultadoHumano.value === 'empate',
}));
const metaDuelo = computed(() => {
  const nivelActual = nivelIa(partida.value.nivel);
  const adversario = figuraElenco(adversarioParaNivel(partida.value.nivel)).nombre;
  return `Modalidad: ${NOMBRES_MODO[partida.value.modo]} · Rival: ${nivelActual.nombre} · ${adversario} · Juegas ${nombreColorHumano.value}`;
});
const etiquetaAdversario = computed(
  () => figuraElenco(adversarioParaNivel(partida.value.nivel)).nombre,
);
const tituloAdversario = computed(() => nivelIa(partida.value.nivel).nombre);
const descripcionAdversario = computed(() => nivelIa(partida.value.nivel).descripcion);
const personaDePartida = computed(() =>
  figuraElenco(normalizarPersonalidad(partida.value.personaje)),
);
const descripcionPersona = computed(() => personaDePartida.value.perfil);
// Reloj de la partida como en Connect IV: m:ss desde que empezó en esta sesión.
const reloj = ref(Date.now());
let intervaloReloj: number | null = null;

function iniciarReloj(): void {
  detenerReloj();
  reloj.value = Date.now();
  intervaloReloj = window.setInterval(() => {
    reloj.value = Date.now();
  }, 1000);
}

function detenerReloj(): void {
  if (intervaloReloj !== null) {
    window.clearInterval(intervaloReloj);
    intervaloReloj = null;
  }
}

function formatearReloj(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutos = Math.floor(total / 60);
  const segundos = total % 60;
  return `${minutos}:${String(segundos).padStart(2, '0')}`;
}

const tiempoJugador = computed(() =>
  formatearReloj(duracionPartida(inicioSesion.value, partida.value, reloj.value)),
);
const movimientosJugador = computed(() => partida.value.historial.length);
const mejorRachaJugador = computed(
  () =>
    estadisticasDePersonaje(
      historial.value,
      normalizarPersonalidad(partida.value.personaje),
      new Date(),
    ).mejorRacha,
);
const datosJugador = computed<readonly { readonly etiqueta: string; readonly valor: string | number }[]>(
  () => [
    { etiqueta: 'Tiempo', valor: tiempoJugador.value },
    { etiqueta: 'Movimientos', valor: movimientosJugador.value },
    { etiqueta: 'Mejor racha', valor: mejorRachaJugador.value },
  ],
);
const textoPiezasHumano = computed(() =>
  colorHumano.value === 'black' ? 'Fichas de nogal' : 'Fichas de marfil',
);
const textoPiezasMaquina = computed(() =>
  colorMaquina.value === 'black' ? 'Fichas de nogal' : 'Fichas de marfil',
);
const adversarioActivo = computed(() => adversarioParaNivel(nivel.value));
const medallonPersonajeActivo = computed(() => elenco.medallon[personaje.value]);
const medallonAdversarioActivo = computed(() => elenco.medallon[adversarioActivo.value]);
const nombreAdversarioActivo = computed(() => figuraElenco(adversarioActivo.value).nombre);
const puedeContinuarPartida = computed(
  () =>
    !partidaTerminada(partida.value) &&
    (partida.value.historial.length > 0 || (serie.value !== null && serie.value.ronda > 1)),
);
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
const vitrinaActiva = computed(() =>
  vitrinaLogros(logros.value, personaje.value, historial.value),
);
const honoresActivosConseguidos = computed(
  () => vitrinaActiva.value.filter((logro) => logro.conseguido).length,
);
const honoresProgresoConseguidos = computed(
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
  if (resultado !== null) return `${etiquetaResultado(resultado)}.`;
  if (turnoHumano(partida.value)) return `Juegas ${nombreColorHumano.value}.`;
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

function persistirPartida(actual: Partida, serieActual: Serie | null = serie.value): void {
  if (noSobrescribir || almacenNoDisponible) return;
  if (guardarInstantanea(almacen, actual, serieActual)) {
    saveNotice.value = null;
  } else {
    saveNotice.value = 'No se pudo guardar la partida en este navegador.';
  }
}

function invalidarSugerencia(): void {
  tokenSugerencia += 1;
  sugerenciaPensando.value = false;
}

function limpiarMensajesDuelo(): void {
  invalidarSugerencia();
  illegalNotice.value = null;
  avisoMaquina.value = null;
  mensajeAyuda.value = null;
  sugerenciaCasilla.value = null;
}

function obtenerGestor(): GestorIa {
  if (gestorIa === null) gestorIa = crearGestorIa();
  return gestorIa;
}

function cerrarGestor(): void {
  tokenTurno += 1;
  invalidarSugerencia();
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
    illegalNotice.value = `La partida ha terminado. Pulsa «${serieAbierta.value ? 'Siguiente ronda' : 'Jugar de nuevo'}» para continuar.`;
    return;
  }
  if (!puedeJugar.value) return;
  const resultado = aplicarJugadaHumana(partida.value, square);
  if (!resultado.ok) {
    illegalNotice.value = `Jugada no legal en ${square}.`;
    return;
  }
  invalidarSugerencia();
  partida.value = resultado.partida;
  illegalNotice.value = null;
  avisoMaquina.value = null;
  mensajeAyuda.value = null;
  sugerenciaCasilla.value = null;
  reproducir('jugada');
  persistirPartida(resultado.partida);
  if (turnoMaquina(resultado.partida) && !partidaTerminada(resultado.partida)) {
    iniciarTurnoMaquina();
  }
}

async function restart(): Promise<void> {
  cerrarGestor();
  limpiarMensajesDuelo();
  cancelarResplandor();
  terminarCelebracion();
  resultadoPendiente.value = false;
  confirmacionNueva.value = false;
  const nueva = partidaInicialDeSerie(preferenciasActuales.value, nuevoIdPartida());
  partida.value = nueva.partida;
  serie.value = nueva.serie;
  inicioSesion.value = registrarInicioPartida(nueva.partida);
  persistirPartida(nueva.partida, nueva.serie);
  await nextTick();
  boardRef.value?.focusCell(0);
  iniciarReloj();
  iniciarTurnoMaquina();
}

async function siguienteRonda(): Promise<void> {
  const serieActual = serie.value;
  if (serieActual === null || serieTerminada(serieActual)) {
    await restart();
    return;
  }
  cerrarGestor();
  limpiarMensajesDuelo();
  resultadoPendiente.value = false;
  confirmacionNueva.value = false;
  const nueva = crearPartidaDeRonda(partida.value, serieActual.ronda);
  partida.value = nueva;
  inicioSesion.value = registrarInicioPartida(nueva);
  persistirPartida(nueva, serieActual);
  await nextTick();
  boardRef.value?.focusCell(0);
  iniciarReloj();
  iniciarTurnoMaquina();
}

function solicitarNuevaPartida(): void {
  if (hayPartidaEnCurso.value) {
    confirmacionNueva.value = true;
    return;
  }
  void restart();
}

async function confirmarNuevaPartida(): Promise<void> {
  confirmacionNueva.value = false;
  irA('jugar');
  await restart();
}

function cancelarNuevaPartida(): void {
  confirmacionNueva.value = false;
}

async function empezarPartida(): Promise<void> {
  if (hayPartidaEnCurso.value) {
    confirmacionNueva.value = true;
    return;
  }
  irA('jugar');
  await restart();
}

async function pedirSugerencia(): Promise<void> {
  if (!sugerirDisponible.value) return;
  const actual = partida.value;
  const token = ++tokenSugerencia;
  sugerenciaPensando.value = true;
  sugerenciaCasilla.value = null;
  mensajeAyuda.value = null;
  const respuesta = await obtenerGestor().solicitarJugada(actual.posicion, actual.nivel);
  if (token !== tokenSugerencia || partida.value !== actual) return;
  sugerenciaPensando.value = false;
  if (respuesta === null) {
    mensajeAyuda.value = 'No se pudo calcular una sugerencia.';
    return;
  }
  partida.value = registrarSugerencia(actual);
  sugerenciaCasilla.value = respuesta.jugada;
  mensajeAyuda.value = `Jugada sugerida: ${respuesta.jugada}.`;
  reproducir('sugerencia');
}

function pedirAviso(): void {
  if (!avisoDisponible.value) return;
  const actual = partida.value;
  const aviso = avisoDePosicion(actual);
  invalidarSugerencia();
  sugerenciaCasilla.value = null;
  if (aviso === null) {
    mensajeAyuda.value = 'No hay avisos para esta posición.';
    return;
  }
  partida.value = registrarAviso(actual);
  mensajeAyuda.value = aviso.mensaje;
  reproducir('aviso');
}

async function deshacerJugadaHumana(): Promise<void> {
  if (partida.value.modo !== 'entrenamiento' || !puedeDeshacerVista.value) return;
  cerrarGestor();
  const revertida = deshacerJugada(partida.value);
  if (revertida === null) return;
  limpiarMensajesDuelo();
  resultadoPendiente.value = false;
  partida.value = revertida;
  reproducir('deshacer');
  persistirPartida(revertida);
  await nextTick();
  boardRef.value?.focusCell(0);
}

function abandonarPartida(): void {
  cerrarGestor();
  limpiarMensajesDuelo();
  cancelarResplandor();
  terminarCelebracion();
  detenerReloj();
  resultadoPendiente.value = false;
  confirmacionNueva.value = false;
  irA('inicio');
}

function cerrarResultado(): void {
  resultadoPendiente.value = false;
}

async function accionResultado(): Promise<void> {
  resultadoPendiente.value = false;
  if (serieAbierta.value) {
    await siguienteRonda();
    return;
  }
  await restart();
}

function cambiarPreferencias(cambio: Partial<Preferencias>): void {
  if (cambio.apariencia !== undefined) apariencia.value = cambio.apariencia;
  if (cambio.sonido !== undefined) sonido.value = cambio.sonido;
  if (cambio.nivel !== undefined) nivel.value = cambio.nivel;
  if (cambio.modo !== undefined) modo.value = cambio.modo;
  if (cambio.color !== undefined) color.value = cambio.color;
  if (cambio.ayudas !== undefined) ayudas.value = cambio.ayudas;
  if (cambio.personaje !== undefined) {
    personaje.value = normalizarPersonalidad(cambio.personaje);
  }
}

const partidasCerradas = new Set<string>();

function cerrarPartidaTerminada(actual: Partida): void {
  if (!partidaTerminada(actual)) return;
  if (partidasCerradas.has(actual.id)) return;
  partidasCerradas.add(actual.id);
  const cierre = registrarFinDePartida(almacen, actual, {
    duracionMs: duracionPartida(inicioSesion.value, actual),
    serie: serie.value,
  });
  if (cierre.estado === 'registrada' || cierre.estado === 'duplicada') {
    serie.value = cierre.serie;
    historial.value = cargarHistorial(almacen);
    logros.value = cargarLogros(almacen);
    persistirPartida(actual, cierre.serie);
  } else if (cierre.estado === 'no-guardada') {
    serie.value = cierre.serie;
  }
  if (cierre.estado === 'registrada' && cierre.desbloqueos.length > 0) {
    colaDesbloqueos.value = Object.freeze([...colaDesbloqueos.value, ...cierre.desbloqueos]);
    resplandorPendiente = Object.freeze([...cierre.desbloqueos]);
  }
}

function cerrarDesbloqueo(): void {
  if (colaDesbloqueos.value.length === 0) return;
  colaDesbloqueos.value = Object.freeze(colaDesbloqueos.value.slice(1));
}

watch(
  resultadoHumano,
  (resultado) => {
    if (resultado !== null) {
      cerrarPartidaTerminada(partida.value);
      resultadoPendiente.value = true;
    } else {
      resultadoPendiente.value = false;
    }
  },
  { immediate: true },
);

watch(resultadoHumano, (resultado) => {
  if (resultado === null) {
    terminarCelebracion();
    return;
  }
  reproducir(resultado);
  if (resultado === 'victoria') celebrarVictoria();
  else terminarCelebracion();
});

watch(desbloqueoActual, (logro) => {
  if (logro !== null) reproducir('desbloqueo');
});

watch(modalAbierto, (abierto) => {
  if (!abierto) dispararResplandor();
});

watch(vista, (nueva) => {
  if (nueva === 'jugar') {
    iniciarTurnoMaquina();
    dispararResplandor();
  } else {
    cancelarResplandor();
  }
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
  cancelarResplandor();
  terminarCelebracion();
  detenerReloj();
});

// El reloj corre solo mientras hay un duelo en curso a la vista (como Connect IV).
watch([vista, resultadoHumano], ([vistaActual, resultado]) => {
  if (vistaActual === 'jugar' && resultado === null) iniciarReloj();
  else detenerReloj();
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
                <div class="hero-duelo" aria-hidden="true">
                  <figure class="hero-jugador">
                    <img
                      class="hero-medallon"
                      :src="medallonPersonajeActivo"
                      alt=""
                      width="448"
                      height="448"
                    />
                    <figcaption>{{ nombrePersonalidad(personaje) }}</figcaption>
                  </figure>
                  <span class="versus">vs</span>
                  <figure class="hero-jugador">
                    <img
                      class="hero-medallon"
                      :src="medallonAdversarioActivo"
                      alt=""
                      width="448"
                      height="448"
                    />
                    <figcaption>{{ nombreAdversarioActivo }}</figcaption>
                  </figure>
                </div>
                <ul class="hero-indicadores" aria-label="La colección en cifras">
                  <li
                    v-for="indicador in INDICADORES_PORTADA"
                    :key="indicador.clave"
                    class="hero-indicador"
                  >
                    <span class="hero-indicador-cifra">{{ indicador.valor }}</span>
                    <span class="hero-indicador-etiqueta">{{ indicador.etiqueta }}</span>
                  </li>
                </ul>
                <div class="hero-acciones">
                  <button type="button" class="boton primario restart" @click="irA('jugar')">
                    <img class="boton-icono" :src="iconos.jugar" alt="" aria-hidden="true" />
                    <span>Jugar ahora</span>
                  </button>
                  <button type="button" class="boton secundario" @click="irA('configuracion')">
                    <img class="boton-icono" :src="iconos.configuracion" alt="" aria-hidden="true" />
                    <span>Configurar partida</span>
                  </button>
                  <button type="button" class="boton secundario" @click="irA('academia')">
                    <img class="boton-icono" :src="iconos.academia" alt="" aria-hidden="true" />
                    <span>Entrar en la Academia.</span>
                  </button>
                </div>
                <button
                  v-if="puedeContinuarPartida"
                  type="button"
                  class="continuar"
                  @click="irA('jugar')"
                >
                  <span class="continuar-titulo">Continuar partida</span>
                  <span class="continuar-detalle">{{ metaDuelo }}</span>
                  <img
                    class="boton-icono"
                    :src="iconos.continuar"
                    alt=""
                    aria-hidden="true"
                    width="256"
                    height="256"
                  />
                </button>
              </div>
            </div>
          </div>

          <div class="inicio-cuerpo">
            <section class="inicio-seccion inicio-modos" aria-labelledby="titulo-modos">
              <h2 id="titulo-modos" class="titulo-seccion">Elige cómo jugar</h2>
              <ul class="rejilla-modos">
                <li v-for="modo in MODOS_PORTADA" :key="modo.id" class="tarjeta modo">
                  <span class="modo-cabecera">
                    <span class="modo-emblema" aria-hidden="true">
                      <img
                        class="boton-icono"
                        :src="iconos[modo.icono]"
                        alt=""
                        width="256"
                        height="256"
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span class="modo-nombre">{{ NOMBRES_MODO[modo.id] }}</span>
                  </span>
                  <span class="modo-descripcion">{{ modo.descripcion }}</span>
                </li>
              </ul>
            </section>

            <section
              class="inicio-seccion inicio-presentacion"
              aria-labelledby="titulo-presentacion"
            >
              <h2 id="titulo-presentacion" class="titulo-seccion">El tablero</h2>
              <div class="inicio-previa panel pergamino">
                <EsquinasPanel />
                <div class="inicio-previa-texto">
                  <p class="etiqueta">La mesa en juego</p>
                  <h3>Así se juega una partida.</h3>
                  <p>
                    En cada turno colocas una ficha, capturas las del rival al flanquearlas y
                    cambias el equilibrio del tablero. La partida termina cuando no quedan
                    movimientos, y vence quien controle más casillas.
                  </p>
                  <section class="como-jugar" aria-labelledby="titulo-como-jugar">
                    <h4 id="titulo-como-jugar" class="como-jugar-titulo">Cómo se juega</h4>
                    <ol>
                      <li>
                        Coloca una ficha en una casilla vacía para encerrar en línea una o más
                        fichas rivales entre la nueva y otra ficha propia.
                      </li>
                      <li>
                        Las fichas encerradas en cualquier dirección se voltean y pasan a ser
                        tuyas.
                      </li>
                      <li>
                        Si un bando no tiene jugada legal, pasa el turno; la partida termina cuando
                        ninguno puede jugar y gana quien tenga más fichas.
                      </li>
                    </ol>
                  </section>
                </div>
                <div class="hero-tablero tablero-previa">
                  <Board
                    :position="posicionPresentacion"
                    :recursos="recursos"
                    :interactive="false"
                    :show-legal="false"
                    :muestra="true"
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

            <section
              class="inicio-seccion inicio-academia-seccion"
              aria-labelledby="titulo-inicio-academia"
            >
              <div class="inicio-academia">
                <div class="inicio-academia-texto">
                  <p class="inicio-academia-etiqueta">Academia de Estrategia</p>
                  <h2 id="titulo-inicio-academia">El conocimiento es tu ventaja.</h2>
                  <SeparadorOrnamental class="inicio-academia-separador" />
                  <p class="inicio-academia-desc">
                    Descubre los principios fundamentales de la estrategia mediante ocho tratados,
                    demostraciones interactivas y ejercicios prácticos.
                  </p>
                  <button type="button" class="boton primario" @click="irA('academia')">
                    <img class="boton-icono" :src="iconos.academia" alt="" aria-hidden="true" />
                    <span>Entrar en la Academia.</span>
                  </button>
                </div>
                <!-- fz-16 abrirá el tratado concreto; hasta entonces el botón navega al índice. -->
                <ul class="inicio-tratados" aria-label="Academia de Estrategia">
                  <li
                    v-for="tratado in tratadosPortada"
                    :key="tratado.id"
                    class="inicio-tratado"
                    :class="`inicio-tratado-${ACENTOS_TRATADO[tratado.id]}`"
                  >
                    <figure class="inicio-tratado-figura">
                      <button
                        type="button"
                        class="inicio-tratado-boton"
                        :aria-label="`Abrir el tratado ${tratado.numeroRomano}: ${tratado.titulo}`"
                        @click="irA('academia')"
                      >
                        <span class="inicio-tratado-portada">
                          <img
                            :src="tratado.portada"
                            alt=""
                            width="600"
                            height="800"
                            loading="lazy"
                            decoding="async"
                            draggable="false"
                          />
                        </span>
                        <span class="inicio-tratado-cartela">
                          <span class="inicio-tratado-numero">{{ tratado.numeroRomano }}</span>
                          <span class="inicio-tratado-titulo">{{ tratado.titulo }}</span>
                        </span>
                      </button>
                    </figure>
                  </li>
                </ul>
              </div>
            </section>

            <section class="inicio-seccion inicio-honores" aria-label="La vitrina de honores.">
              <VitrinaHonores
                class="vitrina-inicio"
                :logros="vitrinaActiva"
                :desbloqueados="honoresActivosConseguidos"
                titulo="La vitrina de honores."
                :subtitulo="`Cada victoria de ${nombrePersonalidad(personaje)} escribe una página de tu historia.`"
              >
                <template #pie>
                  <div class="inicio-honores-pie">
                    <p class="inicio-honores-contador">
                      {{ nombrePersonalidad(personaje) }}: {{ honoresActivosConseguidos }} de
                      {{ vitrinaActiva.length }} condecoraciones conseguidas.
                    </p>
                    <button
                      type="button"
                      class="boton secundario"
                      @click="irA('progreso')"
                    >
                      <img
                        class="boton-icono"
                        :src="iconos.progreso"
                        alt=""
                        aria-hidden="true"
                      />
                      <span>Consultar mi progreso.</span>
                    </button>
                  </div>
                </template>
              </VitrinaHonores>
            </section>
          </div>
        </section>

        <section
          v-if="vista === 'jugar'"
          class="vista vista--jugar"
          aria-labelledby="jugar-title"
          :style="estiloEscena('jugar')"
        >
          <div class="escena escena-jugar">
            <div class="arena" :inert="modalAbierto ? true : undefined">
              <header class="juego-cabecera">
                <div class="juego-titulo-bloque">
                  <h2 id="jugar-title" class="juego-titulo">El duelo</h2>
                </div>
                <div class="juego-datos">
                  <span class="chip">{{ NOMBRES_MODO[partida.modo] }}</span>
                  <span class="chip nivel-chip">{{ nivelIa(partida.nivel).nombre }}</span>
                  <span class="chip">Juegas {{ nombreColorHumano }}</span>
                  <span v-if="serie" class="chip serie">
                    Ronda {{ rondaSerieMostrada }} de 3 · Tú {{ serie.victorias }} ·
                    {{ serie.derrotas }} Rival
                  </span>
                </div>
                <button
                  type="button"
                  class="boton-icono destructivo cabecera-salir"
                  aria-label="Salir al inicio"
                  title="Salir al inicio"
                  @click="abandonarPartida"
                >
                  <img
                    class="boton-icono"
                    :src="iconos.cerrar"
                    alt=""
                    aria-hidden="true"
                    width="24"
                    height="24"
                  />
                </button>
              </header>

              <div class="arena-disposicion">
                <PanelDuelo
                  class="arena-panel-humano"
                  :ficha="fichaPersonalidadPartida"
                  etiqueta="El desafiante"
                  :descripcion="descripcionPersona"
                  :pieza="colorHumano"
                  :texto-piezas="textoPiezasHumano"
                  :datos="datosJugador"
                  @abrir="abrirFicha($event, false)"
                />

                <div class="mesa-juego">
                  <div
                    class="estado-turno"
                    :class="clasesEstadoTurno"
                    role="status"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    <div class="estado-turno-zona estado-turno-negras">
                      <img
                        class="estado-turno-ficha"
                        :src="recursos.fichaOscura"
                        alt=""
                        aria-hidden="true"
                        width="256"
                        height="256"
                      />
                      <span class="estado-turno-marcador">
                        <span class="estado-turno-etiqueta">Negras</span>
                        <span class="estado-turno-valor">{{ marcador.black }}</span>
                      </span>
                    </div>
                    <div class="estado-turno-centro">
                      <span class="estado-punto" aria-hidden="true" />
                      <div class="estado-turno-estado">
                        <span class="estado-turno-rol">{{
                          resultadoHumano !== null
                            ? 'Resultado'
                            : turnoHumano(partida)
                              ? 'Tu turno'
                              : 'Turno rival'
                        }}</span>
                        <span class="estado-turno-texto">
                          <img
                            v-if="iconoResultado"
                            class="boton-icono estado-icono"
                            :src="iconos[iconoResultado]"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>{{ statusText }}</span>
                        </span>
                      </div>
                      <span v-if="pensando" class="chip calculando">Pensando…</span>
                    </div>
                    <div class="estado-turno-zona estado-turno-blancas">
                      <span class="estado-turno-marcador">
                        <span class="estado-turno-etiqueta">Blancas</span>
                        <span class="estado-turno-valor">{{ marcador.white }}</span>
                      </span>
                      <img
                        class="estado-turno-ficha"
                        :src="recursos.fichaClara"
                        alt=""
                        aria-hidden="true"
                        width="256"
                        height="256"
                      />
                    </div>
                  </div>
                  <div class="mesa-tablero">
                    <Board
                      ref="boardRef"
                      :position="partida.posicion"
                      :recursos="recursos"
                      :interactive="puedeJugar"
                      :label="labelTablero"
                      :ultima="casillaUltima"
                      :flipped="casillasVolteadas"
                      :sugerida="sugerenciaCasilla"
                      @select="playAt"
                    />
                    <div v-if="celebracionVictoria" class="celebracion-victoria" aria-hidden="true">
                      <p class="cartel-victoria">Victoria</p>
                      <i
                        v-for="(particula, indice) in particulasVictoria"
                        :key="indice"
                        class="particula"
                        :style="particula"
                      />
                    </div>
                  </div>
                </div>

                <div class="mesa-mensajes" role="status" aria-live="polite">
                  <p v-if="textoAreaAyuda" class="aviso aviso-sugerencia mensaje-ayuda">
                    <img
                      class="aviso-icono"
                      :src="iconos.sugerencia"
                      alt=""
                      aria-hidden="true"
                    />
                    <span>{{ textoAreaAyuda }}</span>
                  </p>
                  <div v-if="passMessages.length > 0" class="mesa-pases aviso">
                    <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                    <ul class="passes">
                      <li v-for="(message, index) in passMessages" :key="index">
                        {{ message }}
                      </li>
                    </ul>
                  </div>
                  <p v-if="illegalNotice" class="aviso aviso-amenaza" role="alert">
                    <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                    <span>{{ illegalNotice }}</span>
                  </p>
                  <p v-if="avisoMaquina" class="aviso aviso-amenaza" role="alert">
                    <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                    <span>{{ avisoMaquina }}</span>
                  </p>
                  <p v-if="saveNotice" class="aviso aviso-amenaza" role="alert">
                    <img class="aviso-icono" :src="iconos.aviso" alt="" aria-hidden="true" />
                    <span>{{ saveNotice }}</span>
                  </p>
                </div>

                <PanelDuelo
                  class="arena-panel-rival"
                  :ficha="fichaAdversarioPartida"
                  :etiqueta="etiquetaAdversario"
                  :titulo="tituloAdversario"
                  :descripcion="descripcionAdversario"
                  :pieza="colorMaquina"
                  :texto-piezas="textoPiezasMaquina"
                  @abrir="abrirFicha($event, false)"
                >
                  <template #acciones>
                    <section class="acciones-panel" aria-labelledby="titulo-acciones">
                      <h4 id="titulo-acciones" class="acciones-titulo">Acciones</h4>
                      <div class="juego-acciones">
                        <button
                          ref="jugarLessonButtonRef"
                          type="button"
                          class="boton secundario accion-ayuda"
                          @click="openLesson('jugar')"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.comoJugar"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Encerrar y voltear fichas</span>
                        </button>
                        <button
                          v-if="preferenciasActuales.ayudas.sugerencias"
                          class="boton secundario accion-ayuda"
                          type="button"
                          :disabled="!sugerirDisponible"
                          @click="pedirSugerencia"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.sugerencia"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Sugerir jugada</span>
                        </button>
                        <button
                          v-if="preferenciasActuales.ayudas.avisos"
                          class="boton secundario accion-ayuda"
                          type="button"
                          :disabled="!avisoDisponible"
                          @click="pedirAviso"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.aviso"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Aviso</span>
                        </button>
                        <button
                          v-if="partida.modo === 'entrenamiento' && puedeDeshacerVista"
                          class="boton secundario accion-ayuda"
                          type="button"
                          @click="deshacerJugadaHumana"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.deshacer"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Deshacer</span>
                        </button>
                        <hr class="acciones-divisor" aria-hidden="true" />
                        <button
                          v-if="partidaTerminada(partida)"
                          class="boton primario accion-gestion"
                          type="button"
                          @click="accionResultado"
                        >
                          <img
                            class="boton-icono"
                            :src="serieAbierta ? iconos.siguiente : iconos.nuevaPartida"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>{{ serieAbierta ? 'Siguiente ronda' : 'Jugar de nuevo' }}</span>
                        </button>
                        <button
                          class="boton secundario madera accion-gestion"
                          type="button"
                          @click="solicitarNuevaPartida"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.nuevaPartida"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Nueva partida</span>
                        </button>
                        <button
                          class="boton destructivo accion-gestion"
                          type="button"
                          @click="abandonarPartida"
                        >
                          <img
                            class="boton-icono"
                            :src="iconos.abandonar"
                            alt=""
                            aria-hidden="true"
                          />
                          <span>Salir al inicio</span>
                        </button>
                      </div>
                    </section>
                  </template>
                </PanelDuelo>

                <VitrinaHonores
                  class="vitrina-arena arena-vitrina"
                  :logros="vitrinaActiva"
                  :desbloqueados="honoresActivosConseguidos"
                  :resaltados="logrosResaltados"
                  titulo="La vitrina de honores."
                  :subtitulo="`Cada victoria de ${nombrePersonalidad(personaje)} escribe una página de tu historia.`"
                />
              </div>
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
                  Honores de {{ nombrePersonalidad(personajeProgreso) }} ·
                  {{ honoresProgresoConseguidos }} de 8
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
                    :class="logro.conseguido ? 'honor--conseguido' : 'honor--bloqueado'"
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
              <PreparacionPartida
                :preferencias="preferenciasActuales"
                @cambiar="cambiarPreferencias"
                @empezar="empezarPartida"
                @abrir-ficha="abrirFicha($event, true)"
              />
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

    <DialogoResultado
      v-if="resultadoAbierto && resultadoHumano !== null"
      :resultado="resultadoHumano"
      :titulo="etiquetaResultado(resultadoHumano)"
      :texto="`Marcador final: negras ${marcador.black}, blancas ${marcador.white}.`"
      :motivo="motivoResultado"
      :serie="textoSerieTerminadaVista || null"
      :etiqueta-accion="serieAbierta ? 'Siguiente ronda' : 'Jugar de nuevo'"
      @accion="accionResultado"
      @cerrar="cerrarResultado"
    />

    <DialogoConfirmacion
      v-if="confirmacionNueva"
      titulo="¿Empezar una partida nueva?"
      descripcion="Se perderá la partida en curso."
      texto-confirmar="Sí, empezar"
      texto-cancelar="Seguir jugando"
      @confirmar="confirmarNuevaPartida"
      @cancelar="cancelarNuevaPartida"
    />
  </div>
</template>

<style scoped>
.vista--jugar {
  --mesa-padding: 8px;
}

.escena-jugar {
  gap: 0;
  min-height: 0;
  padding-block: 0.15rem clamp(20px, 3vw, 36px);
  padding-inline: max(clamp(14px, 3vw, 30px), calc((100% - 1360px) / 2));
}

.arena,
.arena-disposicion,
.mesa-juego {
  min-width: 0;
}

.arena {
  position: relative;
}

/* Cabecera de la arena copiada de Connect IV. */
.juego-cabecera {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 14px;
  margin-bottom: 6px;
  padding: 0 4px;
}

.juego-titulo-bloque {
  display: grid;
  min-width: 0;
}

.juego-titulo {
  margin: 0;
  color: var(--fz-texto-sobre-oscuro);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.25;
  text-shadow:
    0 1px 2px color-mix(in srgb, var(--fz-nogal-profundo) 85%, transparent),
    0 0 14px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent);
}

.juego-datos {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-left: auto;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 13px;
  background: linear-gradient(
    180deg,
    var(--fz-surface) 0%,
    var(--fz-surface-2) 62%,
    var(--fz-surface-3) 100%
  );
  border: 1px solid var(--fz-border-strong);
  border-radius: 3px;
  color: var(--fz-text);
  font-family: var(--fz-fuente-titulo);
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1.3;
  text-shadow: 0 1px 0 color-mix(in srgb, var(--fz-marfil) 72%, transparent);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 61%, transparent),
    inset 0 -2px 3px color-mix(in srgb, var(--fz-border-strong) 78%, transparent),
    0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 35%, transparent);
}

.chip.nivel-chip {
  color: var(--fz-accent);
}

.chip.serie {
  color: var(--fz-text-soft);
}

.cabecera-salir {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 62%, var(--fz-border-strong));
  border-radius: var(--fz-radio-m);
  color: var(--fz-texto-sobre-oscuro);
  background:
    radial-gradient(
      120% 90% at 50% 0%,
      color-mix(in srgb, var(--fz-marfil) 22%, transparent),
      transparent 56%
    ),
    linear-gradient(
      180deg,
      var(--fz-grupo-adversario-claro) 0%,
      var(--fz-grupo-adversario-fondo) 32%,
      var(--fz-grupo-adversario-fondo-2) 100%
    );
  box-shadow:
    inset 0 1px 0 color-mix(in srgb, var(--fz-marfil) 30%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-grupo-oro) 24%, transparent),
    0 2px 5px color-mix(in srgb, var(--fz-nogal-profundo) 45%, transparent);
  cursor: pointer;
  transition:
    transform var(--fz-duracion-micro) var(--fz-curva),
    filter var(--fz-duracion-micro) var(--fz-curva),
    border-color var(--fz-duracion-micro) var(--fz-curva);
}

.cabecera-salir .boton-icono {
  width: 24px;
  height: 24px;
}

.cabecera-salir:hover {
  border-color: var(--fz-grupo-oro);
  filter: brightness(1.13);
}

.cabecera-salir:active {
  transform: translateY(1px);
  box-shadow:
    inset 0 2px 4px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 35%, transparent);
}

.cabecera-salir:focus-visible {
  outline: var(--fz-foco-ancho) solid var(--fz-focus);
  outline-offset: 3px;
}

.arena-disposicion {
  display: grid;
  /* Misma rejilla que la arena de Connect IV: paneles a los lados, mesa en el centro y vitrina debajo. */
  grid-template-columns: 1fr minmax(410px, min(58%, 112svh - 276px)) 1fr;
  grid-template-areas:
    "humano tablero rival"
    ". mensajes ."
    ". vitrina .";
  align-items: center;
  column-gap: clamp(12px, 2vw, 22px);
  row-gap: 0;
}

/* Paneles alineados por arriba con la mesa: no se centran ni se estiran. */
.arena-panel-humano {
  grid-area: humano;
  align-self: start;
}

.arena-panel-rival {
  grid-area: rival;
  align-self: start;
}

.mesa-juego {
  grid-area: tablero;
  display: grid;
  gap: 10px;
  justify-items: center;
  width: 100%;
  min-width: 0;
  margin-inline: auto;
}

/* Barra de estado de tres zonas, copiada de Jade VI y con las barras de Firenze. */
.estado-turno {
  --barra-acento: var(--fz-grupo-oro);
  --barra-texto: var(--fz-texto-sobre-oscuro);
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  justify-self: center;
  width: min(100%, 700px);
  min-height: 62px;
  margin: 0;
  padding: 0;
  border-style: solid;
  border-color: transparent;
  border-width: 0 46px;
  border-image-source: var(--art-barra-marcador);
  border-image-slice: 0 150 fill;
  border-image-width: 0 46px;
  border-image-repeat: stretch;
  border-radius: 0;
  background: none;
  box-shadow: none;
  color: var(--barra-texto);
  font-family: var(--fz-fuente-titulo);
  font-weight: 700;
  filter: drop-shadow(
    0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent)
  );
  transition: filter var(--fz-duracion-micro) var(--fz-curva);
}

.estado-turno.turno-adversario,
.estado-turno.resultado-derrota {
  border-image-source: var(--art-barra-turno);
}

.estado-turno.resultado-victoria {
  filter:
    drop-shadow(0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--fz-grupo-oro) 55%, transparent));
}

.estado-turno.resultado-derrota {
  filter:
    drop-shadow(0 6px 14px color-mix(in srgb, var(--fz-nogal-profundo) 34%, transparent))
    drop-shadow(0 0 7px color-mix(in srgb, var(--fz-grupo-adversario-claro) 65%, transparent));
}

.estado-turno-zona {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 0 8px;
}

.estado-turno-negras {
  justify-self: start;
}

.estado-turno-blancas {
  justify-self: end;
}

.estado-turno-ficha {
  flex: none;
  width: 26px;
  height: 26px;
  object-fit: contain;
  filter: drop-shadow(0 2px 3px color-mix(in srgb, var(--fz-nogal-profundo) 55%, transparent));
}

.estado-turno-marcador {
  display: grid;
  justify-items: start;
  min-width: 0;
  line-height: 1.1;
}

.estado-turno-blancas .estado-turno-marcador {
  justify-items: end;
}

.estado-turno-etiqueta {
  color: var(--barra-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  line-height: 1.15;
  text-transform: uppercase;
  opacity: 0.9;
}

.estado-turno-valor {
  color: var(--barra-texto);
  font-family: var(--fz-fuente-numeros);
  font-size: 1rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.estado-turno-centro {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px 8px;
  min-width: 0;
  padding: 2px clamp(8px, 1.8vw, 18px);
  border-inline: 1px solid color-mix(in srgb, var(--barra-acento) 32%, transparent);
  background: radial-gradient(
    ellipse at 50% 50%,
    color-mix(in srgb, var(--barra-acento) 10%, transparent),
    transparent 72%
  );
}

.estado-turno-estado {
  display: grid;
  justify-items: center;
  gap: 1px;
  min-width: 0;
  text-align: center;
}

.estado-punto {
  flex: none;
  width: 9px;
  height: 9px;
  border: 1px solid var(--barra-acento);
  border-radius: 2px;
  background: var(--barra-acento);
  box-shadow: 0 0 6px color-mix(in srgb, var(--barra-acento) 55%, transparent);
  transform: rotate(45deg);
}

.estado-turno-rol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 0.42rem;
  border: 1px solid color-mix(in srgb, var(--barra-acento) 44%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, var(--fz-nogal-profundo) 42%, transparent);
  color: var(--barra-acento);
  font-family: var(--fz-fuente-numeros);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.35;
  text-transform: uppercase;
  white-space: nowrap;
}

.estado-turno-texto {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--barra-texto);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(1rem, 0.94rem + 0.32vw, 1.2rem);
  font-weight: 700;
  line-height: 1.2;
  text-shadow:
    0 1px 4px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent),
    0 0 12px color-mix(in srgb, var(--barra-acento) 24%, transparent);
}

.estado-icono {
  width: 18px;
  height: 18px;
}

.estado-turno .chip {
  padding: 2px 8px;
  border-color: color-mix(in srgb, var(--barra-acento) 60%, transparent);
  background: color-mix(in srgb, var(--fz-nogal-profundo) 48%, transparent);
  color: var(--barra-texto);
  font-size: 11px;
  box-shadow: none;
  text-shadow: none;
}

.mesa-tablero {
  position: relative;
  width: min(100%, 700px);
  margin-inline: auto;
  padding: var(--mesa-padding);
  border: 1px solid color-mix(in srgb, var(--fz-oro-ornamento) 56%, var(--fz-border-strong));
  border-radius: var(--fz-radio-l);
  background:
    var(--ui-grano),
    radial-gradient(
      ellipse at 50% 0%,
      color-mix(in srgb, var(--fz-oro-ornamento) 16%, transparent),
      transparent 64%
    ),
    var(--art-textura-nogal) center / 150px repeat,
    color-mix(in srgb, var(--fz-nogal-profundo) 90%, transparent);
  background-blend-mode: soft-light, normal, soft-light, normal;
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-oro-ornamento) 26%, transparent),
    var(--fz-sombra-2);
}

/* Celebración de victoria copiada de Connect IV y Jade VI, con los tokens de Firenze. */
.celebracion-victoria {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  pointer-events: none;
}

.cartel-victoria {
  position: absolute;
  top: clamp(2px, 1.2vw, 8px);
  left: 50%;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 4px clamp(14px, 3vw, 22px);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--fz-surface) 94%, transparent),
    color-mix(in srgb, var(--fz-surface-2) 94%, transparent)
  );
  border: 1px solid var(--fz-border-strong);
  border-radius: var(--fz-radio-s);
  box-shadow:
    inset 0 0 0 1px color-mix(in srgb, var(--fz-marfil) 36%, transparent),
    inset 0 0 0 3px color-mix(in srgb, var(--fz-border-strong) 26%, transparent),
    0 4px 12px -6px color-mix(in srgb, var(--fz-nogal-profundo) 65%, transparent);
  color: var(--fz-text);
  font-family: var(--fz-fuente-titulo);
  font-size: clamp(15px, 2.4vw, 22px);
  font-weight: 700;
  letter-spacing: 0.1em;
  line-height: 1.15;
  text-shadow: 0 1px 0 color-mix(in srgb, var(--fz-marfil) 78%, transparent);
  transform: translateX(-50%);
  animation: cartel-victoria 520ms var(--fz-curva) both;
}

.cartel-victoria::before,
.cartel-victoria::after {
  content: "";
  width: clamp(18px, 4vw, 42px);
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--fz-oro-ornamento));
}

.cartel-victoria::after {
  background: linear-gradient(90deg, var(--fz-oro-ornamento), transparent);
}

@keyframes cartel-victoria {
  from {
    opacity: 0;
    transform: translate(-50%, -6px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

.particula {
  position: absolute;
  left: var(--p-x);
  top: var(--p-y);
  width: var(--p-tam);
  height: var(--p-tam);
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 30%,
    var(--fz-marfil),
    var(--fz-oro-ornamento) 60%,
    var(--fz-grupo-oro)
  );
  box-shadow: 0 0 4px color-mix(in srgb, var(--fz-oro-ornamento) 55%, transparent);
  opacity: 0;
  animation: particula-oro var(--p-dur) ease-out both;
  animation-delay: var(--p-retardo);
}

@keyframes particula-oro {
  0% {
    opacity: 0;
    transform: translate(0, 8px) scale(0.7);
  }
  20% {
    opacity: 0.85;
  }
  70% {
    opacity: 0.65;
  }
  100% {
    opacity: 0;
    transform: translate(var(--p-dx), var(--p-dy)) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartel-victoria,
  .particula {
    animation: none;
  }
  .particula {
    display: none;
  }
}

.mesa-tablero :deep(.board-area) {
  width: 100%;
  max-width: 690px;
  margin-inline: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
}

.mesa-mensajes {
  grid-area: mensajes;
  display: grid;
  gap: 8px;
  width: min(86%, 560px);
  margin: clamp(12px, 1.5vw, 16px) auto 0;
  min-width: 0;
}

.mesa-mensajes:empty {
  margin: 0;
}

.acciones-panel {
  display: grid;
  gap: 6px;
  width: 100%;
  min-width: 0;
}

.acciones-titulo {
  margin: 0;
  color: var(--fz-grupo-oro);
  font-family: var(--fz-fuente-titulo);
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.3;
  text-align: center;
  text-transform: uppercase;
}

.juego-acciones {
  display: grid;
  gap: 7px;
  width: 100%;
  min-width: 0;
}

.juego-acciones .boton {
  justify-content: flex-start;
  width: 100%;
  min-height: 44px;
  margin: 0;
  padding: 9px 13px;
  border-radius: 6px;
  font-size: 0.9rem;
  text-align: left;
}

.juego-acciones .boton .boton-icono {
  width: 20px;
  height: 20px;
}

.acciones-divisor {
  width: 100%;
  margin: 2px 0;
  border: 0;
  border-top: 1px solid color-mix(in srgb, var(--fz-grupo-oro) 38%, transparent);
}

.arena-vitrina {
  grid-area: vitrina;
}

@media (max-width: 1120px) {
  .arena-disposicion {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas:
      "tablero tablero"
      "mensajes mensajes"
      "vitrina vitrina"
      "humano rival";
    row-gap: 10px;
    max-width: 980px;
    margin-inline: auto;
  }

}

@media (max-width: 640px) {
  .vista--jugar {
    --mesa-padding: 6px;
  }

  .arena-disposicion {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "tablero"
      "mensajes"
      "vitrina"
      "humano"
      "rival";
  }

  .mesa-mensajes {
    width: 100%;
    margin-top: 0;
  }

  .estado-turno {
    min-height: 54px;
    border-width: 0 38px;
    border-image-width: 0 38px;
  }

  .estado-turno-zona {
    gap: 5px;
    padding: 0 3px;
  }

  .estado-turno-ficha {
    width: 20px;
    height: 20px;
  }

  .estado-turno-etiqueta {
    font-size: 0.5rem;
    letter-spacing: 0.08em;
  }

  .estado-turno-valor {
    font-size: 0.88rem;
  }

  .estado-turno-centro {
    gap: 3px 5px;
    padding: 1px 4px;
  }

  .estado-turno-rol {
    font-size: 0.5rem;
    padding: 0 0.32rem;
  }

  .estado-turno-texto {
    font-size: 0.92rem;
  }

  .estado-turno .chip {
    padding: 1px 6px;
    font-size: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cabecera-salir,
  .estado-turno {
    transition: none;
  }

  .cabecera-salir:hover,
  .cabecera-salir:active {
    transform: none;
  }
}
</style>
