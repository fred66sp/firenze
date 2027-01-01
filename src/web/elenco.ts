import type { NivelIa } from '../ia/niveles.ts';

/** Catálogo tipado del elenco aprobado (docs/art-requests/06-elenco.md). */

export const PERSONALIDADES = [
  'estratega',
  'ingeniosa',
  'profesor',
  'humanista',
  'capitan',
] as const;
export type Personalidad = (typeof PERSONALIDADES)[number];

export const ADVERSARIOS = [
  'aprendiz',
  'rival',
  'mecenas',
  'consejero',
  'magnifico',
] as const;
export type Adversario = (typeof ADVERSARIOS)[number];

export type SlugElenco = Personalidad | Adversario;

export const PERSONALIDAD_PREDETERMINADA: Personalidad = 'estratega';

export interface FiguraElenco {
  readonly slug: SlugElenco;
  readonly nombre: string;
  readonly perfil: string;
  readonly indumentaria: string;
  readonly ambientacion: string;
  readonly cita: string;
  /** Solo en adversarios: nivel de IA al que está asociada la figura. */
  readonly nivel?: NivelIa;
}

const GEOGRAFIA_PERSONALIDADES: readonly FiguraElenco[] = [
  {
    slug: 'estratega',
    nombre: 'El Estratega',
    perfil:
      'Veterano consejero de las milicias toscanas; lee el tablero como un mapa y piensa dos jugadas más allá.',
    indumentaria: 'Birrete rojo, ropa de lana oscura con forro acolchado, barba cana, compás de campaña.',
    ambientacion: 'Atrio de Palazzo della Signoria al atardecer, estandartes con el lirio.',
    cita: 'El tablero se gana antes de mover la primera ficha.',
  },
  {
    slug: 'ingeniosa',
    nombre: 'La Ingeniosa',
    perfil:
      'Hija de relojero y maestra de ingenios del Oltrarno; resuelve la partida como un mecanismo y disfruta del giro inesperado.',
    indumentaria: 'Brocado carmesí con orlas doradas, redecilla y perlas, pequeño astrolabio o cuentas de ábaco.',
    ambientacion: 'Taller de mecanismos junto al Arno, cobre, luz de vela.',
    cita: 'Todo artificio tiene una vuelta; solo hay que encontrarla.',
  },
  {
    slug: 'profesor',
    nombre: 'El Profesor',
    perfil:
      'Maestro del Studio fiorentino, lector de Aristóteles; paciente y metódico, ordena cada jugada como una premisa.',
    indumentaria: 'Birrete negro de docto, toga granate con cuello de piel, códice encuadernado en cuero.',
    ambientacion: 'Studiolo con atril y códices, ventanal de día.',
    cita: 'Una jugada sin razón es ruido en el argumento.',
  },
  {
    slug: 'humanista',
    nombre: 'La Humanista',
    perfil:
      'Joven estudiosa de letras griegas y latinas; ve la partida como un diálogo y busca la elegancia del movimiento.',
    indumentaria: 'Corona de laurel discreta o cinta trenzada, vestido azul ultramar y marfil de mangas anchas, carta en la mano.',
    ambientacion: 'Jardín de villa en Fiesole, cipreses y banco de mármol.',
    cita: 'La partida es un diálogo: gana quien mejor escucha.',
  },
  {
    slug: 'capitan',
    nombre: 'El Capitán',
    perfil:
      'Joven oficial de la guardia florentina; impulsivo y leal, confía en el arranque decidido.',
    indumentaria:
      'Birrete rojo inclinado, justillo y sobreveste azul ultramar con brocado dorado, guantelete o espada al cinto.',
    ambientacion: 'Muralla al amanecer, cielo y estandarte con el lirio.',
    cita: 'El primer golpe decide media campaña.',
  },
];

const GEOGRAFIA_ADVERSARIOS: readonly FiguraElenco[] = [
  {
    slug: 'aprendiz',
    nombre: 'El Aprendiz',
    perfil:
      'Muchacho de bottega que todavía está desarrollando su técnica; juega suelto y aprende contigo.',
    indumentaria: 'Birrete rojo gastado, delantal de lana, mangas remangadas.',
    ambientacion: 'Taller de tintoreros con madejas al sol.',
    cita: 'Me equivoco, sí; pero ya sé qué no repetir.',
    nivel: 'principiante',
  },
  {
    slug: 'rival',
    nombre: 'El Rival',
    perfil:
      'Compañero celoso del mismo taller; aprovecha ocasiones claras y falla a menudo.',
    indumentaria: 'Jubón corto de color apagado, cinta al cuello, tablero bajo el brazo.',
    ambientacion: 'Mercato Nuovo o lonja de la lana a mediodía.',
    cita: 'Te vi dudar; ahora me toca a mí.',
    nivel: 'facil',
  },
  {
    slug: 'mecenas',
    nombre: 'La Mecenas',
    perfil:
      'Dama noble y patrona de artistas; equilibrada, no regala tácticas evidentes.',
    indumentaria: 'Terciopelo granate con collar de perlas y brocado dorado, abanico o guante.',
    ambientacion: 'Salón de palacio con tapices y brasero, luz de tarde.',
    cita: 'El equilibrio también se sostiene con mano firme.',
    nivel: 'normal',
  },
  {
    slug: 'consejero',
    nombre: 'El Consejero',
    perfil: 'Canciller de la Señoría, memorioso y calculador; castiga cualquier descuido.',
    indumentaria: 'Birrete negro, ropón azul ultramar con ribetes de oro y piel, pluma y cartas selladas.',
    ambientacion: 'Escritorio de cancillería con protocolos y candelabro de bronce.',
    cita: 'El descuido se paga en la esquina que nadie mira.',
    nivel: 'dificil',
  },
  {
    slug: 'magnifico',
    nombre: 'El Magnífico',
    perfil:
      'Señor de la ciudad, mecenas y estratega; calcula más lejos que nadie sin considerarse invencible.',
    indumentaria: 'Ropón oscuro con cadena de oro y lirio bordado, birrete granate, guantes.',
    ambientacion: 'Galería del palacio con la cúpula al fondo; oro y mármol.',
    cita: 'No me venza con prisa: inténtelo con ingenio.',
    nivel: 'experto',
  },
];

export const FIGURAS_PERSONALIDADES: readonly FiguraElenco[] = Object.freeze(
  GEOGRAFIA_PERSONALIDADES.map((figura) => Object.freeze(figura)),
);

export const FIGURAS_ADVERSARIOS: readonly FiguraElenco[] = Object.freeze(
  GEOGRAFIA_ADVERSARIOS.map((figura) => Object.freeze(figura)),
);

export const FIGURAS_ELENCO: readonly FiguraElenco[] = Object.freeze([
  ...FIGURAS_PERSONALIDADES,
  ...FIGURAS_ADVERSARIOS,
]);

const POR_SLUG: Readonly<Record<SlugElenco, FiguraElenco>> = Object.freeze(
  Object.fromEntries(FIGURAS_ELENCO.map((figura) => [figura.slug, figura])) as Record<
    SlugElenco,
    FiguraElenco
  >,
);

export function figuraElenco(slug: SlugElenco): FiguraElenco {
  return POR_SLUG[slug];
}

export const ADVERSARIO_POR_NIVEL: Readonly<Record<NivelIa, Adversario>> = Object.freeze({
  principiante: 'aprendiz',
  facil: 'rival',
  normal: 'mecenas',
  dificil: 'consejero',
  experto: 'magnifico',
});

export function adversarioParaNivel(nivel: NivelIa): Adversario {
  return ADVERSARIO_POR_NIVEL[nivel];
}

export function esPersonalidad(valor: unknown): valor is Personalidad {
  return typeof valor === 'string' && (PERSONALIDADES as readonly string[]).includes(valor);
}

export function esAdversario(valor: unknown): valor is Adversario {
  return typeof valor === 'string' && (ADVERSARIOS as readonly string[]).includes(valor);
}

/** Recupera la personalidad guardada o la predeterminada si ya no es válida. */
export function normalizarPersonalidad(valor: unknown): Personalidad {
  return esPersonalidad(valor) ? valor : PERSONALIDAD_PREDETERMINADA;
}

export const PIEZAS_ELENCO = ['retrato', 'medallon', 'cuerpo'] as const;
export type PiezaElenco = (typeof PIEZAS_ELENCO)[number];

/** Ruta relativa bajo `public/art/`. */
export function rutaElenco(slug: SlugElenco, pieza: PiezaElenco): string {
  return `elenco/${pieza}-${slug}.webp`;
}

export type RecursosElenco = Readonly<Record<PiezaElenco, Readonly<Record<SlugElenco, string>>>>;

export function recursosElenco(base: string): RecursosElenco {
  const porPieza = {} as Record<PiezaElenco, Record<SlugElenco, string>>;
  for (const pieza of PIEZAS_ELENCO) {
    const rutas = {} as Record<SlugElenco, string>;
    for (const figura of FIGURAS_ELENCO) {
      rutas[figura.slug] = `${base}art/${rutaElenco(figura.slug, pieza)}`;
    }
    porPieza[pieza] = rutas;
  }
  return porPieza;
}
