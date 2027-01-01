import type { Apariencia } from '../persistencia/preferencias.ts';

export const ICONOS = {
  inicio: 'iconos/icono-inicio.webp',
  jugar: 'iconos/icono-jugar.webp',
  academia: 'iconos/icono-academia.webp',
  progreso: 'iconos/icono-progreso.webp',
  configuracion: 'iconos/icono-configuracion.webp',
  sonidoActivo: 'iconos/icono-sonido-activo.webp',
  sonidoSilenciado: 'iconos/icono-sonido-silenciado.webp',
  temaAutomatico: 'iconos/icono-tema-automatico.webp',
  temaClaro: 'iconos/icono-tema-claro.webp',
  temaOscuro: 'iconos/icono-tema-oscuro.webp',
  continuar: 'iconos/icono-continuar.webp',
  cerrar: 'iconos/icono-cerrar.webp',
  anterior: 'iconos/icono-anterior.webp',
  siguiente: 'iconos/icono-siguiente.webp',
  confirmar: 'iconos/icono-confirmar.webp',
  sugerencia: 'iconos/icono-sugerencia.webp',
  aviso: 'iconos/icono-aviso.webp',
  deshacer: 'iconos/icono-deshacer.webp',
  abandonar: 'iconos/icono-abandonar.webp',
  nuevaPartida: 'iconos/icono-nueva-partida.webp',
  comoJugar: 'iconos/icono-como-jugar.webp',
  reiniciar: 'iconos/icono-reiniciar.webp',
  comprobar: 'iconos/icono-comprobar.webp',
  verSolucion: 'iconos/icono-ver-solucion.webp',
  modalidadClasica: 'iconos/icono-modalidad-clasica.webp',
  modalidadRapida: 'iconos/icono-modalidad-rapida.webp',
  modalidadMejorDeTres: 'iconos/icono-modalidad-mejor-de-tres.webp',
  modalidadEntrenamiento: 'iconos/icono-modalidad-entrenamiento.webp',
  estadoVictoria: 'iconos/icono-estado-victoria.webp',
  estadoDerrota: 'iconos/icono-estado-derrota.webp',
  estadoEmpate: 'iconos/icono-estado-empate.webp',
  estadoBloqueado: 'iconos/icono-estado-bloqueado.webp',
  candado: 'iconos/icono-candado.webp',
  personaje: 'iconos/icono-personaje.webp',
  adversario: 'iconos/icono-adversario.webp',
} as const;

export type ClaveIcono = keyof typeof ICONOS;

export const ICONO_APARIENCIA: Readonly<Record<Apariencia, ClaveIcono>> = {
  '': 'temaAutomatico',
  claro: 'temaClaro',
  oscuro: 'temaOscuro',
};

export type RecursosIconos = Readonly<Record<ClaveIcono, string>>;

export function rutaIcono(base: string, clave: ClaveIcono): string {
  return `${base}art/${ICONOS[clave]}`;
}

export function recursosIconos(base: string): RecursosIconos {
  return {
    inicio: rutaIcono(base, 'inicio'),
    jugar: rutaIcono(base, 'jugar'),
    academia: rutaIcono(base, 'academia'),
    progreso: rutaIcono(base, 'progreso'),
    configuracion: rutaIcono(base, 'configuracion'),
    sonidoActivo: rutaIcono(base, 'sonidoActivo'),
    sonidoSilenciado: rutaIcono(base, 'sonidoSilenciado'),
    temaAutomatico: rutaIcono(base, 'temaAutomatico'),
    temaClaro: rutaIcono(base, 'temaClaro'),
    temaOscuro: rutaIcono(base, 'temaOscuro'),
    continuar: rutaIcono(base, 'continuar'),
    cerrar: rutaIcono(base, 'cerrar'),
    anterior: rutaIcono(base, 'anterior'),
    siguiente: rutaIcono(base, 'siguiente'),
    confirmar: rutaIcono(base, 'confirmar'),
    sugerencia: rutaIcono(base, 'sugerencia'),
    aviso: rutaIcono(base, 'aviso'),
    deshacer: rutaIcono(base, 'deshacer'),
    abandonar: rutaIcono(base, 'abandonar'),
    nuevaPartida: rutaIcono(base, 'nuevaPartida'),
    comoJugar: rutaIcono(base, 'comoJugar'),
    reiniciar: rutaIcono(base, 'reiniciar'),
    comprobar: rutaIcono(base, 'comprobar'),
    verSolucion: rutaIcono(base, 'verSolucion'),
    modalidadClasica: rutaIcono(base, 'modalidadClasica'),
    modalidadRapida: rutaIcono(base, 'modalidadRapida'),
    modalidadMejorDeTres: rutaIcono(base, 'modalidadMejorDeTres'),
    modalidadEntrenamiento: rutaIcono(base, 'modalidadEntrenamiento'),
    estadoVictoria: rutaIcono(base, 'estadoVictoria'),
    estadoDerrota: rutaIcono(base, 'estadoDerrota'),
    estadoEmpate: rutaIcono(base, 'estadoEmpate'),
    estadoBloqueado: rutaIcono(base, 'estadoBloqueado'),
    candado: rutaIcono(base, 'candado'),
    personaje: rutaIcono(base, 'personaje'),
    adversario: rutaIcono(base, 'adversario'),
  };
}
