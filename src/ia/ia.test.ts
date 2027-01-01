import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createPosition,
  initialPosition,
  legalMoves,
  play,
  type Board,
  type Cell,
  type Color,
  type Position,
  type Square,
} from '../motor/reversi.ts';
import { buscarJugada, type ResultadoIa } from './ia.ts';
import { crearGestorIa, type TrabajadorIa } from './gestor.ts';
import {
  NIVEL_PREDETERMINADO,
  NIVELES_IA,
  esNivelIa,
  nivelIa,
  type NivelIa,
} from './niveles.ts';
import type { SolicitudTrabajoIa } from './ia.worker.ts';

const SECUENCIA_BATERIA =
  'f5 d6 c5 b6 b5 f4 a7 c6 e6 b7 c4 a6 a5 f6 c7 a8 d7 e7 f7 c8 g4 a4 g6 g5 h6 h5 d8 h3'.split(
    ' ',
  );

function posicionTras(jugadas: readonly string[]): Position {
  let posicion = initialPosition();
  for (const jugada of jugadas) {
    const resultado = play(posicion, jugada);
    assert.equal(resultado.ok, true, `secuencia ilegal en ${jugada}`);
    if (!resultado.ok) return posicion;
    posicion = resultado.position;
  }
  return posicion;
}

const POSICIONES_BATERIA: readonly { nombre: string; posicion: Position }[] = [
  { nombre: 'inicial', posicion: initialPosition() },
  { nombre: 'apertura', posicion: posicionTras(SECUENCIA_BATERIA.slice(0, 8)) },
  { nombre: 'medio', posicion: posicionTras(SECUENCIA_BATERIA.slice(0, 16)) },
  { nombre: 'final', posicion: posicionTras(SECUENCIA_BATERIA) },
];

function foto(posicion: Position): { board: Board; turn: Color; over: boolean } {
  return { board: [...posicion.board], turn: posicion.turn, over: posicion.over };
}

function tableroCon(negras: readonly string[], blancas: readonly string[]): Board {
  const board = Array<Cell>(64).fill(null);
  for (const nombre of negras) {
    const indice = indiceDe(nombre);
    board[indice] = 'black';
  }
  for (const nombre of blancas) {
    const indice = indiceDe(nombre);
    board[indice] = 'white';
  }
  return board;
}

function indiceDe(nombre: string): number {
  const columna = nombre.charCodeAt(0) - 'a'.charCodeAt(0);
  const fila = nombre.charCodeAt(1) - '1'.charCodeAt(0);
  return fila * 8 + columna;
}

function azarDeterminista(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 0x100000000;
  };
}

function opcionesFijas(azar: () => number = () => 1) {
  return { ahora: () => 0, azar };
}

class TrabajadorFalso implements TrabajadorIa {
  readonly mensajes: SolicitudTrabajoIa[] = [];
  private oyente: ((respuesta: unknown) => void) | null = null;
  private oyenteError: (() => void) | null = null;
  private terminado = false;

  get estaTerminado(): boolean {
    return this.terminado;
  }

  postMessage(mensaje: SolicitudTrabajoIa): void {
    if (this.terminado) return;
    this.mensajes.push(mensaje);
  }

  terminate(): void {
    this.terminado = true;
  }

  escuchar(oyente: (respuesta: unknown) => void, oyenteError: () => void): void {
    this.oyente = oyente;
    this.oyenteError = oyenteError;
  }

  responder(id: number, resultado: ResultadoIa | null): void {
    if (this.terminado) return;
    this.oyente?.({ id, resultado });
  }

  fallar(): void {
    if (this.terminado) return;
    this.oyenteError?.();
  }
}

test('Niveles: catálogo inmutable con cinco ids y guardas', () => {
  assert.equal(NIVEL_PREDETERMINADO, 'normal');
  assert.equal(NIVELES_IA.length, 5);
  assert.deepEqual(
    NIVELES_IA.map((nivel) => nivel.id),
    ['principiante', 'facil', 'normal', 'dificil', 'experto'],
  );
  assert.equal(Object.isFrozen(NIVELES_IA), true);
  for (const nivel of NIVELES_IA) {
    assert.equal(Object.isFrozen(nivel), true);
    assert.ok(nivel.nombre.length > 0);
    assert.ok(nivel.descripcion.length > 0);
    assert.equal(esNivelIa(nivel.id), true);
    assert.equal(nivelIa(nivel.id), nivel);
  }
  assert.equal(esNivelIa('imposible'), false);
  assert.equal(esNivelIa(3), false);
  assert.equal(esNivelIa(null), false);
});

test('Cinco niveles devuelven jugadas legales en posiciones reales sin mutar', () => {
  const inicio = performance.now();
  for (const { nombre, posicion } of POSICIONES_BATERIA) {
    const antes = foto(posicion);
    for (const nivel of NIVELES_IA) {
      const resultado = buscarJugada(posicion, nivel.id, opcionesFijas());
      assert.notEqual(resultado, null, `${nivel.id} en ${nombre}`);
      if (resultado === null) continue;
      const legales = legalMoves(posicion);
      assert.ok(
        legales.includes(resultado.jugada),
        `${nivel.id} en ${nombre} propuso ${resultado.jugada}`,
      );
      assert.equal(resultado.motivo, 'jugada');
      assert.ok(resultado.profundidad >= 1);
      assert.ok(resultado.profundidad <= nivel.profundidadMaxima);
      assert.ok(resultado.nodos > 0);
      assert.ok(resultado.nodos <= nivel.presupuestoNodos);
      assert.ok(Number.isFinite(resultado.puntuacion));
      assert.deepEqual(foto(posicion), antes);
    }
  }
  const transcurrido = performance.now() - inicio;
  assert.ok(transcurrido < 10000, `batería demasiado lenta: ${transcurrido} ms`);
});

test('Determinismo con reloj y azar inyectados', () => {
  const posicion = POSICIONES_BATERIA[2]?.posicion;
  assert.ok(posicion);
  if (!posicion) return;
  for (const nivel of ['principiante', 'normal', 'experto'] as const) {
    const primera = buscarJugada(posicion, nivel, opcionesFijas(azarDeterminista(12345)));
    const segunda = buscarJugada(posicion, nivel, opcionesFijas(azarDeterminista(12345)));
    assert.deepEqual(segunda, primera);
  }
});

test('Perfiles distintos: profundidad y presupuesto observables', () => {
  const posicion = initialPosition();
  const resultados: ResultadoIa[] = [];
  for (const nivel of NIVELES_IA) {
    const resultado = buscarJugada(posicion, nivel.id, opcionesFijas());
    assert.notEqual(resultado, null);
    if (resultado === null) continue;
    resultados.push(resultado);
    assert.ok(resultado.nodos <= nivel.presupuestoNodos);
  }
  assert.equal(resultados.length, 5);
  const profundidades = resultados.map((resultado) => resultado.profundidad);
  assert.deepEqual(profundidades, [1, 2, 3, 4, 5]);
  assert.equal(new Set(profundidades).size, 5);
  const presupuestos = NIVELES_IA.map((nivel) => nivel.presupuestoNodos);
  assert.deepEqual(presupuestos, [...presupuestos].sort((a, b) => a - b));
  assert.equal(new Set(presupuestos).size, 5);
  const nodos = resultados.map((resultado) => resultado.nodos);
  assert.ok(nodos[4] !== undefined && nodos[0] !== undefined && nodos[4] > nodos[0]);
});

test('Cancelar devuelve jugada legal o null y motivo cancelada', () => {
  const posicion = POSICIONES_BATERIA[2]?.posicion;
  assert.ok(posicion);
  if (!posicion) return;

  const inmediato = buscarJugada(posicion, 'experto', {
    ahora: () => 0,
    cancelar: () => true,
  });
  assert.notEqual(inmediato, null);
  assert.equal(inmediato?.motivo, 'cancelada');
  if (inmediato !== null) {
    assert.ok(legalMoves(posicion).includes(inmediato.jugada));
  }

  let llamadas = 0;
  const diferido = buscarJugada(posicion, 'experto', {
    ahora: () => 0,
    azar: () => 1,
    cancelar: () => {
      llamadas += 1;
      return llamadas >= 5;
    },
  });
  assert.notEqual(diferido, null);
  assert.equal(diferido?.motivo, 'cancelada');
  if (diferido !== null) {
    assert.ok(legalMoves(posicion).includes(diferido.jugada));
    assert.ok(diferido.nodos <= nivelIa('experto').presupuestoNodos);
  }

  const tableroTerminado = Array<Cell>(64).fill(null);
  for (let indice = 0; indice < 64; indice += 1) {
    const fila = Math.floor(indice / 8);
    const columna = indice % 8;
    tableroTerminado[indice] = (fila + columna) % 2 === 0 ? 'black' : 'white';
  }
  assert.equal(buscarJugada(createPosition(tableroTerminado, 'black'), 'normal'), null);
  const soloPase = createPosition(
    tableroCon(['g2'], ['g1', 'h2']),
    'black',
  );
  assert.deepEqual(legalMoves(soloPase), []);
  assert.equal(buscarJugada(soloPase, 'normal'), null);
});

test('Presupuesto de tiempo agotado devuelve jugada legal', () => {
  const posicion = initialPosition();
  let reloj = 0;
  const resultado = buscarJugada(posicion, 'experto', {
    ahora: () => {
      reloj += 1000;
      return reloj;
    },
  });
  assert.notEqual(resultado, null);
  assert.equal(resultado?.motivo, 'jugada');
  if (resultado !== null) {
    assert.ok(legalMoves(posicion).includes(resultado.jugada));
    assert.ok(resultado.nodos <= nivelIa('experto').presupuestoNodos);
  }
});

test('Gestor con doble de Worker descarta la respuesta obsoleta', async () => {
  const trabajador = new TrabajadorFalso();
  let creados = 0;
  const gestor = crearGestorIa({
    crearTrabajador: () => {
      creados += 1;
      return trabajador;
    },
  });
  const posicion = initialPosition();
  const primera = gestor.solicitarJugada(posicion, 'normal');
  assert.equal(trabajador.mensajes.length, 1);
  const idPrimera = trabajador.mensajes[0]?.id;
  assert.equal(typeof idPrimera, 'number');

  const segunda = gestor.solicitarJugada(posicion, 'dificil');
  assert.equal(await primera, null);
  assert.equal(trabajador.mensajes.length, 2);
  const idSegunda = trabajador.mensajes[1]?.id;
  assert.equal(typeof idSegunda, 'number');
  assert.equal(creados, 1);

  const obsoleto: ResultadoIa = {
    jugada: 'd3',
    puntuacion: 1,
    profundidad: 1,
    nodos: 1,
    motivo: 'jugada',
  };
  const esperado: ResultadoIa = {
    jugada: 'c4',
    puntuacion: 2,
    profundidad: 2,
    nodos: 2,
    motivo: 'jugada',
  };
  let segundaResuelta = false;
  void segunda.then(() => {
    segundaResuelta = true;
  });
  trabajador.responder(idPrimera ?? -1, obsoleto);
  await Promise.resolve();
  assert.equal(segundaResuelta, false);

  trabajador.responder(idSegunda ?? -1, esperado);
  assert.deepEqual(await segunda, esperado);

  gestor.cerrar();
  assert.equal(await gestor.solicitarJugada(posicion, 'normal'), null);
});

test('Gestor: un error del Worker resuelve con respaldo síncrono y lo desmonta', async () => {
  const trabajadores: TrabajadorFalso[] = [];
  const gestor = crearGestorIa({
    crearTrabajador: () => {
      const trabajador = new TrabajadorFalso();
      trabajadores.push(trabajador);
      return trabajador;
    },
  });
  const posicion = initialPosition();
  const solicitud = gestor.solicitarJugada(posicion, 'facil');
  const primero = trabajadores[0];
  assert.ok(primero);
  primero?.fallar();
  const resultado = await solicitud;
  assert.notEqual(resultado, null);
  if (resultado !== null) {
    assert.ok(legalMoves(posicion).includes(resultado.jugada));
  }
  assert.equal(primero?.estaTerminado, true);
  gestor.cerrar();
});

test('Gestor sin Worker usa respaldo síncrono y cerrar resuelve pendientes', async () => {
  const gestor = crearGestorIa({ crearTrabajador: () => null });
  const posicion = initialPosition();
  const resultado = await gestor.solicitarJugada(posicion, 'facil');
  assert.notEqual(resultado, null);
  if (resultado !== null) {
    assert.ok(legalMoves(posicion).includes(resultado.jugada));
  }
  gestor.cerrar();
  assert.equal(await gestor.solicitarJugada(posicion, 'normal'), null);
});

test('Gestor: cancelar termina el Worker y resuelve la solicitud pendiente', async () => {
  const trabajadores: TrabajadorFalso[] = [];
  const gestor = crearGestorIa({
    crearTrabajador: () => {
      const trabajador = new TrabajadorFalso();
      trabajadores.push(trabajador);
      return trabajador;
    },
  });
  const posicion = initialPosition();
  const pendiente = gestor.solicitarJugada(posicion, 'normal');
  assert.equal(trabajadores.length, 1);
  const primero = trabajadores[0];
  assert.ok(primero);
  if (primero) {
    assert.equal(primero.mensajes.length, 1);
    gestor.cancelar();
    assert.equal(await pendiente, null);
    assert.equal(primero.estaTerminado, true);
    assert.equal(primero.mensajes.length, 1);
  }

  const siguiente = gestor.solicitarJugada(posicion, 'normal');
  assert.equal(trabajadores.length, 2);
  const segundo = trabajadores[1];
  assert.ok(segundo);
  if (segundo) {
    const solicitud = segundo.mensajes[0];
    assert.ok(solicitud);
    if (solicitud) {
      const esperado: ResultadoIa = {
        jugada: 'd3',
        puntuacion: 0,
        profundidad: 1,
        nodos: 4,
        motivo: 'jugada',
      };
      segundo.responder(solicitud.id, esperado);
      assert.deepEqual(await siguiente, esperado);
    }
  }
  const ultima = gestor.solicitarJugada(posicion, 'facil');
  gestor.cerrar();
  assert.equal(await ultima, null);
  assert.equal(segundo?.estaTerminado, true);
});
