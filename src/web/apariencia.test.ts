import assert from "node:assert/strict";
import { test } from "node:test";
import { crearAlmacenMemoria } from "../persistencia/almacen.ts";
import {
  cargarPreferencias,
  guardarPreferencias,
  PREFERENCIAS_POR_DEFECTO,
} from "../persistencia/preferencias.ts";
import { crearAlmacenNavegador } from "./comun/almacenNavegador.ts";
import {
  aplicarApariencia,
  esTemaOscuro,
  OPCIONES_APARIENCIA,
  siguienteApariencia,
} from "./comun/apariencia.ts";

test("las opciones de apariencia son Automático, Claro y Oscuro", () => {
  assert.deepEqual(
    OPCIONES_APARIENCIA.map((opcion) => [opcion.valor, opcion.etiqueta]),
    [
      ["", "Automático"],
      ["claro", "Claro"],
      ["oscuro", "Oscuro"],
    ],
  );
});

test("guardarPreferencias con apariencia conserva el resto y cargarPreferencias las lee", () => {
  const almacen = crearAlmacenMemoria();
  assert.equal(cargarPreferencias(almacen).apariencia, "");
  assert.equal(guardarPreferencias(almacen, { ...PREFERENCIAS_POR_DEFECTO, apariencia: "oscuro" }), true);
  const prefs = cargarPreferencias(almacen);
  assert.equal(prefs.apariencia, "oscuro");
  assert.equal(prefs.nivel, PREFERENCIAS_POR_DEFECTO.nivel);
  assert.equal(prefs.sonido, PREFERENCIAS_POR_DEFECTO.sonido);
  assert.equal(guardarPreferencias(almacen, { ...PREFERENCIAS_POR_DEFECTO, apariencia: "claro" }), true);
  assert.equal(cargarPreferencias(almacen).apariencia, "claro");
  assert.equal(guardarPreferencias(almacen, { ...PREFERENCIAS_POR_DEFECTO, apariencia: "" }), true);
  assert.equal(cargarPreferencias(almacen).apariencia, "");
});

test("esTemaOscuro combina la apariencia elegida con la preferencia del sistema", () => {
  assert.equal(esTemaOscuro("oscuro", false), true);
  assert.equal(esTemaOscuro("oscuro", true), true);
  assert.equal(esTemaOscuro("claro", true), false);
  assert.equal(esTemaOscuro("claro", false), false);
  assert.equal(esTemaOscuro("", true), true);
  assert.equal(esTemaOscuro("", false), false);
});

test("siguienteApariencia cicla automático, oscuro, claro y vuelve a automático", () => {
  assert.equal(siguienteApariencia(""), "oscuro");
  assert.equal(siguienteApariencia("oscuro"), "claro");
  assert.equal(siguienteApariencia("claro"), "");
});

test("aplicarApariencia escribe o retira el atributo data-apariencia", () => {
  const atributos = new Map<string, string>();
  const raiz = {
    setAttribute(nombre: string, valor: string): void {
      atributos.set(nombre, valor);
    },
    removeAttribute(nombre: string): void {
      atributos.delete(nombre);
    },
  };
  aplicarApariencia("oscuro", raiz);
  assert.equal(atributos.get("data-apariencia"), "oscuro");
  aplicarApariencia("claro", raiz);
  assert.equal(atributos.get("data-apariencia"), "claro");
  aplicarApariencia("", raiz);
  assert.equal(atributos.has("data-apariencia"), false);
  aplicarApariencia("oscuro", null);
});

test("crearAlmacenNavegador adapta el Storage y tolera ausencia o errores", () => {
  const memoria = new Map<string, string>();
  const storage = {
    get length(): number {
      return memoria.size;
    },
    key(i: number): string | null {
      return [...memoria.keys()][i] ?? null;
    },
    getItem(k: string): string | null {
      return memoria.get(k) ?? null;
    },
    setItem(k: string, v: string): void {
      memoria.set(k, v);
    },
    removeItem(k: string): void {
      memoria.delete(k);
    },
  };
  const almacen = crearAlmacenNavegador(storage);
  assert.equal(almacen.poner("firenze.preferencias", "valor"), true);
  assert.equal(almacen.obtener("firenze.preferencias"), "valor");
  assert.deepEqual(almacen.claves(), ["firenze.preferencias"]);
  assert.equal(almacen.quitar("firenze.preferencias"), true);
  assert.equal(almacen.obtener("firenze.preferencias"), null);

  const roto = crearAlmacenNavegador({
    get length(): number {
      throw new Error("denegado");
    },
    key(): string | null {
      throw new Error("denegado");
    },
    getItem(): string | null {
      throw new Error("denegado");
    },
    setItem(): void {
      throw new Error("denegado");
    },
    removeItem(): void {
      throw new Error("denegado");
    },
  });
  assert.equal(roto.obtener("x"), null);
  assert.equal(roto.poner("x", "y"), false);
  assert.equal(roto.quitar("x"), false);
  assert.deepEqual(roto.claves(), []);

  const ausente = crearAlmacenNavegador(null);
  assert.equal(ausente.obtener("x"), null);
  assert.equal(ausente.poner("x", "y"), false);
  assert.equal(ausente.quitar("x"), false);
  assert.deepEqual(ausente.claves(), []);
});
