import { CLAVES } from "../../identidad.ts";

export type CambioPestana = "historial" | "logros" | "instantanea" | "ignorar";

export function cambioDePestana(clave: string | null): CambioPestana {
  if (clave === null) return "ignorar";
  if (clave === CLAVES.historial) return "historial";
  if (clave === CLAVES.logros) return "logros";
  if (clave === CLAVES.instantanea) return "instantanea";
  return "ignorar";
}

export interface AccionesPestana {
  readonly recargarHistorial: () => void;
  readonly recargarLogros: () => void;
  readonly bloquearInstantanea: () => void;
}

export function aplicarCambioPestana(clave: string | null, acciones: AccionesPestana): void {
  switch (cambioDePestana(clave)) {
    case "historial":
      acciones.recargarHistorial();
      return;
    case "logros":
      acciones.recargarLogros();
      return;
    case "instantanea":
      acciones.bloquearInstantanea();
      return;
    case "ignorar":
      return;
  }
}

export function suscribirSincronizacionPestanas(acciones: AccionesPestana): () => void {
  if (typeof window === "undefined") return () => undefined;
  const oyente = (evento: StorageEvent): void => {
    aplicarCambioPestana(evento.key, acciones);
  };
  window.addEventListener("storage", oyente);
  return () => {
    window.removeEventListener("storage", oyente);
  };
}
