import assert from "node:assert/strict";
import { test } from "node:test";
import type { Partida } from "../dominio/partida.ts";
import {
  aplicarJugadaHumana,
  aplicarJugadaMaquina,
  crearPartida,
  PERSONAJE_PREDETERMINADO,
  registrarAviso,
  registrarSugerencia,
} from "../dominio/partida.ts";
import { crearSerie, registrarResultado } from "../dominio/serie.ts";
import { SAVE_KEY } from "../duelo/save.ts";
import type { Board, Cell, Position } from "../motor/reversi.ts";
import { applyMove, createPosition, initialPosition, legalMoves, parseSquare } from "../motor/reversi.ts";
import type { Almacen } from "./almacen.ts";
import { crearAlmacenMemoria } from "./almacen.ts";
import type { InstantaneaGuardada } from "./instantanea.ts";
import { cargarInstantanea, crearInstantanea, guardarInstantanea } from "./instantanea.ts";
import { migrarLegado } from "./legado.ts";
import type { Preferencias } from "./preferencias.ts";
import {
  cargarPreferencias,
  esPreferencias,
  guardarPreferencias,
  PREFERENCIAS_POR_DEFECTO,
} from "./preferencias.ts";
import { CLAVES, cargarRegistro, guardarRegistro, VERSION_ESQUEMA } from "./registro.ts";

interface Operacion {
  readonly tipo: "obtener" | "poner" | "quitar";
  readonly clave: string;
}

function espiar(almacen: Almacen): { almacen: Almacen; operaciones: Operacion[] } {
  const operaciones: Operacion[] = [];
  const envuelto: Almacen = {
    obtener(clave: string): string | null {
      operaciones.push({ tipo: "obtener", clave });
      return almacen.obtener(clave);
    },
    poner(clave: string, valor: string): boolean {
      operaciones.push({ tipo: "poner", clave });
      return almacen.poner(clave, valor);
    },
    quitar(clave: string): boolean {
      operaciones.push({ tipo: "quitar", clave });
      return almacen.quitar(clave);
    },
    claves(): readonly string[] {
      return almacen.claves();
    },
  };
  return { almacen: envuelto, operaciones };
}

function almacenQueFalla(): Almacen {
  return {
    obtener(): string | null {
      throw new Error("lectura denegada");
    },
    poner(): boolean {
      throw new Error("escritura denegada");
    },
    quitar(): boolean {
      throw new Error("borrado denegado");
    },
    claves(): readonly string[] {
      throw new Error("claves denegadas");
    },
  };
}

function contenido(almacen: Almacen): Record<string, string> {
  const salida: Record<string, string> = {};
  for (const clave of almacen.claves()) {
    const valor = almacen.obtener(clave);
    if (valor !== null) salida[clave] = valor;
  }
  return salida;
}

const esTexto = (valor: unknown): valor is string => typeof valor === "string";

function boardWith(black: readonly string[], white: readonly string[]): Board {
  const board = Array<Cell>(64).fill(null);
  for (const name of black) {
    const index = parseSquare(name);
    assert.notEqual(index, null, `casilla inválida: ${name}`);
    if (index !== null) board[index] = "black";
  }
  for (const name of white) {
    const index = parseSquare(name);
    assert.notEqual(index, null, `casilla inválida: ${name}`);
    if (index !== null) board[index] = "white";
  }
  return board;
}

function trasJugadaHumana(position: Position, casilla: string): Position {
  const jugada = applyMove(position, casilla);
  assert.equal(jugada.ok, true, `jugada rechazada: ${casilla}`);
  if (!jugada.ok) throw new Error(`jugada rechazada: ${casilla}`);
  let actual = jugada.position;
  while (!actual.over && actual.turn === "white") {
    const respuesta = legalMoves(actual)[0];
    if (respuesta === undefined) break;
    const siguiente = applyMove(actual, respuesta);
    if (!siguiente.ok) break;
    actual = siguiente.position;
  }
  return actual;
}

function partidaJugada(): Partida {
  const base = crearPartida({
    id: "partida-1",
    modo: "clasica",
    nivel: "normal",
    color: "negras",
    personaje: "estratega",
    azar: () => 0,
  });
  let partida = registrarSugerencia(registrarAviso(base));
  const humana = legalMoves(partida.posicion)[0];
  assert.ok(humana);
  if (humana === undefined) throw new Error("sin jugada humana");
  const primera = aplicarJugadaHumana(partida, humana);
  assert.equal(primera.ok, true);
  if (!primera.ok) throw new Error("jugada humana rechazada");
  partida = primera.partida;

  const maquina = legalMoves(partida.posicion)[0];
  assert.ok(maquina);
  if (maquina === undefined) throw new Error("sin jugada de máquina");
  const segunda = aplicarJugadaMaquina(partida, maquina);
  assert.equal(segunda.ok, true);
  if (!segunda.ok) throw new Error("jugada de máquina rechazada");
  return segunda.partida;
}

function instantaneaBase(): InstantaneaGuardada {
  return {
    id: "partida-x",
    modo: "clasica",
    nivel: "normal",
    colorElegido: "negras",
    colorHumano: "black",
    personaje: "estratega",
    historial: [],
    ayudas: { sugerencias: 0, avisos: 0, deshaceres: 0 },
  };
}

function ponerRegistroCrudo(almacen: Almacen, clave: string, datos: unknown, version: unknown = 1): void {
  almacen.poner(clave, JSON.stringify({ version, datos }));
}

// --- Registro versionado ---

test("Registro: ausente, válido e incompatible", () => {
  const almacen = crearAlmacenMemoria();
  const espia = espiar(almacen);

  const ausente = cargarRegistro(espia.almacen, "firenze.prueba", esTexto);
  assert.deepEqual(ausente, { estado: "ausente" });
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );

  assert.equal(guardarRegistro(espia.almacen, "firenze.prueba", "hola"), true);
  const bruto = almacen.obtener("firenze.prueba");
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    assert.deepEqual(JSON.parse(bruto), { version: VERSION_ESQUEMA, datos: "hola" });
  }

  espia.operaciones.length = 0;
  const valido = cargarRegistro(espia.almacen, "firenze.prueba", esTexto);
  assert.deepEqual(valido, { estado: "valida", version: VERSION_ESQUEMA, datos: "hola" });
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );

  for (const version of [0, 2, 99]) {
    const otro = crearAlmacenMemoria();
    const crudo = JSON.stringify({ version, datos: "futuro" });
    otro.poner("firenze.prueba", crudo);
    const resultado = cargarRegistro(otro, "firenze.prueba", esTexto);
    assert.deepEqual(resultado, { estado: "incompatible", version });
    assert.equal(otro.obtener("firenze.prueba"), crudo);
  }
});

test("Registro: JSON o forma inválidos se descartan solo en su clave", () => {
  const invalidos = [
    "no es json",
    "null",
    "[]",
    JSON.stringify({ version: 1 }),
    JSON.stringify({ version: "1", datos: "x" }),
    JSON.stringify({ version: 1.5, datos: "x" }),
    JSON.stringify({ version: 1, datos: 42 }),
    JSON.stringify({ datos: "x" }),
  ];

  for (const crudo of invalidos) {
    const almacen = crearAlmacenMemoria();
    assert.equal(guardarRegistro(almacen, "firenze.otra", "intacta"), true);
    const otra = almacen.obtener("firenze.otra");
    almacen.poner("firenze.mala", crudo);

    const resultado = cargarRegistro(almacen, "firenze.mala", esTexto);
    assert.deepEqual(resultado, { estado: "corrupta" }, crudo);
    assert.equal(almacen.obtener("firenze.mala"), null, crudo);
    assert.equal(almacen.obtener("firenze.otra"), otra, crudo);
    assert.deepEqual(almacen.claves(), ["firenze.otra"], crudo);
  }
});

test("Registro: errores del almacén se informan sin lanzar", () => {
  const almacen = almacenQueFalla();
  assert.deepEqual(cargarRegistro(almacen, "firenze.x", esTexto), { estado: "no-disponible" });
  assert.equal(guardarRegistro(almacen, "firenze.x", "dato"), false);

  const quitarFalla: Almacen = {
    obtener(): string | null {
      return "{corrupto";
    },
    poner(): boolean {
      return true;
    },
    quitar(): boolean {
      throw new Error("no se puede borrar");
    },
    claves(): readonly string[] {
      return [];
    },
  };
  assert.deepEqual(cargarRegistro(quitarFalla, "firenze.x", esTexto), { estado: "corrupta" });
});

// --- Preferencias ---

test("Preferencias: valores por defecto, round-trip y lectura sin escrituras", () => {
  assert.deepEqual(PREFERENCIAS_POR_DEFECTO, {
    apariencia: "",
    sonido: true,
    nivel: "normal",
    modo: "clasica",
    color: "negras",
    ayudas: { sugerencias: true, avisos: true },
    personaje: PERSONAJE_PREDETERMINADO,
    animacionFondo: true,
  });

  const almacen = crearAlmacenMemoria();
  const espia = espiar(almacen);
  assert.deepEqual(cargarPreferencias(espia.almacen), PREFERENCIAS_POR_DEFECTO);
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );

  const personalizadas: Preferencias = {
    apariencia: "oscuro",
    sonido: false,
    nivel: "experto",
    modo: "entrenamiento",
    color: "blancas",
    ayudas: { sugerencias: false, avisos: true },
    personaje: "copista",
    animacionFondo: false,
  };
  assert.equal(guardarPreferencias(espia.almacen, personalizadas), true);
  const bruto = almacen.obtener(CLAVES.preferencias);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    assert.deepEqual(JSON.parse(bruto), { version: 1, datos: personalizadas });
  }

  espia.operaciones.length = 0;
  const cargadas = cargarPreferencias(espia.almacen);
  assert.deepEqual(cargadas, personalizadas);
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );
});

test("Preferencias: invalidez al validar y al cargar", () => {
  const validas = PREFERENCIAS_POR_DEFECTO;
  assert.equal(esPreferencias(validas), true);
  const invalidas: unknown[] = [
    null,
    [],
    { ...validas, apariencia: "auto" },
    { ...validas, sonido: "si" },
    { ...validas, nivel: "imposible" },
    { ...validas, modo: "desconocido" },
    { ...validas, color: "rojo" },
    { ...validas, ayudas: { sugerencias: true } },
    { ...validas, ayudas: { sugerencias: 1, avisos: true } },
    { ...validas, personaje: "   " },
    { ...validas, animacionFondo: "si" },
  ];
  for (const invalida of invalidas) {
    assert.equal(esPreferencias(invalida), false, JSON.stringify(invalida));
  }

  const almacen = crearAlmacenMemoria();
  const espia = espiar(almacen);
  assert.equal(guardarPreferencias(espia.almacen, PREFERENCIAS_POR_DEFECTO), true);
  const antes = almacen.obtener(CLAVES.preferencias);
  espia.operaciones.length = 0;
  const invalida = { ...PREFERENCIAS_POR_DEFECTO, nivel: "imposible" } as unknown as Preferencias;
  assert.equal(guardarPreferencias(espia.almacen, invalida), false);
  assert.equal(espia.operaciones.length, 0);
  assert.equal(almacen.obtener(CLAVES.preferencias), antes);

  almacen.poner(CLAVES.preferencias, "{roto");
  espia.operaciones.length = 0;
  assert.deepEqual(cargarPreferencias(espia.almacen), PREFERENCIAS_POR_DEFECTO);
  assert.equal(
    espia.operaciones.some((o) => o.tipo === "poner"),
    false,
  );

  almacen.poner(CLAVES.preferencias, JSON.stringify({ version: 7, datos: {} }));
  assert.deepEqual(cargarPreferencias(almacen), PREFERENCIAS_POR_DEFECTO);
  assert.notEqual(almacen.obtener(CLAVES.preferencias), null);
});

test("Preferencias: un guardado antiguo sin animacionFondo carga con true sin reescribir", () => {
  const almacen = crearAlmacenMemoria();
  const { animacionFondo: _omitida, ...antiguas } = PREFERENCIAS_POR_DEFECTO;
  const crudo = JSON.stringify({ version: 1, datos: antiguas });
  almacen.poner(CLAVES.preferencias, crudo);
  const espia = espiar(almacen);

  const cargadas = cargarPreferencias(espia.almacen);
  assert.deepEqual(cargadas, PREFERENCIAS_POR_DEFECTO);
  assert.equal(cargadas.animacionFondo, true);
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );
  assert.equal(almacen.obtener(CLAVES.preferencias), crudo);
  assert.equal(esPreferencias(antiguas), true);
});

// --- Instantánea ---

test("Instantánea: ida y vuelta exacta de una partida jugada sin escrituras al cargar", () => {
  const almacen = crearAlmacenMemoria();
  const espia = espiar(almacen);
  const original = partidaJugada();
  const instantanea = crearInstantanea(original);
  assert.equal("posicionBase" in instantanea, false);
  assert.equal("posicion" in instantanea, false);

  assert.equal(guardarInstantanea(espia.almacen, original), true);
  const bruto = almacen.obtener(CLAVES.instantanea);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    const analizado = JSON.parse(bruto) as Record<string, unknown>;
    assert.deepEqual(Object.keys(analizado).sort(), ["datos", "version"]);
    assert.equal(analizado.version, VERSION_ESQUEMA);
    const datos = analizado.datos as Record<string, unknown>;
    assert.deepEqual(
      datos.historial,
      original.historial.map((jugada) => jugada.casilla),
    );
    assert.equal("posicion" in datos, false);
    assert.equal("posicionBase" in datos, false);
  }

  espia.operaciones.length = 0;
  const primera = cargarInstantanea(espia.almacen);
  const segunda = cargarInstantanea(espia.almacen);
  assert.equal(primera.estado, "restaurada");
  assert.equal(segunda.estado, "restaurada");
  if (primera.estado !== "restaurada" || segunda.estado !== "restaurada") return;
  assert.deepEqual(primera.partida, original);
  assert.deepEqual(primera.partida.posicion.board, original.posicion.board);
  assert.equal(primera.partida.posicion.turn, original.posicion.turn);
  assert.equal(primera.partida.posicion.over, original.posicion.over);
  assert.deepEqual(primera.partida.historial, original.historial);
  assert.deepEqual(segunda.partida, original);
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener", "obtener"],
  );

  assert.equal(almacen.quitar(CLAVES.instantanea), true);
  assert.equal(cargarInstantanea(almacen).estado, "ausente");
});

test("Instantánea: posición base personalizada y partida terminal se reconstruyen exactas", () => {
  const base = createPosition(boardWith(["c1", "d4", "e4", "d5", "e5"], ["b1"]), "black");
  const partida = crearPartida({
    id: "terminal",
    modo: "entrenamiento",
    nivel: "dificil",
    color: "negras",
    personaje: "copista",
    posicionInicial: base,
    azar: () => 0,
  });
  const jugada = aplicarJugadaHumana(partida, "a1");
  assert.equal(jugada.ok, true);
  if (!jugada.ok) return;
  assert.equal(jugada.partida.posicion.over, true);

  const almacen = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(almacen, jugada.partida), true);
  const bruto = almacen.obtener(CLAVES.instantanea);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    const datos = (JSON.parse(bruto) as { datos: Record<string, unknown> }).datos;
    assert.deepEqual(datos.posicionBase, { board: [...base.board], turn: base.turn });
  }

  const cargada = cargarInstantanea(almacen);
  assert.equal(cargada.estado, "restaurada");
  if (cargada.estado !== "restaurada") return;
  assert.deepEqual(cargada.partida, jugada.partida);
  assert.equal(cargada.partida.posicion.over, true);
});

test("Instantánea: datos corruptos o inválidos se descartan sin afectar a otras claves", () => {
  const baseValida = instantaneaBase();
  const terminal = trasJugadaHumana(
    createPosition(boardWith(["c1", "d4", "e4", "d5", "e5"], ["b1"]), "black"),
    "a1",
  );
  assert.equal(terminal.over, true);

  const datosInvalidos: unknown[] = [
    null,
    [],
    { ...baseValida, id: "" },
    { ...baseValida, modo: "desconocido" },
    { ...baseValida, nivel: "imposible" },
    { ...baseValida, colorElegido: "rojo" },
    { ...baseValida, colorHumano: "azul" },
    { ...baseValida, colorElegido: "negras", colorHumano: "white" },
    { ...baseValida, personaje: "  " },
    { ...baseValida, ayudas: { sugerencias: -1, avisos: 0, deshaceres: 0 } },
    { ...baseValida, ayudas: { sugerencias: 0.5, avisos: 0, deshaceres: 0 } },
    { ...baseValida, historial: "c4" },
    { ...baseValida, historial: [42] },
    { ...baseValida, historial: ["a1"] },
    { ...baseValida, posicionBase: { board: Array<Cell>(64).fill(null).slice(0, 63), turn: "black" } },
    { ...baseValida, posicionBase: { board: [...Array<Cell>(63).fill(null), "red"], turn: "black" } },
    { ...baseValida, posicionBase: { board: terminal.board, turn: "white" }, historial: ["a1", "a1"] },
    { ...baseValida, origen: "otro" },
  ];

  for (const datos of datosInvalidos) {
    const almacen = crearAlmacenMemoria();
    almacen.poner("otra:clave", '{"version":9,"dato":"intacto"}');
    assert.equal(guardarPreferencias(almacen, PREFERENCIAS_POR_DEFECTO), true);
    const preferenciasAntes = almacen.obtener(CLAVES.preferencias);
    ponerRegistroCrudo(almacen, CLAVES.instantanea, datos);
    const espia = espiar(almacen);

    const resultado = cargarInstantanea(espia.almacen);
    assert.equal(resultado.estado, "invalida", JSON.stringify(datos));
    assert.equal(almacen.obtener(CLAVES.instantanea), null, JSON.stringify(datos));
    assert.equal(almacen.obtener(CLAVES.preferencias), preferenciasAntes, JSON.stringify(datos));
    assert.equal(almacen.obtener("otra:clave"), '{"version":9,"dato":"intacto"}', JSON.stringify(datos));
    assert.equal(
      espia.operaciones.some((o) => o.tipo === "poner"),
      false,
      JSON.stringify(datos),
    );
  }

  for (const crudo of ["no es json", "null", "[]", JSON.stringify({ version: 1 })]) {
    const almacen = crearAlmacenMemoria();
    almacen.poner(CLAVES.instantanea, crudo);
    assert.equal(cargarInstantanea(almacen).estado, "invalida", crudo);
    assert.equal(almacen.obtener(CLAVES.instantanea), null, crudo);
  }
});

test("Instantánea: la serie se guarda, se restaura y su ausencia devuelve null", () => {
  const partida = partidaJugada();
  const serie = registrarResultado(registrarResultado(crearSerie("normal"), "victoria"), "derrota");
  assert.deepEqual(crearInstantanea(partida, serie).serie, serie);

  const almacen = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(almacen, partida, serie), true);
  const bruto = almacen.obtener(CLAVES.instantanea);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    const datos = (JSON.parse(bruto) as { datos: Record<string, unknown> }).datos;
    assert.deepEqual(datos.serie, {
      nivel: "normal",
      victorias: 1,
      derrotas: 1,
      empates: 0,
      ronda: 3,
    });
  }
  const cargada = cargarInstantanea(almacen);
  assert.equal(cargada.estado, "restaurada");
  if (cargada.estado !== "restaurada") return;
  assert.deepEqual(cargada.serie, serie);
  assert.deepEqual(cargada.partida, partida);

  const sinArgumento = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(sinArgumento, partida), true);
  const brutoSinArgumento = sinArgumento.obtener(CLAVES.instantanea);
  assert.notEqual(brutoSinArgumento, null);
  if (brutoSinArgumento !== null) {
    const datos = (JSON.parse(brutoSinArgumento) as { datos: Record<string, unknown> }).datos;
    assert.equal("serie" in datos, false);
  }
  const cargadaSinArgumento = cargarInstantanea(sinArgumento);
  assert.equal(cargadaSinArgumento.estado, "restaurada");
  if (cargadaSinArgumento.estado !== "restaurada") return;
  assert.equal(cargadaSinArgumento.serie, null);

  const conNull = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(conNull, partida, null), true);
  const cargadaConNull = cargarInstantanea(conNull);
  assert.equal(cargadaConNull.estado, "restaurada");
  if (cargadaConNull.estado !== "restaurada") return;
  assert.equal(cargadaConNull.serie, null);
});

test("Instantánea: un guardado anterior sin campo serie sigue cargando como válido", () => {
  const almacen = crearAlmacenMemoria();
  almacen.poner(CLAVES.instantanea, JSON.stringify({ version: 1, datos: instantaneaBase() }));
  const espia = espiar(almacen);

  const cargada = cargarInstantanea(espia.almacen);
  assert.equal(cargada.estado, "restaurada");
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );
  if (cargada.estado !== "restaurada") return;
  assert.equal(cargada.serie, null);
  assert.equal(cargada.partida.id, "partida-x");
});

test("Instantánea: una serie corrupta invalida la instantánea", () => {
  const base = instantaneaBase();
  const seriesInvalidas: unknown[] = [
    null,
    "ninguna",
    [],
    { nivel: "normal", victorias: -1, derrotas: 0, empates: 0, ronda: 1 },
    { nivel: "normal", victorias: 0, derrotas: 0.5, empates: 0, ronda: 1 },
    { nivel: "normal", victorias: 0, derrotas: 0, empates: "uno", ronda: 1 },
    { nivel: "normal", victorias: 0, derrotas: 0, empates: 0, ronda: 0 },
    { nivel: "normal", victorias: 0, derrotas: 0, empates: 0, ronda: 1.5 },
    { nivel: "imposible", victorias: 0, derrotas: 0, empates: 0, ronda: 1 },
  ];
  for (const serie of seriesInvalidas) {
    const almacen = crearAlmacenMemoria();
    almacen.poner("otra:clave", "intacta");
    ponerRegistroCrudo(almacen, CLAVES.instantanea, { ...base, serie });
    assert.equal(cargarInstantanea(almacen).estado, "invalida", JSON.stringify(serie));
    assert.equal(almacen.obtener(CLAVES.instantanea), null, JSON.stringify(serie));
    assert.equal(almacen.obtener("otra:clave"), "intacta");
  }
});

test("Instantánea: versión no admitida con serie se conserva intacta", () => {
  const almacen = crearAlmacenMemoria();
  const datos = {
    ...instantaneaBase(),
    serie: { nivel: "normal", victorias: 1, derrotas: 0, empates: 0, ronda: 2 },
  };
  const crudo = JSON.stringify({ version: 2, datos });
  almacen.poner(CLAVES.instantanea, crudo);
  const espia = espiar(almacen);

  assert.deepEqual(cargarInstantanea(espia.almacen), { estado: "incompatible", version: 2 });
  assert.equal(almacen.obtener(CLAVES.instantanea), crudo);
  assert.deepEqual(
    espia.operaciones.map((o) => o.tipo),
    ["obtener"],
  );
});

test("Instantánea: versión no admitida se conserva y el almacén caído no bloquea", () => {
  for (const version of [0, 2, 99]) {
    const almacen = crearAlmacenMemoria();
    const crudo = JSON.stringify({ version, datos: instantaneaBase() });
    almacen.poner(CLAVES.instantanea, crudo);
    const espia = espiar(almacen);

    const resultado = cargarInstantanea(espia.almacen);
    assert.deepEqual(resultado, { estado: "incompatible", version });
    assert.equal(almacen.obtener(CLAVES.instantanea), crudo);
    assert.deepEqual(
      espia.operaciones.map((o) => o.tipo),
      ["obtener"],
    );
  }

  const caido = almacenQueFalla();
  assert.deepEqual(cargarInstantanea(caido), { estado: "no-disponible" });
  const original = partidaJugada();
  assert.equal(guardarInstantanea(caido, original), false);
});

// --- Migración del guardado de la PoC ---

function legadoValido(board: Board, turn: "black" | "white"): string {
  return JSON.stringify({ version: 1, board: [...board], turn });
}

test("Legado: migración válida, original intacto byte a byte y resultado restaurable", () => {
  const posicion = trasJugadaHumana(initialPosition(), "c4");
  const crudo = legadoValido(posicion.board, posicion.turn);
  const almacen = crearAlmacenMemoria();
  almacen.poner(SAVE_KEY, crudo);
  almacen.poner("otra:clave", '{"version":3,"dato":"ajeno"}');
  assert.equal(guardarPreferencias(almacen, PREFERENCIAS_POR_DEFECTO), true);
  const preferenciasAntes = almacen.obtener(CLAVES.preferencias);
  const espia = espiar(almacen);

  assert.equal(migrarLegado(espia.almacen), "migrada");
  assert.equal(almacen.obtener(SAVE_KEY), crudo);
  assert.equal(almacen.obtener("otra:clave"), '{"version":3,"dato":"ajeno"}');
  assert.equal(almacen.obtener(CLAVES.preferencias), preferenciasAntes);
  assert.deepEqual(
    espia.operaciones.filter((o) => o.tipo !== "obtener").map((o) => o.tipo),
    ["poner"],
  );

  const bruto = almacen.obtener(CLAVES.instantanea);
  assert.notEqual(bruto, null);
  if (bruto !== null) {
    const analizado = JSON.parse(bruto) as { version: number; datos: InstantaneaGuardada };
    assert.equal(analizado.version, VERSION_ESQUEMA);
    assert.equal(analizado.datos.origen, "poc");
    assert.deepEqual(analizado.datos.posicionBase, {
      board: [...posicion.board],
      turn: posicion.turn,
    });
    assert.deepEqual(analizado.datos.historial, []);
    assert.equal(analizado.datos.modo, "clasica");
    assert.equal(analizado.datos.nivel, "normal");
    assert.equal(analizado.datos.colorElegido, "negras");
    assert.equal(analizado.datos.colorHumano, "black");
    assert.equal(analizado.datos.personaje, PERSONAJE_PREDETERMINADO);
    assert.deepEqual(analizado.datos.ayudas, { sugerencias: 0, avisos: 0, deshaceres: 0 });
  }

  const cargada = cargarInstantanea(almacen);
  assert.equal(cargada.estado, "restaurada");
  if (cargada.estado !== "restaurada") return;
  assert.deepEqual(cargada.partida.posicion.board, posicion.board);
  assert.equal(cargada.partida.posicion.turn, posicion.turn);
  assert.equal(cargada.partida.posicion.over, posicion.over);
  assert.equal(cargada.partida.modo, "clasica");
  assert.equal(cargada.partida.nivel, "normal");
  assert.equal(cargada.partida.colorHumano, "black");
  assert.equal(cargada.partida.personaje, PERSONAJE_PREDETERMINADO);
});

test("Legado: migración idempotente y no sobrescribe instantánea nueva válida ni corrupta", () => {
  const posicion = trasJugadaHumana(initialPosition(), "c4");
  const crudoLegado = legadoValido(posicion.board, posicion.turn);

  const almacen = crearAlmacenMemoria();
  almacen.poner(SAVE_KEY, crudoLegado);
  const espia = espiar(almacen);
  assert.equal(migrarLegado(espia.almacen), "migrada");
  const instantaneaGenerada = almacen.obtener(CLAVES.instantanea);
  espia.operaciones.length = 0;

  assert.equal(migrarLegado(espia.almacen), "ya-existe-nueva");
  assert.equal(almacen.obtener(CLAVES.instantanea), instantaneaGenerada);
  assert.equal(almacen.obtener(SAVE_KEY), crudoLegado);
  assert.equal(
    espia.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
    false,
  );

  const nueva = partidaJugada();
  const almacenNueva = crearAlmacenMemoria();
  assert.equal(guardarInstantanea(almacenNueva, nueva), true);
  const instantaneaNueva = almacenNueva.obtener(CLAVES.instantanea);
  almacenNueva.poner(SAVE_KEY, crudoLegado);
  const espiaNueva = espiar(almacenNueva);
  assert.equal(migrarLegado(espiaNueva.almacen), "ya-existe-nueva");
  assert.equal(almacenNueva.obtener(CLAVES.instantanea), instantaneaNueva);
  assert.equal(almacenNueva.obtener(SAVE_KEY), crudoLegado);
  assert.equal(
    espiaNueva.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
    false,
  );
  const restauradaNueva = cargarInstantanea(almacenNueva);
  assert.equal(restauradaNueva.estado, "restaurada");
  if (restauradaNueva.estado === "restaurada") {
    assert.deepEqual(restauradaNueva.partida, nueva);
  }

  const almacenCorrupta = crearAlmacenMemoria();
  almacenCorrupta.poner(CLAVES.instantanea, "{corrupto");
  almacenCorrupta.poner(SAVE_KEY, crudoLegado);
  const espiaCorrupta = espiar(almacenCorrupta);
  assert.equal(migrarLegado(espiaCorrupta.almacen), "ya-existe-nueva");
  assert.equal(almacenCorrupta.obtener(CLAVES.instantanea), "{corrupto");
  assert.equal(almacenCorrupta.obtener(SAVE_KEY), crudoLegado);
  assert.equal(
    espiaCorrupta.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
    false,
  );
});

test("Legado: ausencia, datos inválidos, versión no admitida y almacén caído no escriben", () => {
  const vacio = crearAlmacenMemoria();
  const espiaVacio = espiar(vacio);
  assert.equal(migrarLegado(espiaVacio.almacen), "sin-legado");
  assert.deepEqual(vacio.claves(), []);
  assert.equal(
    espiaVacio.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
    false,
  );

  const inicial = initialPosition();
  const whiteHasMoveOnly = Array<Cell>(64).fill("black");
  whiteHasMoveOnly[parseSquare("a1") ?? 0] = null;
  whiteHasMoveOnly[parseSquare("c1") ?? 0] = "white";
  const invalidos = [
    "no es json",
    "null",
    "[]",
    JSON.stringify({ version: 1, board: inicial.board }),
    JSON.stringify({ version: "1", board: inicial.board, turn: "black" }),
    JSON.stringify({ version: 1, board: inicial.board.slice(0, 63), turn: "black" }),
    JSON.stringify({ version: 1, board: [...inicial.board.slice(0, 63), "red"], turn: "black" }),
    JSON.stringify({ version: 1, board: inicial.board, turn: "blue" }),
    JSON.stringify({ version: 1, board: inicial.board, turn: "white" }),
    JSON.stringify({ version: 1, board: whiteHasMoveOnly, turn: "black" }),
    JSON.stringify({ version: 1, board: Array<Cell>(64).fill(null), turn: "black" }),
    JSON.stringify({
      version: 1,
      board: inicial.board.map((cell, index) => (index === parseSquare("d4") ? null : cell)),
      turn: "black",
    }),
  ];

  for (const crudo of invalidos) {
    const almacen = crearAlmacenMemoria();
    almacen.poner(SAVE_KEY, crudo);
    almacen.poner("otra:clave", "intacta");
    const espia = espiar(almacen);
    assert.equal(migrarLegado(espia.almacen), "legado-invalido", crudo);
    assert.equal(almacen.obtener(SAVE_KEY), crudo, crudo);
    assert.equal(almacen.obtener("otra:clave"), "intacta", crudo);
    assert.equal(almacen.obtener(CLAVES.instantanea), null, crudo);
    assert.equal(
      espia.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
      false,
      crudo,
    );
  }

  for (const version of [0, 2, 99]) {
    const almacen = crearAlmacenMemoria();
    const crudo = JSON.stringify({ version, board: inicial.board, turn: "black" });
    almacen.poner(SAVE_KEY, crudo);
    const espia = espiar(almacen);
    assert.equal(migrarLegado(espia.almacen), "legado-incompatible");
    assert.equal(almacen.obtener(SAVE_KEY), crudo);
    assert.equal(almacen.obtener(CLAVES.instantanea), null);
    assert.equal(
      espia.operaciones.some((o) => o.tipo === "poner" || o.tipo === "quitar"),
      false,
    );
  }

  assert.equal(migrarLegado(almacenQueFalla()), "no-disponible");

  const base = crearAlmacenMemoria();
  base.poner(SAVE_KEY, JSON.stringify({ version: 1, board: inicial.board, turn: "black" }));
  const escrituraFalla: Almacen = {
    obtener: (clave) => base.obtener(clave),
    poner: () => false,
    quitar: (clave) => base.quitar(clave),
    claves: () => base.claves(),
  };
  assert.equal(migrarLegado(escrituraFalla), "no-disponible");
  assert.equal(base.obtener(CLAVES.instantanea), null);
  assert.notEqual(base.obtener(SAVE_KEY), null);
});

test("Legado: una partida terminal válida también se migra y se restaura terminada", () => {
  const terminal = trasJugadaHumana(
    createPosition(boardWith(["c1", "d4", "e4", "d5", "e5"], ["b1"]), "black"),
    "a1",
  );
  assert.equal(terminal.over, true);
  const almacen = crearAlmacenMemoria();
  const crudo = legadoValido(terminal.board, terminal.turn);
  almacen.poner(SAVE_KEY, crudo);

  assert.equal(migrarLegado(almacen), "migrada");
  assert.equal(almacen.obtener(SAVE_KEY), crudo);
  const cargada = cargarInstantanea(almacen);
  assert.equal(cargada.estado, "restaurada");
  if (cargada.estado !== "restaurada") return;
  assert.equal(cargada.partida.posicion.over, true);
  assert.deepEqual(cargada.partida.posicion.board, terminal.board);
  assert.equal(cargada.partida.posicion.turn, terminal.turn);
  assert.equal(cargada.partida.colorHumano, "black");
});

test("Otras claves del almacén permanecen ajenas al descarte de instantánea", () => {
  const almacen = crearAlmacenMemoria();
  almacen.poner("otro:juego", '{"version":1,"board":"intacto"}');
  almacen.poner(CLAVES.historial, '{"version":2,"datos":[]}');
  almacen.poner(CLAVES.instantanea, "{roto");
  assert.equal(cargarInstantanea(almacen).estado, "invalida");
  assert.equal(almacen.obtener("otro:juego"), '{"version":1,"board":"intacto"}');
  assert.equal(almacen.obtener(CLAVES.historial), '{"version":2,"datos":[]}');
  assert.deepEqual(contenido(almacen), {
    "otro:juego": '{"version":1,"board":"intacto"}',
    [CLAVES.historial]: '{"version":2,"datos":[]}',
  });
});
