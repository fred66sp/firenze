import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENIDOS } from './contenidos.ts';
import { TRATADOS } from './tratados.ts';
import type { Tratado } from './tratados.ts';

const ESPERADOS: readonly {
  readonly id: Tratado['id'];
  readonly inicial: string;
  readonly pasos: number;
  readonly principio: string;
}[] = [
  {
    id: 'encerrar',
    inicial: 'E',
    pasos: 1,
    principio:
      'La regla fundamental del Reversi es encerrar fichas rivales en línea para voltearlas; sin línea cerrada no hay jugada.',
  },
  {
    id: 'esquinas',
    inicial: 'L',
    pasos: 1,
    principio:
      'Ocupar una esquina y las cadenas del borde que de ella dependen asegura fichas estables para el final de la partida.',
  },
  {
    id: 'envenenadas',
    inicial: 'C',
    pasos: 2,
    principio:
      'Evitar las casillas X y C mientras la esquina no esté controlada o la jugada no sea segura.',
  },
  {
    id: 'movilidad',
    inicial: 'M',
    pasos: 1,
    principio: 'Jugar para reducir las jugadas legales del rival y conservar las propias.',
  },
  {
    id: 'frontera',
    inicial: 'F',
    pasos: 1,
    principio:
      'Reducir las fichas propias en contacto con casillas vacías y refugiar las fichas en posiciones interiores o estables.',
  },
  {
    id: 'paridad',
    inicial: 'P',
    pasos: 3,
    principio:
      'Contar las casillas vacías de cada región y controlar la última jugada para quedarse con la paridad favorable.',
  },
  {
    id: 'tempo',
    inicial: 'T',
    pasos: 1,
    principio:
      'Forzar el pase del rival y administrar el orden de turno para encadenar jugadas propias.',
  },
  {
    id: 'apertura',
    inicial: 'A',
    pasos: 4,
    principio:
      'Encadenar movilidad, frontera y paridad en un plan de partida coherente en cada jugada.',
  },
];

function buscarTratado<Id extends Tratado['id']>(
  id: Id,
): Extract<Tratado, { readonly id: Id }> {
  const tratado = TRATADOS.find(
    (item): item is Extract<Tratado, { readonly id: Id }> => item.id === id,
  );
  assert.ok(tratado, `tratado no encontrado: ${id}`);
  return tratado;
}

test('Los ocho tratados tienen contenido completo y su primer párrafo empieza por la inicial aprobada', () => {
  assert.deepEqual(
    Object.keys(CONTENIDOS).sort(),
    ESPERADOS.map((esperado) => esperado.id).sort(),
  );
  assert.equal(TRATADOS.length, ESPERADOS.length);

  for (const esperado of ESPERADOS) {
    const tratado = buscarTratado(esperado.id);
    const contenido = CONTENIDOS[esperado.id];
    assert.ok(contenido, `contenido ausente: ${esperado.id}`);
    assert.equal(tratado.inicial, esperado.inicial, `${esperado.id}: inicial`);
    assert.equal(contenido.principio, esperado.principio, `${esperado.id}: principio`);
    assert.equal(contenido.pasos.length, esperado.pasos, `${esperado.id}: pasos`);
    assert.equal(
      contenido.pasos.length,
      tratado.demo.pasos.length,
      `${esperado.id}: un paso por jugada de demostración`,
    );

    assert.ok(
      contenido.resumen.startsWith(esperado.inicial),
      `${esperado.id}: el resumen empieza por ${esperado.inicial}`,
    );
    const primerParrafo = contenido.explicacion[0];
    assert.ok(primerParrafo, `${esperado.id}: falta el primer párrafo`);
    assert.ok(
      primerParrafo.startsWith(esperado.inicial),
      `${esperado.id}: la explicación empieza por ${esperado.inicial}`,
    );

    assert.ok(contenido.conceptos.length > 0, `${esperado.id}: conceptos`);
    for (const concepto of contenido.conceptos) {
      assert.ok(concepto.trim().length > 0, `${esperado.id}: concepto vacío`);
    }
    assert.ok(contenido.explicacion.length > 0, `${esperado.id}: explicación`);
    for (const parrafo of contenido.explicacion) {
      assert.ok(parrafo.trim().length > 0, `${esperado.id}: párrafo vacío`);
    }
    for (const texto of [
      contenido.resumen,
      contenido.principio,
      contenido.demoInicio,
      contenido.demoCierre,
      contenido.enunciado,
      contenido.pista,
      contenido.acierto,
      contenido.conclusion,
    ]) {
      assert.ok(texto.trim().length > 20, `${esperado.id}: texto incompleto`);
    }
    for (const paso of contenido.pasos) {
      assert.ok(paso.trim().length > 20, `${esperado.id}: paso incompleto`);
    }
  }
});

test('Cada paso de demostración nombra su jugada y explica el hecho que enseña', () => {
  for (const tratado of TRATADOS) {
    const contenido = CONTENIDOS[tratado.id];
    assert.equal(
      contenido.pasos.length,
      tratado.demo.pasos.length,
      `${tratado.id}: pasos y jugadas demo`,
    );
    tratado.demo.pasos.forEach((paso, indice) => {
      const texto = contenido.pasos[indice];
      assert.ok(texto, `${tratado.id}: paso ${indice}`);
      assert.match(
        texto,
        new RegExp(`\\b${paso.move}\\b`),
        `${tratado.id}: el paso ${indice} debe nombrar ${paso.move}`,
      );
    });
    assert.ok(
      contenido.acierto.includes(tratado.ejercicio.solucion),
      `${tratado.id}: el acierto debe nombrar la solución ${tratado.ejercicio.solucion}`,
    );
  }

  const encerrar = CONTENIDOS.encerrar;
  assert.match(encerrar.pasos[0] ?? '', /en d3/i);
  assert.match(encerrar.pasos[0] ?? '', /\bd4\b/);
  assert.match(encerrar.pasos[0] ?? '', /línea vertical/i);
  assert.match(encerrar.pasos[0] ?? '', /voltea/i);
  assert.doesNotMatch(encerrar.pasos[0] ?? '', /bajo d4/i);

  const esquinas = CONTENIDOS.esquinas;
  assert.match(esquinas.explicacion[1] ?? '', /ninguna continuación legal/i);
  assert.match(esquinas.explicacion[1] ?? '', /respuestas inmediatas/i);
  assert.match(esquinas.explicacion[1] ?? '', /no demuestra estabilidad general/i);

  const envenenadas = CONTENIDOS.envenenadas;
  assert.match(envenenadas.pasos[0] ?? '', /\bb2\b/);
  assert.match(envenenadas.pasos[1] ?? '', /\ba1\b/);
  assert.match(envenenadas.pasos[1] ?? '', /voltea/i);

  const paridad = CONTENIDOS.paridad;
  const ultimoPaso = paridad.pasos.at(-1) ?? '';
  assert.match(ultimoPaso, /última/i);
  assert.match(ultimoPaso, /termina/i);
  assert.match(paridad.enunciado, /cualquier continuación/i);
  assert.match(paridad.acierto, /no completa la partida por sí sola/i);

  const tempo = CONTENIDOS.tempo;
  assert.match(tempo.pasos[0] ?? '', /pase/i);

  const apertura = CONTENIDOS.apertura;
  const plan = buscarTratado('apertura').demo.plan;
  assert.equal(apertura.pasos.length, plan.length);
  assert.match(apertura.explicacion[0] ?? '', /equilibrio material/i);
  assert.match(apertura.explicacion[0] ?? '', /paridad de regiones/i);
  assert.match(apertura.explicacion[0] ?? '', /no es la paridad de regiones/i);
  plan.forEach((planPaso, indice) => {
    const texto = apertura.pasos[indice] ?? '';
    if (planPaso.criterio === 'paridad') {
      assert.match(texto, /equilibrio material/i);
      assert.match(texto, /no confundir con la paridad de casillas vacías/i);
    } else {
      assert.match(
        texto,
        new RegExp(planPaso.criterio, 'i'),
        `apertura: el paso ${indice} debe explicar ${planPaso.criterio}`,
      );
    }
  });
  assert.match(apertura.enunciado, /equilibrio material/i);
  assert.match(apertura.pista, /no es la paridad de casillas vacías/i);
  assert.match(apertura.conclusion, /paridad de regiones/i);
});
