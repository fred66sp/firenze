import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  aplicarJugadaHumana,
  crearPartida,
  partidaTerminada,
  turnoHumano,
  turnoMaquina,
} from '../dominio/partida.ts';
import type { Partida } from '../dominio/partida.ts';
import type { ResultadoIa } from '../ia/ia.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { createPosition, legalMoves, parseSquare } from '../motor/reversi.ts';
import type { Board, Cell, Position } from '../motor/reversi.ts';
import { PREFERENCIAS_POR_DEFECTO } from '../persistencia/preferencias.ts';
import type { Preferencias } from '../persistencia/preferencias.ts';
import { avanzarMaquina, crearPartidaNueva } from './dueloSesion.ts';

function indice(casilla: string): number {
  const valor = parseSquare(casilla);
  assert.notEqual(valor, null, `casilla inválida: ${casilla}`);
  if (valor === null) throw new Error(`casilla inválida: ${casilla}`);
  return valor;
}

function tableroCon(negras: readonly string[], blancas: readonly string[]): Board {
  const board: Cell[] = Array<Cell>(64).fill(null);
  for (const casilla of negras) board[indice(casilla)] = 'black';
  for (const casilla of blancas) board[indice(casilla)] = 'white';
  return board;
}

function posicionPaseBlanco(): Position {
  const negras: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let columna = 0; columna < 8; columna += 1) {
      const nombre = `${'abcdefgh'[columna]}${fila + 1}`;
      if (!['a1', 'a8', 'b1', 'b8'].includes(nombre)) negras.push(nombre);
    }
  }
  return createPosition(tableroCon(negras, ['b1', 'b8']), 'white');
}

function partidaConPosicion(posicion: Position, color: Preferencias['color']): Partida {
  return crearPartida({
    id: 'partida-posicion',
    modo: 'clasica',
    nivel: 'normal',
    color,
    personaje: 'estratega',
    posicionInicial: posicion,
  });
}

function respuestaLegal(casilla: string): ResultadoIa {
  return { jugada: casilla, puntuacion: 0, profundidad: 1, nodos: 1, motivo: 'jugada' };
}

test('crearPartidaNueva refleja nivel, personaje, color y modo de las preferencias', () => {
  const preferencias: Preferencias = {
    ...PREFERENCIAS_POR_DEFECTO,
    modo: 'entrenamiento',
    nivel: 'dificil',
    color: 'blancas',
    personaje: 'humanista',
  };
  const partida = crearPartidaNueva(preferencias, 'p-prueba');
  assert.equal(partida.id, 'p-prueba');
  assert.equal(partida.modo, 'entrenamiento');
  assert.equal(partida.nivel, 'dificil');
  assert.equal(partida.personaje, 'humanista');
  assert.equal(partida.colorHumano, 'white');

  const desconocida = crearPartidaNueva(
    { ...PREFERENCIAS_POR_DEFECTO, personaje: 'copista' },
    'p-otra',
  );
  assert.equal(desconocida.personaje, 'estratega');
});

test('una jugada humana y la respuesta legal de la máquina avanzan el historial', async () => {
  const inicial = crearPartidaNueva(PREFERENCIAS_POR_DEFECTO, 'p-turnos');
  const humana = aplicarJugadaHumana(inicial, 'd3');
  assert.equal(humana.ok, true);
  if (!humana.ok) return;
  assert.equal(turnoMaquina(humana.partida), true);

  const jugadaMaquina = legalMoves(humana.partida.posicion)[0];
  assert.ok(jugadaMaquina);
  const llamadas: { posicion: Position; nivel: NivelIa }[] = [];
  const final = await avanzarMaquina(humana.partida, async (posicion, nivel) => {
    llamadas.push({ posicion, nivel });
    return respuestaLegal(jugadaMaquina);
  });

  assert.equal(llamadas.length, 1);
  assert.equal(llamadas[0]?.nivel, 'normal');
  assert.equal(final.historial.length, 2);
  assert.equal(final.historial[1]?.casilla, jugadaMaquina);
  assert.equal(final.historial[1]?.color, 'white');
  assert.equal(turnoHumano(final), true);
});

test('una posición en la que la máquina no tiene jugada no pide jugada', async () => {
  const partida = partidaConPosicion(posicionPaseBlanco(), 'negras');
  assert.equal(partidaTerminada(partida), false);
  assert.equal(turnoMaquina(partida), true);
  let llamadas = 0;
  const resultado = await avanzarMaquina(partida, async () => {
    llamadas += 1;
    return null;
  });
  assert.equal(llamadas, 0);
  assert.equal(resultado, partida);
});

test('solicitar que devuelve null o una jugada no aplicable detiene el bucle sin romper', async () => {
  const inicial = crearPartidaNueva(PREFERENCIAS_POR_DEFECTO, 'p-parada');
  const humana = aplicarJugadaHumana(inicial, 'd3');
  assert.equal(humana.ok, true);
  if (!humana.ok) return;

  let llamadas = 0;
  const sinRespuesta = await avanzarMaquina(humana.partida, async () => {
    llamadas += 1;
    return null;
  });
  assert.equal(llamadas, 1);
  assert.equal(sinRespuesta, humana.partida);

  const jugadaMaquina = legalMoves(humana.partida.posicion)[0];
  assert.ok(jugadaMaquina);
  const ilegal = await avanzarMaquina(humana.partida, async () =>
    respuestaLegal(jugadaMaquina === 'a1' ? 'h8' : 'a1'),
  );
  assert.equal(ilegal, humana.partida);
  assert.equal(ilegal.historial.length, 1);
});

test('una partida terminada no pide jugada', async () => {
  const negras: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let columna = 0; columna < 8; columna += 1) {
      const nombre = `${'abcdefgh'[columna]}${fila + 1}`;
      if (nombre !== 'a1' && nombre !== 'c2') negras.push(nombre);
    }
  }
  const posicion = createPosition(tableroCon(negras, ['c2']), 'black');
  const partida = partidaConPosicion(posicion, 'negras');
  assert.equal(partidaTerminada(partida), true);
  let llamadas = 0;
  const resultado = await avanzarMaquina(partida, async () => {
    llamadas += 1;
    return null;
  });
  assert.equal(llamadas, 0);
  assert.equal(resultado, partida);
});

test('alAplicar observa cada jugada de la máquina y cancelada detiene el avance', async () => {
  const inicial = crearPartidaNueva(PREFERENCIAS_POR_DEFECTO, 'p-callbacks');
  const humana = aplicarJugadaHumana(inicial, 'd3');
  assert.ok(humana.ok);
  if (!humana.ok) return;
  const jugadaMaquina = legalMoves(humana.partida.posicion)[0];
  assert.ok(jugadaMaquina);

  const aplicadas: Partida[] = [];
  const final = await avanzarMaquina(
    humana.partida,
    async () => respuestaLegal(jugadaMaquina),
    { alAplicar: (partida) => aplicadas.push(partida) },
  );
  assert.equal(aplicadas.length, 1);
  assert.equal(aplicadas[0], final);
  assert.equal(final.historial.length, 2);

  let llamadas = 0;
  const cancelada = await avanzarMaquina(
    humana.partida,
    async () => {
      llamadas += 1;
      return respuestaLegal(jugadaMaquina);
    },
    { cancelada: () => true },
  );
  assert.equal(llamadas, 0);
  assert.equal(cancelada, humana.partida);
});
