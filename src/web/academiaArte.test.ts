import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { TRATADOS } from '../academia/tratados.ts';
import {
  PORTADAS_ACADEMIA,
  portadasTratados,
  rutaPortadaAcademia,
} from './academiaArte.ts';

test('los ocho tratados tienen portada declarada, única y sin capitulares', () => {
  assert.equal(TRATADOS.length, 8);
  assert.equal(Object.keys(PORTADAS_ACADEMIA).length, 8);
  assert.deepEqual(
    Object.keys(PORTADAS_ACADEMIA).sort(),
    TRATADOS.map((tratado) => tratado.id).sort(),
  );
  const rutas = Object.values(PORTADAS_ACADEMIA);
  assert.equal(new Set(rutas).size, 8);
  for (const [indice, tratado] of TRATADOS.entries()) {
    const ruta = rutaPortadaAcademia(tratado.id);
    assert.match(ruta, /^academia\/academia-0[1-8]-[a-z-]+\.webp$/);
    assert.doesNotMatch(ruta, /capitular/);
    assert.ok(ruta.startsWith(`academia/academia-${String(indice + 1).padStart(2, '0')}-`));
  }
});

test('cada portada declarada existe en public/art/academia/', () => {
  for (const ruta of Object.values(PORTADAS_ACADEMIA)) {
    const archivo = resolve(process.cwd(), 'public', 'art', ruta);
    assert.ok(existsSync(archivo), `Falta public/art/${ruta}`);
  }
});

test('portadasTratados lee número romano y título de TRATADOS en orden fijo', () => {
  const portadas = portadasTratados('/base/');
  assert.equal(portadas.length, 8);
  assert.deepEqual(
    portadas.map((portada) => portada.numeroRomano),
    ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
  );
  for (const [indice, portada] of portadas.entries()) {
    const tratado = TRATADOS[indice];
    assert.ok(tratado);
    assert.equal(portada.id, tratado.id);
    assert.equal(portada.titulo, tratado.titulo);
    assert.equal(portada.portada, `/base/art/${rutaPortadaAcademia(tratado.id)}`);
    assert.doesNotMatch(portada.portada, /capitular/);
  }
});
