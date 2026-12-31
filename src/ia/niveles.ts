export type NivelIa =
  | 'principiante'
  | 'facil'
  | 'normal'
  | 'dificil'
  | 'experto';

export interface ConfiguracionNivel {
  readonly id: NivelIa;
  readonly nombre: string;
  readonly descripcion: string;
  readonly profundidadMaxima: number;
  readonly presupuestoNodos: number;
  readonly tiempoMaximoMs: number;
  readonly probabilidadAzar: number;
}

const PRINCIPIANTE: ConfiguracionNivel = Object.freeze({
  id: 'principiante',
  nombre: 'Principiante',
  descripcion: 'Mira una jugada y comete errores con frecuencia.',
  profundidadMaxima: 1,
  presupuestoNodos: 60,
  tiempoMaximoMs: 40,
  probabilidadAzar: 0.6,
});

const FACIL: ConfiguracionNivel = Object.freeze({
  id: 'facil',
  nombre: 'Fácil',
  descripcion: 'Calcula dos jugadas con algo de imprecisión.',
  profundidadMaxima: 2,
  presupuestoNodos: 250,
  tiempoMaximoMs: 80,
  probabilidadAzar: 0.35,
});

const NORMAL: ConfiguracionNivel = Object.freeze({
  id: 'normal',
  nombre: 'Normal',
  descripcion: 'Busca tres jugadas y elige casi siempre la mejor.',
  profundidadMaxima: 3,
  presupuestoNodos: 1200,
  tiempoMaximoMs: 180,
  probabilidadAzar: 0.1,
});

const DIFICIL: ConfiguracionNivel = Object.freeze({
  id: 'dificil',
  nombre: 'Difícil',
  descripcion: 'Busca cuatro jugadas sin azar y cuida la movilidad.',
  profundidadMaxima: 4,
  presupuestoNodos: 4500,
  tiempoMaximoMs: 400,
  probabilidadAzar: 0,
});

const EXPERTO: ConfiguracionNivel = Object.freeze({
  id: 'experto',
  nombre: 'Experto',
  descripcion: 'Profundiza hasta cinco jugadas dentro de un presupuesto acotado.',
  profundidadMaxima: 5,
  presupuestoNodos: 12000,
  tiempoMaximoMs: 900,
  probabilidadAzar: 0,
});

const CATALOGO: Readonly<Record<NivelIa, ConfiguracionNivel>> = Object.freeze({
  principiante: PRINCIPIANTE,
  facil: FACIL,
  normal: NORMAL,
  dificil: DIFICIL,
  experto: EXPERTO,
});

export const NIVELES_IA: readonly ConfiguracionNivel[] = Object.freeze([
  PRINCIPIANTE,
  FACIL,
  NORMAL,
  DIFICIL,
  EXPERTO,
]);

export const NIVEL_PREDETERMINADO: NivelIa = 'normal';

export function esNivelIa(valor: unknown): valor is NivelIa {
  return typeof valor === 'string' && Object.hasOwn(CATALOGO, valor);
}

export function nivelIa(id: NivelIa): ConfiguracionNivel {
  return CATALOGO[id];
}
