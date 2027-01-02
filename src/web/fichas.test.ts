import assert from "node:assert/strict";
import { test } from "node:test";
import { nivelIa } from "../ia/niveles.ts";
import {
  ADVERSARIOS,
  adversarioParaNivel,
  esAdversario,
  esPersonalidad,
  FIGURAS_ADVERSARIOS,
  FIGURAS_PERSONALIDADES,
  PERSONALIDADES,
} from "./contenido/elenco.ts";
import type { FichaReferencia } from "./contenido/fichas.ts";
import {
  contenidoFicha,
  fichaDeAdversario,
  fichaDeNivel,
  fichaDePersonalidad,
  fichasVecinas,
} from "./contenido/fichas.ts";

test("las fichas vecinas son circulares dentro de cada grupo y nunca cruzan grupos", () => {
  for (let i = 0; i < PERSONALIDADES.length; i += 1) {
    const id = PERSONALIDADES[i];
    assert.ok(id);
    const ficha = fichaDePersonalidad(id);
    const vecinas = fichasVecinas(ficha);
    assert.equal(vecinas.anterior.tipo, "personalidad");
    assert.equal(vecinas.siguiente.tipo, "personalidad");
    assert.equal(
      vecinas.anterior.id,
      PERSONALIDADES[(i - 1 + PERSONALIDADES.length) % PERSONALIDADES.length],
    );
    assert.equal(vecinas.siguiente.id, PERSONALIDADES[(i + 1) % PERSONALIDADES.length]);
  }
  for (let i = 0; i < ADVERSARIOS.length; i += 1) {
    const id = ADVERSARIOS[i];
    assert.ok(id);
    const ficha = fichaDeAdversario(id);
    const vecinas = fichasVecinas(ficha);
    assert.equal(vecinas.anterior.tipo, "adversario");
    assert.equal(vecinas.siguiente.tipo, "adversario");
    assert.equal(vecinas.anterior.id, ADVERSARIOS[(i - 1 + ADVERSARIOS.length) % ADVERSARIOS.length]);
    assert.equal(vecinas.siguiente.id, ADVERSARIOS[(i + 1) % ADVERSARIOS.length]);
  }

  const primera = fichasVecinas(fichaDePersonalidad(PERSONALIDADES[0] ?? "estratega"));
  assert.equal(primera.anterior.id, PERSONALIDADES[PERSONALIDADES.length - 1]);
  assert.equal(primera.siguiente.id, PERSONALIDADES[1]);
  const ultima = fichasVecinas(fichaDePersonalidad(PERSONALIDADES[PERSONALIDADES.length - 1] ?? "capitan"));
  assert.equal(ultima.siguiente.id, PERSONALIDADES[0]);

  const primerAdversario = fichasVecinas(fichaDeAdversario(ADVERSARIOS[0] ?? "aprendiz"));
  assert.equal(primerAdversario.anterior.id, ADVERSARIOS[ADVERSARIOS.length - 1]);
  assert.equal(primerAdversario.siguiente.id, ADVERSARIOS[1]);
});

test("fichaDeNivel asocia cada nivel con su adversario", () => {
  const niveles = ["principiante", "facil", "normal", "dificil", "experto"] as const;
  for (const nivel of niveles) {
    const ficha = fichaDeNivel(nivel);
    assert.equal(ficha.tipo, "adversario");
    assert.equal(ficha.id, adversarioParaNivel(nivel));
  }
});

test("contenidoFicha reproduce el catálogo y usa las rutas del elenco", () => {
  const base = "/base/";
  const fichas: FichaReferencia[] = [];
  for (const figura of FIGURAS_PERSONALIDADES) {
    assert.ok(esPersonalidad(figura.slug));
    const ficha = fichaDePersonalidad(figura.slug);
    fichas.push(ficha);
    const contenido = contenidoFicha(ficha, base);
    assert.equal(contenido.id, figura.slug);
    assert.equal(contenido.tipo, "personalidad");
    assert.equal(contenido.nombre, figura.nombre);
    assert.equal(contenido.perfil, figura.perfil);
    assert.equal(contenido.indumentaria, figura.indumentaria);
    assert.equal(contenido.ambientacion, figura.ambientacion);
    assert.equal(contenido.cita, figura.cita);
    assert.equal(contenido.nivel, null);
    assert.equal(contenido.dificultad, null);
    assert.equal(contenido.retrato, `${base}art/elenco/retrato-${figura.slug}.webp`);
    assert.equal(contenido.cuerpo, `${base}art/elenco/cuerpo-${figura.slug}.webp`);
  }
  for (const figura of FIGURAS_ADVERSARIOS) {
    assert.ok(esAdversario(figura.slug));
    const ficha = fichaDeAdversario(figura.slug);
    fichas.push(ficha);
    const contenido = contenidoFicha(ficha, base);
    assert.equal(contenido.id, figura.slug);
    assert.equal(contenido.tipo, "adversario");
    assert.equal(contenido.nombre, figura.nombre);
    assert.equal(contenido.perfil, figura.perfil);
    assert.equal(contenido.indumentaria, figura.indumentaria);
    assert.equal(contenido.ambientacion, figura.ambientacion);
    assert.equal(contenido.cita, figura.cita);
    assert.ok(figura.nivel);
    const configuracion = nivelIa(figura.nivel);
    assert.equal(contenido.nivel, configuracion.nombre);
    assert.equal(contenido.dificultad, configuracion.descripcion);
    assert.equal(contenido.retrato, `${base}art/elenco/retrato-${figura.slug}.webp`);
    assert.equal(contenido.cuerpo, `${base}art/elenco/cuerpo-${figura.slug}.webp`);
  }
  assert.equal(fichas.length, 10);
});
