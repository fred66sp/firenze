export const ESCENAS = {
  portada: { dia: 'escenas/portada-dia.webp', noche: 'escenas/portada-noche.webp' },
  duelo: { dia: 'escenas/duelo-dia.webp', noche: 'escenas/duelo-noche.webp' },
  academia: { dia: 'escenas/academia-dia.webp', noche: 'escenas/academia-noche.webp' },
  honores: { dia: 'escenas/honores-dia.webp', noche: 'escenas/honores-noche.webp' },
} as const;

export type ClaveEscena = keyof typeof ESCENAS;
export type Vista = 'inicio' | 'duelo' | 'academia' | 'progreso';

export const VISTA_ESCENA: Readonly<Record<Vista, ClaveEscena>> = {
  inicio: 'portada',
  duelo: 'duelo',
  academia: 'academia',
  progreso: 'honores',
};
