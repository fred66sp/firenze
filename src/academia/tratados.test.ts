import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyMove,
  initialPosition,
  legalMoves,
  legalMovesFor,
  parseSquare,
  score,
  squareName,
} from '../motor/reversi.ts';
import type { AppliedMove, Board, Color, Position, Square } from '../motor/reversi.ts';
import {
  DEMO_MOVES,
  DEMO_START,
  DEMO_STEPS,
  EXERCISE_MOVES,
  EXERCISE_START,
  applySequence,
  evaluateExercise,
} from '../leccion/lesson.ts';
import { TRATADOS } from './tratados.ts';
import type { Justificacion, Tratado } from './tratados.ts';

const CORNERS = ['a1', 'h1', 'a8', 'h8'] as const;
type Corner = (typeof CORNERS)[number];
const X_DE: Record<Corner, Square> = { a1: 'b2', h1: 'g2', a8: 'b7', h8: 'g7' };
const C_DE: Record<Corner, readonly Square[]> = {
  a1: ['a2', 'b1'],
  h1: ['h2', 'g1'],
  a8: ['a7', 'b8'],
  h8: ['h7', 'g8'],
};

function indice(nombre: string): number {
  const index = parseSquare(nombre);
  assert.notEqual(index, null, `casilla inválida: ${nombre}`);
  if (index === null) throw new Error(`casilla inválida: ${nombre}`);
  return index;
}

function otro(color: Color): Color {
  return color === 'black' ? 'white' : 'black';
}

function snapshot(posicion: Position) {
  return { board: [...posicion.board], turn: posicion.turn, over: posicion.over };
}

function replay(semilla: readonly string[]): Position {
  let posicion = initialPosition();
  for (const jugada of semilla) {
    const resultado = applyMove(posicion, jugada);
    assert.equal(resultado.ok, true, `jugada de semilla no legal: ${jugada}`);
    if (!resultado.ok) throw new Error(`jugada de semilla no legal: ${jugada}`);
    posicion = resultado.position;
  }
  return posicion;
}

function jugarLegal(posicion: Position, jugada: string): AppliedMove {
  const resultado = applyMove(posicion, jugada);
  assert.equal(resultado.ok, true, `jugada no legal: ${jugada}`);
  if (!resultado.ok) throw new Error(`jugada no legal: ${jugada}`);
  return resultado;
}

function esCorner(nombre: string): nombre is Corner {
  return (CORNERS as readonly string[]).includes(nombre);
}

function cornerDe(nombre: string): Corner {
  if (!esCorner(nombre)) throw new Error(`casilla no es esquina: ${nombre}`);
  return nombre;
}

function esPeligrosa(casilla: string, corners: readonly Corner[]): boolean {
  return corners.some((corner) => casilla === X_DE[corner] || C_DE[corner].includes(casilla));
}

function esquinasLibres(posicion: Position): Corner[] {
  return CORNERS.filter((corner) => posicion.board[indice(corner)] === null);
}

function esquinasQueCede(posicion: Position, jugada: string): Corner[] {
  const resultado = jugarLegal(posicion, jugada);
  const libres = esquinasLibres(posicion);
  const rival = legalMovesFor(resultado.position.board, otro(posicion.turn));
  return libres.filter((corner) => rival.includes(corner));
}

function casillasVacias(posicion: Position): Square[] {
  const vacias: Square[] = [];
  posicion.board.forEach((cell, index) => {
    if (cell === null) {
      const nombre = squareName(index);
      if (nombre !== null) vacias.push(nombre);
    }
  });
  return vacias;
}

function frontera(board: Board, color: Color): number {
  let total = 0;
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== color) continue;
    const fila = Math.floor(index / 8);
    const columna = index % 8;
    let expuesta = false;
    for (let dr = -1; dr <= 1 && !expuesta; dr += 1) {
      for (let dc = -1; dc <= 1; dc += 1) {
        if (dr === 0 && dc === 0) continue;
        const nf = fila + dr;
        const nc = columna + dc;
        if (
          nf >= 0 &&
          nf < 8 &&
          nc >= 0 &&
          nc < 8 &&
          board[nf * 8 + nc] === null
        ) {
          expuesta = true;
          break;
        }
      }
    }
    if (expuesta) total += 1;
  }
  return total;
}

function movilidadTras(posicion: Position, jugada: string): number {
  const resultado = jugarLegal(posicion, jugada);
  return legalMovesFor(resultado.position.board, otro(posicion.turn)).length;
}

function fronteraTras(posicion: Position, jugada: string): number {
  const resultado = jugarLegal(posicion, jugada);
  return frontera(resultado.position.board, posicion.turn);
}

interface Metricas {
  readonly movilidad: number;
  readonly frontera: number;
  readonly paridad: number;
}

function metricasTras(posicion: Position, jugada: string): Metricas {
  const resultado = jugarLegal(posicion, jugada);
  const marcador = score(resultado.position);
  return {
    movilidad: legalMovesFor(resultado.position.board, otro(posicion.turn)).length,
    frontera: frontera(resultado.position.board, posicion.turn),
    paridad:
      posicion.turn === 'black'
        ? marcador.black - marcador.white
        : marcador.white - marcador.black,
  };
}

interface FichaHistorial {
  readonly move: Square;
  readonly color: Color;
}

interface Linea {
  readonly historial: readonly FichaHistorial[];
  readonly final: Position;
}

function continuaciones(
  posicion: Position,
  historial: readonly FichaHistorial[],
): Linea[] {
  const legales = legalMoves(posicion);
  if (legales.length === 0) return [{ historial, final: posicion }];
  const lineas: Linea[] = [];
  for (const move of legales) {
    const resultado = applyMove(posicion, move);
    assert.equal(resultado.ok, true, `continuación no legal: ${move}`);
    if (!resultado.ok) continue;
    lineas.push(
      ...continuaciones(resultado.position, [
        ...historial,
        { move, color: posicion.turn },
      ]),
    );
  }
  return lineas;
}

function lineasDeParidad(posicion: Position, jugada: string): Linea[] | null {
  const resultado = applyMove(posicion, jugada);
  if (!resultado.ok) return null;
  return continuaciones(resultado.position, [{ move: jugada, color: posicion.turn }]);
}

function cumpleParidad(
  lineas: readonly Linea[],
  region: readonly Square[],
  ultimaJugada: Color,
  ganador: Color,
): boolean {
  if (lineas.length === 0) return false;
  return lineas.every(({ historial, final }) => {
    let ultima: FichaHistorial | undefined;
    for (let i = historial.length - 1; i >= 0; i -= 1) {
      const jugada = historial[i];
      if (jugada && region.includes(jugada.move)) {
        ultima = jugada;
        break;
      }
    }
    return ultima?.color === ultimaJugada && score(final).winner === ganador;
  });
}

function obtener<Id extends Tratado['id']>(
  id: Id,
): Extract<Tratado, { readonly id: Id }> {
  const encontrado = TRATADOS.find((tratado) => tratado.id === id);
  assert.ok(encontrado, `tratado no encontrado: ${id}`);
  return encontrado as Extract<Tratado, { readonly id: Id }>;
}

test('Los ocho tratados están en orden con número, título e inicial aprobados', () => {
  const esperados = [
    ['encerrar', 1, 'I', 'Encerrar y voltear fichas', 'E'],
    ['esquinas', 2, 'II', 'Las esquinas y las fichas estables', 'L'],
    ['envenenadas', 3, 'III', 'Casillas envenenadas: la X y la C', 'C'],
    ['movilidad', 4, 'IV', 'Movilidad: las opciones del rival', 'M'],
    ['frontera', 5, 'V', 'La frontera: no exponer fichas', 'F'],
    ['paridad', 6, 'VI', 'Paridad y final de partida', 'P'],
    ['tempo', 7, 'VII', 'Tempo y pases', 'T'],
    ['apertura', 8, 'VIII', 'Apertura y plan de partida', 'A'],
  ] as const;
  assert.equal(TRATADOS.length, esperados.length);
  esperados.forEach(([id, numero, numeroRomano, titulo, inicial], i) => {
    const tratado = TRATADOS[i];
    assert.ok(tratado, `tratado ${i}`);
    assert.equal(tratado.id, id);
    assert.equal(tratado.numero, numero);
    assert.equal(tratado.numeroRomano, numeroRomano);
    assert.equal(tratado.titulo, titulo);
    assert.equal(tratado.inicial, inicial);
  });
});

test('Cada semilla deriva su inicio y cada demostración aplica jugadas legales', () => {
  for (const tratado of TRATADOS) {
    const inicioDemo = replay(tratado.demo.semilla);
    assert.deepEqual(tratado.demo.inicio, inicioDemo, `${tratado.id}: inicio demo`);
    const pasos = applySequence(inicioDemo, tratado.demo.jugadas);
    assert.deepEqual(tratado.demo.pasos, pasos, `${tratado.id}: pasos demo`);
    assert.deepEqual(
      tratado.demo.pasos.map((paso) => paso.move),
      tratado.demo.jugadas,
      `${tratado.id}: jugadas demo`,
    );

    const inicioEjercicio = replay(tratado.ejercicio.semilla);
    assert.deepEqual(
      tratado.ejercicio.inicio,
      inicioEjercicio,
      `${tratado.id}: inicio ejercicio`,
    );
    assert.equal(
      applyMove(inicioEjercicio, tratado.ejercicio.solucion).ok,
      true,
      `${tratado.id}: solución legal`,
    );
  }
});

test('Los intentos mal formados no alteran la posición del ejercicio', () => {
  for (const tratado of TRATADOS) {
    const antes = snapshot(tratado.ejercicio.inicio);
    const resultado = applyMove(tratado.ejercicio.inicio, 'z9');
    assert.equal(resultado.ok, false);
    if (resultado.ok) continue;
    assert.equal(resultado.reason, 'invalid-move');
    assert.equal(resultado.position, tratado.ejercicio.inicio);
    assert.deepEqual(snapshot(tratado.ejercicio.inicio), antes);
  }
});

test('Tratado I reutiliza la lección: d3 y e3 con sus volteos y direcciones', () => {
  const tratado = obtener('encerrar');
  assert.equal(tratado.demo.pasos, DEMO_STEPS);
  assert.equal(tratado.demo.inicio, DEMO_START);
  assert.deepEqual(tratado.demo.jugadas, DEMO_MOVES);
  assert.equal(tratado.ejercicio.inicio, EXERCISE_START);
  assert.deepEqual(tratado.ejercicio.semilla, EXERCISE_MOVES);

  const pasoDemo = tratado.demo.pasos[0];
  assert.ok(pasoDemo);
  assert.deepEqual(pasoDemo.flips, tratado.demo.volteos);
  assert.deepEqual(tratado.demo.volteos, ['d4']);

  const resultado = evaluateExercise(EXERCISE_START, tratado.ejercicio.solucion);
  assert.equal(resultado.status, 'solved');
  if (resultado.status !== 'solved') return;
  assert.equal(resultado.directions, tratado.ejercicio.direcciones);
  assert.equal(tratado.ejercicio.direcciones, 2);
  assert.deepEqual([...resultado.flips].sort(), ['d4', 'e4']);
  assert.deepEqual(
    [...resultado.flips].sort(),
    [...tratado.ejercicio.volteos].sort(),
  );

  const antes = snapshot(EXERCISE_START);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = evaluateExercise(EXERCISE_START, alternativa);
    assert.notEqual(intento.status, 'solved', alternativa);
    assert.equal(intento.position, EXERCISE_START, alternativa);
    if (intento.status === 'retry') {
      assert.equal(intento.directions, 1, alternativa);
    }
    if (intento.status === 'illegal') {
      assert.equal(intento.reason, 'not-legal', alternativa);
    }
    assert.deepEqual(snapshot(EXERCISE_START), antes, alternativa);
  }
});

test('Tratado II: la esquina y la cadena estables no se voltean; el ejercicio asegura la esquina', () => {
  const tratado = obtener('esquinas');
  const inicio = tratado.demo.inicio;
  const estable = tratado.demo.estable;
  assert.ok(estable.length >= 2);
  assert.equal(estable.some((casilla) => esCorner(casilla)), true);
  const esquina = cornerDe(estable.find((casilla) => esCorner(casilla)) ?? '');
  const color = inicio.board[indice(esquina)] ?? null;
  assert.ok(color === 'black' || color === 'white');
  for (const casilla of estable) {
    assert.equal(inicio.board[indice(casilla)], color, casilla);
  }
  assert.notEqual(inicio.turn, color);

  const legalesRival = legalMoves(inicio);
  assert.ok(legalesRival.length > 0);
  for (const jugada of legalesRival) {
    const resultado = jugarLegal(inicio, jugada);
    for (const casilla of estable) {
      assert.equal(
        resultado.flips.includes(casilla),
        false,
        `${jugada} no debe voltear ${casilla}`,
      );
    }
  }
  const ultimo = tratado.demo.pasos.at(-1);
  assert.ok(ultimo);
  for (const paso of tratado.demo.pasos) {
    for (const casilla of estable) {
      assert.equal(paso.flips.includes(casilla), false, `${paso.move}: ${casilla}`);
    }
  }
  for (const casilla of estable) {
    assert.equal(ultimo.position.board[indice(casilla)], color, casilla);
  }

  const ejercicio = tratado.ejercicio.inicio;
  const esquinaEjercicio = cornerDe(tratado.ejercicio.esquina);
  assert.equal(tratado.ejercicio.solucion, esquinaEjercicio);
  assert.equal(ejercicio.board[indice(esquinaEjercicio)], null);
  assert.ok(legalMoves(ejercicio).includes(esquinaEjercicio));
  const resultado = jugarLegal(ejercicio, tratado.ejercicio.solucion);
  assert.equal(resultado.position.board[indice(esquinaEjercicio)], ejercicio.turn);
  assert.notEqual(resultado.position.turn, ejercicio.turn);
  const respuestas = legalMoves(resultado.position);
  assert.ok(respuestas.length > 0);
  for (const respuesta of respuestas) {
    const replica = jugarLegal(resultado.position, respuesta);
    assert.equal(replica.flips.includes(esquinaEjercicio), false, respuesta);
    assert.equal(replica.position.board[indice(esquinaEjercicio)], ejercicio.turn);
  }

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    assert.equal(intento.position.board[indice(esquinaEjercicio)], null, alternativa);
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

test('Tratado III: una casilla envenenada entrega la esquina; el ejercicio la conserva', () => {
  const tratado = obtener('envenenadas');
  const inicio = tratado.demo.inicio;
  const esquina = cornerDe(tratado.demo.esquina);
  assert.equal(inicio.board[indice(esquina)], null);
  assert.equal(esPeligrosa(tratado.demo.envenenada, [esquina]), true);
  assert.ok(legalMoves(inicio).includes(tratado.demo.envenenada));

  const entrega = jugarLegal(inicio, tratado.demo.envenenada);
  assert.ok(
    legalMovesFor(entrega.position.board, otro(inicio.turn)).includes(esquina),
  );
  const [paso1, paso2] = tratado.demo.pasos;
  assert.ok(paso1 && paso2);
  assert.equal(paso1.move, tratado.demo.envenenada);
  assert.ok(legalMovesFor(paso1.position.board, otro(paso1.color)).includes(esquina));
  assert.equal(paso2.move, esquina);
  assert.equal(paso2.color, otro(inicio.turn));
  assert.equal(paso2.position.board[indice(esquina)], paso2.color);

  const ejercicio = tratado.ejercicio.inicio;
  const libres = esquinasLibres(ejercicio);
  assert.deepEqual(libres, [...tratado.ejercicio.esquinasLibres]);
  const solucion = tratado.ejercicio.solucion;
  assert.ok(legalMoves(ejercicio).includes(solucion));
  assert.equal(esPeligrosa(solucion, libres), false);
  const resultado = jugarLegal(ejercicio, solucion);
  const rival = legalMovesFor(resultado.position.board, otro(ejercicio.turn));
  for (const corner of libres) {
    assert.equal(rival.includes(corner), false, corner);
  }
  const seguras = legalMoves(ejercicio).filter((jugada) => {
    if (esPeligrosa(jugada, libres)) return false;
    const intento = applyMove(ejercicio, jugada);
    if (!intento.ok) return false;
    const legalesRival = legalMovesFor(
      intento.position.board,
      otro(ejercicio.turn),
    );
    return libres.every((corner) => !legalesRival.includes(corner));
  });
  assert.deepEqual(seguras, [solucion]);

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    assert.equal(
      esquinasQueCede(ejercicio, alternativa).length > 0 ||
        esPeligrosa(alternativa, libres),
      true,
      alternativa,
    );
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

test('Tratado IV: la movilidad rival se mide con legalMovesFor', () => {
  const tratado = obtener('movilidad');
  const inicio = tratado.demo.inicio;
  const elegida = tratado.demo.pasos[0]?.move;
  assert.equal(elegida, 'f6');
  assert.ok(legalMoves(inicio).includes(tratado.demo.contraste));
  assert.equal(
    movilidadTras(inicio, elegida ?? ''),
    tratado.demo.movilidadRival,
  );
  assert.equal(
    movilidadTras(inicio, tratado.demo.contraste),
    tratado.demo.movilidadContraste,
  );
  assert.ok(tratado.demo.movilidadRival < tratado.demo.movilidadContraste);
  const movilidades = legalMoves(inicio).map((jugada) => movilidadTras(inicio, jugada));
  assert.equal(tratado.demo.movilidadRival, Math.min(...movilidades));

  const ejercicio = tratado.ejercicio.inicio;
  const solucion = tratado.ejercicio.solucion;
  const resultado = jugarLegal(ejercicio, solucion);
  const rival = legalMovesFor(resultado.position.board, otro(ejercicio.turn));
  assert.equal(rival.length, tratado.ejercicio.movilidadRival);
  assert.equal(rival.some((jugada) => esCorner(jugada)), false);
  const estadisticas = legalMoves(ejercicio).map((jugada) => ({
    jugada,
    movilidad: movilidadTras(ejercicio, jugada),
    cede: esquinasQueCede(ejercicio, jugada),
  }));
  const minimo = Math.min(...estadisticas.map((item) => item.movilidad));
  assert.equal(tratado.ejercicio.movilidadRival, minimo);
  assert.deepEqual(
    estadisticas
      .filter((item) => item.movilidad === minimo && item.cede.length === 0)
      .map((item) => item.jugada),
    [solucion],
  );

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    assert.ok(
      movilidadTras(ejercicio, alternativa) > tratado.ejercicio.movilidadRival,
      alternativa,
    );
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

test('Tratado V: la frontera propia se mide en las ocho direcciones', () => {
  const tratado = obtener('frontera');
  const inicio = tratado.demo.inicio;
  const color = inicio.turn;
  assert.equal(frontera(inicio.board, color), tratado.demo.fronteraInicial);
  const elegida = tratado.demo.pasos[0]?.move;
  assert.ok(elegida);
  assert.equal(fronteraTras(inicio, elegida), tratado.demo.fronteraJugada);
  assert.ok(tratado.demo.fronteraJugada < tratado.demo.fronteraInicial);
  assert.ok(legalMoves(inicio).includes(tratado.demo.contraste));
  assert.equal(
    fronteraTras(inicio, tratado.demo.contraste),
    tratado.demo.fronteraContraste,
  );
  assert.ok(tratado.demo.fronteraContraste > tratado.demo.fronteraInicial);

  const ejercicio = tratado.ejercicio.inicio;
  const colorEjercicio = ejercicio.turn;
  assert.equal(
    frontera(ejercicio.board, colorEjercicio),
    tratado.ejercicio.fronteraInicial,
  );
  const solucion = tratado.ejercicio.solucion;
  const resultado = jugarLegal(ejercicio, solucion);
  const fronteraSolucion = frontera(resultado.position.board, colorEjercicio);
  assert.equal(fronteraSolucion, tratado.ejercicio.fronteraSolucion);
  assert.ok(fronteraSolucion < tratado.ejercicio.fronteraInicial);
  const rival = legalMovesFor(resultado.position.board, otro(colorEjercicio));
  assert.equal(rival.length, tratado.ejercicio.movilidadRival);
  assert.equal(rival.some((jugada) => esCorner(jugada)), false);

  const estadisticas = legalMoves(ejercicio).map((jugada) => ({
    jugada,
    frontera: fronteraTras(ejercicio, jugada),
    movilidad: movilidadTras(ejercicio, jugada),
    cede: esquinasQueCede(ejercicio, jugada),
  }));
  const minFrontera = Math.min(...estadisticas.map((item) => item.frontera));
  const minMovilidad = Math.min(...estadisticas.map((item) => item.movilidad));
  assert.equal(fronteraSolucion, minFrontera);
  assert.equal(rival.length, minMovilidad);
  assert.deepEqual(
    estadisticas
      .filter(
        (item) =>
          item.frontera === minFrontera &&
          item.movilidad === minMovilidad &&
          item.cede.length === 0,
      )
      .map((item) => item.jugada),
    [solucion],
  );

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    const falla =
      fronteraTras(ejercicio, alternativa) > fronteraSolucion ||
      movilidadTras(ejercicio, alternativa) > minMovilidad ||
      esquinasQueCede(ejercicio, alternativa).length > 0;
    assert.equal(falla, true, alternativa);
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

test('Tratado VI: paridad del final y última jugada de la región', () => {
  const tratado = obtener('paridad');
  const inicio = tratado.demo.inicio;
  assert.deepEqual(
    casillasVacias(inicio).sort(),
    [...tratado.demo.region].sort(),
  );
  assert.equal(inicio.turn, 'white');
  assert.equal(tratado.demo.ultimaJugada, 'white');
  assert.equal(tratado.demo.pasos.length, tratado.demo.region.length);
  tratado.demo.pasos.forEach((paso, i) => {
    assert.equal(paso.move, tratado.demo.jugadas[i]);
    assert.equal(paso.color, i % 2 === 0 ? inicio.turn : otro(inicio.turn));
  });
  const ultimo = tratado.demo.pasos.at(-1);
  assert.ok(ultimo);
  assert.equal(tratado.demo.region.length % 2, 1);
  assert.equal(ultimo.color, tratado.demo.ultimaJugada);
  assert.equal(ultimo.color, inicio.turn);
  assert.equal(casillasVacias(ultimo.position).length, 0);

  const ejercicio = tratado.ejercicio.inicio;
  assert.deepEqual(
    casillasVacias(ejercicio).sort(),
    [...tratado.ejercicio.region].sort(),
  );
  assert.equal(ejercicio.turn, 'black');
  assert.equal(tratado.ejercicio.ultimaJugada, 'black');
  assert.equal(tratado.ejercicio.region.length % 2, 1);
  assert.equal(tratado.ejercicio.ultimaJugada, ejercicio.turn);
  const solucion = tratado.ejercicio.solucion;
  const lineasSolucion = lineasDeParidad(ejercicio, solucion);
  assert.ok(lineasSolucion);
  assert.ok(lineasSolucion.length >= 1 && lineasSolucion.length <= 10);
  assert.equal(
    cumpleParidad(
      lineasSolucion,
      tratado.ejercicio.region,
      tratado.ejercicio.ultimaJugada,
      tratado.ejercicio.ganador,
    ),
    true,
  );
  for (const linea of lineasSolucion) {
    assert.equal(linea.final.board.every((cell) => cell !== null), true);
  }
  const cumplen = legalMoves(ejercicio).filter((jugada) => {
    const lineas = lineasDeParidad(ejercicio, jugada);
    return (
      lineas !== null &&
      cumpleParidad(
        lineas,
        tratado.ejercicio.region,
        tratado.ejercicio.ultimaJugada,
        tratado.ejercicio.ganador,
      )
    );
  });
  assert.deepEqual(cumplen, [solucion]);

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const lineas = lineasDeParidad(ejercicio, alternativa);
    if (lineas === null) {
      const intento = applyMove(ejercicio, alternativa);
      if (!intento.ok) assert.equal(intento.position, ejercicio);
    } else {
      assert.equal(
        cumpleParidad(
          lineas,
          tratado.ejercicio.region,
          tratado.ejercicio.ultimaJugada,
          tratado.ejercicio.ganador,
        ),
        false,
        alternativa,
      );
    }
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

test('Tratado VII: la jugada fuerza el pase del rival y conserva el turno', () => {
  const tratado = obtener('tempo');
  const inicio = tratado.demo.inicio;
  const paso = tratado.demo.pasos[0];
  assert.ok(paso);
  assert.equal(paso.color, inicio.turn);
  const resultado = jugarLegal(inicio, paso.move);
  assert.equal(resultado.passed, tratado.demo.pase);
  assert.equal(tratado.demo.pase, otro(inicio.turn));
  assert.equal(resultado.position.turn, inicio.turn);
  assert.notEqual(resultado.position.turn, tratado.demo.pase);
  assert.equal(
    legalMovesFor(resultado.position.board, tratado.demo.pase).length,
    0,
  );
  assert.ok(
    legalMovesFor(resultado.position.board, inicio.turn).length > 0,
  );

  const ejercicio = tratado.ejercicio.inicio;
  const solucion = tratado.ejercicio.solucion;
  const salida = jugarLegal(ejercicio, solucion);
  assert.equal(salida.passed, tratado.ejercicio.pase);
  assert.equal(tratado.ejercicio.pase, otro(ejercicio.turn));
  assert.equal(salida.position.turn, ejercicio.turn);
  assert.equal(
    legalMovesFor(salida.position.board, tratado.ejercicio.pase).length,
    0,
  );
  assert.ok(
    legalMovesFor(salida.position.board, ejercicio.turn).length > 0,
  );
  const fuerzanPase = legalMoves(ejercicio).filter((jugada) => {
    const intento = applyMove(ejercicio, jugada);
    return (
      intento.ok &&
      intento.passed === tratado.ejercicio.pase &&
      legalMovesFor(intento.position.board, ejercicio.turn).length > 0
    );
  });
  assert.deepEqual(fuerzanPase, [solucion]);

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    assert.notEqual(intento.passed, tratado.ejercicio.pase, alternativa);
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});

function valorCriterio(metricas: Metricas, criterio: Justificacion): number {
  return metricas[criterio];
}

test('Tratado VIII: apertura legal con plan de movilidad, frontera y paridad', () => {
  const tratado = obtener('apertura');
  const plan = tratado.demo.plan;
  assert.equal(plan.length, tratado.demo.jugadas.length);
  assert.deepEqual(
    [...new Set(plan.map((paso) => paso.criterio))].sort(),
    ['frontera', 'movilidad', 'paridad'],
  );
  for (let i = 0; i < plan.length; i += 1) {
    const planPaso = plan[i];
    assert.ok(planPaso);
    const paso = tratado.demo.pasos[i];
    assert.ok(paso);
    const antes = i === 0 ? tratado.demo.inicio : tratado.demo.pasos[i - 1]?.position;
    assert.ok(antes);
    assert.equal(planPaso.jugada, paso.move);
    assert.ok(legalMoves(antes).includes(planPaso.jugada));
    const estadisticas = legalMoves(antes).map((jugada) => ({
      jugada,
      valor: valorCriterio(metricasTras(antes, jugada), planPaso.criterio),
    }));
    const elegido = estadisticas.find((item) => item.jugada === planPaso.jugada);
    assert.ok(elegido);
    assert.equal(elegido.valor, planPaso.valor);
    const valores = estadisticas.map((item) => item.valor);
    if (planPaso.criterio === 'paridad') {
      assert.equal(elegido.valor, Math.max(...valores));
      assert.ok(elegido.valor >= 0);
    } else {
      assert.equal(elegido.valor, Math.min(...valores));
    }
  }

  const ejercicio = tratado.ejercicio.inicio;
  assert.equal(ejercicio.turn, 'white');
  const solucion = tratado.ejercicio.solucion;
  const metricasSolucion = metricasTras(ejercicio, solucion);
  assert.equal(metricasSolucion.movilidad, tratado.ejercicio.movilidadRival);
  assert.equal(metricasSolucion.frontera, tratado.ejercicio.fronteraPropia);
  assert.equal(metricasSolucion.paridad, tratado.ejercicio.paridad);
  assert.ok(metricasSolucion.paridad >= 0);
  assert.equal(esquinasQueCede(ejercicio, solucion).length, 0);

  const estadisticas = legalMoves(ejercicio).map((jugada) => ({
    jugada,
    metricas: metricasTras(ejercicio, jugada),
    cede: esquinasQueCede(ejercicio, jugada),
  }));
  const minMovilidad = Math.min(...estadisticas.map((item) => item.metricas.movilidad));
  const minFrontera = Math.min(...estadisticas.map((item) => item.metricas.frontera));
  const maxParidad = Math.max(...estadisticas.map((item) => item.metricas.paridad));
  assert.equal(metricasSolucion.movilidad, minMovilidad);
  assert.equal(metricasSolucion.frontera, minFrontera);
  assert.equal(metricasSolucion.paridad, maxParidad);
  assert.deepEqual(
    estadisticas
      .filter(
        (item) =>
          item.cede.length === 0 &&
          item.metricas.movilidad === minMovilidad &&
          item.metricas.frontera === minFrontera &&
          item.metricas.paridad >= 0,
      )
      .map((item) => item.jugada),
    [solucion],
  );

  const antes = snapshot(ejercicio);
  for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
    const intento = applyMove(ejercicio, alternativa);
    if (!intento.ok) {
      assert.equal(intento.position, ejercicio);
      continue;
    }
    const metricas = metricasTras(ejercicio, alternativa);
    const falla =
      metricas.movilidad > minMovilidad ||
      metricas.frontera > minFrontera ||
      metricas.paridad < 0 ||
      esquinasQueCede(ejercicio, alternativa).length > 0;
    assert.equal(falla, true, alternativa);
    assert.deepEqual(snapshot(ejercicio), antes, alternativa);
  }
});
