export const ESCENAS = {
  portada: { dia: 'escenas/portada-dia.webp', noche: 'escenas/portada-noche.webp' },
  duelo: { dia: 'escenas/duelo-dia.webp', noche: 'escenas/duelo-noche.webp' },
  academia: { dia: 'escenas/academia-dia.webp', noche: 'escenas/academia-noche.webp' },
  honores: { dia: 'escenas/honores-dia.webp', noche: 'escenas/honores-noche.webp' },
} as const;

export type ClaveEscena = keyof typeof ESCENAS;
export type Vista = 'inicio' | 'jugar' | 'academia' | 'progreso' | 'configuracion';

export const VISTA_ESCENA: Readonly<Record<Vista, ClaveEscena>> = {
  inicio: 'portada',
  jugar: 'duelo',
  academia: 'academia',
  progreso: 'honores',
  configuracion: 'honores',
};

export interface VideoEscena {
  readonly webm: string;
  readonly mp4: string;
  readonly poster: string;
}

export type VarianteEscena = 'dia' | 'noche';

export const VIDEOS_ESCENAS: Readonly<
  Record<ClaveEscena, Partial<Readonly<Record<VarianteEscena, VideoEscena>>>>
> = Object.freeze({
  portada: Object.freeze({
    dia: Object.freeze({
      webm: 'escenas/portada-dia-v1.webm',
      mp4: 'escenas/portada-dia-v1.mp4',
      poster: 'escenas/portada-dia.webp',
    }),
    noche: Object.freeze({
      webm: 'escenas/portada-noche-v2.webm',
      mp4: 'escenas/portada-noche-v2.mp4',
      poster: 'escenas/portada-noche.webp',
    }),
  }),
  duelo: Object.freeze({}),
  academia: Object.freeze({}),
  honores: Object.freeze({}),
});

export function videoEscena(clave: ClaveEscena, variante: VarianteEscena): VideoEscena | null {
  return VIDEOS_ESCENAS[clave][variante] ?? null;
}
