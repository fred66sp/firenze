import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import {
  HUECO_TABLERO,
  MARGEN_HUECO_TABLERO,
  MATERIALES,
} from './materiales.ts';

const CLAVES = [
  'barraMarcador',
  'barraTurno',
  'fichaClara',
  'fichaOscura',
  'manuscritoBase',
  'marcoTablero',
  'texturaCuero',
  'texturaCueroTenido',
  'texturaMarmol',
  'texturaNogal',
] as const;

test('MATERIALES define las diez claves esperadas con rutas únicas', () => {
  assert.deepEqual(Object.keys(MATERIALES).sort(), [...CLAVES].sort());
  const rutas = Object.values(MATERIALES);
  assert.equal(rutas.length, 10);
  assert.equal(new Set(rutas).size, 10);
  for (const ruta of rutas) {
    assert.match(ruta, /^(tablero|materiales)\/[a-z-]+\.webp$/);
  }
});

test('cada material existe en public/art/', () => {
  for (const ruta of Object.values(MATERIALES)) {
    const archivo = resolve(process.cwd(), 'public', 'art', ruta);
    assert.ok(existsSync(archivo), `Falta ${archivo}`);
  }
});

test('la geometría del hueco del tablero es coherente', () => {
  assert.equal(MARGEN_HUECO_TABLERO, 11.25);
  assert.equal(HUECO_TABLERO, 77.5);
  assert.equal(MARGEN_HUECO_TABLERO * 2 + HUECO_TABLERO, 100);
});
