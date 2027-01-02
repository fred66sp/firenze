import type { ComputedRef, Ref } from "vue";
import { computed, nextTick, ref, watch } from "vue";
import type { Partida, Resultado } from "../../dominio/partida.ts";
import {
  aplicarJugadaHumana,
  deshacerJugada,
  partidaTerminada,
  puedeDeshacer,
  registrarAviso,
  registrarSugerencia,
  resultadoParaHumano,
  turnoHumano,
  turnoMaquina,
} from "../../dominio/partida.ts";
import type { Serie } from "../../dominio/serie.ts";
import { serieTerminada } from "../../dominio/serie.ts";
import type { GestorIa } from "../../ia/gestor.ts";
import { crearGestorIa } from "../../ia/gestor.ts";
import type { Square } from "../../motor/reversi.ts";
import { squareName } from "../../motor/reversi.ts";
import type { Almacen } from "../../persistencia/almacen.ts";
import { cargarInstantanea, crearInstantanea, guardarInstantanea } from "../../persistencia/instantanea.ts";
import type { Preferencias } from "../../persistencia/preferencias.ts";
import { cargarPreferencias } from "../../persistencia/preferencias.ts";
import type { RegistroPartida } from "../../progresion/historial.ts";
import { cargarHistorial } from "../../progresion/historial.ts";
import type { IdLogro, LogrosPersonaje } from "../../progresion/logros.ts";
import { cargarLogros } from "../../progresion/logros.ts";
import { mismasPreferencias } from "../comun/sincronizacionPestanas.ts";
import type { EventoSonido } from "../comun/sonido.ts";
import type { Vista } from "../contenido/escenas.ts";
import type { InicioPartidaSesion } from "../progreso/progreso.ts";
import { duracionPartida, registrarFinDePartida, registrarInicioPartida } from "../progreso/progreso.ts";
import { avisoDePosicion } from "./ayudas.ts";
import {
  avanzarMaquina,
  crearPartidaDeRonda,
  partidaInicialDeSerie,
  resolverInicioSesion,
} from "./dueloSesion.ts";

export interface OpcionesSesionDuelo {
  readonly almacen: Almacen;
  readonly preferencias: Ref<Preferencias>;
  readonly historial: Ref<readonly RegistroPartida[]>;
  readonly logros: Ref<LogrosPersonaje>;
  readonly reproducir: (evento: EventoSonido) => void;
  readonly alActualizarPreferencias: (preferencias: Preferencias) => void;
  readonly alConseguirDesbloqueos: (ids: readonly IdLogro[]) => void;
  readonly limpiarEfectosVictoria: () => void;
  readonly enfocarTablero: () => void;
  readonly iniciarReloj: () => void;
  readonly detenerReloj: () => void;
  readonly irA: (vista: Vista) => void;
  readonly crearGestor?: () => GestorIa;
}

export interface SesionDuelo {
  readonly partida: Ref<Partida>;
  readonly serie: Ref<Serie | null>;
  readonly inicioSesion: Ref<InicioPartidaSesion | null>;
  readonly pensando: Ref<boolean>;
  readonly illegalNotice: Ref<string | null>;
  readonly avisoMaquina: Ref<string | null>;
  readonly mensajeAyuda: Ref<string | null>;
  readonly sugerenciaCasilla: Ref<Square | null>;
  readonly sugerenciaPensando: Ref<boolean>;
  readonly confirmacionNueva: Ref<boolean>;
  readonly reemplazaGuardado: ComputedRef<boolean>;
  readonly resultadoPendiente: Ref<boolean>;
  readonly saveNotice: Ref<string | null>;
  readonly resultadoHumano: ComputedRef<Resultado | null>;
  readonly puedeJugar: ComputedRef<boolean>;
  readonly puedeDeshacerVista: ComputedRef<boolean>;
  readonly hayPartidaEnCurso: ComputedRef<boolean>;
  readonly sugerirDisponible: ComputedRef<boolean>;
  readonly avisoDisponible: ComputedRef<boolean>;
  readonly serieAbierta: ComputedRef<boolean>;
  readonly textoAreaAyuda: ComputedRef<string>;
  readonly playAt: (index: number) => void;
  readonly reiniciarPartida: () => Promise<void>;
  readonly siguienteRonda: () => Promise<void>;
  readonly solicitarNuevaPartida: () => void;
  readonly confirmarNuevaPartida: () => Promise<void>;
  readonly cancelarNuevaPartida: () => void;
  readonly empezarPartida: () => Promise<void>;
  readonly pedirSugerencia: () => Promise<void>;
  readonly pedirAviso: () => void;
  readonly deshacerJugadaHumana: () => Promise<void>;
  readonly abandonarPartida: () => void;
  readonly cerrarResultado: () => void;
  readonly accionResultado: () => Promise<void>;
  readonly iniciarTurnoMaquina: () => void;
  readonly cerrarGestor: () => void;
  readonly bloquearGuardado: (aviso: string) => void;
}

export function useSesionDuelo(opciones: OpcionesSesionDuelo): SesionDuelo {
  const { almacen } = opciones;
  let secuenciaId = 0;
  function nuevoIdPartida(): string {
    secuenciaId += 1;
    return `p-${Date.now().toString(36)}-${secuenciaId.toString(36)}`;
  }

  const instantaneaInicial = cargarInstantanea(almacen);
  const bloqueoGuardado = ref<"ninguno" | "incompatible" | "otra-pestana">(
    instantaneaInicial.estado === "incompatible" ? "incompatible" : "ninguno",
  );
  const almacenNoDisponible = instantaneaInicial.estado === "no-disponible";
  const restaurada =
    instantaneaInicial.estado === "restaurada"
      ? { partida: instantaneaInicial.partida, serie: instantaneaInicial.serie }
      : null;
  const decisionInicial = resolverInicioSesion(restaurada, opciones.preferencias.value, nuevoIdPartida);
  const partida = ref<Partida>(decisionInicial.partida);
  const serie = ref<Serie | null>(decisionInicial.serie);
  const inicioSesion = ref<InicioPartidaSesion | null>(
    decisionInicial.reanudada ? null : registrarInicioPartida(decisionInicial.partida),
  );

  const illegalNotice = ref<string | null>(null);
  const avisoMaquina = ref<string | null>(null);
  const pensando = ref(false);
  const mensajeAyuda = ref<string | null>(null);
  const sugerenciaCasilla = ref<Square | null>(null);
  const sugerenciaPensando = ref(false);
  let tokenSugerencia = 0;
  const confirmacionNueva = ref(false);
  const reemplazaGuardado = computed(
    () => confirmacionNueva.value && bloqueoGuardado.value === "otra-pestana",
  );
  const resultadoPendiente = ref(false);
  const saveNotice = ref<string | null>(
    instantaneaInicial.estado === "incompatible"
      ? "La partida guardada usa una versión no admitida; no se sobrescribirá ni se guardará esta."
      : instantaneaInicial.estado === "no-disponible"
        ? "No se puede guardar la partida en este navegador."
        : null,
  );

  let gestorIa: GestorIa | null = null;
  let tokenTurno = 0;

  const resultadoHumano = computed<Resultado | null>(() => resultadoParaHumano(partida.value));
  const puedeJugar = computed(() => !pensando.value && turnoHumano(partida.value));
  const puedeDeshacerVista = computed(() => puedeDeshacer(partida.value));
  const hayPartidaEnCurso = computed(
    () =>
      (!partidaTerminada(partida.value) && partida.value.historial.length > 0) ||
      (serie.value !== null && !serieTerminada(serie.value) && serie.value.ronda > 1),
  );
  const sugerirDisponible = computed(
    () => puedeJugar.value && !sugerenciaPensando.value && opciones.preferencias.value.ayudas.sugerencias,
  );
  const avisoDisponible = computed(() => puedeJugar.value && opciones.preferencias.value.ayudas.avisos);
  const serieAbierta = computed(() => serie.value !== null && !serieTerminada(serie.value));
  const textoAreaAyuda = computed(() => {
    if (sugerenciaPensando.value) return "Calculando jugada…";
    return mensajeAyuda.value ?? "";
  });

  function persistirPartida(actual: Partida, serieActual: Serie | null = serie.value): void {
    if (bloqueoGuardado.value !== "ninguno" || almacenNoDisponible) return;
    if (guardarInstantanea(almacen, actual, serieActual)) {
      saveNotice.value = null;
    } else {
      saveNotice.value = "No se pudo guardar la partida en este navegador.";
    }
  }

  function bloquearGuardado(aviso: string): void {
    if (bloqueoGuardado.value === "incompatible") return;
    const guardada = cargarInstantanea(almacen);
    const localConJugadas = partida.value.historial.length > 0;
    const localConSerie = serie.value !== null && !serieTerminada(serie.value);
    const guardadaProtegida = guardada.estado === "incompatible" || guardada.estado === "no-disponible";
    const guardadaConActividad =
      guardada.estado === "restaurada" &&
      (guardada.partida.historial.length > 0 || (guardada.serie !== null && !serieTerminada(guardada.serie)));
    if (!localConJugadas && !localConSerie && !guardadaProtegida && !guardadaConActividad) return;
    bloqueoGuardado.value = "otra-pestana";
    saveNotice.value = aviso;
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
    if (gestorIa === null) gestorIa = (opciones.crearGestor ?? crearGestorIa)();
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
          token === tokenTurno ? obtenerGestor().solicitarJugada(posicion, nivel) : Promise.resolve(null),
        {
          cancelada: () => token !== tokenTurno,
          alAplicar: (actual) => {
            if (token !== tokenTurno) return;
            partida.value = actual;
            persistirPartida(actual);
            opciones.reproducir("rival");
          },
        },
      );
      if (token === tokenTurno && !partidaTerminada(final) && turnoMaquina(final)) {
        avisoMaquina.value = "El rival no pudo completar su jugada. Se detiene la espera.";
      }
    } finally {
      if (token === tokenTurno) pensando.value = false;
    }
  }

  function playAt(index: number): void {
    const square = squareName(index);
    if (square === null) return;
    if (partidaTerminada(partida.value)) {
      illegalNotice.value = `La partida ha terminado. Pulsa «${serieAbierta.value ? "Siguiente ronda" : "Jugar de nuevo"}» para continuar.`;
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
    opciones.reproducir("jugada");
    persistirPartida(resultado.partida);
    if (turnoMaquina(resultado.partida) && !partidaTerminada(resultado.partida)) {
      iniciarTurnoMaquina();
    }
  }

  async function reiniciarPartida(): Promise<void> {
    cerrarGestor();
    limpiarMensajesDuelo();
    opciones.limpiarEfectosVictoria();
    resultadoPendiente.value = false;
    confirmacionNueva.value = false;
    const nueva = partidaInicialDeSerie(opciones.preferencias.value, nuevoIdPartida());
    partida.value = nueva.partida;
    serie.value = nueva.serie;
    inicioSesion.value = registrarInicioPartida(nueva.partida);
    persistirPartida(nueva.partida, nueva.serie);
    await nextTick();
    opciones.enfocarTablero();
    opciones.iniciarReloj();
    iniciarTurnoMaquina();
  }

  async function siguienteRonda(): Promise<void> {
    const serieActual = serie.value;
    if (serieActual === null || serieTerminada(serieActual)) {
      await reiniciarPartida();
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
    opciones.enfocarTablero();
    opciones.iniciarReloj();
    iniciarTurnoMaquina();
  }

  function solicitarNuevaPartida(): void {
    if (hayPartidaEnCurso.value || bloqueoGuardado.value === "otra-pestana") {
      confirmacionNueva.value = true;
      return;
    }
    void reiniciarPartida();
  }

  async function confirmarNuevaPartida(): Promise<void> {
    confirmacionNueva.value = false;
    if (bloqueoGuardado.value === "otra-pestana") {
      bloqueoGuardado.value = "ninguno";
      saveNotice.value = null;
    }
    opciones.irA("jugar");
    await reiniciarPartida();
  }

  function cancelarNuevaPartida(): void {
    confirmacionNueva.value = false;
  }

  async function empezarPartida(): Promise<void> {
    if (hayPartidaEnCurso.value || bloqueoGuardado.value === "otra-pestana") {
      confirmacionNueva.value = true;
      return;
    }
    opciones.irA("jugar");
    await reiniciarPartida();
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
      mensajeAyuda.value = "No se pudo calcular una sugerencia.";
      return;
    }
    if (partidaTerminada(actual)) return;
    const actualizada = registrarSugerencia(actual);
    partida.value = actualizada;
    persistirPartida(actualizada);
    sugerenciaCasilla.value = respuesta.jugada;
    mensajeAyuda.value = `Jugada sugerida: ${respuesta.jugada}.`;
    opciones.reproducir("sugerencia");
  }

  function pedirAviso(): void {
    if (!avisoDisponible.value) return;
    const actual = partida.value;
    if (partidaTerminada(actual)) return;
    const aviso = avisoDePosicion(actual);
    invalidarSugerencia();
    sugerenciaCasilla.value = null;
    if (aviso === null) {
      mensajeAyuda.value = "No hay avisos para esta posición.";
      return;
    }
    const actualizada = registrarAviso(actual);
    partida.value = actualizada;
    persistirPartida(actualizada);
    mensajeAyuda.value = aviso.mensaje;
    opciones.reproducir("aviso");
  }

  async function deshacerJugadaHumana(): Promise<void> {
    if (partida.value.modo !== "entrenamiento" || !puedeDeshacerVista.value) return;
    cerrarGestor();
    const revertida = deshacerJugada(partida.value);
    if (revertida === null) return;
    limpiarMensajesDuelo();
    resultadoPendiente.value = false;
    partida.value = revertida;
    opciones.reproducir("deshacer");
    persistirPartida(revertida);
    await nextTick();
    opciones.enfocarTablero();
  }

  function abandonarPartida(): void {
    cerrarGestor();
    limpiarMensajesDuelo();
    opciones.limpiarEfectosVictoria();
    opciones.detenerReloj();
    resultadoPendiente.value = false;
    confirmacionNueva.value = false;
    opciones.irA("inicio");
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
    await reiniciarPartida();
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
    if (cierre.estado === "registrada" || cierre.estado === "duplicada") {
      serie.value = cierre.serie;
      opciones.historial.value = cargarHistorial(almacen);
      opciones.logros.value = cargarLogros(almacen);
      persistirPartida(actual, cierre.serie);
    } else if (cierre.estado === "no-guardada") {
      serie.value = cierre.serie;
    }
    if (cierre.estado === "registrada" && cierre.desbloqueos.length > 0) {
      opciones.alConseguirDesbloqueos(cierre.desbloqueos);
    }
  }

  watch(opciones.preferencias, (actualizadas, anteriores) => {
    // Si ya están guardadas vienen de otra pestaña: se aplican sin escribir ni rebotar el evento.
    const remotas = mismasPreferencias(actualizadas, cargarPreferencias(almacen));
    if (!remotas) opciones.alActualizarPreferencias(actualizadas);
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
      partida.value.historial.length === 0 && crearInstantanea(partida.value).posicionBase === undefined;
    if (sinEmpezar) {
      // El turno de la máquina en curso pertenece a la partida anterior: se cancela
      // para que su respuesta no sustituya a la nueva.
      cerrarGestor();
      const nueva = partidaInicialDeSerie(actualizadas, nuevoIdPartida());
      partida.value = nueva.partida;
      serie.value = nueva.serie;
      inicioSesion.value = registrarInicioPartida(nueva.partida);
      if (!remotas) persistirPartida(nueva.partida);
    }
  });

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

  return {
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
    reemplazaGuardado,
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
    reiniciarPartida,
    siguienteRonda,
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
    bloquearGuardado,
  };
}
