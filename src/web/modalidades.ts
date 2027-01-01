import type { ModoJuego } from '../dominio/partida.ts';
import type { ClaveIcono } from './iconos.ts';

export interface ModalidadVista {
  readonly id: ModoJuego;
  readonly nombre: string;
  readonly descripcion: string;
  readonly icono: ClaveIcono;
}

export const MODALIDAD_PREDETERMINADA: ModalidadVista = {
  id: 'clasica',
  nombre: 'Clásica',
  descripcion:
    'Partida única con las reglas de Reversi, el nivel de rival y la configuración elegidos.',
  icono: 'modalidadClasica',
};

export const MODALIDADES = [
  MODALIDAD_PREDETERMINADA,
  {
    id: 'rapida',
    nombre: 'Rápida',
    descripcion: 'Partida única pensada para una sesión breve; las reglas no cambian.',
    icono: 'modalidadRapida',
  },
  {
    id: 'mejor_de_tres',
    nombre: 'Mejor de tres',
    descripcion:
      'Serie de hasta tres rondas; dos victorias o dos derrotas cierran la serie antes del límite. El empate cuenta como ronda jugada y no suma victoria.',
    icono: 'modalidadMejorDeTres',
  },
  {
    id: 'entrenamiento',
    nombre: 'Entrenamiento',
    descripcion:
      'Permite deshacer la última jugada humana y todo lo posterior, incluida la respuesta de la máquina, y contabiliza cada deshacer.',
    icono: 'modalidadEntrenamiento',
  },
] as const satisfies readonly ModalidadVista[];

export const NOMBRES_MODO: Readonly<Record<ModoJuego, string>> = Object.freeze({
  clasica: 'Clásica',
  rapida: 'Rápida',
  mejor_de_tres: 'Mejor de tres',
  entrenamiento: 'Entrenamiento',
});
