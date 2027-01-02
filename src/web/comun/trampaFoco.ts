import type { Ref } from "vue";
import { onBeforeUnmount, onMounted } from "vue";

export const SELECTOR_ENFOCABLES =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface ElementoConFoco {
  focus(): void;
  readonly isConnected: boolean;
}

export interface EventoTecla {
  readonly key: string;
  readonly repeat: boolean;
  readonly defaultPrevented: boolean;
  readonly altKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly enCampoEditable: boolean;
}

export type AccionTecla = "cerrar" | "anterior" | "siguiente" | "atrapar-foco" | "ninguna";

export interface DecisionTecla {
  readonly prevenir: boolean;
  readonly accion: AccionTecla;
}

export interface OpcionesTecla {
  readonly flechas?: boolean;
  readonly ignorarEscapeRepetido?: boolean;
}

export function decidirTecla(evento: EventoTecla, opciones: OpcionesTecla = {}): DecisionTecla {
  if (evento.key === "Escape") {
    const ignorarRepeticion = opciones.ignorarEscapeRepetido ?? true;
    if (ignorarRepeticion && evento.repeat) return { prevenir: true, accion: "ninguna" };
    return { prevenir: true, accion: "cerrar" };
  }
  if (opciones.flechas === true && (evento.key === "ArrowLeft" || evento.key === "ArrowRight")) {
    if (
      evento.defaultPrevented ||
      evento.altKey ||
      evento.ctrlKey ||
      evento.metaKey ||
      evento.shiftKey ||
      evento.enCampoEditable
    ) {
      return { prevenir: false, accion: "ninguna" };
    }
    return { prevenir: true, accion: evento.key === "ArrowLeft" ? "anterior" : "siguiente" };
  }
  if (evento.key === "Tab") return { prevenir: false, accion: "atrapar-foco" };
  return { prevenir: false, accion: "ninguna" };
}

export interface EstadoTrampaFoco {
  readonly totalEnfocables: number;
  readonly indiceActivo: number;
  readonly activoEsRaiz: boolean;
  readonly activoFuera: boolean;
  readonly retroceso: boolean;
}

export type DestinoFoco = "primero" | "ultimo" | "raiz" | null;

export function destinoTrampaFoco(estado: EstadoTrampaFoco): DestinoFoco {
  if (estado.totalEnfocables === 0) return "raiz";
  const primero = 0;
  const ultimo = estado.totalEnfocables - 1;
  if (estado.retroceso) {
    if (estado.indiceActivo === primero || estado.activoEsRaiz || estado.activoFuera) return "ultimo";
    return null;
  }
  if (estado.indiceActivo === ultimo || estado.activoEsRaiz || estado.activoFuera) return "primero";
  return null;
}

function esCampoEditable(objetivo: EventTarget | null): boolean {
  if (typeof HTMLElement === "undefined" || !(objetivo instanceof HTMLElement)) return false;
  return (
    objetivo.tagName === "INPUT" ||
    objetivo.tagName === "SELECT" ||
    objetivo.tagName === "TEXTAREA" ||
    objetivo.isContentEditable ||
    objetivo.closest('[contenteditable]:not([contenteditable="false"])') !== null
  );
}

export function atraparFoco(raiz: HTMLElement | null, evento: KeyboardEvent): void {
  if (evento.key !== "Tab" || raiz === null) return;
  const enfocables = Array.from(raiz.querySelectorAll<HTMLElement>(SELECTOR_ENFOCABLES));
  const activo = typeof document !== "undefined" ? document.activeElement : null;
  const indiceActivo = activo instanceof HTMLElement ? enfocables.indexOf(activo) : -1;
  const destino = destinoTrampaFoco({
    totalEnfocables: enfocables.length,
    indiceActivo,
    activoEsRaiz: activo === raiz,
    activoFuera: activo === null || !raiz.contains(activo),
    retroceso: evento.shiftKey,
  });
  if (destino === null) return;
  evento.preventDefault();
  if (destino === "raiz") {
    raiz.focus();
    return;
  }
  const objetivo = destino === "primero" ? enfocables[0] : enfocables[enfocables.length - 1];
  objetivo?.focus();
}

export interface AccionesTeclado {
  readonly alCerrar: () => void;
  readonly alAnterior?: () => void;
  readonly alSiguiente?: () => void;
  readonly flechas?: boolean;
  readonly ignorarEscapeRepetido?: boolean;
}

export function manejarTeclaDialogo(
  evento: KeyboardEvent,
  raiz: HTMLElement | null,
  acciones: AccionesTeclado,
): void {
  const decision = decidirTecla(
    {
      key: evento.key,
      repeat: evento.repeat,
      defaultPrevented: evento.defaultPrevented,
      altKey: evento.altKey,
      ctrlKey: evento.ctrlKey,
      metaKey: evento.metaKey,
      shiftKey: evento.shiftKey,
      enCampoEditable: esCampoEditable(evento.target),
    },
    {
      flechas: acciones.flechas === true,
      ignorarEscapeRepetido: acciones.ignorarEscapeRepetido !== false,
    },
  );
  if (decision.prevenir) evento.preventDefault();
  switch (decision.accion) {
    case "cerrar":
      acciones.alCerrar();
      return;
    case "anterior":
      acciones.alAnterior?.();
      return;
    case "siguiente":
      acciones.alSiguiente?.();
      return;
    case "atrapar-foco":
      atraparFoco(raiz, evento);
      return;
    case "ninguna":
      return;
  }
}

export function capturarFocoPrevio(activo: Element | null): HTMLElement | null {
  if (typeof HTMLElement === "undefined" || !(activo instanceof HTMLElement)) return null;
  return activo;
}

export function restaurarFoco(previo: ElementoConFoco | null): void {
  if (previo?.isConnected) previo.focus();
}

export function useFocoDialogo(dialogo: Ref<HTMLElement | null>): void {
  let focoPrevio: HTMLElement | null = null;
  onMounted(() => {
    const activo = typeof document !== "undefined" ? document.activeElement : null;
    focoPrevio = capturarFocoPrevio(activo);
    dialogo.value?.focus();
  });
  onBeforeUnmount(() => {
    const previo = focoPrevio;
    focoPrevio = null;
    restaurarFoco(previo);
  });
}
