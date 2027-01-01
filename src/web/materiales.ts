export const MATERIALES = {
  marcoTablero: 'tablero/marco-tablero.webp',
  fichaClara: 'tablero/ficha-clara.webp',
  fichaOscura: 'tablero/ficha-oscura.webp',
  barraTurno: 'tablero/barra-turno.webp',
  barraMarcador: 'tablero/barra-marcador.webp',
  texturaNogal: 'materiales/textura-nogal.webp',
  texturaMarmol: 'materiales/textura-marmol.webp',
  texturaCuero: 'materiales/textura-cuero.webp',
  texturaCueroTenido: 'materiales/textura-cuero-tenido.webp',
  manuscritoBase: 'materiales/manuscrito-base.webp',
} as const;

export type ClaveMaterial = keyof typeof MATERIALES;

export const MARGEN_HUECO_TABLERO = 11.25;
export const HUECO_TABLERO = 77.5;

export type RecursosMateriales = Readonly<Record<ClaveMaterial, string>>;

export function rutaMaterial(base: string, clave: ClaveMaterial): string {
  return `${base}art/${MATERIALES[clave]}`;
}

export function recursosMateriales(base: string): RecursosMateriales {
  return {
    marcoTablero: rutaMaterial(base, 'marcoTablero'),
    fichaClara: rutaMaterial(base, 'fichaClara'),
    fichaOscura: rutaMaterial(base, 'fichaOscura'),
    barraTurno: rutaMaterial(base, 'barraTurno'),
    barraMarcador: rutaMaterial(base, 'barraMarcador'),
    texturaNogal: rutaMaterial(base, 'texturaNogal'),
    texturaMarmol: rutaMaterial(base, 'texturaMarmol'),
    texturaCuero: rutaMaterial(base, 'texturaCuero'),
    texturaCueroTenido: rutaMaterial(base, 'texturaCueroTenido'),
    manuscritoBase: rutaMaterial(base, 'manuscritoBase'),
  };
}
