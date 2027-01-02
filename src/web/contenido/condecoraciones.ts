import type { IdLogro } from "../../progresion/logros.ts";

export const ESTADOS_CONDECORACION = ["conseguida", "bloqueada"] as const;
export type EstadoCondecoracion = (typeof ESTADOS_CONDECORACION)[number];

/** Slug de archivo de cada condecoración (docs/art-requests/09-condecoraciones.md). */
export const CONDECORACIONES: Readonly<Record<IdLogro, string>> = Object.freeze({
  primera_victoria: "primera-victoria",
  racha_tres: "racha-tres",
  victoria_facil: "victoria-facil",
  victoria_dificil: "victoria-dificil",
  victoria_experto: "victoria-experto",
  victoria_sin_ayudas: "victoria-sin-ayudas",
  diez_partidas: "diez-partidas",
  serie_ganada: "serie-ganada",
});

/** Ruta relativa bajo `public/art/`. */
export function rutaCondecoracion(id: IdLogro, estado: EstadoCondecoracion): string {
  return `condecoraciones/condecoracion-${CONDECORACIONES[id]}-${estado}.webp`;
}

export type RecursosCondecoraciones = Readonly<
  Record<EstadoCondecoracion, Readonly<Record<IdLogro, string>>>
>;

export function recursosCondecoraciones(base: string): RecursosCondecoraciones {
  const porEstado = {} as Record<EstadoCondecoracion, Record<IdLogro, string>>;
  for (const estado of ESTADOS_CONDECORACION) {
    const rutas = {} as Record<IdLogro, string>;
    for (const id of Object.keys(CONDECORACIONES) as IdLogro[]) {
      rutas[id] = `${base}art/${rutaCondecoracion(id, estado)}`;
    }
    porEstado[estado] = rutas;
  }
  return porEstado;
}
