import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { NIVELES_IA } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import {
  createPosition,
  legalMoves,
  parseSquare,
  score,
} from '../motor/reversi.ts';
import type { Board, Cell, Position } from '../motor/reversi.ts';
import {
  COLORES,
  MODOS_JUEGO,
  PERSONAJE_PREDETERMINADO,
  aplicarJugadaHumana,
  aplicarJugadaMaquina,
  crearPartida,
  deshacerJugada,
  esColorElegido,
  esModoJuego,
  partidaTerminada,
  puedeDeshacer,
  puntuacion,
  registrarAviso,
  registrarSugerencia,
  resolverColorHumano,
  resultadoParaHumano,
  turnoHumano,
  turnoMaquina,
} from './partida.ts';
import type { ColorElegido, ModoJuego, OpcionesPartida, Partida } from './partida.ts';
import {
  crearSerie,
  registrarResultado,
  resultadoSerie,
  serieTerminada,
} from './serie.ts';

function indice(nombre: string): number {
  const index = parseSquare(nombre);
  assert.notEqual(index, null, `casilla inválida: ${nombre}`);
  if (index === null) throw new Error(`casilla inválida: ${nombre}`);
  return index;
}

function todasLasCasillas(): string[] {
  const nombres: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let col = 0; col < 8; col += 1) {
      nombres.push(`${'abcdefgh'[col]}${fila + 1}`);
    }
  }
  return nombres;
}

function tableroCon(negras: readonly string[], blancas: readonly string[]): Board {
  const board: Cell[] = Array<Cell>(64).fill(null);
  for (const nombre of negras) board[indice(nombre)] = 'black';
  for (const nombre of blancas) board[indice(nombre)] = 'white';
  return board;
}

function posicionCon(
  negras: readonly string[],
  blancas: readonly string[],
  turn: 'black' | 'white' = 'black',
): Position {
  return createPosition(tableroCon(negras, blancas), turn);
}

function tableroFinalNegras(): Position {
  const negras = todasLasCasillas().filter((n) => n !== 'a1' && n !== 'c2');
  return posicionCon(negras, ['c2'], 'black');
}

function tableroFinalBlancas(): Position {
  const blancas = todasLasCasillas().filter((n) => n !== 'a1' && n !== 'c2');
  return posicionCon(['c2'], blancas, 'white');
}

function posicionPase(): Position {
  const negras = todasLasCasillas().filter(
    (n) => n !== 'a1' && n !== 'a8' && n !== 'b1' && n !== 'b8',
  );
  return posicionCon(negras, ['b1', 'b8'], 'black');
}

function opcionesBase(extra: Partial<OpcionesPartida> = {}): OpcionesPartida {
  return {
    id: 'partida-1',
    modo: 'clasica',
    nivel: 'normal',
    color: 'negras',
    personaje: PERSONAJE_PREDETERMINADO,
    ...extra,
  };
}

function instantanea(partida: Partida): string {
  return JSON.stringify({
    posicion: partida.posicion,
    historial: partida.historial,
    ayudas: partida.ayudas,
  });
}

test('Catálogos y validadores de modo y color', () => {
  assert.deepEqual([...MODOS_JUEGO], ['clasica', 'rapida', 'mejor_de_tres', 'entrenamiento']);
  assert.deepEqual([...COLORES], ['negras', 'blancas', 'aleatorio']);
  for (const modo of MODOS_JUEGO) assert.equal(esModoJuego(modo), true);
  for (const color of COLORES) assert.equal(esColorElegido(color), true);
  assert.equal(esModoJuego('otro'), false);
  assert.equal(esModoJuego(1), false);
  assert.equal(esColorElegido('rojo'), false);
  assert.equal(esColorElegido(null), false);
});

test('Creación con cada modo, nivel y color', () => {
  for (const modo of MODOS_JUEGO) {
    for (const nivel of NIVELES_IA) {
      for (const color of COLORES) {
        const partida = crearPartida(
          opcionesBase({ modo, nivel: nivel.id, color, azar: () => 0 }),
        );
        assert.equal(partida.id, 'partida-1');
        assert.equal(partida.modo, modo);
        assert.equal(partida.nivel, nivel.id);
        assert.equal(partida.personaje, PERSONAJE_PREDETERMINADO);
        assert.equal(partida.historial.length, 0);
        assert.deepEqual(partida.ayudas, { sugerencias: 0, avisos: 0, deshaceres: 0 });
        assert.equal(partida.posicionBase.turn, 'black');
        assert.equal(Object.isFrozen(partida), true);
        assert.equal(Object.isFrozen(partida.historial), true);
        assert.equal(Object.isFrozen(partida.ayudas), true);
        if (color === 'negras') assert.equal(partida.colorHumano, 'black');
        if (color === 'blancas') assert.equal(partida.colorHumano, 'white');
        if (color === 'aleatorio') assert.equal(partida.colorHumano, 'black');
      }
    }
  }
});

test('Validación de entradas en crearPartida', () => {
  assert.throws(() => crearPartida(opcionesBase({ id: '' })));
  assert.throws(() => crearPartida(opcionesBase({ id: '   ' })));
  assert.throws(() => crearPartida(opcionesBase({ modo: 'desconocido' as ModoJuego })));
  assert.throws(() => crearPartida(opcionesBase({ nivel: 'imposible' as NivelIa })));
  assert.throws(() => crearPartida(opcionesBase({ color: 'verde' as ColorElegido })));
  assert.throws(() => crearPartida(opcionesBase({ personaje: '' })));
  assert.throws(() => crearPartida(opcionesBase({ personaje: '  ' })));
});

test('Color humano: resolución fija y determinista con azar inyectado', () => {
  assert.equal(resolverColorHumano('negras', () => 0), 'black');
  assert.equal(resolverColorHumano('blancas', () => 0.99), 'white');
  assert.equal(resolverColorHumano('aleatorio', () => 0), 'black');
  assert.equal(resolverColorHumano('aleatorio', () => 0.499), 'black');
  assert.equal(resolverColorHumano('aleatorio', () => 0.5), 'white');
  assert.equal(resolverColorHumano('aleatorio', () => 0.999), 'white');

  const valores = [0.7, 0.2];
  let llamadas = 0;
  const azar = (): number => {
    const valor = valores[llamadas] ?? 0.5;
    llamadas += 1;
    return valor;
  };
  assert.equal(crearPartida(opcionesBase({ color: 'aleatorio', azar })).colorHumano, 'white');
  assert.equal(crearPartida(opcionesBase({ color: 'aleatorio', azar })).colorHumano, 'black');
  assert.equal(llamadas, 2);
});

test('Turnos humano y máquina según color y final', () => {
  const negras = crearPartida(opcionesBase({ color: 'negras' }));
  assert.equal(turnoHumano(negras), true);
  assert.equal(turnoMaquina(negras), false);

  const blancas = crearPartida(opcionesBase({ color: 'blancas' }));
  assert.equal(turnoHumano(blancas), false);
  assert.equal(turnoMaquina(blancas), true);

  const terminada = crearPartida(
    opcionesBase({ color: 'negras', posicionInicial: tableroFinalNegras() }),
  );
  assert.equal(partidaTerminada(terminada), true);
  assert.equal(turnoHumano(terminada), false);
  assert.equal(turnoMaquina(terminada), false);
});

test('Jugadas legales humanas y máquina con registro de flips y pase', () => {
  const inicio = crearPartida(opcionesBase({ color: 'negras' }));
  const humana = aplicarJugadaHumana(inicio, 'c4');
  assert.equal(humana.ok, true);
  if (!humana.ok) return;
  assert.equal(humana.jugada.casilla, 'c4');
  assert.equal(humana.jugada.color, 'black');
  assert.deepEqual(humana.jugada.flips, ['d4']);
  assert.equal(humana.jugada.passed, null);
  assert.equal(humana.partida.historial.length, 1);
  assert.equal(humana.partida.posicion.turn, 'white');
  assert.equal(turnoMaquina(humana.partida), true);
  assert.equal(inicio.historial.length, 0);

  const maquina = aplicarJugadaMaquina(crearPartida(opcionesBase({ color: 'blancas' })), 'c4');
  assert.equal(maquina.ok, true);
  if (!maquina.ok) return;
  assert.equal(maquina.jugada.color, 'black');
  assert.deepEqual(maquina.jugada.flips, ['d4']);
  assert.equal(maquina.partida.posicion.turn, 'white');
  assert.equal(turnoHumano(maquina.partida), true);

  const conPase = crearPartida(
    opcionesBase({ modo: 'entrenamiento', color: 'negras', posicionInicial: posicionPase() }),
  );
  const jugadaPase = aplicarJugadaHumana(conPase, 'a1');
  assert.equal(jugadaPase.ok, true);
  if (!jugadaPase.ok) return;
  assert.equal(jugadaPase.jugada.passed, 'white');
  assert.ok(jugadaPase.jugada.flips.includes('b1'));
  assert.equal(jugadaPase.partida.posicion.turn, 'black');
  assert.equal(turnoHumano(jugadaPase.partida), true);
});

test('Rechazo de jugadas fuera de turno, ilegales o tras el final sin mutar', () => {
  const negras = crearPartida(opcionesBase({ color: 'negras' }));
  const antes = instantanea(negras);

  const fueraTurnoMaquina = aplicarJugadaMaquina(negras, 'c4');
  assert.equal(fueraTurnoMaquina.ok, false);
  if (!fueraTurnoMaquina.ok) assert.equal(fueraTurnoMaquina.motivo, 'turno');
  assert.equal(fueraTurnoMaquina.partida, negras);

  const ocupada = aplicarJugadaHumana(negras, 'd4');
  assert.equal(ocupada.ok, false);
  if (!ocupada.ok) assert.equal(ocupada.motivo, 'occupied');

  const noLegal = aplicarJugadaHumana(negras, 'a1');
  assert.equal(noLegal.ok, false);
  if (!noLegal.ok) assert.equal(noLegal.motivo, 'not-legal');

  const invalida = aplicarJugadaHumana(negras, 'zz');
  assert.equal(invalida.ok, false);
  if (!invalida.ok) assert.equal(invalida.motivo, 'invalid-move');
  assert.equal(instantanea(negras), antes);

  const blancas = crearPartida(opcionesBase({ color: 'blancas' }));
  const fueraTurnoHumano = aplicarJugadaHumana(blancas, 'c4');
  assert.equal(fueraTurnoHumano.ok, false);
  if (!fueraTurnoHumano.ok) assert.equal(fueraTurnoHumano.motivo, 'turno');

  const terminada = crearPartida(
    opcionesBase({ color: 'negras', posicionInicial: tableroFinalNegras() }),
  );
  const trasFinal = aplicarJugadaHumana(terminada, 'a1');
  assert.equal(trasFinal.ok, false);
  if (!trasFinal.ok) assert.equal(trasFinal.motivo, 'terminada');
  assert.equal(trasFinal.partida, terminada);
  const trasFinalMaquina = aplicarJugadaMaquina(terminada, 'a1');
  assert.equal(trasFinalMaquina.ok, false);
  if (!trasFinalMaquina.ok) assert.equal(trasFinalMaquina.motivo, 'terminada');
});

test('Resultado desde la perspectiva de negras y blancas en victoria, derrota y empate', () => {
  const ganaNegras = tableroFinalNegras();
  assert.equal(ganaNegras.over, true);

  const victoriaNegras = crearPartida(
    opcionesBase({ color: 'negras', posicionInicial: ganaNegras }),
  );
  assert.equal(partidaTerminada(victoriaNegras), true);
  assert.equal(resultadoParaHumano(victoriaNegras), 'victoria');
  assert.deepEqual(puntuacion(victoriaNegras), score(ganaNegras));

  const derrotaNegras = crearPartida(
    opcionesBase({ color: 'blancas', posicionInicial: ganaNegras }),
  );
  assert.equal(resultadoParaHumano(derrotaNegras), 'derrota');

  const ganaBlanco = tableroFinalBlancas();
  assert.equal(ganaBlanco.over, true);
  assert.equal(
    resultadoParaHumano(
      crearPartida(opcionesBase({ color: 'blancas', posicionInicial: ganaBlanco })),
    ),
    'victoria',
  );
  assert.equal(
    resultadoParaHumano(
      crearPartida(opcionesBase({ color: 'negras', posicionInicial: ganaBlanco })),
    ),
    'derrota',
  );

  const negrasEmpate: string[] = [];
  const blancasEmpate: string[] = [];
  for (let fila = 0; fila < 8; fila += 1) {
    for (let col = 0; col < 8; col += 1) {
      const nombre = `${'abcdefgh'[col]}${fila + 1}`;
      if ((fila + col) % 2 === 0) negrasEmpate.push(nombre);
      else blancasEmpate.push(nombre);
    }
  }
  const empate = posicionCon(negrasEmpate, blancasEmpate, 'black');
  assert.equal(empate.over, true);
  assert.equal(
    resultadoParaHumano(
      crearPartida(opcionesBase({ color: 'negras', posicionInicial: empate })),
    ),
    'empate',
  );
  assert.equal(
    resultadoParaHumano(
      crearPartida(opcionesBase({ color: 'blancas', posicionInicial: empate })),
    ),
    'empate',
  );

  const enCurso = crearPartida(opcionesBase({ color: 'negras' }));
  assert.equal(resultadoParaHumano(enCurso), null);
  assert.equal(partidaTerminada(enCurso), false);
});

test('Contadores de sugerencia y aviso sin alterar tablero, turno ni historial', () => {
  const inicio = aplicarJugadaHumana(crearPartida(opcionesBase({ color: 'negras' })), 'c4');
  assert.equal(inicio.ok, true);
  if (!inicio.ok) return;
  const base = inicio.partida;

  const conSugerencia = registrarSugerencia(base);
  assert.equal(conSugerencia.ayudas.sugerencias, 1);
  assert.equal(conSugerencia.ayudas.avisos, 0);
  assert.equal(conSugerencia.ayudas.deshaceres, 0);
  assert.equal(conSugerencia.posicion, base.posicion);
  assert.equal(conSugerencia.historial, base.historial);
  assert.equal(base.ayudas.sugerencias, 0);
  assert.equal(Object.isFrozen(conSugerencia), true);
  assert.equal(Object.isFrozen(conSugerencia.ayudas), true);

  const conAviso = registrarAviso(conSugerencia);
  assert.equal(conAviso.ayudas.sugerencias, 1);
  assert.equal(conAviso.ayudas.avisos, 1);
  assert.equal(conAviso.posicion, base.posicion);

  const terminada = crearPartida(
    opcionesBase({ color: 'negras', posicionInicial: tableroFinalNegras() }),
  );
  const sugerenciaFinal = registrarSugerencia(terminada);
  const avisoFinal = registrarAviso(terminada);
  assert.equal(sugerenciaFinal.ayudas.sugerencias, 0);
  assert.equal(avisoFinal.ayudas.avisos, 0);
});

test('Deshacer en entrenamiento elimina la última jugada humana y las posteriores', () => {
  const inicial = crearPartida(opcionesBase({ modo: 'entrenamiento', color: 'negras' }));
  const h1 = aplicarJugadaHumana(inicial, 'c4');
  assert.equal(h1.ok, true);
  if (!h1.ok) return;
  const jugadaMaquina = legalMoves(h1.partida.posicion)[0];
  assert.notEqual(jugadaMaquina, undefined);
  if (jugadaMaquina === undefined) return;
  const m1 = aplicarJugadaMaquina(h1.partida, jugadaMaquina);
  assert.equal(m1.ok, true);
  if (!m1.ok) return;
  const jugadaHumana2 = legalMoves(m1.partida.posicion)[0];
  assert.notEqual(jugadaHumana2, undefined);
  if (jugadaHumana2 === undefined) return;
  const h2 = aplicarJugadaHumana(m1.partida, jugadaHumana2);
  assert.equal(h2.ok, true);
  if (!h2.ok) return;
  const maquina2 = legalMoves(h2.partida.posicion)[0];
  assert.notEqual(maquina2, undefined);
  if (maquina2 === undefined) return;
  const m2 = aplicarJugadaMaquina(h2.partida, maquina2);
  assert.equal(m2.ok, true);
  if (!m2.ok) return;

  const antes = instantanea(m2.partida);
  assert.equal(puedeDeshacer(m2.partida), true);
  const deshecha = deshacerJugada(m2.partida);
  assert.notEqual(deshecha, null);
  if (deshecha === null) return;
  assert.equal(deshecha.historial.length, 2);
  assert.deepEqual(deshecha.historial, [h1.jugada, m1.jugada]);
  assert.deepEqual(deshecha.posicion.board, m1.partida.posicion.board);
  assert.equal(deshecha.posicion.turn, 'black');
  assert.equal(deshecha.posicion.over, false);
  assert.equal(deshecha.ayudas.deshaceres, 1);
  assert.equal(turnoHumano(deshecha), true);
  assert.equal(m2.partida.historial.length, 4);
  assert.equal(m2.partida.ayudas.deshaceres, 0);
  assert.equal(instantanea(m2.partida), antes);

  const deshechaTotal = deshacerJugada(deshecha);
  assert.notEqual(deshechaTotal, null);
  if (deshechaTotal === null) return;
  assert.equal(deshechaTotal.historial.length, 0);
  assert.deepEqual(deshechaTotal.posicion.board, inicial.posicionBase.board);
  assert.equal(deshechaTotal.posicion.turn, 'black');
  assert.equal(deshechaTotal.ayudas.deshaceres, 2);
  assert.equal(puedeDeshacer(deshechaTotal), false);
});

test('Deshacer funciona tras partida terminada y no muta la entrada', () => {
  const partida = crearPartida(
    opcionesBase({ modo: 'entrenamiento', color: 'negras', posicionInicial: posicionPase() }),
  );
  const primero = aplicarJugadaHumana(partida, 'a1');
  assert.equal(primero.ok, true);
  if (!primero.ok) return;
  const segundo = aplicarJugadaHumana(primero.partida, 'a8');
  assert.equal(segundo.ok, true);
  if (!segundo.ok) return;
  assert.equal(partidaTerminada(segundo.partida), true);
  assert.equal(resultadoParaHumano(segundo.partida), 'victoria');

  const deshecha = deshacerJugada(segundo.partida);
  assert.notEqual(deshecha, null);
  if (deshecha === null) return;
  assert.equal(partidaTerminada(deshecha), false);
  assert.equal(deshecha.historial.length, 1);
  assert.equal(deshecha.historial[0]?.casilla, 'a1');
  assert.deepEqual(deshecha.posicion.board, primero.partida.posicion.board);
  assert.equal(deshecha.posicion.turn, 'black');
  assert.equal(turnoHumano(deshecha), true);
  assert.equal(deshecha.ayudas.deshaceres, 1);
  assert.equal(partidaTerminada(segundo.partida), true);
  assert.equal(segundo.partida.ayudas.deshaceres, 0);

  const sinHumana = deshacerJugada(partida);
  assert.equal(sinHumana, null);
});

test('Deshacer devuelve null fuera de entrenamiento o sin jugada humana', () => {
  const clasica = crearPartida(opcionesBase({ modo: 'clasica', color: 'negras' }));
  const jugada = aplicarJugadaHumana(clasica, 'c4');
  assert.equal(jugada.ok, true);
  if (!jugada.ok) return;
  assert.equal(puedeDeshacer(jugada.partida), false);
  assert.equal(deshacerJugada(jugada.partida), null);

  const entrenamientoBlancas = crearPartida(
    opcionesBase({ modo: 'entrenamiento', color: 'blancas' }),
  );
  assert.equal(puedeDeshacer(entrenamientoBlancas), false);
  assert.equal(deshacerJugada(entrenamientoBlancas), null);
});

test('Serie al mejor de tres: dos victorias cierran la serie', () => {
  const inicial = crearSerie('normal');
  assert.deepEqual(inicial, {
    nivel: 'normal',
    victorias: 0,
    derrotas: 0,
    empates: 0,
    ronda: 1,
  });
  assert.equal(serieTerminada(inicial), false);
  assert.equal(resultadoSerie(inicial), null);

  const uno = registrarResultado(inicial, 'victoria');
  assert.equal(uno.victorias, 1);
  assert.equal(uno.ronda, 2);
  assert.equal(serieTerminada(uno), false);
  assert.equal(resultadoSerie(uno), null);

  const dos = registrarResultado(uno, 'victoria');
  assert.equal(dos.victorias, 2);
  assert.equal(dos.ronda, 3);
  assert.equal(serieTerminada(dos), true);
  assert.equal(resultadoSerie(dos), 'ganada');

  const trasCierre = registrarResultado(dos, 'derrota');
  assert.equal(trasCierre, dos);
  assert.equal(trasCierre.derrotas, 0);
});

test('Serie al mejor de tres: dos derrotas cierran la serie', () => {
  const uno = registrarResultado(crearSerie('facil'), 'derrota');
  const dos = registrarResultado(uno, 'derrota');
  assert.equal(dos.derrotas, 2);
  assert.equal(serieTerminada(dos), true);
  assert.equal(resultadoSerie(dos), 'perdida');
  assert.equal(registrarResultado(dos, 'victoria'), dos);
});

test('Serie al mejor de tres: tres rondas con empate y empate final sin mayoría', () => {
  const s1 = registrarResultado(crearSerie('dificil'), 'empate');
  assert.equal(s1.empates, 1);
  assert.equal(s1.ronda, 2);
  assert.equal(serieTerminada(s1), false);

  const s2 = registrarResultado(s1, 'victoria');
  const s3 = registrarResultado(s2, 'derrota');
  assert.equal(s3.victorias, 1);
  assert.equal(s3.derrotas, 1);
  assert.equal(s3.empates, 1);
  assert.equal(s3.ronda, 4);
  assert.equal(serieTerminada(s3), true);
  assert.equal(resultadoSerie(s3), 'empate');
  assert.equal(registrarResultado(s3, 'victoria'), s3);

  const tresEmpates = registrarResultado(
    registrarResultado(registrarResultado(crearSerie('experto'), 'empate'), 'empate'),
    'empate',
  );
  assert.equal(tresEmpates.empates, 3);
  assert.equal(serieTerminada(tresEmpates), true);
  assert.equal(resultadoSerie(tresEmpates), 'empate');
});

test('Pureza: la capa de dominio no importa Vue ni usa DOM', () => {
  for (const archivo of ['./partida.ts', './serie.ts']) {
    const fuente = readFileSync(new URL(archivo, import.meta.url), 'utf8');
    assert.doesNotMatch(fuente, /from\s+['"]vue['"]/);
    assert.doesNotMatch(fuente, /\b(document|window|HTMLElement|localStorage)\b/);
  }
});
