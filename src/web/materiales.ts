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

/**
 * Valor url() para una propiedad CSS personalizada. Las rutas relativas dentro de
 * una propiedad personalizada se resuelven en el navegador contra la hoja que usa
 * var(), no contra el documento; con base relativa piden /assets/art/ y dan 404.
 */
export function cssUrl(ruta: string, base: string): string {
  return `url("${new URL(ruta, base).href}")`;
}

/** Base absoluta para cssUrl; sin DOM (renderizado en servidor o pruebas) usa un origen de relleno. */
export function baseDocumento(): string {
  return typeof document === 'undefined' ? 'http://localhost/' : document.baseURI;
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
