import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { NodeTypes } from '@vue/compiler-core';
import type { ElementNode, RootNode } from '@vue/compiler-core';
import { parse } from '@vue/compiler-sfc';
import { createServer } from 'vite';
import type { ViteDevServer } from 'vite';
import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { CONTENIDOS } from '../academia/contenidos.ts';
import { evaluarEjercicio } from '../academia/ejercicio.ts';
import { TRATADOS } from '../academia/tratados.ts';
import { applyMove, legalMoves, squareName } from '../motor/reversi.ts';
import type { Position } from '../motor/reversi.ts';
import { rutaCapitularAcademia, rutaPortadaAcademia } from './academiaArte.ts';

interface ComponenteAcademia {
  readonly props?: unknown;
}

let servidor: ViteDevServer;
let Academia: ComponenteAcademia;

before(async () => {
  servidor = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });
  const modulo = (await servidor.ssrLoadModule('/src/web/Academia.vue')) as {
    readonly default: ComponenteAcademia;
  };
  Academia = modulo.default;
});

after(async () => {
  await servidor.close();
});

async function renderizar(props: Record<string, unknown> = {}): Promise<string> {
  return renderToString(createSSRApp(Academia, props));
}

function normalizar(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim();
}

function textoVisible(html: string): string {
  return normalizar(
    html
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' '),
  );
}

function snapshot(posicion: Position) {
  return { board: [...posicion.board], turn: posicion.turn, over: posicion.over };
}

function elementos(
  nodo: RootNode | ElementNode,
  predicado: (elemento: ElementNode) => boolean,
): ElementNode[] {
  const encontrados: ElementNode[] = [];
  if (nodo.type === NodeTypes.ELEMENT && predicado(nodo)) encontrados.push(nodo);
  for (const hijo of nodo.children) {
    if (hijo.type === NodeTypes.ELEMENT) encontrados.push(...elementos(hijo, predicado));
  }
  return encontrados;
}

test('contrato de plantilla (estático, no mide layout): la práctica tiene título corto y el enunciado es un párrafo separado', () => {
  const fuente = readFileSync(
    fileURLToPath(new URL('./componentes/AcademiaPracticaPanel.vue', import.meta.url)),
    'utf8',
  );
  const ast = parse(fuente).descriptor.template?.ast;
  assert.ok(ast, 'plantilla SFC presente');

  const panel = elementos(
    ast,
    (elemento) =>
      elemento.tag === 'div' &&
      elemento.props.some(
        (prop) =>
          prop.type === NodeTypes.ATTRIBUTE &&
          prop.name === 'id' &&
          prop.value?.content === 'panel-practica',
      ),
  )[0];
  assert.ok(panel, 'panel de práctica en la plantilla');

  const titulo = elementos(panel, (elemento) => elemento.tag === 'h2')[0];
  assert.ok(titulo, 'título h2 de práctica');
  assert.ok(
    titulo.props.some(
      (prop) =>
        prop.type === NodeTypes.ATTRIBUTE &&
        prop.name === 'class' &&
        prop.value?.content?.split(/\s+/).includes('titulo-seccion'),
    ),
    'título con clase titulo-seccion',
  );
  assert.deepEqual(
    titulo.children.map((hijo) => (hijo.type === NodeTypes.TEXT ? hijo.content : null)),
    ['Ejercicio'],
    'título literal corto',
  );

  const enunciado = elementos(
    panel,
    (elemento) =>
      elemento.tag === 'p' &&
      elemento.props.some(
        (prop) =>
          prop.type === NodeTypes.ATTRIBUTE &&
          prop.name === 'class' &&
          prop.value?.content?.split(/\s+/).includes('academia-enunciado'),
      ),
  )[0];
  assert.ok(enunciado, 'párrafo academia-enunciado separado');
  assert.ok(panel.children.includes(enunciado), 'párrafo hermano de la cabecera');
  const [interpolacion] = enunciado.children;
  assert.equal(interpolacion?.type, NodeTypes.INTERPOLATION);
  if (interpolacion?.type !== NodeTypes.INTERPOLATION) assert.fail('interpolación en el enunciado');
  assert.equal(interpolacion.content.type, NodeTypes.SIMPLE_EXPRESSION);
  if (interpolacion.content.type !== NodeTypes.SIMPLE_EXPRESSION) {
    assert.fail('expresión simple en el enunciado');
  }
  assert.equal(interpolacion.content.content, 'contenido.enunciado');
});

test('el índice ofrece los ocho tratados accesibles con portada, número y título', async () => {
  const html = await renderizar();
  const texto = textoVisible(html);
  assert.match(texto, /Academia de Estrategia/);
  assert.match(texto, /Ocho tratados con demostraciones y ejercicios interactivos\./);
  assert.equal((html.match(/<button[^>]*class="libro-[\w-]+ libro"/g) ?? []).length, 8);
  assert.doesNotMatch(html, /<button[^>]*class="libro-[\w-]+ libro"[^>]*disabled/);
  assert.doesNotMatch(html.toLowerCase(), /candado|bloquead/);

  let ultimaPosicion = -1;
  for (const tratado of TRATADOS) {
    const contenido = CONTENIDOS[tratado.id];
    const portada = `/art/${rutaPortadaAcademia(tratado.id)}`;
    const posicion = html.indexOf(portada);
    assert.ok(posicion > ultimaPosicion, `${tratado.id}: portada en orden`);
    ultimaPosicion = posicion;
    assert.ok(html.includes(`src="${portada}"`), `${tratado.id}: portada`);
    assert.ok(
      html.includes(
        `aria-label="Abrir el tratado ${tratado.numeroRomano}: ${tratado.titulo}"`,
      ),
      `${tratado.id}: nombre accesible`,
    );
    assert.ok(texto.includes(tratado.titulo), `${tratado.id}: título`);
    assert.ok(texto.includes(contenido.resumen), `${tratado.id}: resumen`);
    assert.ok(html.includes(`libro-${tratado.id}`), `${tratado.id}: clase de acento`);
  }
  assert.ok(texto.includes('Preparar partida'));
});

test('cada tratado renderiza portada, capitular, lectura, demostración y Board inicial', async () => {
  for (const tratado of TRATADOS) {
    const contenido = CONTENIDOS[tratado.id];
    const html = await renderizar({ leccionInicial: tratado.id });
    const texto = textoVisible(html);

    assert.ok(html.includes(`academia-tratado-${tratado.id}`), `${tratado.id}: clase raíz`);
    assert.ok(html.includes(`id="titulo-leccion"`), `${tratado.id}: título enfocable`);
    assert.ok(html.includes(`tabindex="-1"`), `${tratado.id}: tabindex del título`);
    assert.ok(texto.includes(tratado.titulo), `${tratado.id}: título`);
    assert.ok(texto.includes(contenido.resumen), `${tratado.id}: contexto`);
    assert.ok(
      html.includes(`src="/art/${rutaPortadaAcademia(tratado.id)}"`),
      `${tratado.id}: portada`,
    );
    for (const concepto of contenido.conceptos) {
      assert.ok(texto.includes(concepto), `${tratado.id}: concepto ${concepto}`);
    }
    for (const parrafo of contenido.explicacion) {
      assert.ok(texto.includes(normalizar(parrafo)), `${tratado.id}: explicación`);
    }
    assert.ok(texto.includes(contenido.principio), `${tratado.id}: principio`);
    assert.ok(texto.includes(contenido.conclusion), `${tratado.id}: conclusión`);

    const capitular = `/art/${rutaCapitularAcademia(tratado.id)}`;
    assert.ok(texto.includes(contenido.explicacion[0] ?? ''), `${tratado.id}: texto capitular íntegro`);
    assert.ok(html.includes(`class="capitular" src="${capitular}"`), `${tratado.id}: capitular`);

    assert.ok(html.includes('id="tab-demostracion"'), `${tratado.id}: pestaña demostración`);
    assert.ok(html.includes('id="tab-practica"'), `${tratado.id}: pestaña práctica`);
    assert.ok(
      html.includes('aria-controls="panel-demostracion"'),
      `${tratado.id}: control de panel`,
    );
    assert.ok(html.includes('id="panel-demostracion"'), `${tratado.id}: panel demostración`);
    assert.doesNotMatch(html, /id="panel-practica"/, `${tratado.id}: un solo tablero por fase`);
    assert.equal((html.match(/role="gridcell"/g) ?? []).length, 64, `${tratado.id}: 64 casillas`);

    const color = tratado.demo.inicio.turn === 'black' ? 'negras' : 'blancas';
    assert.ok(
      html.includes(`aria-label="Tablero de la demostración, juegan las ${color}"`),
      `${tratado.id}: turno del tablero de demostración`,
    );
    tratado.demo.inicio.board.forEach((celda, indice) => {
      if (celda === null) return;
      const casilla = squareName(indice);
      assert.ok(casilla);
      const nombre = celda === 'black' ? 'negra' : 'blanca';
      const simbolo = celda === 'black' ? 'N' : 'B';
      assert.ok(
        html.includes(`aria-label="${casilla}, ficha ${nombre}, símbolo ${simbolo}"`),
        `${tratado.id}: ficha en ${casilla}`,
      );
    });

    assert.ok(texto.includes(normalizar(contenido.demoInicio)), `${tratado.id}: demo inicial`);
    assert.ok(
      texto.includes(
        `${tratado.demo.pasos.length} ${tratado.demo.pasos.length === 1 ? 'paso' : 'pasos'}`,
      ),
      `${tratado.id}: contador de pasos`,
    );
    assert.ok(html.includes('academia-demo-siguiente'), `${tratado.id}: siguiente paso`);
    assert.ok(html.includes('academia-demo-anterior'), `${tratado.id}: paso anterior`);
    assert.ok(html.includes('academia-demo-reiniciar'), `${tratado.id}: reiniciar demostración`);
  }
});

test('la demostración y la práctica de cada tratado son legales según el motor', () => {
  for (const tratado of TRATADOS) {
    const contenido = CONTENIDOS[tratado.id];
    assert.equal(contenido.pasos.length, tratado.demo.pasos.length, `${tratado.id}: textos de demo`);
    let actual = tratado.demo.inicio;
    tratado.demo.pasos.forEach((paso, indice) => {
      const antes = snapshot(actual);
      const resultado = applyMove(actual, paso.move);
      assert.equal(resultado.ok, true, `${tratado.id}: paso ${indice + 1} legal`);
      if (!resultado.ok) return;
      assert.deepEqual(resultado.position, paso.position, `${tratado.id}: posición paso ${indice + 1}`);
      assert.deepEqual(
        [...resultado.flips].sort(),
        [...paso.flips].sort(),
        `${tratado.id}: volteos paso ${indice + 1}`,
      );
      assert.equal(paso.color, actual.turn, `${tratado.id}: turno paso ${indice + 1}`);
      assert.deepEqual(snapshot(actual), antes, `${tratado.id}: paso no altera el origen`);
      assert.ok((contenido.pasos[indice] ?? '').trim().length > 0);
      actual = paso.position;
    });

    const inicio = tratado.ejercicio.inicio;
    const antes = snapshot(inicio);
    const solucion = evaluarEjercicio(tratado, tratado.ejercicio.solucion);
    assert.equal(solucion.estado, 'resuelto', `${tratado.id}: solución resuelta`);
    const directa = applyMove(inicio, tratado.ejercicio.solucion);
    assert.equal(directa.ok, true);
    if (directa.ok) {
      assert.deepEqual(solucion.posicion, directa.position, `${tratado.id}: posición solución`);
      assert.deepEqual(solucion.volteos, directa.flips, `${tratado.id}: volteos solución`);
    }
    assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: solución no muta el inicio`);

    for (const jugada of legalMoves(inicio)) {
      if (jugada === tratado.ejercicio.solucion) continue;
      const intento = evaluarEjercicio(tratado, jugada);
      assert.equal(intento.estado, 'insuficiente', `${tratado.id}: ${jugada} insuficiente`);
      assert.equal(intento.posicion, inicio, `${tratado.id}: ${jugada} conserva inicio`);
      assert.deepEqual(intento.volteos, [], `${tratado.id}: ${jugada} sin volteos`);
      assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: intento no muta el inicio`);
    }
    const ilegal = evaluarEjercicio(tratado, 'z9');
    assert.equal(ilegal.estado, 'ilegal', `${tratado.id}: jugada malformada ilegal`);
    assert.equal(ilegal.posicion, inicio, `${tratado.id}: ilegal conserva inicio`);
    assert.deepEqual(snapshot(inicio), antes, `${tratado.id}: ilegal no muta el inicio`);
  }
});
