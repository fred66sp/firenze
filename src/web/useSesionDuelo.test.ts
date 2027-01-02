import assert from "node:assert/strict";
import { test } from "node:test";
import type { EffectScope, Ref } from "vue";
import { effectScope, nextTick, ref } from "vue";
import type { Partida } from "../dominio/partida.ts";
import { aplicarJugadaHumana, crearPartida } from "../dominio/partida.ts";
import type { GestorIa } from "../ia/gestor.ts";
import type { ResultadoIa } from "../ia/ia.ts";
import type { Cell, Position } from "../motor/reversi.ts";
import { createPosition, legalMoves, parseSquare } from "../motor/reversi.ts";
import type { Almacen } from "../persistencia/almacen.ts";
import { crearAlmacenMemoria } from "../persistencia/almacen.ts";
import { cargarInstantanea, guardarInstantanea } from "../persistencia/instantanea.ts";
import type { Preferencias } from "../persistencia/preferencias.ts";
import {
  cargarPreferencias,
  guardarPreferencias,
  PREFERENCIAS_POR_DEFECTO,
} from "../persistencia/preferencias.ts";
import { CLAVES, VERSION_ESQUEMA } from "../persistencia/registro.ts";
import type { RegistroPartida } from "../progresion/historial.ts";
import type { IdLogro, LogrosPersonaje } from "../progresion/logros.ts";
import type { AccionesPestana } from "./comun/sincronizacionPestanas.ts";
import {
  aplicarCambioPestana,
  mismasPreferencias,
  suscribirSincronizacionPestanas,
} from "./comun/sincronizacionPestanas.ts";
import type { EventoSonido } from "./comun/sonido.ts";
import type { OpcionesSesionDuelo, SesionDuelo } from "./duelo/useSesionDuelo.ts";
import { useSesionDuelo } from "./duelo/useSesionDuelo.ts";
import type { Desbloqueos } from "./progreso/useDesbloqueos.ts";
import { useDesbloqueos } from "./progreso/useDesbloqueos.ts";

interface Montaje {
  readonly scope: EffectScope;
  readonly sesion: SesionDuelo;
  readonly desbloqueos: Desbloqueos;
  readonly preferencias: Ref<Preferencias>;
  readonly historial: Ref<readonly RegistroPartida[]>;
  readonly logros: Ref<LogrosPersonaje>;
  readonly eventos: string[];
  readonly sonidos: EventoSonido[];
  readonly desbloqueosRecibidos: (readonly IdLogro[])[];
  readonly vistas: string[];
  readonly preferenciasActualizadas: Preferencias[];
  readonly gestor: { cancelaciones: number; cierres: number };
}

function montar(
  almacen: Almacen = crearAlmacenMemoria(),
  extras: {
    readonly preferencias?: Preferencias;
    readonly crearGestor?: () => GestorIa;
    readonly alActualizarPreferencias?: (preferencias: Preferencias) => void;
  } = {},
): Montaje {
  const scope = effectScope();
  const preferencias = ref<Preferencias>(extras.preferencias ?? PREFERENCIAS_POR_DEFECTO);
  const historial = ref<readonly RegistroPartida[]>([]);
  const logros = ref<LogrosPersonaje>({});
  const eventos: string[] = [];
  const sonidos: EventoSonido[] = [];
  const desbloqueosRecibidos: (readonly IdLogro[])[] = [];
  const vistas: string[] = [];
  const preferenciasActualizadas: Preferencias[] = [];
  const gestor = { cancelaciones: 0, cierres: 0 };

  const montado = scope.run(() => {
    const desbloqueos = useDesbloqueos();
    const opciones: OpcionesSesionDuelo = {
      almacen,
      preferencias,
      historial,
      logros,
      reproducir: (evento) => {
        sonidos.push(evento);
      },
      alActualizarPreferencias: (actualizadas) => {
        preferenciasActualizadas.push(actualizadas);
        extras.alActualizarPreferencias?.(actualizadas);
      },
      alConseguirDesbloqueos: (ids) => {
        desbloqueosRecibidos.push(ids);
        desbloqueos.encolar(ids);
      },
      limpiarEfectosVictoria: () => {
        eventos.push("limpiar");
      },
      enfocarTablero: () => {
        eventos.push("enfocar");
      },
      iniciarReloj: () => {
        eventos.push("reloj");
      },
      detenerReloj: () => {
        eventos.push("detener-reloj");
      },
      irA: (vista) => {
        vistas.push(vista);
        eventos.push(`vista:${vista}`);
      },
      ...(extras.crearGestor !== undefined ? { crearGestor: extras.crearGestor } : {}),
    };
    const sesion = useSesionDuelo(opciones);
    return { desbloqueos, sesion };
  });
  assert.ok(montado !== undefined);
  return {
    scope,
    sesion: montado.sesion,
    desbloqueos: montado.desbloqueos,
    preferencias,
    historial,
    logros,
    eventos,
    sonidos,
    desbloqueosRecibidos,
    vistas,
    preferenciasActualizadas,
    gestor,
  };
}

function partidaCasiGanada(): Partida {
  const board: Cell[] = Array<Cell>(64).fill("black");
  board[0] = null;
  board[1] = "white";
  return crearPartida({
    id: "p-casi-ganada",
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
    posicionInicial: createPosition(board, "black"),
  });
}

function partidaConId(id: string, posicionInicial: Position): Partida {
  return crearPartida({
    id,
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
    posicionInicial,
  });
}

function partidaTerminadaConId(id: string): Partida {
  const board: Cell[] = Array<Cell>(64).fill("black");
  return partidaConId(id, createPosition(board, "black"));
}

function indiceDe(casilla: string): number {
  const indice = parseSquare(casilla);
  assert.notEqual(indice, null, `casilla inválida: ${casilla}`);
  if (indice === null) throw new Error(`casilla inválida: ${casilla}`);
  return indice;
}

function respuestaPara(posicion: Position): ResultadoIa {
  const jugada = legalMoves(posicion)[0];
  assert.ok(jugada !== undefined, "la posición debe tener alguna jugada legal");
  return { jugada, puntuacion: 0, profundidad: 1, nodos: 1, motivo: "jugada" };
}

test("playAt aplica la jugada humana y persiste la instantánea", async (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion, sonidos } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  await nextTick();

  assert.equal(sesion.partida.value.historial.length, 1);
  assert.equal(sesion.partida.value.historial[0]?.casilla, jugada);
  assert.ok(sonidos.includes("jugada"));
  const restaurada = cargarInstantanea(almacen);
  assert.equal(restaurada.estado, "restaurada");
  if (restaurada.estado === "restaurada") {
    assert.equal(restaurada.partida.historial.length, 1);
  }
});

test("rechaza una jugada no legal con aviso y sin persistir", (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion } = montar(almacen);
  t.after(() => scope.stop());

  sesion.playAt(0);
  assert.equal(sesion.illegalNotice.value, "Jugada no legal en a1.");
  assert.equal(sesion.partida.value.historial.length, 0);
  assert.equal(almacen.obtener(CLAVES.instantanea), null);
});

test("una instantánea incompatible no se sobrescribe ni guarda la partida", async (t) => {
  const almacen = crearAlmacenMemoria();
  const semilla = JSON.stringify({ version: VERSION_ESQUEMA + 1, datos: { futura: true } });
  almacen.poner(CLAVES.instantanea, semilla);
  const { scope, sesion, eventos } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  assert.match(sesion.saveNotice.value ?? "", /versión no admitida/);
  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  await sesion.reiniciarPartida();
  await nextTick();

  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);
  assert.match(sesion.saveNotice.value ?? "", /versión no admitida/);
  assert.deepEqual(eventos.slice(0, 3), ["limpiar", "enfocar", "reloj"]);
});

test("reiniciar cancela la IA en curso y descarta su respuesta tardía", async (t) => {
  const pendiente = {
    resolver: (_resultado: ResultadoIa | null): void => {
      throw new Error("sin solicitud pendiente");
    },
  };
  let posicionSolicitada: Position | null = null;
  let cancelaciones = 0;
  let cierres = 0;
  const montaje = montar(crearAlmacenMemoria(), {
    crearGestor: () => ({
      solicitarJugada: (posicion) => {
        posicionSolicitada = posicion;
        return new Promise((resolve) => {
          pendiente.resolver = resolve;
        });
      },
      cancelar: () => {
        cancelaciones += 1;
      },
      cerrar: () => {
        cierres += 1;
      },
    }),
  });
  t.after(() => montaje.scope.stop());
  const { sesion } = montaje;

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  assert.equal(sesion.pensando.value, true);
  assert.ok(posicionSolicitada !== null);
  const posicionVieja = posicionSolicitada;

  const idViejo = sesion.partida.value.id;
  const reinicio = sesion.reiniciarPartida();
  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.notEqual(sesion.partida.value.id, idViejo);
  const idNuevo = sesion.partida.value.id;

  assert.ok(posicionVieja !== null);
  pendiente.resolver(respuestaPara(posicionVieja));
  await reinicio;
  await nextTick();

  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.equal(sesion.partida.value.id, idNuevo);
  assert.equal(sesion.partida.value.historial.length, 0);
  assert.equal(sesion.pensando.value, false);
});

test("cambiar preferencias reinicia una partida sin empezar y conserva una iniciada", async (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion, preferencias, preferenciasActualizadas } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  const idInicial = sesion.partida.value.id;
  preferencias.value = { ...PREFERENCIAS_POR_DEFECTO, nivel: "dificil", personaje: "humanista" };
  await nextTick();
  assert.equal(preferenciasActualizadas.length, 1);
  assert.notEqual(sesion.partida.value.id, idInicial);
  assert.equal(sesion.partida.value.nivel, "dificil");
  assert.equal(sesion.partida.value.personaje, "humanista");
  const restaurada = cargarInstantanea(almacen);
  assert.equal(restaurada.estado, "restaurada");
  if (restaurada.estado === "restaurada") {
    assert.equal(restaurada.partida.nivel, "dificil");
  }

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  const idConJugada = sesion.partida.value.id;
  preferencias.value = { ...preferencias.value, nivel: "normal" };
  await nextTick();
  assert.equal(preferenciasActualizadas.length, 2);
  assert.equal(sesion.partida.value.id, idConJugada);
  assert.equal(sesion.partida.value.historial.length, 1);
});

test("cerrar una partida terminada registra una vez y encola sus desbloqueos", async (t) => {
  const almacen = crearAlmacenMemoria();
  const casiGanada = partidaCasiGanada();
  assert.equal(guardarInstantanea(almacen, casiGanada, null), true);
  const { scope, sesion, historial, desbloqueos, desbloqueosRecibidos } = montar(almacen);
  t.after(() => scope.stop());

  assert.equal(sesion.resultadoHumano.value, null);
  sesion.playAt(0);
  await nextTick();

  assert.equal(sesion.resultadoHumano.value, "victoria");
  assert.equal(sesion.resultadoPendiente.value, true);
  assert.equal(historial.value.length, 1);
  assert.equal(desbloqueosRecibidos.length, 1);
  assert.ok(desbloqueosRecibidos[0]?.includes("primera_victoria"));
  assert.equal(desbloqueos.desbloqueoActual.value?.id, desbloqueosRecibidos[0]?.[0]);
  const historialSerializado = almacen.obtener(CLAVES.historial) ?? "";
  assert.match(historialSerializado, /p-casi-ganada/);

  const final = sesion.partida.value;
  const sinTerminar = partidaConId("p-casi-ganada", final.posicionBase);
  sesion.partida.value = sinTerminar;
  await nextTick();
  sesion.partida.value = final;
  await nextTick();
  assert.equal(historial.value.length, 1);
  assert.equal(desbloqueosRecibidos.length, 1);
});

test("abandonar limpia efectos, detiene el reloj y navega a inicio en orden", (t) => {
  const { scope, sesion, eventos, vistas } = montar();
  t.after(() => scope.stop());

  sesion.resultadoPendiente.value = true;
  sesion.confirmacionNueva.value = true;
  sesion.abandonarPartida();

  assert.equal(sesion.resultadoPendiente.value, false);
  assert.equal(sesion.confirmacionNueva.value, false);
  assert.deepEqual(vistas, ["inicio"]);
  assert.deepEqual(eventos, ["limpiar", "detener-reloj", "vista:inicio"]);
});

test("deshacer cancela la IA pendiente, restaura la instantánea y enfoca tras nextTick", async (t) => {
  const pendiente = {
    resolver: (_resultado: ResultadoIa | null): void => {
      throw new Error("sin solicitud pendiente");
    },
  };
  let posicionSolicitada: Position | null = null;
  let cancelaciones = 0;
  let cierres = 0;
  const almacen = crearAlmacenMemoria();
  const { scope, sesion, eventos, sonidos } = montar(almacen, {
    preferencias: { ...PREFERENCIAS_POR_DEFECTO, modo: "entrenamiento" },
    crearGestor: () => ({
      solicitarJugada: (posicion) => {
        posicionSolicitada = posicion;
        return new Promise((resolve) => {
          pendiente.resolver = resolve;
        });
      },
      cancelar: () => {
        cancelaciones += 1;
      },
      cerrar: () => {
        cierres += 1;
      },
    }),
  });
  t.after(() => scope.stop());

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  assert.equal(sesion.pensando.value, true);
  assert.ok(posicionSolicitada !== null);
  const posicionVieja = posicionSolicitada;

  const deshacer = sesion.deshacerJugadaHumana();
  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.equal(sesion.partida.value.historial.length, 0);
  assert.ok(sonidos.includes("deshacer"));
  assert.equal(eventos.includes("enfocar"), false);

  pendiente.resolver(respuestaPara(posicionVieja));
  await deshacer;
  await nextTick();
  for (let i = 0; i < 3; i += 1) await Promise.resolve();

  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.equal(eventos.filter((evento) => evento === "enfocar").length, 1);
  assert.equal(sesion.pensando.value, false);
  assert.equal(sesion.partida.value.historial.length, 0);
  assert.equal(sonidos.includes("rival"), false);
  const restaurada = cargarInstantanea(almacen);
  assert.equal(restaurada.estado, "restaurada");
  if (restaurada.estado === "restaurada") {
    assert.equal(restaurada.partida.historial.length, 0);
  }
});

test("una sugerencia tardía tras reiniciar no aplica sugerencia ni suena", async (t) => {
  const pendiente = {
    resolver: (_resultado: ResultadoIa | null): void => {
      throw new Error("sin solicitud pendiente");
    },
  };
  let posicionSolicitada: Position | null = null;
  let cancelaciones = 0;
  let cierres = 0;
  const { scope, sesion, sonidos } = montar(crearAlmacenMemoria(), {
    crearGestor: () => ({
      solicitarJugada: (posicion) => {
        posicionSolicitada = posicion;
        return new Promise((resolve) => {
          pendiente.resolver = resolve;
        });
      },
      cancelar: () => {
        cancelaciones += 1;
      },
      cerrar: () => {
        cierres += 1;
      },
    }),
  });
  t.after(() => scope.stop());

  const solicitud = sesion.pedirSugerencia();
  assert.equal(sesion.sugerenciaPensando.value, true);
  assert.ok(posicionSolicitada !== null);
  const posicionVieja = posicionSolicitada;
  const idViejo = sesion.partida.value.id;

  const reinicio = sesion.reiniciarPartida();
  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.equal(sesion.sugerenciaPensando.value, false);
  assert.notEqual(sesion.partida.value.id, idViejo);

  pendiente.resolver(respuestaPara(posicionVieja));
  await solicitud;
  await reinicio;
  await nextTick();

  assert.equal(cancelaciones, 1);
  assert.equal(cierres, 1);
  assert.equal(sesion.sugerenciaCasilla.value, null);
  assert.equal(sesion.mensajeAyuda.value, null);
  assert.equal(sesion.textoAreaAyuda.value, "");
  assert.equal(sesion.sugerenciaPensando.value, false);
  assert.equal(sonidos.includes("sugerencia"), false);
});

test("un fallo solo al guardar o un almacén no disponible avisan sin impedir jugar", async (t) => {
  const memoria = crearAlmacenMemoria();
  const falloGuardado: Almacen = {
    obtener: (clave) => memoria.obtener(clave),
    poner: () => false,
    quitar: (clave) => memoria.quitar(clave),
    claves: () => memoria.claves(),
  };
  const noDisponible: Almacen = {
    obtener: () => {
      throw new Error("no disponible");
    },
    poner: () => {
      throw new Error("no disponible");
    },
    quitar: () => {
      throw new Error("no disponible");
    },
    claves: () => {
      throw new Error("no disponible");
    },
  };
  const crearGestor = (): GestorIa => ({
    solicitarJugada: () => Promise.resolve(null),
    cancelar: () => undefined,
    cerrar: () => undefined,
  });
  const guardado = montar(falloGuardado, { crearGestor });
  const sinAlmacen = montar(noDisponible, { crearGestor });
  t.after(() => {
    guardado.scope.stop();
    sinAlmacen.scope.stop();
  });

  const jugadaGuardado = legalMoves(guardado.sesion.partida.value.posicion)[0];
  assert.ok(jugadaGuardado !== undefined);
  guardado.sesion.playAt(indiceDe(jugadaGuardado));
  assert.match(guardado.sesion.saveNotice.value ?? "", /No se pudo guardar la partida en este navegador\./);
  assert.equal(guardado.sesion.partida.value.historial.length, 1);

  assert.match(
    sinAlmacen.sesion.saveNotice.value ?? "",
    /No se puede guardar la partida en este navegador\./,
  );
  const jugadaSinAlmacen = legalMoves(sinAlmacen.sesion.partida.value.posicion)[0];
  assert.ok(jugadaSinAlmacen !== undefined);
  sinAlmacen.sesion.playAt(indiceDe(jugadaSinAlmacen));
  assert.match(
    sinAlmacen.sesion.saveNotice.value ?? "",
    /No se puede guardar la partida en este navegador\./,
  );
  assert.equal(sinAlmacen.sesion.partida.value.historial.length, 1);
  await nextTick();
});

test("si el rival no devuelve jugada avisa y deja de pensar", async (t) => {
  const pendiente = {
    resolver: (_resultado: ResultadoIa | null): void => {
      throw new Error("sin solicitud pendiente");
    },
  };
  const { scope, sesion } = montar(crearAlmacenMemoria(), {
    crearGestor: () => ({
      solicitarJugada: () =>
        new Promise((resolve) => {
          pendiente.resolver = resolve;
        }),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  assert.equal(sesion.pensando.value, true);
  assert.equal(sesion.avisoMaquina.value, null);

  pendiente.resolver(null);
  for (let i = 0; i < 4; i += 1) await Promise.resolve();
  await nextTick();

  assert.equal(sesion.pensando.value, false);
  assert.equal(sesion.avisoMaquina.value, "El rival no pudo completar su jugada. Se detiene la espera.");
});

test("useDesbloqueos encola, cierra y respeta el resplandor permitido", () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "window");
  const timers: { readonly id: number; readonly callback: () => void }[] = [];
  const limpiados: number[] = [];
  let siguienteId = 1;
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      setTimeout: (callback: () => void) => {
        const id = siguienteId;
        siguienteId += 1;
        timers.push({ id, callback });
        return id;
      },
      clearTimeout: (id: number) => {
        limpiados.push(id);
      },
    },
  });
  try {
    const scope = effectScope();
    const desbloqueos = scope.run(() => useDesbloqueos());
    assert.ok(desbloqueos !== undefined);
    const idActual = (): string | null => desbloqueos.desbloqueoActual.value?.id ?? null;

    desbloqueos.encolar([]);
    assert.equal(idActual(), null);
    desbloqueos.encolar(["primera_victoria", "victoria_facil"]);
    assert.equal(idActual(), "primera_victoria");
    assert.equal(desbloqueos.restantesDesbloqueos.value, 1);

    desbloqueos.dispararResplandor(false);
    assert.deepEqual([...desbloqueos.logrosResaltados.value], []);
    assert.equal(timers.length, 0);

    desbloqueos.dispararResplandor(true);
    assert.deepEqual([...desbloqueos.logrosResaltados.value], ["primera_victoria", "victoria_facil"]);
    assert.equal(timers.length, 1);
    timers[0]?.callback();
    assert.deepEqual([...desbloqueos.logrosResaltados.value], []);

    desbloqueos.cerrarDesbloqueo();
    assert.equal(idActual(), "victoria_facil");
    assert.equal(desbloqueos.restantesDesbloqueos.value, 0);
    desbloqueos.cerrarDesbloqueo();
    assert.equal(idActual(), null);

    desbloqueos.encolar(["serie_ganada"]);
    desbloqueos.dispararResplandor(true);
    const ultimoTimer = timers.at(-1);
    assert.ok(ultimoTimer !== undefined);
    desbloqueos.cancelarResplandor();
    assert.equal(limpiados.includes(ultimoTimer.id), true);
    assert.deepEqual([...desbloqueos.logrosResaltados.value], []);
    desbloqueos.dispararResplandor(true);
    assert.deepEqual([...desbloqueos.logrosResaltados.value], []);
    scope.stop();
  } finally {
    if (anterior !== undefined) Object.defineProperty(globalThis, "window", anterior);
    else delete (globalThis as { window?: unknown }).window;
  }
});

test("una serie abierta en ronda 2 sin jugadas está en curso y pide confirmación", (t) => {
  const almacen = crearAlmacenMemoria();
  const partida = crearPartida({
    id: "p-r2",
    modo: "mejor_de_tres",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
  });
  assert.equal(
    guardarInstantanea(almacen, partida, {
      nivel: "normal",
      victorias: 1,
      derrotas: 0,
      empates: 0,
      ronda: 2,
    }),
    true,
  );
  const { scope, sesion } = montar(almacen);
  t.after(() => scope.stop());

  assert.equal(sesion.hayPartidaEnCurso.value, true);
  const idAntes = sesion.partida.value.id;
  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.partida.value.id, idAntes);
});

test("una serie abierta tras terminar una ronda está en curso y pide confirmación", (t) => {
  const almacen = crearAlmacenMemoria();
  assert.equal(
    guardarInstantanea(almacen, partidaTerminadaConId("p-base"), {
      nivel: "normal",
      victorias: 1,
      derrotas: 0,
      empates: 0,
      ronda: 2,
    }),
    true,
  );
  const { scope, sesion } = montar(almacen);
  t.after(() => scope.stop());

  assert.equal(sesion.partida.value.id, "p-base-r2");
  assert.equal(sesion.partida.value.historial.length, 0);
  assert.equal(sesion.hayPartidaEnCurso.value, true);
  const idAntes = sesion.partida.value.id;
  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.partida.value.id, idAntes);
});

test("una serie abierta entre rondas de la misma sesión está en curso y pide confirmación", async (t) => {
  const almacen = crearAlmacenMemoria();
  const board: Cell[] = Array<Cell>(64).fill("black");
  board[0] = null;
  board[1] = "white";
  const partida = crearPartida({
    id: "p-serie-r1",
    modo: "mejor_de_tres",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
    posicionInicial: createPosition(board, "black"),
  });
  assert.equal(
    guardarInstantanea(almacen, partida, {
      nivel: "normal",
      victorias: 0,
      derrotas: 0,
      empates: 0,
      ronda: 1,
    }),
    true,
  );
  const { scope, sesion } = montar(almacen, {
    preferencias: { ...PREFERENCIAS_POR_DEFECTO, modo: "mejor_de_tres" },
  });
  t.after(() => scope.stop());

  assert.equal(sesion.hayPartidaEnCurso.value, false);
  sesion.playAt(0);
  await nextTick();
  assert.equal(sesion.resultadoHumano.value, "victoria");
  assert.equal(sesion.serie.value?.ronda, 2);
  assert.equal(sesion.hayPartidaEnCurso.value, true);
  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
});

test("una serie terminada reinicia sin pedir confirmación", async (t) => {
  const almacen = crearAlmacenMemoria();
  assert.equal(
    guardarInstantanea(almacen, partidaTerminadaConId("p-r2"), {
      nivel: "normal",
      victorias: 2,
      derrotas: 0,
      empates: 0,
      ronda: 3,
    }),
    true,
  );
  const { scope, sesion } = montar(almacen, {
    preferencias: { ...PREFERENCIAS_POR_DEFECTO, modo: "mejor_de_tres" },
  });
  t.after(() => scope.stop());

  assert.equal(sesion.serie.value?.ronda, 1);
  assert.equal(sesion.hayPartidaEnCurso.value, false);
  sesion.solicitarNuevaPartida();
  await nextTick();
  assert.equal(sesion.confirmacionNueva.value, false);
});

test("una partida normal sin jugadas no está en curso", async (t) => {
  const { scope, sesion } = montar();
  t.after(() => scope.stop());

  assert.equal(sesion.hayPartidaEnCurso.value, false);
  sesion.solicitarNuevaPartida();
  await nextTick();
  assert.equal(sesion.confirmacionNueva.value, false);
});

test("una partida normal con jugadas está en curso y pide confirmación", (t) => {
  const almacen = crearAlmacenMemoria();
  const inicial = crearPartida({
    id: "p-jugada",
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
  });
  const jugada = legalMoves(inicial.posicion)[0];
  assert.ok(jugada !== undefined);
  const resultado = aplicarJugadaHumana(inicial, jugada);
  if (!resultado.ok) throw new Error("la jugada legal debe aplicarse");
  assert.equal(guardarInstantanea(almacen, resultado.partida, null), true);
  const { scope, sesion } = montar(almacen);
  t.after(() => scope.stop());

  assert.equal(sesion.hayPartidaEnCurso.value, true);
  const idAntes = sesion.partida.value.id;
  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.partida.value.id, idAntes);
});

test("pedirSugerencia y pedirAviso persisten el contador de ayuda al momento", async (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: (posicion) => Promise.resolve(respuestaPara(posicion)),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());
  assert.equal(cargarInstantanea(almacen).estado, "ausente");

  await sesion.pedirSugerencia();
  assert.equal(sesion.partida.value.ayudas.sugerencias, 1);
  const trasSugerencia = cargarInstantanea(almacen);
  assert.equal(trasSugerencia.estado, "restaurada");
  if (trasSugerencia.estado === "restaurada") {
    assert.equal(trasSugerencia.partida.ayudas.sugerencias, 1);
    assert.equal(trasSugerencia.partida.ayudas.avisos, 0);
  }

  sesion.pedirAviso();
  assert.equal(sesion.partida.value.ayudas.avisos, 1);
  const trasAviso = cargarInstantanea(almacen);
  assert.equal(trasAviso.estado, "restaurada");
  if (trasAviso.estado === "restaurada") {
    assert.equal(trasAviso.partida.ayudas.sugerencias, 1);
    assert.equal(trasAviso.partida.ayudas.avisos, 1);
  }
});

test("pedirSugerencia no persiste si el gestor no devuelve jugada", async (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  await sesion.pedirSugerencia();
  assert.equal(sesion.partida.value.ayudas.sugerencias, 0);
  assert.equal(sesion.mensajeAyuda.value, "No se pudo calcular una sugerencia.");
  assert.equal(almacen.obtener(CLAVES.instantanea), null);
});

test("pedirAviso y pedirSugerencia no persisten con la partida terminada", async (t) => {
  const almacen = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(almacen, partidaCasiGanada(), null), true);
  const { scope, sesion } = montar(almacen);
  t.after(() => scope.stop());

  sesion.playAt(0);
  await nextTick();
  assert.equal(sesion.resultadoHumano.value, "victoria");
  assert.equal(almacen.quitar(CLAVES.instantanea), true);

  sesion.pedirAviso();
  await sesion.pedirSugerencia();
  assert.equal(sesion.partida.value.ayudas.avisos, 0);
  assert.equal(sesion.partida.value.ayudas.sugerencias, 0);
  assert.equal(almacen.obtener(CLAVES.instantanea), null);
});

test("bloquearGuardado impide nuevas instantáneas y avisa", async (t) => {
  const almacen = crearAlmacenMemoria();
  const { scope, sesion } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  await nextTick();
  const idConJugada = sesion.partida.value.id;
  assert.notEqual(almacen.obtener(CLAVES.instantanea), null);

  sesion.bloquearGuardado("Otra pestaña ha modificado la partida guardada.");
  await sesion.reiniciarPartida();
  await nextTick();

  assert.notEqual(sesion.partida.value.id, idConJugada);
  const restaurada = cargarInstantanea(almacen);
  assert.equal(restaurada.estado, "restaurada");
  if (restaurada.estado === "restaurada") {
    assert.equal(restaurada.partida.id, idConJugada);
  }
  assert.equal(sesion.saveNotice.value, "Otra pestaña ha modificado la partida guardada.");
});

test("con bloqueo de otra pestaña, una partida nueva avisa, cancelar no sobrescribe y confirmar reanuda el guardado", async (t) => {
  const almacen = crearAlmacenMemoria();
  const base = crearPartida({
    id: "p-otra",
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
  });
  const jugadaInicial = legalMoves(base.posicion)[0];
  assert.ok(jugadaInicial !== undefined);
  const resultadoInicial = aplicarJugadaHumana(base, jugadaInicial);
  if (!resultadoInicial.ok) throw new Error("la jugada legal debe aplicarse");
  assert.equal(guardarInstantanea(almacen, resultadoInicial.partida, null), true);
  const semilla = almacen.obtener(CLAVES.instantanea);
  assert.ok(semilla !== null);
  const { scope, sesion } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  assert.equal(sesion.hayPartidaEnCurso.value, true);
  sesion.bloquearGuardado(
    "Otra pestaña ha modificado la partida guardada; no se sobrescribirá ni se guardará esta.",
  );
  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.reemplazaGuardado.value, true);
  assert.equal(sesion.partida.value.id, "p-otra");
  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);

  sesion.cancelarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, false);
  assert.equal(sesion.reemplazaGuardado.value, false);
  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);

  await sesion.empezarPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.reemplazaGuardado.value, true);
  assert.equal(sesion.partida.value.id, "p-otra");
  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);

  await sesion.confirmarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, false);
  assert.equal(sesion.reemplazaGuardado.value, false);
  assert.notEqual(sesion.partida.value.id, "p-otra");
  assert.equal(sesion.saveNotice.value, null);
  const trasConfirmar = cargarInstantanea(almacen);
  assert.equal(trasConfirmar.estado, "restaurada");
  if (trasConfirmar.estado === "restaurada") {
    assert.equal(trasConfirmar.partida.id, sesion.partida.value.id);
  }

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  await nextTick();
  assert.equal(sesion.saveNotice.value, null);
  const trasJugada = cargarInstantanea(almacen);
  assert.equal(trasJugada.estado, "restaurada");
  if (trasJugada.estado === "restaurada") {
    assert.equal(trasJugada.partida.id, sesion.partida.value.id);
    assert.equal(trasJugada.partida.historial.length, 1);
  }
});

test("con una instantánea incompatible, pedir o confirmar una partida nueva no levanta el bloqueo", async (t) => {
  const almacen = crearAlmacenMemoria();
  const semilla = JSON.stringify({ version: VERSION_ESQUEMA + 1, datos: { futura: true } });
  almacen.poner(CLAVES.instantanea, semilla);
  const { scope, sesion } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  t.after(() => scope.stop());

  const jugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  sesion.playAt(indiceDe(jugada));
  await nextTick();
  assert.equal(sesion.hayPartidaEnCurso.value, true);

  sesion.solicitarNuevaPartida();
  assert.equal(sesion.confirmacionNueva.value, true);
  assert.equal(sesion.reemplazaGuardado.value, false);
  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);

  await sesion.confirmarNuevaPartida();
  await sesion.empezarPartida();
  const otraJugada = legalMoves(sesion.partida.value.posicion)[0];
  assert.ok(otraJugada !== undefined);
  sesion.playAt(indiceDe(otraJugada));
  await nextTick();

  assert.equal(almacen.obtener(CLAVES.instantanea), semilla);
  assert.match(sesion.saveNotice.value ?? "", /versión no admitida/);
});

test("la pestaña A recibe el evento storage de B, avisa y no sobrescribe lo guardado por B", async () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "window");
  type Oyente = (evento: { readonly key: string | null }) => void;
  const oyentes: Oyente[] = [];
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      addEventListener: (_tipo: string, oyente: Oyente) => {
        oyentes.push(oyente);
      },
      removeEventListener: (_tipo: string, oyente: Oyente) => {
        const indice = oyentes.indexOf(oyente);
        if (indice >= 0) oyentes.splice(indice, 1);
      },
    },
  });
  const almacen = crearAlmacenMemoria();
  const crearGestor = (): GestorIa => ({
    solicitarJugada: () => Promise.resolve(null),
    cancelar: () => undefined,
    cerrar: () => undefined,
  });
  const a = montar(almacen, { crearGestor });
  const b = montar(almacen, { crearGestor });
  let detener: (() => void) | null = null;
  try {
    detener = suscribirSincronizacionPestanas({
      recargarHistorial: () => undefined,
      recargarLogros: () => undefined,
      bloquearInstantanea: () => {
        a.sesion.bloquearGuardado(
          "Otra pestaña ha modificado la partida guardada; no se sobrescribirá ni se guardará esta.",
        );
      },
      recargarPreferencias: () => undefined,
    });

    const jugadaB = legalMoves(b.sesion.partida.value.posicion)[0];
    assert.ok(jugadaB !== undefined);
    b.sesion.playAt(indiceDe(jugadaB));
    await nextTick();
    const guardadoB = almacen.obtener(CLAVES.instantanea);
    assert.ok(guardadoB !== null);
    const idB = b.sesion.partida.value.id;

    const oyente = oyentes[0];
    assert.ok(oyente !== undefined);
    oyente({ key: CLAVES.instantanea });
    assert.match(a.sesion.saveNotice.value ?? "", /Otra pestaña/);

    const jugadaA = legalMoves(a.sesion.partida.value.posicion)[0];
    assert.ok(jugadaA !== undefined);
    a.sesion.playAt(indiceDe(jugadaA));
    await nextTick();

    assert.equal(almacen.obtener(CLAVES.instantanea), guardadoB);
    const restaurada = cargarInstantanea(almacen);
    assert.equal(restaurada.estado, "restaurada");
    if (restaurada.estado === "restaurada") {
      assert.equal(restaurada.partida.id, idB);
    }
  } finally {
    detener?.();
    a.scope.stop();
    b.scope.stop();
    if (anterior !== undefined) Object.defineProperty(globalThis, "window", anterior);
    else delete (globalThis as { window?: unknown }).window;
  }
});

test("el evento storage de preferencias actualiza la interfaz y respeta una partida empezada", async () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis, "window");
  type Oyente = (evento: { readonly key: string | null }) => void;
  const oyentes: Oyente[] = [];
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    writable: true,
    value: {
      addEventListener: (_tipo: string, oyente: Oyente) => {
        oyentes.push(oyente);
      },
      removeEventListener: (_tipo: string, oyente: Oyente) => {
        const indice = oyentes.indexOf(oyente);
        if (indice >= 0) oyentes.splice(indice, 1);
      },
    },
  });
  const almacen = crearAlmacenMemoria();
  const { scope, sesion, preferencias, preferenciasActualizadas } = montar(almacen, {
    crearGestor: () => ({
      solicitarJugada: () => Promise.resolve(null),
      cancelar: () => undefined,
      cerrar: () => undefined,
    }),
  });
  let detener: (() => void) | null = null;
  try {
    detener = suscribirSincronizacionPestanas({
      recargarHistorial: () => undefined,
      recargarLogros: () => undefined,
      bloquearInstantanea: () => undefined,
      recargarPreferencias: () => {
        preferencias.value = cargarPreferencias(almacen);
      },
    });
    const oyente = oyentes[0];
    assert.ok(oyente !== undefined);

    const remotas = {
      ...PREFERENCIAS_POR_DEFECTO,
      sonido: false,
      animacionFondo: false,
      personaje: "humanista",
      nivel: "dificil" as const,
    };
    assert.equal(guardarPreferencias(almacen, remotas), true);
    const idInicial = sesion.partida.value.id;
    oyente({ key: CLAVES.preferencias });
    await nextTick();

    assert.deepEqual(preferencias.value, remotas);
    assert.equal(preferenciasActualizadas.length, 0);
    assert.notEqual(sesion.partida.value.id, idInicial);
    assert.equal(sesion.partida.value.nivel, "dificil");
    assert.equal(sesion.partida.value.personaje, "humanista");
    assert.equal(almacen.obtener(CLAVES.instantanea), null);

    const jugada = legalMoves(sesion.partida.value.posicion)[0];
    assert.ok(jugada !== undefined);
    sesion.playAt(indiceDe(jugada));
    await nextTick();
    const idConJugada = sesion.partida.value.id;
    assert.equal(sesion.partida.value.historial.length, 1);
    const instantaneaAntes = almacen.obtener(CLAVES.instantanea);

    const remotasMientrasJuega = {
      ...remotas,
      nivel: "normal" as const,
      color: "blancas" as const,
      ayudas: { sugerencias: false, avisos: false },
    };
    assert.equal(guardarPreferencias(almacen, remotasMientrasJuega), true);
    const preferenciasAntes = almacen.obtener(CLAVES.preferencias);
    oyente({ key: CLAVES.preferencias });
    await nextTick();

    assert.deepEqual(preferencias.value, remotasMientrasJuega);
    assert.equal(preferenciasActualizadas.length, 0);
    assert.equal(sesion.partida.value.id, idConJugada);
    assert.equal(sesion.partida.value.historial.length, 1);
    assert.equal(sesion.partida.value.nivel, "dificil");
    assert.equal(almacen.obtener(CLAVES.instantanea), instantaneaAntes);
    assert.equal(almacen.obtener(CLAVES.preferencias), preferenciasAntes);
  } finally {
    detener?.();
    scope.stop();
    if (anterior !== undefined) Object.defineProperty(globalThis, "window", anterior);
    else delete (globalThis as { window?: unknown }).window;
  }
});

interface EventoAlmacen {
  readonly destino: "A" | "B";
  readonly clave: string;
}

function crearAlmacenCompartido(): {
  readonly base: Almacen;
  readonly almacenDe: (pestana: "A" | "B") => Almacen;
  readonly escriturasDe: (pestana: "A" | "B") => string[];
  readonly cola: EventoAlmacen[];
} {
  const base = crearAlmacenMemoria();
  const cola: EventoAlmacen[] = [];
  const escrituras: { A: string[]; B: string[] } = { A: [], B: [] };
  function almacenDe(pestana: "A" | "B"): Almacen {
    const otra = pestana === "A" ? "B" : "A";
    const registrar = (clave: string): void => {
      escrituras[pestana].push(clave);
      cola.push({ destino: otra, clave });
    };
    return {
      obtener: (clave) => base.obtener(clave),
      poner: (clave, valor) => {
        if (!base.poner(clave, valor)) return false;
        registrar(clave);
        return true;
      },
      quitar: (clave) => {
        if (!base.quitar(clave)) return false;
        registrar(clave);
        return true;
      },
      claves: () => base.claves(),
    };
  }
  return { base, almacenDe, escriturasDe: (pestana) => escrituras[pestana], cola };
}

test("dos pestañas sin jugadas: A cambia el color y B adopta las preferencias sin escribir ni bloquearse", async (t) => {
  const aviso = "Otra pestaña ha modificado la partida guardada; no se sobrescribirá ni se guardará esta.";
  const crearGestor = (): GestorIa => ({
    solicitarJugada: () => Promise.resolve(null),
    cancelar: () => undefined,
    cerrar: () => undefined,
  });
  const compartido = crearAlmacenCompartido();
  const inicial = { ...PREFERENCIAS_POR_DEFECTO, color: "blancas" as const };
  assert.equal(guardarPreferencias(compartido.base, inicial), true);
  const almacenA = compartido.almacenDe("A");
  const almacenB = compartido.almacenDe("B");
  const simularApp =
    (almacen: Almacen) =>
    (actualizadas: Preferencias): void => {
      if (!mismasPreferencias(actualizadas, cargarPreferencias(almacen))) {
        guardarPreferencias(almacen, actualizadas);
      }
    };
  const a = montar(almacenA, {
    preferencias: inicial,
    crearGestor,
    alActualizarPreferencias: simularApp(almacenA),
  });
  const b = montar(almacenB, {
    preferencias: inicial,
    crearGestor,
    alActualizarPreferencias: simularApp(almacenB),
  });
  t.after(() => {
    a.scope.stop();
    b.scope.stop();
  });

  const acciones = (montaje: Montaje, almacen: Almacen): AccionesPestana => ({
    recargarHistorial: () => undefined,
    recargarLogros: () => undefined,
    bloquearInstantanea: () => {
      montaje.sesion.bloquearGuardado(aviso);
    },
    recargarPreferencias: () => {
      montaje.preferencias.value = cargarPreferencias(almacen);
    },
  });
  const porPestana: Record<"A" | "B", AccionesPestana> = {
    A: acciones(a, almacenA),
    B: acciones(b, almacenB),
  };

  a.preferencias.value = { ...a.preferencias.value, color: "negras" };
  await nextTick();
  assert.deepEqual(compartido.escriturasDe("A"), [CLAVES.preferencias, CLAVES.instantanea]);

  while (compartido.cola.length > 0) {
    const evento = compartido.cola.shift();
    assert.ok(evento !== undefined);
    aplicarCambioPestana(evento.clave, porPestana[evento.destino]);
    await nextTick();
  }

  assert.deepEqual(compartido.escriturasDe("B"), []);
  assert.equal(compartido.cola.length, 0);
  assert.equal(b.preferencias.value.color, "negras");
  assert.equal(a.sesion.partida.value.colorHumano, "black");
  assert.equal(b.sesion.partida.value.colorHumano, "black");
  assert.equal(a.sesion.saveNotice.value, null);
  assert.equal(b.sesion.saveNotice.value, null);
  assert.equal(cargarPreferencias(compartido.base).color, "negras");
  const guardada = cargarInstantanea(compartido.base);
  assert.equal(guardada.estado, "restaurada");
  if (guardada.estado === "restaurada") {
    assert.equal(guardada.partida.colorHumano, "black");
    assert.equal(guardada.partida.historial.length, 0);
  }

  const jugada = legalMoves(b.sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  b.sesion.playAt(indiceDe(jugada));
  await nextTick();
  assert.equal(b.sesion.partida.value.historial.length, 1);
  assert.deepEqual(compartido.escriturasDe("B"), [CLAVES.instantanea]);
  assert.equal(b.sesion.saveNotice.value, null);
});

test("un cambio de instantánea sin actividad no bloquea; con jugadas o serie en curso sí avisa", async (t) => {
  const aviso = "Otra pestaña ha modificado la partida guardada; no se sobrescribirá ni se guardará esta.";
  const crearGestor = (): GestorIa => ({
    solicitarJugada: () => Promise.resolve(null),
    cancelar: () => undefined,
    cerrar: () => undefined,
  });
  const almacenSinActividad = crearAlmacenMemoria();
  const almacenLocal = crearAlmacenMemoria();
  const almacenSerieGuardada = crearAlmacenMemoria();
  const almacenJugadasGuardadas = crearAlmacenMemoria();
  const sinActividad = montar(almacenSinActividad, { crearGestor });
  const local = montar(almacenLocal, { crearGestor });
  const serieGuardada = montar(almacenSerieGuardada, { crearGestor });
  const serieLocal = montar(crearAlmacenMemoria(), {
    crearGestor,
    preferencias: { ...PREFERENCIAS_POR_DEFECTO, modo: "mejor_de_tres" },
  });
  const jugadasGuardadas = montar(almacenJugadasGuardadas, { crearGestor });
  t.after(() => {
    sinActividad.scope.stop();
    local.scope.stop();
    serieGuardada.scope.stop();
    serieLocal.scope.stop();
    jugadasGuardadas.scope.stop();
  });

  const base = crearPartida({
    id: "p-otra",
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
  });
  assert.equal(guardarInstantanea(almacenSinActividad, base, null), true);
  sinActividad.sesion.bloquearGuardado(aviso);
  assert.equal(sinActividad.sesion.saveNotice.value, null);

  const jugada = legalMoves(local.sesion.partida.value.posicion)[0];
  assert.ok(jugada !== undefined);
  local.sesion.playAt(indiceDe(jugada));
  await nextTick();
  assert.equal(local.sesion.partida.value.historial.length, 1);
  assert.equal(almacenLocal.quitar(CLAVES.instantanea), true);
  local.sesion.bloquearGuardado(aviso);
  assert.equal(local.sesion.saveNotice.value, aviso);

  assert.equal(
    guardarInstantanea(
      almacenSerieGuardada,
      crearPartida({
        id: "p-serie",
        modo: "mejor_de_tres",
        nivel: "normal",
        color: "negras",
        personaje: "estratega",
      }),
      { nivel: "normal", victorias: 0, derrotas: 0, empates: 0, ronda: 1 },
    ),
    true,
  );
  serieGuardada.sesion.bloquearGuardado(aviso);
  assert.equal(serieGuardada.sesion.saveNotice.value, aviso);

  serieLocal.sesion.bloquearGuardado(aviso);
  assert.equal(serieLocal.sesion.saveNotice.value, aviso);

  const jugadaGuardada = legalMoves(base.posicion)[0];
  assert.ok(jugadaGuardada !== undefined);
  const resultado = aplicarJugadaHumana(base, jugadaGuardada);
  if (!resultado.ok) throw new Error("la jugada legal debe aplicarse");
  assert.equal(guardarInstantanea(almacenJugadasGuardadas, resultado.partida, null), true);
  jugadasGuardadas.sesion.bloquearGuardado(aviso);
  assert.equal(jugadasGuardadas.sesion.saveNotice.value, aviso);
});
