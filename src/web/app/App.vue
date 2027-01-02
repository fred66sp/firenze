<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import type { ColorElegido, ModoJuego, Resultado } from "../../dominio/partida.ts";
import { partidaTerminada, puntuacion, turnoHumano } from "../../dominio/partida.ts";
import type { Serie } from "../../dominio/serie.ts";
import { resultadoSerie, serieTerminada } from "../../dominio/serie.ts";
import type { NivelIa } from "../../ia/niveles.ts";
import { nivelIa } from "../../ia/niveles.ts";
import type { Color } from "../../motor/reversi.ts";
import { migrarLegado } from "../../persistencia/legado.ts";
import type { Apariencia, AyudasPreferencias, Preferencias } from "../../persistencia/preferencias.ts";
import { cargarPreferencias, guardarPreferencias } from "../../persistencia/preferencias.ts";
import type { RegistroPartida } from "../../progresion/historial.ts";
import { cargarHistorial } from "../../progresion/historial.ts";
import type { LogrosPersonaje } from "../../progresion/logros.ts";
import { cargarLogros } from "../../progresion/logros.ts";
import VistaAcademia from "../academia/VistaAcademia.vue";
import { crearAlmacenNavegador } from "../comun/almacenNavegador.ts";
import { aplicarApariencia, siguienteApariencia } from "../comun/apariencia.ts";
import DialogoConfirmacion from "../comun/DialogoConfirmacion.vue";
import FichaPersonaje from "../comun/FichaPersonaje.vue";
import type { EventoSonido } from "../comun/sonido.ts";
import { crearReproductorSonido } from "../comun/sonido.ts";
import { useCelebracionVictoria } from "../comun/useCelebracionVictoria.ts";
import { useMedioVisual } from "../comun/useMedioVisual.ts";
import type { IdTratado } from "../contenido/academiaArte.ts";
import { recursosCondecoraciones } from "../contenido/condecoraciones.ts";
import type { Personalidad } from "../contenido/elenco.ts";
import {
  adversarioParaNivel,
  esPersonalidad,
  figuraElenco,
  normalizarPersonalidad,
  recursosElenco,
} from "../contenido/elenco.ts";
import type { VideoEscena, Vista } from "../contenido/escenas.ts";
import { ESCENAS, VISTA_ESCENA, videoEscena } from "../contenido/escenas.ts";
import type { FichaReferencia } from "../contenido/fichas.ts";
import { fichaDeNivel, fichaDePersonalidad } from "../contenido/fichas.ts";
import type { ClaveIcono } from "../contenido/iconos.ts";
import { ICONO_APARIENCIA, recursosIconos } from "../contenido/iconos.ts";
import { baseDocumento, cssUrl, recursosMateriales } from "../contenido/materiales.ts";
import { NOMBRES_MODO } from "../contenido/modalidades.ts";
import { recursosOrnamentos } from "../contenido/ornamentos.ts";
import DialogoResultado from "../duelo/DialogoResultado.vue";
import DueloAcciones from "../duelo/DueloAcciones.vue";
import DueloCabecera from "../duelo/DueloCabecera.vue";
import DueloMensajes from "../duelo/DueloMensajes.vue";
import DueloMesa from "../duelo/DueloMesa.vue";
import Lesson from "../duelo/Lesson.vue";
import PanelDuelo from "../duelo/PanelDuelo.vue";
import { useReloj } from "../duelo/useReloj.ts";
import { useSesionDuelo } from "../duelo/useSesionDuelo.ts";
import DialogoDesbloqueo from "../progreso/DialogoDesbloqueo.vue";
import { estadisticasDePersonaje } from "../progreso/progreso.ts";
import { useDatosProgreso } from "../progreso/useDatosProgreso.ts";
import { useDesbloqueos } from "../progreso/useDesbloqueos.ts";
import VistaProgreso from "../progreso/VistaProgreso.vue";
import VitrinaHonores from "../progreso/VitrinaHonores.vue";
import PieFirenze from "./PieFirenze.vue";
import VistaConfiguracion from "./VistaConfiguracion.vue";
import VistaInicio from "./VistaInicio.vue";

const CABECERAS = [
  "cabecera-01-arno.webp",
  "cabecera-02-duomo.webp",
  "cabecera-03-palazzo.webp",
  "cabecera-04-jardin.webp",
  "cabecera-05-colinas.webp",
] as const;

const VISTAS: readonly { id: Vista; etiqueta: string; icono: ClaveIcono }[] = [
  { id: "inicio", etiqueta: "Inicio", icono: "inicio" },
  { id: "jugar", etiqueta: "Jugar", icono: "jugar" },
  { id: "academia", etiqueta: "Academia", icono: "academia" },
  { id: "progreso", etiqueta: "Progreso", icono: "progreso" },
  { id: "configuracion", etiqueta: "Configuración", icono: "configuracion" },
];

const rutaArte = (archivo: string): string => `${import.meta.env.BASE_URL}art/${archivo}`;
const indiceCabecera = ref(Math.floor(Math.random() * CABECERAS.length));
const cabeceraUrl = computed(() => rutaArte(CABECERAS[indiceCabecera.value] ?? CABECERAS[0]));
const emblemaUrl = rutaArte("emblema-firenze.webp");
const recursos = recursosMateriales(import.meta.env.BASE_URL);
const iconos = recursosIconos(import.meta.env.BASE_URL);
const condecoraciones = recursosCondecoraciones(import.meta.env.BASE_URL);
const elenco = recursosElenco(import.meta.env.BASE_URL);
const ornamentos = recursosOrnamentos(import.meta.env.BASE_URL);
const estiloRecursos: Record<string, string> = {
  "--art-barra-turno": cssUrl(recursos.barraTurno, baseDocumento()),
  "--art-barra-marcador": cssUrl(recursos.barraMarcador, baseDocumento()),
  "--art-textura-nogal": cssUrl(recursos.texturaNogal, baseDocumento()),
  "--art-textura-marmol": cssUrl(recursos.texturaMarmol, baseDocumento()),
  "--art-textura-cuero": cssUrl(recursos.texturaCuero, baseDocumento()),
  "--art-cuero-tenido": cssUrl(recursos.texturaCueroTenido, baseDocumento()),
  "--art-manuscrito": cssUrl(recursos.manuscritoBase, baseDocumento()),
  "--art-esquina": cssUrl(ornamentos.esquina, baseDocumento()),
  "--art-filigrana": cssUrl(ornamentos.filigrana, baseDocumento()),
};

function estiloEscena(vista: Vista): Record<string, string> {
  const escena = ESCENAS[VISTA_ESCENA[vista]];
  return {
    "--escena-dia": cssUrl(rutaArte(escena.dia), baseDocumento()),
    "--escena-noche": cssUrl(rutaArte(escena.noche), baseDocumento()),
  };
}

const almacen = crearAlmacenNavegador();
migrarLegado(almacen);
const historial = ref<readonly RegistroPartida[]>(cargarHistorial(almacen));
const logros = ref<LogrosPersonaje>(cargarLogros(almacen));
const preferenciasIniciales = cargarPreferencias(almacen);
const apariencia = ref<Apariencia>(preferenciasIniciales.apariencia);
const { oscuro, movimientoReducido } = useMedioVisual(apariencia);
const animacionFondo = ref(preferenciasIniciales.animacionFondo);
const videoPortada = computed<VideoEscena | null>(() => {
  if (!animacionFondo.value || movimientoReducido.value) return null;
  const video = videoEscena(VISTA_ESCENA.inicio, oscuro.value ? "noche" : "dia");
  if (video === null) return null;
  return {
    webm: rutaArte(video.webm),
    mp4: rutaArte(video.mp4),
    poster: rutaArte(video.poster),
  };
});
const sonido = ref(preferenciasIniciales.sonido);
const personaje = ref<Personalidad>(normalizarPersonalidad(preferenciasIniciales.personaje));
const nivel = ref<NivelIa>(preferenciasIniciales.nivel);
const modo = ref<ModoJuego>(preferenciasIniciales.modo);
const color = ref<ColorElegido>(preferenciasIniciales.color);
const ayudas = ref<AyudasPreferencias>(preferenciasIniciales.ayudas);
aplicarApariencia(apariencia.value, typeof document !== "undefined" ? document.documentElement : null);
const preferenciasActuales = computed<Preferencias>(() => ({
  apariencia: apariencia.value,
  sonido: sonido.value,
  nivel: nivel.value,
  modo: modo.value,
  color: color.value,
  ayudas: ayudas.value,
  personaje: personaje.value,
  animacionFondo: animacionFondo.value,
}));
const reproductor = crearReproductorSonido({ activo: () => sonido.value });
function reproducir(evento: EventoSonido): void {
  reproductor.reproducir(evento);
}
const { celebracionVictoria, celebrarVictoria, terminarCelebracion } = useCelebracionVictoria();
const desbloqueos = useDesbloqueos();
const {
  logrosResaltados,
  desbloqueoActual,
  restantesDesbloqueos,
  cerrarDesbloqueo,
  dispararResplandor,
  cancelarResplandor,
} = desbloqueos;

const {
  partida,
  serie,
  inicioSesion,
  pensando,
  illegalNotice,
  avisoMaquina,
  mensajeAyuda,
  sugerenciaCasilla,
  sugerenciaPensando,
  confirmacionNueva,
  resultadoPendiente,
  saveNotice,
  resultadoHumano,
  puedeJugar,
  puedeDeshacerVista,
  hayPartidaEnCurso,
  sugerirDisponible,
  avisoDisponible,
  serieAbierta,
  textoAreaAyuda,
  playAt,
  solicitarNuevaPartida,
  confirmarNuevaPartida,
  cancelarNuevaPartida,
  empezarPartida,
  pedirSugerencia,
  pedirAviso,
  deshacerJugadaHumana,
  abandonarPartida,
  cerrarResultado,
  accionResultado,
  iniciarTurnoMaquina,
  cerrarGestor,
} = useSesionDuelo({
  almacen,
  preferencias: preferenciasActuales,
  historial,
  logros,
  reproducir,
  alActualizarPreferencias: (actualizadas) => {
    aplicarApariencia(
      actualizadas.apariencia,
      typeof document !== "undefined" ? document.documentElement : null,
    );
    guardarPreferencias(almacen, actualizadas);
  },
  alConseguirDesbloqueos: desbloqueos.encolar,
  limpiarEfectosVictoria: () => {
    desbloqueos.cancelarResplandor();
    terminarCelebracion();
  },
  enfocarTablero: () => {
    dueloMesaRef.value?.boardRef?.focusCell(0);
  },
  iniciarReloj: () => iniciarReloj(),
  detenerReloj: () => detenerReloj(),
  irA,
});

const vista = ref<Vista>("inicio");
const fichaAbierta = ref<FichaReferencia | null>(null);
const fichaPuedeElegir = ref(false);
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
const {
  personajeLogros,
  filtroResultadoHistorial,
  paginaHistorial,
  estadisticasProgreso,
  paginaHistorialProgreso,
  vitrinaProgreso,
  vitrinaActiva,
  honoresActivosConseguidos,
  honoresProgresoConseguidos,
  evolucion,
  barrasNivelProgreso,
  barrasModoProgreso,
  cambiarFiltroHistorial,
  reiniciarProgreso,
} = useDatosProgreso(historial, logros, personaje, almacen);
const lessonOpen = ref(false);
const academiaTratado = ref<IdTratado | null>(null);
const dueloMesaRef = ref<InstanceType<typeof DueloMesa> | null>(null);
const dueloAccionesRef = ref<InstanceType<typeof DueloAcciones> | null>(null);

const colorHumano = computed<Color>(() => partida.value.colorHumano);
const colorMaquina = computed<Color>(() => (colorHumano.value === "black" ? "white" : "black"));
const nombreColorHumano = computed(() => (colorHumano.value === "black" ? "negras" : "blancas"));
const nombreColorMaquina = computed(() => (colorMaquina.value === "black" ? "negras" : "blancas"));
const marcador = computed(() => puntuacion(partida.value));
const labelTablero = computed(() => `Tablero de Reversi, juegas ${nombreColorHumano.value}`);
function textoResultadoSerie(actual: Serie): string {
  const resultado = resultadoSerie(actual);
  if (resultado === null) return "";
  const titulo =
    resultado === "ganada" ? "Serie ganada" : resultado === "perdida" ? "Serie perdida" : "Serie empatada";
  return `${titulo}: ${actual.victorias} ${actual.victorias === 1 ? "victoria" : "victorias"}, ${actual.derrotas} ${actual.derrotas === 1 ? "derrota" : "derrotas"}, ${actual.empates} ${actual.empates === 1 ? "empate" : "empates"}.`;
}
const textoSerieTerminadaVista = computed(() => {
  const actual = serie.value;
  if (actual === null || !serieTerminada(actual)) return "";
  return textoResultadoSerie(actual);
});
const motivoResultado = computed(() =>
  partida.value.posicion.board.every((celda) => celda !== null)
    ? "Tablero completo."
    : "Ninguno de los bandos tiene jugada legal.",
);
const metaDuelo = computed(() => {
  const nivelActual = nivelIa(partida.value.nivel);
  const adversario = figuraElenco(adversarioParaNivel(partida.value.nivel)).nombre;
  return `Modalidad: ${NOMBRES_MODO[partida.value.modo]} · Rival: ${nivelActual.nombre} · ${adversario} · Juegas ${nombreColorHumano.value}`;
});
const etiquetaAdversario = computed(() => figuraElenco(adversarioParaNivel(partida.value.nivel)).nombre);
const tituloAdversario = computed(() => nivelIa(partida.value.nivel).nombre);
const descripcionAdversario = computed(() => nivelIa(partida.value.nivel).descripcion);
const personaDePartida = computed(() => figuraElenco(normalizarPersonalidad(partida.value.personaje)));
const descripcionPersona = computed(() => personaDePartida.value.perfil);
const { iniciarReloj, detenerReloj, tiempoJugador } = useReloj(inicioSesion, partida);
const movimientosJugador = computed(() => partida.value.historial.length);
const mejorRachaJugador = computed(
  () =>
    estadisticasDePersonaje(historial.value, normalizarPersonalidad(partida.value.personaje), new Date())
      .mejorRacha,
);
const datosJugador = computed<readonly { readonly etiqueta: string; readonly valor: string | number }[]>(
  () => [
    { etiqueta: "Tiempo", valor: tiempoJugador.value },
    { etiqueta: "Movimientos", valor: movimientosJugador.value },
    { etiqueta: "Mejor racha", valor: mejorRachaJugador.value },
  ],
);
const textoPiezasHumano = computed(() =>
  colorHumano.value === "black" ? "Fichas de nogal" : "Fichas de marfil",
);
const textoPiezasMaquina = computed(() =>
  colorMaquina.value === "black" ? "Fichas de nogal" : "Fichas de marfil",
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

const iconoApariencia = computed<string>(() => iconos[ICONO_APARIENCIA[apariencia.value]]);

function textoResultado(resultado: Resultado): string {
  const marcadorFinal = `Marcador final: negras ${marcador.value.black}, blancas ${marcador.value.white}.`;
  switch (resultado) {
    case "victoria":
      return `Victoria. ${marcadorFinal}`;
    case "derrota":
      return `Derrota. ${marcadorFinal}`;
    case "empate":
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
    case "victoria":
      return "Victoria";
    case "derrota":
      return "Derrota";
    case "empate":
      return "Empate";
    default: {
      const exhaustive: never = resultado;
      return exhaustive;
    }
  }
}

function irA(destino: Vista): void {
  if (destino === "academia") academiaTratado.value = null;
  vista.value = destino;
}

function abrirAcademia(id: IdTratado): void {
  academiaTratado.value = id;
  vista.value = "academia";
}

/** Como en Connect IV y Jade VI: pulsar la cabecera rota el paisaje y vuelve a Inicio. */
function irAInicio(): void {
  indiceCabecera.value = (indiceCabecera.value + 1) % CABECERAS.length;
  irA("inicio");
}

function alternarSonido(): void {
  sonido.value = !sonido.value;
  if (sonido.value) reproducir("jugada");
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
  if (ficha.tipo === "personalidad") {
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
  if (cambio.animacionFondo !== undefined) animacionFondo.value = cambio.animacionFondo;
}

watch(resultadoHumano, (resultado) => {
  if (resultado === null) {
    terminarCelebracion();
    return;
  }
  reproducir(resultado);
  if (resultado === "victoria") celebrarVictoria();
  else terminarCelebracion();
});

watch(desbloqueoActual, (logro) => {
  if (logro !== null) reproducir("desbloqueo");
});

watch(modalAbierto, (abierto) => {
  if (!abierto) dispararResplandor(vista.value === "jugar" && !modalAbierto.value);
});

watch(vista, (nueva) => {
  if (nueva === "jugar") {
    iniciarTurnoMaquina();
    dispararResplandor(vista.value === "jugar" && !modalAbierto.value);
  } else {
    cancelarResplandor();
  }
  if (nueva === "progreso") reiniciarProgreso();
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
  if (vistaActual === "jugar" && resultado === null) iniciarReloj();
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

    <a class="salto-contenido" href="#contenido" :inert="modalAbierto ? true : undefined"
      >Saltar al contenido</a
    >

    <header v-if="!lessonOpen" class="cabecera" :inert="modalAbierto ? true : undefined">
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
          >
          <span class="marca-cartela">
            <img
              class="header-emblema"
              :src="emblemaUrl"
              alt="Firenze. El arte de la estrategia"
              width="1280"
              height="640"
              fetchpriority="high"
              decoding="async"
            >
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
              <img class="boton-icono" :src="iconos[item.icono]" alt="" aria-hidden="true">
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
              >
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
              >
            </button>
          </div>
        </div>
      </div>
    </header>

    <main id="contenido" class="contenido" :inert="modalAbierto ? true : undefined">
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
          :video-portada="videoPortada"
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
              <DueloCabecera
                :partida="partida"
                :serie="serie"
                :nombre-color-humano="nombreColorHumano"
                @abandonar="abandonarPartida"
              />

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
</style>
