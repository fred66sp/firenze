import { buscarJugada } from './ia.ts';
import type { ResultadoIa } from './ia.ts';
import type { NivelIa } from './niveles.ts';
import type { Position } from '../motor/reversi.ts';
import type { RespuestaTrabajoIa, SolicitudTrabajoIa } from './ia.worker.ts';

export interface TrabajadorIa {
  postMessage(mensaje: SolicitudTrabajoIa): void;
  terminate(): void;
  escuchar(oyente: (respuesta: unknown) => void, oyenteError: () => void): void;
}

export interface OpcionesGestorIa {
  crearTrabajador?: () => TrabajadorIa | null;
}

export interface GestorIa {
  solicitarJugada(position: Position, nivel: NivelIa): Promise<ResultadoIa | null>;
  cancelar(): void;
  cerrar(): void;
}

interface Pendiente {
  readonly id: number;
  readonly position: Position;
  readonly nivel: NivelIa;
  readonly resolver: (resultado: ResultadoIa | null) => void;
}

function crearTrabajadorNavegador(): TrabajadorIa | null {
  if (typeof Worker === 'undefined') return null;
  try {
    const nativo = new Worker(new URL('./ia.worker.ts', import.meta.url), {
      type: 'module',
    });
    return {
      postMessage: (mensaje) => nativo.postMessage(mensaje),
      terminate: () => nativo.terminate(),
      escuchar: (oyente, oyenteError) => {
        nativo.onmessage = (evento) => oyente(evento.data);
        // Sin Worker cargado (p. ej. offline sin precache) el mensaje no llega nunca.
        nativo.onerror = () => oyenteError();
        nativo.onmessageerror = () => oyenteError();
      },
    };
  } catch {
    return null;
  }
}

function esRespuestaTrabajo(datos: unknown): datos is RespuestaTrabajoIa {
  if (typeof datos !== 'object' || datos === null) return false;
  const candidata = datos as { id?: unknown; resultado?: unknown };
  return (
    typeof candidata.id === 'number' &&
    (candidata.resultado === null || typeof candidata.resultado === 'object')
  );
}

export function crearGestorIa(opciones?: OpcionesGestorIa): GestorIa {
  const crearTrabajador = opciones?.crearTrabajador ?? crearTrabajadorNavegador;
  let trabajador: TrabajadorIa | null = null;
  let pendiente: Pendiente | null = null;
  let secuencia = 0;
  let cerrado = false;

  const descartarPendiente = (): void => {
    if (pendiente === null) return;
    const anterior = pendiente;
    pendiente = null;
    anterior.resolver(null);
  };

  const desmontarTrabajador = (): void => {
    if (trabajador === null) return;
    const actual = trabajador;
    trabajador = null;
    actual.terminate();
  };

  const recibir = (datos: unknown): void => {
    if (!esRespuestaTrabajo(datos)) return;
    if (pendiente === null || pendiente.id !== datos.id) return;
    const actual = pendiente;
    pendiente = null;
    actual.resolver(datos.resultado);
  };

  const fallar = (): void => {
    desmontarTrabajador();
    const actual = pendiente;
    if (actual === null) return;
    pendiente = null;
    actual.resolver(buscarJugada(actual.position, actual.nivel));
  };

  const asegurarTrabajador = (): TrabajadorIa | null => {
    if (trabajador !== null) return trabajador;
    const creado = crearTrabajador();
    if (creado === null) return null;
    trabajador = creado;
    creado.escuchar(recibir, fallar);
    return creado;
  };

  const solicitarJugada = (position: Position, nivel: NivelIa): Promise<ResultadoIa | null> => {
    if (cerrado) return Promise.resolve(null);

    descartarPendiente();
    const id = secuencia + 1;
    secuencia = id;

    return new Promise<ResultadoIa | null>((resolver) => {
      const nuevoPendiente: Pendiente = { id, position, nivel, resolver };
      pendiente = nuevoPendiente;

      const activo = asegurarTrabajador();
      if (activo === null) {
        const resultado = buscarJugada(position, nivel);
        if (pendiente === nuevoPendiente) {
          pendiente = null;
          resolver(resultado);
        }
        return;
      }

      try {
        activo.postMessage({ id, position, nivel });
      } catch {
        desmontarTrabajador();
        if (pendiente === nuevoPendiente) {
          pendiente = null;
          resolver(buscarJugada(position, nivel));
        }
      }
    });
  };

  const cancelar = (): void => {
    descartarPendiente();
    secuencia += 1;
    desmontarTrabajador();
  };

  const cerrar = (): void => {
    cerrado = true;
    cancelar();
  };

  return { solicitarJugada, cancelar, cerrar };
}
