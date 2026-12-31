/**
 * Puerto síncrono de almacenamiento local de Firenze.
 *
 * La capa de persistencia es pura: no conoce `window`, `localStorage` ni el
 * navegador. El adaptador concreto vive en la interfaz.
 */
export interface Almacen {
  obtener(clave: string): string | null;
  poner(clave: string, valor: string): boolean;
  quitar(clave: string): boolean;
  claves(): readonly string[];
}

/** Almacén en memoria para pruebas, sin estado compartido entre instancias. */
export function crearAlmacenMemoria(): Almacen {
  const datos = new Map<string, string>();
  return {
    obtener(clave: string): string | null {
      try {
        return datos.get(clave) ?? null;
      } catch {
        return null;
      }
    },
    poner(clave: string, valor: string): boolean {
      try {
        datos.set(clave, valor);
        return true;
      } catch {
        return false;
      }
    },
    quitar(clave: string): boolean {
      try {
        return datos.delete(clave);
      } catch {
        return false;
      }
    },
    claves(): readonly string[] {
      try {
        return Object.freeze([...datos.keys()]);
      } catch {
        return Object.freeze([]);
      }
    },
  };
}
