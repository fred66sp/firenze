import type { Tratado } from "../../academia/tratados.ts";
import { TRATADOS } from "../../academia/tratados.ts";

export type IdTratado = Tratado["id"];

/** Portadas del lote 08 (docs/art-requests/08-academia.md). */
export const PORTADAS_ACADEMIA: Readonly<Record<IdTratado, string>> = Object.freeze({
  encerrar: "academia/academia-01-encerrar-y-voltear-fichas.webp",
  esquinas: "academia/academia-02-las-esquinas-y-las-fichas-estables.webp",
  envenenadas: "academia/academia-03-casillas-envenenadas.webp",
  movilidad: "academia/academia-04-movilidad.webp",
  frontera: "academia/academia-05-la-frontera.webp",
  paridad: "academia/academia-06-paridad-y-final-de-partida.webp",
  tempo: "academia/academia-07-tempo-y-pases.webp",
  apertura: "academia/academia-08-apertura-y-plan.webp",
});

/** Capitulares del lote 08; cada tratado tiene la inicial de su primer párrafo. */
export const CAPITULARES_ACADEMIA: Readonly<Record<IdTratado, string>> = Object.freeze({
  encerrar: "academia/capitular-e.webp",
  esquinas: "academia/capitular-l.webp",
  envenenadas: "academia/capitular-c.webp",
  movilidad: "academia/capitular-m.webp",
  frontera: "academia/capitular-f.webp",
  paridad: "academia/capitular-p.webp",
  tempo: "academia/capitular-t.webp",
  apertura: "academia/capitular-a.webp",
});

export interface PortadaTratado {
  readonly id: IdTratado;
  readonly numeroRomano: string;
  readonly titulo: string;
  readonly portada: string;
}

/** Ruta relativa bajo `public/art/`. */
export function rutaPortadaAcademia(id: IdTratado): string {
  return PORTADAS_ACADEMIA[id];
}

/** Ruta relativa bajo `public/art/`. */
export function rutaCapitularAcademia(id: IdTratado): string {
  return CAPITULARES_ACADEMIA[id];
}

export function portadasTratados(base: string): readonly PortadaTratado[] {
  return Object.freeze(
    TRATADOS.map((tratado) =>
      Object.freeze({
        id: tratado.id,
        numeroRomano: tratado.numeroRomano,
        titulo: tratado.titulo,
        portada: `${base}art/${PORTADAS_ACADEMIA[tratado.id]}`,
      }),
    ),
  );
}
