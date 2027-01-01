import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { test } from 'node:test';
import { LOGROS } from '../progresion/logros.ts';
import type { IdLogro } from '../progresion/logros.ts';
import {
  CONDECORACIONES,
  ESTADOS_CONDECORACION,
  recursosCondecoraciones,
  rutaCondecoracion,
} from './condecoraciones.ts';

const DIRECTORIO_CONDECORACIONES = resolve(process.cwd(), 'public', 'art', 'condecoraciones');

const MAPA_ESPERADO: Readonly<Record<IdLogro, string>> = {
  primera_victoria: 'primera-victoria',
  racha_tres: 'racha-tres',
  victoria_facil: 'victoria-facil',
  victoria_dificil: 'victoria-dificil',
  victoria_experto: 'victoria-experto',
  victoria_sin_ayudas: 'victoria-sin-ayudas',
  diez_partidas: 'diez-partidas',
  serie_ganada: 'serie-ganada',
};

test('CONDECORACIONES mapea los ocho ids de LOGROS a sus slugs', () => {
  assert.equal(Object.keys(CONDECORACIONES).length, 8);
  assert.deepEqual(Object.keys(CONDECORACIONES).sort(), LOGROS.map((logro) => logro.id).sort());
  assert.deepEqual(CONDECORACIONES, MAPA_ESPERADO);
  const slugs = Object.values(CONDECORACIONES);
  assert.equal(new Set(slugs).size, 8);
});

test('cada id produce las dos rutas esperadas y los 16 ficheros existen sin faltas ni sobras', () => {
  assert.deepEqual([...ESTADOS_CONDECORACION], ['conseguida', 'bloqueada']);
  const recursos = recursosCondecoraciones('/base/');
  const rutas: string[] = [];
  for (const logro of LOGROS) {
    const slug = MAPA_ESPERADO[logro.id];
    for (const estado of ESTADOS_CONDECORACION) {
      const ruta = rutaCondecoracion(logro.id, estado);
      assert.equal(ruta, `condecoraciones/condecoracion-${slug}-${estado}.webp`);
      assert.equal(recursos[estado][logro.id], `/base/art/${ruta}`);
      assert.ok(
        existsSync(resolve(process.cwd(), 'public', 'art', ruta)),
        `Falta public/art/${ruta}`,
      );
      rutas.push(ruta);
    }
  }
  assert.equal(rutas.length, 16);
  assert.equal(new Set(rutas).size, 16);
  const enDisco = readdirSync(DIRECTORIO_CONDECORACIONES).sort();
  const declarados = rutas.map((ruta) => basename(ruta)).sort();
  assert.deepEqual(enDisco, declarados);
});
