import type { Almacen } from "../../persistencia/almacen.ts";
import type { Apariencia } from "../../persistencia/preferencias.ts";
import { cargarPreferencias, guardarPreferencias } from "../../persistencia/preferencias.ts";

export interface OpcionApariencia {
  readonly valor: Apariencia;
  readonly etiqueta: string;
}

export const OPCIONES_APARIENCIA: readonly OpcionApariencia[] = Object.freeze([
  Object.freeze({ valor: "", etiqueta: "Automático" }),
  Object.freeze({ valor: "claro", etiqueta: "Claro" }),
  Object.freeze({ valor: "oscuro", etiqueta: "Oscuro" }),
]);

export interface RaizApariencia {
  setAttribute(nombre: string, valor: string): void;
  removeAttribute(nombre: string): void;
}

export function cargarApariencia(almacen: Almacen): Apariencia {
  return cargarPreferencias(almacen).apariencia;
}

export function guardarApariencia(almacen: Almacen, apariencia: Apariencia): boolean {
  const actuales = cargarPreferencias(almacen);
  return guardarPreferencias(almacen, { ...actuales, apariencia });
}

export function siguienteApariencia(actual: Apariencia): Apariencia {
  switch (actual) {
    case "":
      return "oscuro";
    case "oscuro":
      return "claro";
    case "claro":
      return "";
    default: {
      const exhaustivo: never = actual;
      return exhaustivo;
    }
  }
}

export function aplicarApariencia(apariencia: Apariencia, raiz: RaizApariencia | null): void {
  if (raiz === null) return;
  if (apariencia === "") {
    raiz.removeAttribute("data-apariencia");
  } else {
    raiz.setAttribute("data-apariencia", apariencia);
  }
}

export function esTemaOscuro(apariencia: Apariencia, prefiereOscuro: boolean): boolean {
  if (apariencia === "oscuro") return true;
  if (apariencia === "claro") return false;
  return prefiereOscuro;
}
