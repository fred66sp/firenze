<script setup lang="ts">
import ProgresoActividad from '../ProgresoActividad.vue';
import ProgresoBarras from '../ProgresoBarras.vue';
import ProgresoDonut from '../ProgresoDonut.vue';
import ProgresoLinea from '../ProgresoLinea.vue';
import type { RecursosCondecoraciones } from '../condecoraciones.ts';
import { PERSONALIDADES, figuraElenco } from '../elenco.ts';
import type { Personalidad } from '../elenco.ts';
import type { Vista } from '../escenas.ts';
import type { RecursosIconos } from '../iconos.ts';
import { NOMBRES_MODO } from '../modalidades.ts';
import { formatearDuracionMs, formatearPorcentajeVictorias } from '../progreso.ts';
import type { EvolucionProgreso, LogroVitrina, PaginaHistorial } from '../progreso.ts';
import type { Resultado } from '../../dominio/partida.ts';
import { nivelIa } from '../../ia/niveles.ts';
import type { Estadisticas } from '../../progresion/estadisticas.ts';

interface BarraProgreso {
  readonly etiqueta: string;
  readonly victorias: number;
  readonly total: number;
}

defineProps<{
  iconos: RecursosIconos;
  condecoraciones: RecursosCondecoraciones;
  estadisticasProgreso: Estadisticas;
  evolucion: EvolucionProgreso;
  barrasNivelProgreso: readonly BarraProgreso[];
  barrasModoProgreso: readonly BarraProgreso[];
  personajeLogros: Personalidad;
  vitrinaProgreso: readonly LogroVitrina[];
  honoresProgresoConseguidos: number;
  paginaHistorialProgreso: PaginaHistorial;
  filtroResultadoHistorial: Resultado | 'todos';
  nombrePersonajeLogros: string;
  etiquetaResultado: (resultado: Resultado) => string;
}>();

const emit = defineEmits<{
  (event: 'ir', destino: Vista): void;
  (event: 'seleccionar-personaje', id: Personalidad): void;
  (event: 'cambiar-filtro', filtro: Resultado | 'todos'): void;
  (event: 'ir-a-pagina', pagina: number): void;
}>();

const FILTROS_HISTORIAL: readonly {
  readonly id: Resultado | 'todos';
  readonly etiqueta: string;
}[] = [
  { id: 'todos', etiqueta: 'Todas' },
  { id: 'victoria', etiqueta: 'Victorias' },
  { id: 'derrota', etiqueta: 'Derrotas' },
  { id: 'empate', etiqueta: 'Empates' },
];

const formateadorFechaHora = new Intl.DateTimeFormat('es-ES', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function fechaHistorial(iso: string): string {
  return formateadorFechaHora.format(new Date(iso));
}

function fechaEje(iso: string): string {
  if (iso === '') return '';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  const dia = String(fecha.getDate()).padStart(2, '0');
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const hora = String(fecha.getHours()).padStart(2, '0');
  const minuto = String(fecha.getMinutes()).padStart(2, '0');
  return `${dia}/${mes} ${hora}:${minuto}`;
}

function etiquetaResultadoSerie(valor: 'ganada' | 'perdida' | 'empate'): string {
  switch (valor) {
    case 'ganada':
      return 'Ganada';
    case 'perdida':
      return 'Perdida';
    case 'empate':
      return 'Empate';
    default: {
      const exhaustive: never = valor;
      return exhaustive;
    }
  }
}

function anchoAvance(avance: { readonly actual: number; readonly meta: number }): string {
  if (avance.meta <= 0) return '0%';
  const porcentaje = Math.min(100, Math.max(0, (avance.actual / avance.meta) * 100));
  return `${porcentaje}%`;
}
</script>

<template>
  <section
    class="vista vista--progreso"
    aria-labelledby="progreso-title"
  >
    <div class="escena escena-progreso">
      <header class="cabecera-seccion">
        <img
          class="cabecera-seccion-icono"
          :src="iconos.progreso"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <div class="cabecera-seccion-texto">
          <h1 id="progreso-title" class="cabecera-seccion-titulo">Tu progreso</h1>
          <p class="cabecera-seccion-descripcion">
            Consulta tus estadísticas, victorias y condecoraciones.
          </p>
        </div>
      </header>

      <div v-if="estadisticasProgreso.totales === 0" class="vacio panel pergamino">
        <img
          class="vacio-icono"
          :src="iconos.progreso"
          alt=""
          aria-hidden="true"
          width="256"
          height="256"
        />
        <h2>Aún no hay partidas registradas</h2>
        <p>Juega tu primera partida y aquí aparecerán tus resultados reales.</p>
        <button class="boton primario" type="button" @click="emit('ir', 'jugar')">
          <img
            class="boton-icono"
            :src="iconos.jugar"
            alt=""
            aria-hidden="true"
            width="24"
            height="24"
          />
          <span>Jugar la primera</span>
        </button>
      </div>

      <template v-else>
        <dl class="kpis">
          <div class="kpi">
            <dt>Partidas</dt>
            <dd>{{ estadisticasProgreso.totales }}</dd>
          </div>
          <div class="kpi">
            <dt>Victorias</dt>
            <dd>{{ estadisticasProgreso.victorias }}</dd>
          </div>
          <div class="kpi">
            <dt>% victorias</dt>
            <dd>{{ formatearPorcentajeVictorias(estadisticasProgreso.porcentajeVictorias) }}</dd>
          </div>
          <div class="kpi">
            <dt>Mejor racha</dt>
            <dd>{{ estadisticasProgreso.mejorRacha }}</dd>
          </div>
          <div class="kpi">
            <dt>Racha actual</dt>
            <dd>{{ estadisticasProgreso.rachaActual }}</dd>
          </div>
          <div v-if="estadisticasProgreso.duracionMediaMs !== null" class="kpi">
            <dt>Duración media</dt>
            <dd>{{ formatearDuracionMs(estadisticasProgreso.duracionMediaMs) }}</dd>
          </div>
          <div class="kpi">
            <dt>Con ayudas</dt>
            <dd>{{ estadisticasProgreso.partidasConAyudas }}</dd>
          </div>
        </dl>

        <div class="progreso-rejilla">
          <article class="panel pergamino donut">
            <h2>Resultados</h2>
            <ProgresoDonut
              :victorias="estadisticasProgreso.victorias"
              :derrotas="estadisticasProgreso.derrotas"
              :empates="estadisticasProgreso.empates"
              etiqueta="Resultados"
            />
            <ul class="leyenda">
              <li>
                <i class="muestra victorias" aria-hidden="true"></i>Victorias ·
                {{ estadisticasProgreso.victorias }}
              </li>
              <li>
                <i class="muestra derrotas" aria-hidden="true"></i>Derrotas ·
                {{ estadisticasProgreso.derrotas }}
              </li>
              <li>
                <i class="muestra empates" aria-hidden="true"></i>Empates ·
                {{ estadisticasProgreso.empates }}
              </li>
            </ul>
          </article>

          <article class="panel pergamino linea">
            <h2>Evolución</h2>
            <p class="panel-descripcion">
              Últimas partidas, de la más antigua a la más reciente.
            </p>
            <ProgresoLinea
              :puntos="evolucion.puntos"
              :resultados="evolucion.resultados"
              :fecha-inicio="fechaEje(evolucion.fechas[0] ?? '')"
              :fecha-fin="fechaEje(evolucion.fechas.at(-1) ?? '')"
              etiqueta="Evolución"
            />
          </article>

          <article class="panel pergamino dificultad">
            <h2>Por dificultad y modalidad</h2>
            <div v-if="barrasNivelProgreso.length > 0" class="progreso-grupo-barras">
              <h3>Por dificultad</h3>
              <ProgresoBarras :items="barrasNivelProgreso" />
            </div>
            <div v-if="barrasModoProgreso.length > 0" class="progreso-grupo-barras">
              <h3>Por modalidad</h3>
              <ProgresoBarras :items="barrasModoProgreso" />
            </div>
          </article>

          <article class="panel pergamino actividad">
            <h2>Actividad</h2>
            <p class="panel-descripcion">Partidas de los últimos 14 días.</p>
            <ProgresoActividad
              :dias="estadisticasProgreso.actividad"
              etiqueta="Actividad de los últimos 14 días"
            />
          </article>
        </div>

        <article class="panel pergamino logros">
          <h2>Condecoraciones</h2>
          <p class="panel-descripcion">
            {{ nombrePersonajeLogros }}:
            {{ honoresProgresoConseguidos }} de {{ vitrinaProgreso.length }} desbloqueadas.
          </p>
          <fieldset
            class="segmentado logros-personajes"
            aria-label="Personalidad de las condecoraciones"
          >
            <button
              v-for="id in PERSONALIDADES"
              :key="id"
              type="button"
              :aria-pressed="personajeLogros === id"
              @click="emit('seleccionar-personaje', id)"
            >
              {{ figuraElenco(id).nombre }}
            </button>
          </fieldset>
          <ul class="rejilla-logros" aria-label="Condecoraciones de la personalidad">
            <li
              v-for="logro in vitrinaProgreso"
              :key="logro.id"
              class="honor"
              :class="logro.conseguido ? 'honor--conseguido' : 'honor--bloqueado'"
            >
              <img
                class="honor-imagen"
                :src="
                  condecoraciones[logro.conseguido ? 'conseguida' : 'bloqueada'][logro.id]
                "
                alt=""
                aria-hidden="true"
                width="800"
                height="960"
                loading="lazy"
                decoding="async"
              />
              <div class="honor-cabecera">
                <span class="honor-estado">
                  {{ logro.conseguido ? 'Conseguido' : 'Bloqueado' }}
                </span>
              </div>
              <h3>{{ logro.nombre }}</h3>
              <p>{{ logro.descripcion }}</p>
              <div class="honor-avance">
                <div
                  class="honor-barra"
                  role="progressbar"
                  :aria-label="`Avance de ${logro.nombre}`"
                  aria-valuemin="0"
                  :aria-valuemax="logro.avance.meta"
                  :aria-valuenow="logro.avance.actual"
                  :aria-valuetext="logro.avance.texto"
                >
                  <span
                    class="honor-barra-relleno"
                    :style="{ width: anchoAvance(logro.avance) }"
                  ></span>
                </div>
                <p class="honor-texto-avance">{{ logro.avance.texto }}</p>
              </div>
            </li>
          </ul>
        </article>

        <article class="panel pergamino historial">
          <h2>Historial reciente</h2>
          <div class="historial-controles">
            <fieldset class="segmentado historial-filtro" aria-label="Filtrar por resultado">
              <button
                v-for="opcion in FILTROS_HISTORIAL"
                :key="opcion.id"
                type="button"
                :aria-pressed="filtroResultadoHistorial === opcion.id"
                @click="emit('cambiar-filtro', opcion.id)"
              >
                {{ opcion.etiqueta }}
              </button>
            </fieldset>
            <nav
              v-if="paginaHistorialProgreso.totalPaginas > 1"
              class="historial-paginacion"
              aria-label="Paginación del historial"
            >
              <button
                class="boton secundario"
                type="button"
                :disabled="paginaHistorialProgreso.pagina <= 1"
                @click="emit('ir-a-pagina', paginaHistorialProgreso.pagina - 1)"
              >
                Anterior
              </button>
              <p class="historial-pagina" aria-live="polite">
                Página {{ paginaHistorialProgreso.pagina }} de
                {{ paginaHistorialProgreso.totalPaginas }}
              </p>
              <button
                class="boton secundario"
                type="button"
                :disabled="
                  paginaHistorialProgreso.pagina >= paginaHistorialProgreso.totalPaginas
                "
                @click="emit('ir-a-pagina', paginaHistorialProgreso.pagina + 1)"
              >
                Siguiente
              </button>
            </nav>
          </div>
          <template v-if="paginaHistorialProgreso.registros.length > 0">
            <div class="historial-cabecera">
              <span>Resultado</span>
              <span>Nivel</span>
              <span>Modo</span>
              <span>Fecha</span>
              <span class="historial-columna-numerica">Duración</span>
              <span class="historial-columna-numerica">Movimientos</span>
            </div>
            <ol class="historial-lista">
              <li
                v-for="item in paginaHistorialProgreso.registros"
                :key="item.id"
                class="historial-fila"
              >
                <span class="resultado-chip" :class="`chip-${item.resultado}`">
                  {{ etiquetaResultado(item.resultado) }}
                </span>
                <span class="historial-nivel">{{ nivelIa(item.nivel).nombre }}</span>
                <span class="historial-modo">
                  {{ NOMBRES_MODO[item.modo]
                  }}<template v-if="item.resultadoSerie">
                    · Serie {{ etiquetaResultadoSerie(item.resultadoSerie) }}</template
                  >
                </span>
                <time class="historial-fecha" :datetime="item.fecha">{{
                  fechaHistorial(item.fecha)
                }}</time>
                <span class="historial-duracion" data-etiqueta="Duración">
                  <template v-if="item.duracionMs > 0">{{
                    formatearDuracionMs(item.duracionMs)
                  }}</template>
                  <template v-else
                    >—<span class="visually-hidden"> sin cronometrar</span></template
                  >
                </span>
                <span class="historial-movimientos" data-etiqueta="Movimientos">{{
                  item.movimientos
                }}</span>
              </li>
            </ol>
          </template>
          <p v-else class="historial-vacio">No hay partidas con este resultado.</p>
        </article>
      </template>
    </div>
  </section>
</template>
