import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { test } from 'node:test';

const raiz = process.cwd();
const tema = readFileSync(resolve(raiz, 'src/web/tema.css'), 'utf8');
const fuentes = readFileSync(resolve(raiz, 'public/fonts/fuentes.css'), 'utf8');

function bloque(css: string, selector: RegExp): Record<string, string> {
  const coincidencia = css.match(selector);
  assert.ok(coincidencia, `No se encontró el bloque ${selector}`);
  const declaraciones: Record<string, string> = {};
  for (const par of (coincidencia[1] ?? '').matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)) {
    if (par[1] && par[2]) declaraciones[par[1]] = par[2].replace(/\s+/g, ' ').trim();
  }
  return declaraciones;
}

const claro = bloque(tema, /:root \{([\s\S]*?)\n\}/);
const oscuroAtributo = bloque(tema, /:root\[data-apariencia="oscuro"\] \{([\s\S]*?)\n\}/);
const oscuroMedia = bloque(
  tema,
  /@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-apariencia="claro"\]\) \{([\s\S]*?)\n {2}\}\n\}/,
);

const COLORES_CLARO: Record<string, string> = {
  '--fz-bg': '#f4ead8',
  '--fz-bg-2': '#eadcc3',
  '--fz-surface': '#fbf4e6',
  '--fz-surface-2': '#efe1c9',
  '--fz-surface-3': '#e4d3b6',
  '--fz-text': '#2a1d17',
  '--fz-text-soft': '#564235',
  '--fz-text-tenue': '#6e5846',
  '--fz-border': '#b49a72',
  '--fz-border-strong': '#85673f',
  '--fz-accent': '#7c2f2a',
  '--fz-accent-2': '#1f4a7a',
  '--fz-gold': '#7a5216',
  '--fz-focus': '#1b4f7a',
  '--fz-victory': '#286046',
  '--fz-defeat': '#8a2f2a',
  '--fz-draw': '#665335',
  '--fz-danger': '#8a2f2a',
};

const COLORES_OSCURO: Record<string, string> = {
  '--fz-bg': '#16110e',
  '--fz-bg-2': '#1f1813',
  '--fz-surface': '#241b15',
  '--fz-surface-2': '#2d221a',
  '--fz-surface-3': '#392a20',
  '--fz-text': '#f3e8d4',
  '--fz-text-soft': '#cdb99a',
  '--fz-text-tenue': '#b09b7e',
  '--fz-border': '#6f5942',
  '--fz-border-strong': '#9a7f5c',
  '--fz-accent': '#d98a7a',
  '--fz-accent-2': '#8fb7de',
  '--fz-gold': '#d9b26c',
  '--fz-focus': '#9fc4e8',
  '--fz-victory': '#8fca9f',
  '--fz-defeat': '#e0958a',
  '--fz-draw': '#d9b26c',
  '--fz-danger': '#e0958a',
};

test('los tokens de color claro y oscuro coinciden con docs/DESIGN.md §2', () => {
  for (const [token, valor] of Object.entries(COLORES_CLARO)) {
    assert.equal(claro[token], valor, `Token claro ${token}`);
  }
  for (const [token, valor] of Object.entries(COLORES_OSCURO)) {
    assert.equal(oscuroAtributo[token], valor, `Token oscuro ${token}`);
  }
});

test('el bloque oscuro del atributo y el de prefers-color-scheme no divergen', () => {
  assert.deepEqual(oscuroMedia, oscuroAtributo);
});

test('el paisaje de cabecera cambia de velo entre tema claro y oscuro', () => {
  assert.equal(claro['--fz-cielo-filtro'], 'sepia(0.3) saturate(0.85)');
  assert.equal(
    oscuroAtributo['--fz-cielo-filtro'],
    'sepia(0.32) saturate(1.08) brightness(0.86) contrast(1.08)',
  );
  assert.equal(oscuroMedia['--fz-cielo-filtro'], oscuroAtributo['--fz-cielo-filtro']);
});

test('los tokens de materiales y forma están en el tema claro compartido', () => {
  assert.equal(claro['--fz-marfil'], '#f3e7cf');
  assert.equal(claro['--fz-marfil-ficha'], '#f6efe0');
  assert.equal(claro['--fz-nogal'], '#5a3a22');
  assert.equal(claro['--fz-nogal-profundo'], '#3a2416');
  assert.equal(claro['--fz-nogal-ficha'], '#2b1d16');
  assert.equal(claro['--fz-cuero'], '#4a2c22');
  assert.equal(claro['--fz-oro-ornamento'], '#b08a45');
  assert.equal(claro['--fz-casilla-clara'], '#e8d8b8');
  assert.equal(claro['--fz-casilla-oscura'], '#5a3a22');
  assert.equal(claro['--fz-texto-sobre-oscuro'], '#f6efe0');
  assert.equal(claro['--fz-radio-s'], '4px');
  assert.equal(claro['--fz-radio-m'], '8px');
  assert.equal(claro['--fz-radio-l'], '14px');
  assert.equal(claro['--fz-foco-ancho'], '3px');
  assert.equal(claro['--fz-duracion-micro'], '140ms');
  assert.equal(claro['--fz-duracion-panel'], '340ms');
});

test('las familias tipográficas son locales y con alternativas del sistema', () => {
  assert.match(claro['--fz-fuente'] ?? '', /^"Alegreya", Georgia/);
  assert.equal(claro['--fz-fuente-titulo'], '"Cinzel", Georgia, serif');
  assert.match(claro['--fz-fuente-numeros'] ?? '', /^"Inconsolata", ui-monospace/);
  assert.doesNotMatch(tema, /https?:\/\//);
  assert.doesNotMatch(tema, /@import/);
});

test('fuentes.css declara las tres caras locales con intercambio y rutas relativas', () => {
  const caras = fuentes.match(/@font-face/g) ?? [];
  assert.equal(caras.length, 3);
  assert.equal((fuentes.match(/font-display: swap/g) ?? []).length, 3);
  const rutas = [...fuentes.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1] ?? '');
  assert.deepEqual(rutas.sort(), [
    'alegreya-latin.woff2',
    'cinzel-latin.woff2',
    'inconsolata-var.woff2',
  ]);
  for (const ruta of rutas) {
    assert.ok(
      existsSync(resolve(dirname(resolve(raiz, 'public/fonts/fuentes.css')), ruta)),
      `Falta ${ruta}`,
    );
  }
  assert.doesNotMatch(fuentes, /https?:\/\//);
});
