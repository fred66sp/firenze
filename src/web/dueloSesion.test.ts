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
import {
  avanzarMaquina,
  crearPartidaDeRonda,
  crearPartidaNueva,
  idPartidaConRonda,
  partidaInicialDeSerie,
  resolverInicioSesion,
  rondaDePartidaId,
} from './dueloSesion.ts';
import { serieTerminada } from '../dominio/serie.ts';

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

test('idPartidaConRonda y rondaDePartidaId codifican la ronda al final del id', () => {
  assert.equal(idPartidaConRonda('p-1', 1), 'p-1-r1');
  assert.equal(idPartidaConRonda('p-1', 3), 'p-1-r3');
  assert.equal(idPartidaConRonda('p-1', null), 'p-1');
  assert.equal(idPartidaConRonda('p-1', 0), 'p-1');
  assert.equal(rondaDePartidaId('p-1-r1'), 1);
  assert.equal(rondaDePartidaId('p-1-r12'), 12);
  assert.equal(rondaDePartidaId('p-1'), null);
  assert.equal(rondaDePartidaId('p-1-r0'), null);
  assert.equal(rondaDePartidaId('p-1-rx'), null);
  assert.equal(rondaDePartidaId('p-r2-jugada'), null);
});

test('crearPartidaDeRonda conserva configuración y avanza el sufijo de ronda', () => {
  const preferencias: Preferencias = {
    ...PREFERENCIAS_POR_DEFECTO,
    modo: 'mejor_de_tres',
    nivel: 'dificil',
    color: 'blancas',
    personaje: 'humanista',
  };
  const primera = crearPartidaNueva(preferencias, idPartidaConRonda('serie-7', 1));
  assert.equal(primera.id, 'serie-7-r1');

  const segunda = crearPartidaDeRonda(primera, 2);
  assert.equal(segunda.id, 'serie-7-r2');
  assert.equal(rondaDePartidaId(segunda.id), 2);
  assert.equal(segunda.modo, 'mejor_de_tres');
  assert.equal(segunda.nivel, 'dificil');
  assert.equal(segunda.colorHumano, 'white');
  assert.equal(segunda.personaje, 'humanista');
  assert.equal(segunda.historial.length, 0);

  const tercera = crearPartidaDeRonda(segunda, 3);
  assert.equal(tercera.id, 'serie-7-r3');

  const sinSufijo = crearPartidaNueva(PREFERENCIAS_POR_DEFECTO, 'base');
  assert.equal(crearPartidaDeRonda(sinSufijo, 2).id, 'base-r2');
});

test('partidaInicialDeSerie solo abre serie en mejor de tres y numera la ronda 1', () => {
  const clasica = partidaInicialDeSerie(PREFERENCIAS_POR_DEFECTO, 'p-clasica');
  assert.equal(clasica.partida.id, 'p-clasica');
  assert.equal(clasica.serie, null);

  const serie = partidaInicialDeSerie(
    { ...PREFERENCIAS_POR_DEFECTO, modo: 'mejor_de_tres', nivel: 'dificil' },
    'p-serie',
  );
  assert.equal(serie.partida.id, 'p-serie-r1');
  assert.equal(serie.partida.modo, 'mejor_de_tres');
  assert.equal(serie.partida.nivel, 'dificil');
  assert.deepEqual(serie.serie, {
    nivel: 'dificil',
    victorias: 0,
    derrotas: 0,
    empates: 0,
    ronda: 1,
  });
  assert.equal(serie.serie !== null && serieTerminada(serie.serie), false);
});

test('resolverInicioSesion reanuda sin crear partida ni escribir', () => {
  const partida = crearPartidaNueva(PREFERENCIAS_POR_DEFECTO, 'p-guardada');
  const serie = {
    nivel: 'normal' as const,
    victorias: 1,
    derrotas: 0,
    empates: 0,
    ronda: 2,
  };
  let llamadas = 0;
  const decision = resolverInicioSesion(
    { partida, serie },
    PREFERENCIAS_POR_DEFECTO,
    () => {
      llamadas += 1;
      return 'p-nueva';
    },
  );
  assert.equal(decision.reanudada, true);
  assert.equal(decision.partida, partida);
  assert.equal(decision.serie, serie);
  assert.equal(llamadas, 0);
});

test('resolverInicioSesion con serie abierta y partida terminada abre la ronda serie.ronda', () => {
  const negras: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let columna = 0; columna < 8; columna += 1) {
      const nombre = `${'abcdefgh'[columna]}${fila + 1}`;
      if (nombre !== 'a1' && nombre !== 'c2') negras.push(nombre);
    }
  }
  const posicion = createPosition(tableroCon(negras, ['c2']), 'black');
  const terminada = crearPartida({
    id: 'base-r1',
    modo: 'mejor_de_tres',
    nivel: 'normal',
    color: 'negras',
    personaje: 'estratega',
    posicionInicial: posicion,
  });
  const serie = {
    nivel: 'normal' as const,
    victorias: 1,
    derrotas: 0,
    empates: 0,
    ronda: 2,
  };
  let llamadas = 0;
  const decision = resolverInicioSesion(
    { partida: terminada, serie },
    PREFERENCIAS_POR_DEFECTO,
    () => {
      llamadas += 1;
      return 'p-nueva';
    },
  );
  assert.equal(decision.reanudada, false);
  assert.equal(decision.partida.id, 'base-r2');
  assert.equal(decision.partida.modo, 'mejor_de_tres');
  assert.equal(decision.partida.historial.length, 0);
  assert.equal(decision.serie, serie);
  assert.equal(llamadas, 0);
});

test('resolverInicioSesion con serie terminada o sin serie inicia una partida nueva', () => {
  const negras: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let columna = 0; columna < 8; columna += 1) {
      const nombre = `${'abcdefgh'[columna]}${fila + 1}`;
      if (nombre !== 'a1' && nombre !== 'c2') negras.push(nombre);
    }
  }
  const posicionTerminada = createPosition(tableroCon(negras, ['c2']), 'black');
  const terminada = crearPartida({
    id: 'base-r3',
    modo: 'mejor_de_tres',
    nivel: 'normal',
    color: 'negras',
    personaje: 'estratega',
    posicionInicial: posicionTerminada,
  });
  let llamadas = 0;
  const nuevas = resolverInicioSesion(
    {
      partida: terminada,
      serie: { nivel: 'normal', victorias: 2, derrotas: 0, empates: 0, ronda: 3 },
    },
    { ...PREFERENCIAS_POR_DEFECTO, modo: 'mejor_de_tres' },
    () => {
      llamadas += 1;
      return 'p-nueva';
    },
  );
  assert.equal(nuevas.reanudada, false);
  assert.equal(nuevas.partida.id, 'p-nueva-r1');
  assert.equal(nuevas.serie?.ronda, 1);
  assert.equal(nuevas.serie?.victorias, 0);
  assert.equal(llamadas, 1);

  const sinSerie = resolverInicioSesion(
    { partida: terminada, serie: null },
    PREFERENCIAS_POR_DEFECTO,
    () => {
      llamadas += 1;
      return 'p-otra';
    },
  );
  assert.equal(sinSerie.reanudada, false);
  assert.equal(sinSerie.partida.id, 'p-otra');
  assert.equal(sinSerie.serie, null);
  assert.equal(llamadas, 2);

  const primera = resolverInicioSesion(null, PREFERENCIAS_POR_DEFECTO, () => {
    llamadas += 1;
    return 'p-inicial';
  });
  assert.equal(primera.reanudada, false);
  assert.equal(primera.partida.id, 'p-inicial');
  assert.equal(llamadas, 3);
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
