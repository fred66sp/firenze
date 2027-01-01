<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import DialogoConfirmacion from './DialogoConfirmacion.vue';
import DialogoDesbloqueo from './DialogoDesbloqueo.vue';
import DialogoResultado from './DialogoResultado.vue';
import FichaPersonaje from './FichaPersonaje.vue';
import Lesson from './Lesson.vue';
import PanelDuelo from './PanelDuelo.vue';
import PieFirenze from './PieFirenze.vue';
import DueloAcciones from './vistas/DueloAcciones.vue';
import DueloMesa from './vistas/DueloMesa.vue';
import DueloMensajes from './vistas/DueloMensajes.vue';
import VistaAcademia from './vistas/VistaAcademia.vue';
import VistaConfiguracion from './vistas/VistaConfiguracion.vue';
import VistaInicio from './vistas/VistaInicio.vue';
import VistaProgreso from './vistas/VistaProgreso.vue';
import VitrinaHonores from './VitrinaHonores.vue';
import { NOMBRES_MODO } from './modalidades.ts';
import { avisoDePosicion } from './ayudas.ts';
import type { IdTratado } from './academiaArte.ts';
import { ESCENAS, VISTA_ESCENA } from './escenas.ts';
import type { Vista } from './escenas.ts';
import { aplicarApariencia, siguienteApariencia } from './apariencia.ts';
import { crearAlmacenNavegador } from './almacenNavegador.ts';
import { baseDocumento, cssUrl, recursosMateriales } from './materiales.ts';
import { recursosOrnamentos } from './ornamentos.ts';
import { crearReproductorSonido } from './sonido.ts';
import type { EventoSonido } from './sonido.ts';
import { ICONO_APARIENCIA, recursosIconos } from './iconos.ts';
import type { ClaveIcono } from './iconos.ts';
import { recursosCondecoraciones } from './condecoraciones.ts';
import {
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
  evolucionProgreso,
  historialPaginado,
  registrarFinDePartida,
  registrarInicioPartida,
  vitrinaLogros,
} from './progreso.ts';
import type { InicioPartidaSesion } from './progreso.ts';
import {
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
import { squareName } from '../motor/reversi.ts';
import type { Color, Square } from '../motor/reversi.ts';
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
  '--art-barra-turno': cssUrl(recursos.barraTurno, baseDocumento()),
  '--art-barra-marcador': cssUrl(recursos.barraMarcador, baseDocumento()),
  '--art-textura-nogal': cssUrl(recursos.texturaNogal, baseDocumento()),
  '--art-textura-marmol': cssUrl(recursos.texturaMarmol, baseDocumento()),
  '--art-textura-cuero': cssUrl(recursos.texturaCuero, baseDocumento()),
  '--art-cuero-tenido': cssUrl(recursos.texturaCueroTenido, baseDocumento()),
  '--art-manuscrito': cssUrl(recursos.manuscritoBase, baseDocumento()),
  '--art-esquina': cssUrl(ornamentos.esquina, baseDocumento()),
  '--art-filigrana': cssUrl(ornamentos.filigrana, baseDocumento()),
};

function estiloEscena(vista: Vista): Record<string, string> {
  const escena = ESCENAS[VISTA_ESCENA[vista]];
  return {
    '--escena-dia': cssUrl(rutaArte(escena.dia), baseDocumento()),
    '--escena-noche': cssUrl(rutaArte(escena.noche), baseDocumento()),
  };
}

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
const personajeLogros = ref<Personalidad>(personaje.value);
const filtroResultadoHistorial = ref<Resultado | 'todos'>('todos');
const paginaHistorial = ref(1);
const lessonOpen = ref(false);
const academiaTratado = ref<IdTratado | null>(null);
const dueloMesaRef = ref<InstanceType<typeof DueloMesa> | null>(null);
const dueloAccionesRef = ref<InstanceType<typeof DueloAcciones> | null>(null);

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
const puedeJugar = computed(() => !pensando.value && turnoHumano(partida.value));
const labelTablero = computed(() => `Tablero de Reversi, juegas ${nombreColorHumano.value}`);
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
  estadisticasDePersonaje(historial.value, personaje.value, new Date()),
);
const paginaHistorialProgreso = computed(() =>
  historialPaginado(
    historial.value,
    filtroResultadoHistorial.value === 'todos'
      ? { personaje: personaje.value }
      : { personaje: personaje.value, resultado: filtroResultadoHistorial.value },
    paginaHistorial.value,
  ),
);
const vitrinaProgreso = computed(() =>
  vitrinaLogros(logros.value, personajeLogros.value, historial.value),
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
/** Últimas doce partidas de la personalidad activa, de la más antigua a la más reciente. */
const evolucion = computed(() => evolucionProgreso(historial.value, personaje.value));

const barrasNivelProgreso = computed(() =>
  estadisticasProgreso.value.porNivel.map((grupo) => ({
    etiqueta: nivelIa(grupo.nivel).nombre,
    victorias: grupo.victorias,
    total: grupo.total,
  })),
);

const barrasModoProgreso = computed(() =>
  estadisticasProgreso.value.porModo.map((grupo) => ({
    etiqueta: NOMBRES_MODO[grupo.modo],
    victorias: grupo.victorias,
    total: grupo.total,
  })),
);

const iconoApariencia = computed<string>(() => iconos[ICONO_APARIENCIA[apariencia.value]]);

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

function nombrePersonalidad(slug: string): string {
  return esPersonalidad(slug) ? figuraElenco(slug).nombre : slug;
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

function cambiarFiltroHistorial(filtro: Resultado | 'todos'): void {
  filtroResultadoHistorial.value = filtro;
  paginaHistorial.value = 1;
}

function irA(destino: Vista): void {
  if (destino === 'academia') academiaTratado.value = null;
  vista.value = destino;
}

function abrirAcademia(id: IdTratado): void {
  academiaTratado.value = id;
  vista.value = 'academia';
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
  dueloMesaRef.value?.boardRef?.focusCell(0);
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
  dueloMesaRef.value?.boardRef?.focusCell(0);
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
  dueloMesaRef.value?.boardRef?.focusCell(0);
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
    personajeLogros.value = personaje.value;
    filtroResultadoHistorial.value = 'todos';
    paginaHistorial.value = 1;
    historial.value = cargarHistorial(almacen);
    logros.value = cargarLogros(almacen);
  }
});

watch([personajeLogros, filtroResultadoHistorial], () => {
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

function openLesson(): void {
  lessonOpen.value = true;
}

async function closeLesson(): Promise<void> {
  lessonOpen.value = false;
  await nextTick();
  dueloAccionesRef.value?.jugarLessonButtonRef?.focus();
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
        <VistaInicio
          v-if="vista === 'inicio'"
          :personaje="personaje"
          :nombre-personaje="nombrePersonalidad(personaje)"
          :medallon-personaje="medallonPersonajeActivo"
          :adversario="adversarioActivo"
          :nombre-adversario="nombreAdversarioActivo"
          :medallon-adversario="medallonAdversarioActivo"
          :puede-continuar-partida="puedeContinuarPartida"
          :meta-duelo="metaDuelo"
          :vitrina-activa="vitrinaActiva"
          :honores-activos-conseguidos="honoresActivosConseguidos"
          :style="estiloEscena('inicio')"
          @ir="irA"
          @abrir-ficha="abrirFicha($event, true)"
          @abrir-academia="abrirAcademia"
        />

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

                <DueloMesa
                  ref="dueloMesaRef"
                  :partida="partida"
                  :resultado-humano="resultadoHumano"
                  :marcador="marcador"
                  :pensando="pensando"
                  :puede-jugar="puedeJugar"
                  :label-tablero="labelTablero"
                  :sugerencia-casilla="sugerenciaCasilla"
                  :status-text="statusText"
                  :celebracion-victoria="celebracionVictoria"
                  @select="playAt"
                />

                <DueloMensajes
                  :partida="partida"
                  :texto-area-ayuda="textoAreaAyuda"
                  :illegal-notice="illegalNotice"
                  :aviso-maquina="avisoMaquina"
                  :save-notice="saveNotice"
                />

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
                    <DueloAcciones
                      ref="dueloAccionesRef"
                      :partida="partida"
                      :ayudas="preferenciasActuales.ayudas"
                      :serie-abierta="serieAbierta"
                      :sugerir-disponible="sugerirDisponible"
                      :aviso-disponible="avisoDisponible"
                      :puede-deshacer-vista="puedeDeshacerVista"
                      @abrir-leccion="openLesson"
                      @sugerir="pedirSugerencia"
                      @aviso="pedirAviso"
                      @deshacer="deshacerJugadaHumana"
                      @accion-resultado="accionResultado"
                      @nueva-partida="solicitarNuevaPartida"
                      @abandonar="abandonarPartida"
                    />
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

        <VistaAcademia
          v-if="vista === 'academia'"
          :leccion-inicial="academiaTratado"
          :style="estiloEscena('academia')"
          @practicar="irA('configuracion')"
        />

        <VistaProgreso
          v-if="vista === 'progreso'"
          :iconos="iconos"
          :condecoraciones="condecoraciones"
          :estadisticas-progreso="estadisticasProgreso"
          :evolucion="evolucion"
          :barras-nivel-progreso="barrasNivelProgreso"
          :barras-modo-progreso="barrasModoProgreso"
          :personaje-logros="personajeLogros"
          :vitrina-progreso="vitrinaProgreso"
          :honores-progreso-conseguidos="honoresProgresoConseguidos"
          :pagina-historial-progreso="paginaHistorialProgreso"
          :filtro-resultado-historial="filtroResultadoHistorial"
          :nombre-personaje-logros="nombrePersonalidad(personajeLogros)"
          :etiqueta-resultado="etiquetaResultado"
          :style="estiloEscena('progreso')"
          @ir="irA"
          @seleccionar-personaje="personajeLogros = $event"
          @cambiar-filtro="cambiarFiltroHistorial"
          @ir-a-pagina="paginaHistorial = $event"
        />

        <VistaConfiguracion
          v-if="vista === 'configuracion'"
          :iconos="iconos"
          :preferencias="preferenciasActuales"
          :style="estiloEscena('configuracion')"
          @cambiar="cambiarPreferencias"
          @empezar="empezarPartida"
          @abrir-ficha="abrirFicha($event, true)"
        />
      </template>

      <div v-else class="contenedor lesson-contenedor">
        <Lesson volver-label="Volver a Jugar" @close="closeLesson" />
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
.arena-disposicion {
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
}

@media (prefers-reduced-motion: reduce) {
  .cabecera-salir {
    transition: none;
  }

  .cabecera-salir:hover,
  .cabecera-salir:active {
    transform: none;
  }
}
</style>
