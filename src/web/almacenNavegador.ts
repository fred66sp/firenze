import type { Almacen } from '../persistencia/almacen.ts';

export interface AlmacenNavegador {
  readonly length: number;
  key(index: number): string | null;
  getItem(clave: string): string | null;
  setItem(clave: string, valor: string): void;
  removeItem(clave: string): void;
}

function obtenerLocalStorage(): AlmacenNavegador | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** Adapta el Storage del navegador al puerto Almacen de la capa de persistencia. */
export function crearAlmacenNavegador(
  storage: AlmacenNavegador | null = obtenerLocalStorage(),
): Almacen {
  return {
    obtener(clave: string): string | null {
      if (storage === null) return null;
      try {
        return storage.getItem(clave);
      } catch {
        return null;
      }
    },
    poner(clave: string, valor: string): boolean {
      if (storage === null) return false;
      try {
        storage.setItem(clave, valor);
        return true;
      } catch {
        return false;
      }
    },
    quitar(clave: string): boolean {
      if (storage === null) return false;
      try {
        storage.removeItem(clave);
        return true;
      } catch {
        return false;
      }
    },
    claves(): readonly string[] {
      if (storage === null) return [];
      try {
        const resultado: string[] = [];
        for (let i = 0; i < storage.length; i += 1) {
          const clave = storage.key(i);
          if (clave !== null) resultado.push(clave);
        }
        return resultado;
      } catch {
        return [];
      }
    },
  };
}
