import { nivelIa } from '../ia/niveles.ts';
import type { NivelIa } from '../ia/niveles.ts';
import { ADVERSARIOS, PERSONALIDADES, adversarioParaNivel, figuraElenco, recursosElenco } from './elenco.ts';
import type { Adversario, Personalidad, SlugElenco } from './elenco.ts';

export type FichaReferencia =
  | { readonly tipo: 'personalidad'; readonly id: Personalidad }
  | { readonly tipo: 'adversario'; readonly id: Adversario };

export interface FichaContenido {
  readonly id: SlugElenco;
  readonly tipo: FichaReferencia['tipo'];
  readonly nombre: string;
  readonly perfil: string;
  readonly indumentaria: string;
  readonly ambientacion: string;
  readonly cita: string;
  readonly nivel: string | null;
  readonly dificultad: string | null;
  readonly retrato: string;
  readonly cuerpo: string;
}

export interface FichasVecinas {
  readonly anterior: FichaReferencia;
  readonly siguiente: FichaReferencia;
}

export function fichaDePersonalidad(id: Personalidad): FichaReferencia {
  return { tipo: 'personalidad', id };
}

export function fichaDeAdversario(id: Adversario): FichaReferencia {
  return { tipo: 'adversario', id };
}

export function fichaDeNivel(nivel: NivelIa): FichaReferencia {
  return fichaDeAdversario(adversarioParaNivel(nivel));
}

/** Recorre el grupo de la ficha en el orden del catálogo, sin mezclar grupos. */
export function fichasVecinas(ficha: FichaReferencia): FichasVecinas {
  if (ficha.tipo === 'personalidad') {
    const indice = PERSONALIDADES.indexOf(ficha.id);
    const total = PERSONALIDADES.length;
    return {
      anterior: fichaDePersonalidad(
        PERSONALIDADES[(indice - 1 + total) % total] ?? ficha.id,
      ),
      siguiente: fichaDePersonalidad(PERSONALIDADES[(indice + 1) % total] ?? ficha.id),
    };
  }
  const indice = ADVERSARIOS.indexOf(ficha.id);
  const total = ADVERSARIOS.length;
  return {
    anterior: fichaDeAdversario(ADVERSARIOS[(indice - 1 + total) % total] ?? ficha.id),
    siguiente: fichaDeAdversario(ADVERSARIOS[(indice + 1) % total] ?? ficha.id),
  };
}

export function contenidoFicha(ficha: FichaReferencia, base: string): FichaContenido {
  const figura = figuraElenco(ficha.id);
  const recursos = recursosElenco(base);
  const comun = {
    id: ficha.id,
    tipo: ficha.tipo,
    nombre: figura.nombre,
    perfil: figura.perfil,
    indumentaria: figura.indumentaria,
    ambientacion: figura.ambientacion,
    cita: figura.cita,
    retrato: recursos.retrato[ficha.id],
    cuerpo: recursos.cuerpo[ficha.id],
  };
  if (ficha.tipo === 'personalidad') {
    return { ...comun, nivel: null, dificultad: null };
  }
  const configuracion = figura.nivel === undefined ? null : nivelIa(figura.nivel);
  return {
    ...comun,
    nivel: configuracion?.nombre ?? null,
    dificultad: configuracion?.descripcion ?? null,
  };
}
