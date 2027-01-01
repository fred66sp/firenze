import { computed, ref } from 'vue';
import type { Ref } from 'vue';
import type { Resultado } from '../../dominio/partida.ts';
import { nivelIa } from '../../ia/niveles.ts';
import type { Almacen } from '../../persistencia/almacen.ts';
import { cargarHistorial } from '../../progresion/historial.ts';
import type { RegistroPartida } from '../../progresion/historial.ts';
import { cargarLogros } from '../../progresion/logros.ts';
import type { LogrosPersonaje } from '../../progresion/logros.ts';
import type { Personalidad } from '../elenco.ts';
import { NOMBRES_MODO } from '../modalidades.ts';
import {
  estadisticasDePersonaje,
  evolucionProgreso,
  historialPaginado,
  vitrinaLogros,
} from '../progreso.ts';

export function useDatosProgreso(
  historial: Ref<readonly RegistroPartida[]>,
  logros: Ref<LogrosPersonaje>,
  personaje: Ref<Personalidad>,
  almacen: Almacen,
) {
  const personajeLogros = ref<Personalidad>(personaje.value);
  const filtroResultadoHistorial = ref<Resultado | 'todos'>('todos');
  const paginaHistorial = ref(1);

  const estadisticasProgreso = computed(() =>
    estadisticasDePersonaje(historial.value, personaje.value, new Date()),
  );
  const paginaHistorialProgreso = computed(() =>
    historialPaginado(
      historial.value,
      filtroResultadoHistorial.value === 'todos'
        ? { personaje: personaje.value }
        : { personaje: personaje.value, resultado: filtroResultadoHistorial.value },
      paginaHistorial.value,
    ),
  );
  const vitrinaProgreso = computed(() =>
    vitrinaLogros(logros.value, personajeLogros.value, historial.value),
  );
  const vitrinaActiva = computed(() =>
    vitrinaLogros(logros.value, personaje.value, historial.value),
  );
  const honoresActivosConseguidos = computed(
    () => vitrinaActiva.value.filter((logro) => logro.conseguido).length,
  );
  const honoresProgresoConseguidos = computed(
    () => vitrinaProgreso.value.filter((logro) => logro.conseguido).length,
  );
  /** Últimas doce partidas de la personalidad activa, de la más antigua a la más reciente. */
  const evolucion = computed(() => evolucionProgreso(historial.value, personaje.value));

  const barrasNivelProgreso = computed(() =>
    estadisticasProgreso.value.porNivel.map((grupo) => ({
      etiqueta: nivelIa(grupo.nivel).nombre,
      victorias: grupo.victorias,
      total: grupo.total,
    })),
  );

  const barrasModoProgreso = computed(() =>
    estadisticasProgreso.value.porModo.map((grupo) => ({
      etiqueta: NOMBRES_MODO[grupo.modo],
      victorias: grupo.victorias,
      total: grupo.total,
    })),
  );

  function cambiarFiltroHistorial(filtro: Resultado | 'todos'): void {
    filtroResultadoHistorial.value = filtro;
    paginaHistorial.value = 1;
  }

  function reiniciarProgreso(): void {
    personajeLogros.value = personaje.value;
    filtroResultadoHistorial.value = 'todos';
    paginaHistorial.value = 1;
    historial.value = cargarHistorial(almacen);
    logros.value = cargarLogros(almacen);
  }

  return {
    personajeLogros,
    filtroResultadoHistorial,
    paginaHistorial,
    estadisticasProgreso,
    paginaHistorialProgreso,
    vitrinaProgreso,
    vitrinaActiva,
    honoresActivosConseguidos,
    honoresProgresoConseguidos,
    evolucion,
    barrasNivelProgreso,
    barrasModoProgreso,
    cambiarFiltroHistorial,
    reiniciarProgreso,
  };
}
