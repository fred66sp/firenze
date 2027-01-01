import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { test } from 'node:test';
import { ICONOS } from './iconos.ts';

const CLAVES = [
  'inicio',
  'jugar',
  'academia',
  'progreso',
  'configuracion',
  'sonidoActivo',
  'sonidoSilenciado',
  'temaAutomatico',
  'temaClaro',
  'temaOscuro',
  'continuar',
  'cerrar',
  'anterior',
  'siguiente',
  'confirmar',
  'sugerencia',
  'aviso',
  'deshacer',
  'abandonar',
  'nuevaPartida',
  'comoJugar',
  'reiniciar',
  'comprobar',
  'verSolucion',
  'modalidadClasica',
  'modalidadRapida',
  'modalidadMejorDeTres',
  'modalidadEntrenamiento',
  'estadoVictoria',
  'estadoDerrota',
  'estadoEmpate',
  'estadoBloqueado',
  'candado',
] as const;

const DIRECTORIO_ICONOS = resolve(process.cwd(), 'public', 'art', 'iconos');

test('ICONOS define las 33 claves esperadas con rutas únicas', () => {
  assert.deepEqual(Object.keys(ICONOS).sort(), [...CLAVES].sort());
  const rutas = Object.values(ICONOS);
  assert.equal(rutas.length, 33);
  assert.equal(new Set(rutas).size, 33);
  for (const ruta of rutas) {
    assert.match(ruta, /^iconos\/icono-[a-z-]+\.webp$/);
  }
});

test('cada icono existe en public/art/iconos/ y el directorio coincide con ICONOS', () => {
  for (const ruta of Object.values(ICONOS)) {
    const archivo = resolve(process.cwd(), 'public', 'art', ruta);
    assert.ok(existsSync(archivo), `Falta ${archivo}`);
  }
  const enDisco = readdirSync(DIRECTORIO_ICONOS).sort();
  const declarados = Object.values(ICONOS).map((ruta) => basename(ruta)).sort();
  assert.deepEqual(enDisco, declarados);
});

test('los nombres de ICONOS coinciden con la tabla de 04-iconografia.md', () => {
  const doc = readFileSync(
    resolve(process.cwd(), 'docs', 'art-requests', '04-iconografia.md'),
    'utf8',
  );
  const nombresDoc = [...doc.matchAll(/^\|\s*`(icono-[a-z-]+\.png)`\s*\|/gm)]
    .map((match) => match[1]?.replace(/\.png$/, '.webp'))
    .sort();
  assert.equal(nombresDoc.length, 33);
  const declarados = Object.values(ICONOS).map((ruta) => basename(ruta)).sort();
  assert.deepEqual(nombresDoc, declarados);
});
