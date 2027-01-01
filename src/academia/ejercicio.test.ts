import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyMove, legalMoves, squareName } from '../motor/reversi.ts';
import type { Position, Square } from '../motor/reversi.ts';
import { TRATADOS } from './tratados.ts';
import type { Tratado } from './tratados.ts';
import { evaluarEjercicio } from './ejercicio.ts';

const SOLUCIONES_ESPERADAS: Readonly<
  Record<Tratado['id'], { readonly solucion: Square; readonly volteos: readonly Square[] }>
> = {
  encerrar: { solucion: 'e3', volteos: ['d4', 'e4'] },
  esquinas: { solucion: 'h8', volteos: ['g7', 'f6', 'e5'] },
  envenenadas: { solucion: 'a6', volteos: ['a5', 'a4', 'a3', 'b5', 'c4', 'd3'] },
  movilidad: { solucion: 'e6', volteos: ['e5'] },
  frontera: { solucion: 'a5', volteos: ['b4'] },
  paridad: { solucion: 'h7', volteos: ['g6'] },
  tempo: { solucion: 'c2', volteos: ['b3'] },
  apertura: { solucion: 'c3', volteos: ['d4'] },
};

function snapshot(posicion: Position) {
  return { board: [...posicion.board], turn: posicion.turn, over: posicion.over };
}

function casillasVacias(posicion: Position): Square[] {
  const vacias: Square[] = [];
  posicion.board.forEach((cell, index) => {
    if (cell !== null) return;
    const nombre = squareName(index);
    if (nombre !== null) vacias.push(nombre);
  });
  return vacias;
}

function casillasOcupadas(posicion: Position): Square[] {
  const ocupadas: Square[] = [];
  posicion.board.forEach((cell, index) => {
    if (cell === null) return;
    const nombre = squareName(index);
    if (nombre !== null) ocupadas.push(nombre);
  });
  return ocupadas;
}

test('Cada solución canónica resuelve con la posición y los volteos reales del motor', () => {
  for (const tratado of TRATADOS) {
    const esperado = SOLUCIONES_ESPERADAS[tratado.id];
    assert.equal(tratado.ejercicio.solucion, esperado.solucion, `${tratado.id}: solución`);
    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    const directo = applyMove(inicio, esperado.solucion);
    assert.equal(directo.ok, true, `${tratado.id}: la solución debe ser legal`);
    if (!directo.ok) continue;

    const resultado = evaluarEjercicio(tratado, esperado.solucion);
    assert.equal(resultado.estado, 'resuelto', tratado.id);
    assert.equal(resultado.jugada, esperado.solucion, tratado.id);
    assert.notEqual(resultado.posicion, inicio, `${tratado.id}: la solución cambia la posición`);
    assert.deepEqual(resultado.posicion, directo.position, `${tratado.id}: posición real`);
    assert.deepEqual(
      [...resultado.volteos].sort(),
      [...esperado.volteos].sort(),
      `${tratado.id}: volteos aprobados`,
    );
    assert.deepEqual(
      [...resultado.volteos].sort(),
      [...directo.flips].sort(),
      `${tratado.id}: volteos reales del motor`,
    );
    assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: la posición inicial no cambia`);
  }
});

test('Toda jugada legal distinta de la solución canónica es insuficiente y conserva la posición', () => {
  for (const tratado of TRATADOS) {
    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    const legales = legalMoves(inicio);
    assert.ok(legales.length > 1, `${tratado.id}: el ejercicio debe admitir alternativas`);

    for (const jugada of legales) {
      const resultado = evaluarEjercicio(tratado, jugada);
      if (jugada === tratado.ejercicio.solucion) {
        assert.equal(resultado.estado, 'resuelto', `${tratado.id}: ${jugada}`);
        assert.notEqual(resultado.posicion, inicio, `${tratado.id}: ${jugada}`);
      } else {
        assert.equal(resultado.estado, 'insuficiente', `${tratado.id}: ${jugada}`);
        assert.equal(resultado.posicion, inicio, `${tratado.id}: ${jugada} misma referencia`);
        assert.deepEqual(resultado.volteos, [], `${tratado.id}: ${jugada}`);
        assert.equal(resultado.jugada, jugada, `${tratado.id}: ${jugada}`);
      }
      assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: ${jugada} no altera el inicio`);
    }
  }
});

test('Las alternativas rechazadas aprobadas no resuelven y respetan su legalidad', () => {
  for (const tratado of TRATADOS) {
    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    assert.ok(
      tratado.ejercicio.alternativasRechazadas.length > 0,
      `${tratado.id}: alternativas`,
    );
    for (const alternativa of tratado.ejercicio.alternativasRechazadas) {
      const directo = applyMove(inicio, alternativa);
      const resultado = evaluarEjercicio(tratado, alternativa);
      assert.notEqual(resultado.estado, 'resuelto', `${tratado.id}: ${alternativa}`);
      assert.equal(resultado.estado, directo.ok ? 'insuficiente' : 'ilegal', `${tratado.id}: ${alternativa}`);
      assert.equal(resultado.posicion, inicio, `${tratado.id}: ${alternativa} misma referencia`);
      assert.deepEqual(resultado.volteos, [], `${tratado.id}: ${alternativa}`);
      assert.equal(resultado.jugada, alternativa, `${tratado.id}: ${alternativa}`);
      assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: ${alternativa}`);
    }
  }
});

test('Ocupado, ilegal y malformada devuelven ilegal con la misma referencia inicial', () => {
  for (const tratado of TRATADOS) {
    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    const legales = legalMoves(inicio);

    const ocupada = casillasOcupadas(inicio)[0];
    assert.ok(ocupada, `${tratado.id}: debe haber una casilla ocupada`);
    const directoOcupada = applyMove(inicio, ocupada);
    assert.equal(directoOcupada.ok, false);
    if (!directoOcupada.ok) assert.equal(directoOcupada.reason, 'occupied');
    const resultadoOcupada = evaluarEjercicio(tratado, ocupada);
    assert.equal(resultadoOcupada.estado, 'ilegal', `${tratado.id}: ocupada ${ocupada}`);
    assert.equal(resultadoOcupada.posicion, inicio, `${tratado.id}: ocupada referencia`);
    assert.deepEqual(resultadoOcupada.volteos, [], `${tratado.id}: ocupada`);
    assert.equal(resultadoOcupada.jugada, ocupada, `${tratado.id}: ocupada`);

    const libreIlegal = casillasVacias(inicio).find((casilla) => !legales.includes(casilla));
    if (libreIlegal !== undefined) {
      const directoIlegal = applyMove(inicio, libreIlegal);
      assert.equal(directoIlegal.ok, false);
      if (!directoIlegal.ok) assert.equal(directoIlegal.reason, 'not-legal');
      const resultadoIlegal = evaluarEjercicio(tratado, libreIlegal);
      assert.equal(resultadoIlegal.estado, 'ilegal', `${tratado.id}: ilegal ${libreIlegal}`);
      assert.equal(resultadoIlegal.posicion, inicio, `${tratado.id}: ilegal referencia`);
      assert.deepEqual(resultadoIlegal.volteos, [], `${tratado.id}: ilegal`);
      assert.equal(resultadoIlegal.jugada, libreIlegal, `${tratado.id}: ilegal`);
    }

    for (const malformada of ['', 'z9', 'e', 'e9', 'E3', ' e3 ', 'a0', 'i1', '33']) {
      const resultado = evaluarEjercicio(tratado, malformada);
      assert.equal(resultado.estado, 'ilegal', `${tratado.id}: malformada ${malformada}`);
      assert.equal(resultado.posicion, inicio, `${tratado.id}: malformada referencia`);
      assert.deepEqual(resultado.volteos, [], `${tratado.id}: malformada`);
      assert.equal(resultado.jugada, malformada, `${tratado.id}: malformada`);
    }
    assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: posición intacta`);
  }
});

test('Fallar o resolver repetidamente no altera la posición del ejercicio', () => {
  for (const tratado of TRATADOS) {
    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    const insuficiente = legalMoves(inicio).find(
      (jugada) => jugada !== tratado.ejercicio.solucion,
    );
    assert.ok(insuficiente, `${tratado.id}: debe haber una alternativa legal insuficiente`);

    const ilegalPrimero = evaluarEjercicio(tratado, 'z9');
    const insuficientePrimero = evaluarEjercicio(tratado, insuficiente);
    const primeraSolucion = evaluarEjercicio(tratado, tratado.ejercicio.solucion);
    const ilegalSegundo = evaluarEjercicio(tratado, 'z9');
    const insuficienteSegundo = evaluarEjercicio(tratado, insuficiente);
    const segundaSolucion = evaluarEjercicio(tratado, tratado.ejercicio.solucion);

    assert.equal(ilegalPrimero.estado, 'ilegal');
    assert.equal(ilegalPrimero.posicion, inicio);
    assert.equal(insuficientePrimero.estado, 'insuficiente');
    assert.equal(insuficientePrimero.posicion, inicio);
    assert.equal(primeraSolucion.estado, 'resuelto');
    assert.notEqual(primeraSolucion.posicion, inicio);
    assert.deepEqual(ilegalSegundo, ilegalPrimero, `${tratado.id}: ilegal repetida`);
    assert.deepEqual(insuficienteSegundo, insuficientePrimero, `${tratado.id}: insuficiente repetida`);
    assert.deepEqual(segundaSolucion, primeraSolucion, `${tratado.id}: solución repetida`);
    assert.equal(ilegalSegundo.posicion, inicio, `${tratado.id}: ilegal sigue en la inicial`);
    assert.equal(insuficienteSegundo.posicion, inicio, `${tratado.id}: insuficiente sigue en la inicial`);
    assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: la inicial nunca se altera`);
    assert.equal(tratado.ejercicio.inicio, inicio, `${tratado.id}: referencia estable`);
  }
});
