<script setup lang="ts">
import Board from '../Board.vue';
import EsquinasPanel from '../EsquinasPanel.vue';
import FondoAnimado from '../FondoAnimado.vue';
import PanelElenco from '../PanelElenco.vue';
import SeparadorOrnamental from '../SeparadorOrnamental.vue';
import VitrinaHonores from '../VitrinaHonores.vue';
import { MODALIDADES, NOMBRES_MODO } from '../modalidades.ts';
import { portadasTratados } from '../academiaArte.ts';
import type { IdTratado } from '../academiaArte.ts';
import { TRATADOS } from '../../academia/tratados.ts';
import type { VideoEscena, Vista } from '../escenas.ts';
import type { FichaReferencia } from '../fichas.ts';
import { PERSONALIDADES, ADVERSARIOS } from '../elenco.ts';
import type { Adversario, Personalidad } from '../elenco.ts';
import { recursosIconos } from '../iconos.ts';
import { recursosMateriales } from '../materiales.ts';
import type { LogroVitrina } from '../progreso.ts';
import { applyMove, initialPosition } from '../../motor/reversi.ts';
import type { Position } from '../../motor/reversi.ts';
import { MODOS_JUEGO } from '../../dominio/partida.ts';
import { LOGROS } from '../../progresion/logros.ts';

defineProps<{
  personaje: Personalidad;
  nombrePersonaje: string;
  medallonPersonaje: string;
  adversario: Adversario;
  nombreAdversario: string;
  medallonAdversario: string;
  puedeContinuarPartida: boolean;
  metaDuelo: string;
  vitrinaActiva: readonly LogroVitrina[];
  honoresActivosConseguidos: number;
  videoPortada: VideoEscena | null;
}>();

const emit = defineEmits<{
  (event: 'ir', destino: Vista): void;
  (event: 'abrir-ficha', ficha: FichaReferencia): void;
  (event: 'abrir-academia', id: IdTratado): void;
}>();

const base = import.meta.env.BASE_URL;
const iconos = recursosIconos(base);
const recursos = recursosMateriales(base);

const MODOS_PORTADA = MODALIDADES;

const INDICADORES_PORTADA = [
  { clave: 'personalidades', valor: PERSONALIDADES.length, etiqueta: 'Personalidades' },
  { clave: 'adversarios', valor: ADVERSARIOS.length, etiqueta: 'Adversarios' },
  { clave: 'modos', valor: MODOS_JUEGO.length, etiqueta: 'Modos' },
  { clave: 'tratados', valor: TRATADOS.length, etiqueta: 'Tratados' },
  { clave: 'condecoraciones', valor: LOGROS.length, etiqueta: 'Condecoraciones' },
] as const;

const tratadosPortada = portadasTratados(base);

const ACENTOS_TRATADO: Readonly<Record<IdTratado, string>> = {
  encerrar: 'doble-amenaza',
  esquinas: 'defensa',
  envenenadas: 'amenazas-superpuestas',
  movilidad: 'centro',
  frontera: 'doble-amenaza',
  paridad: 'iniciativa',
  tempo: 'defensa',
  apertura: 'analisis',
};

// Secuencia legal verificada con src/motor/reversi.ts para la vista previa de portada.
const SECUENCIA_PRESENTACION = [
  'd3',
  'c5',
  'd6',
  'e7',
  'f5',
  'f4',
  'b6',
  'c4',
  'c3',
  'c2',
  'g4',
  'g5',
  'f6',
  'b4',
  'd8',
  'b3',
  'a4',
  'e3',
  'h4',
  'a7',
  'c1',
  'g7',
] as const;

const posicionPresentacion: Position = SECUENCIA_PRESENTACION.reduce<Position>(
  (posicion, jugada) => {
    const resultado = applyMove(posicion, jugada);
    if (!resultado.ok) {
      throw new Error(`Jugada ilegal en la secuencia de presentación: ${jugada}`);
    }
    return resultado.position;
  },
  initialPosition(),
);
</script>

<template>
  <section
    class="vista vista--inicio"
    aria-labelledby="inicio-title"
  >
    <div class="escena escena-inicio">
      <FondoAnimado v-if="videoPortada" :key="videoPortada.webm" :video="videoPortada" />
      <div class="hero">
        <div class="hero-texto">
          <p class="hero-antetitulo etiqueta">FIRENZE · El arte de la estrategia</p>
          <h2 id="inicio-title" class="hero-titulo">El arte de cambiar el destino</h2>
          <p class="hero-descripcion">
            Reversi 8×8 en la Florencia del Renacimiento. Juega partidas locales sin cuentas
            ni servidor.
          </p>
          <div class="hero-duelo" aria-hidden="true">
            <figure class="hero-jugador">
              <img
                class="hero-medallon"
                :src="medallonPersonaje"
                alt=""
                width="448"
                height="448"
              />
              <figcaption>{{ nombrePersonaje }}</figcaption>
            </figure>
            <span class="versus">vs</span>
            <figure class="hero-jugador">
              <img
                class="hero-medallon"
                :src="medallonAdversario"
                alt=""
                width="448"
                height="448"
              />
              <figcaption>{{ nombreAdversario }}</figcaption>
            </figure>
          </div>
          <ul class="hero-indicadores" aria-label="La colección en cifras">
            <li
              v-for="indicador in INDICADORES_PORTADA"
              :key="indicador.clave"
              class="hero-indicador"
            >
              <span class="hero-indicador-cifra">{{ indicador.valor }}</span>
              <span class="hero-indicador-etiqueta">{{ indicador.etiqueta }}</span>
            </li>
          </ul>
          <div class="hero-acciones">
            <button type="button" class="boton primario restart" @click="emit('ir', 'jugar')">
              <img class="boton-icono" :src="iconos.jugar" alt="" aria-hidden="true" />
              <span>Jugar ahora</span>
            </button>
            <button type="button" class="boton secundario" @click="emit('ir', 'configuracion')">
              <img class="boton-icono" :src="iconos.configuracion" alt="" aria-hidden="true" />
              <span>Configurar partida</span>
            </button>
            <button type="button" class="boton secundario" @click="emit('ir', 'academia')">
              <img class="boton-icono" :src="iconos.academia" alt="" aria-hidden="true" />
              <span>Entrar en la Academia.</span>
            </button>
          </div>
          <button
            v-if="puedeContinuarPartida"
            type="button"
            class="continuar"
            @click="emit('ir', 'jugar')"
          >
            <span class="continuar-titulo">Continuar partida</span>
            <span class="continuar-detalle">{{ metaDuelo }}</span>
            <img
              class="boton-icono"
              :src="iconos.continuar"
              alt=""
              aria-hidden="true"
              width="256"
              height="256"
            />
          </button>
        </div>
      </div>
    </div>

    <div class="inicio-cuerpo">
      <section class="inicio-seccion inicio-modos" aria-labelledby="titulo-modos">
        <h2 id="titulo-modos" class="titulo-seccion">Elige cómo jugar</h2>
        <ul class="rejilla-modos">
          <li v-for="modo in MODOS_PORTADA" :key="modo.id" class="tarjeta modo">
            <span class="modo-cabecera">
              <span class="modo-emblema" aria-hidden="true">
                <img
                  class="boton-icono"
                  :src="iconos[modo.icono]"
                  alt=""
                  width="256"
                  height="256"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span class="modo-nombre">{{ NOMBRES_MODO[modo.id] }}</span>
            </span>
            <span class="modo-descripcion">{{ modo.descripcion }}</span>
          </li>
        </ul>
      </section>

      <section
        class="inicio-seccion inicio-presentacion"
        aria-labelledby="titulo-presentacion"
      >
        <h2 id="titulo-presentacion" class="titulo-seccion">El tablero</h2>
        <div class="inicio-previa panel pergamino">
          <EsquinasPanel />
          <div class="inicio-previa-texto">
            <p class="etiqueta">La mesa en juego</p>
            <h3>Así se juega una partida.</h3>
            <p>
              En cada turno colocas una ficha, capturas las del rival al flanquearlas y
              cambias el equilibrio del tablero. La partida termina cuando no quedan
              movimientos, y vence quien controle más casillas.
            </p>
            <section class="como-jugar" aria-labelledby="titulo-como-jugar">
              <h4 id="titulo-como-jugar" class="como-jugar-titulo">Cómo se juega</h4>
              <ol>
                <li>
                  Coloca una ficha en una casilla vacía para encerrar en línea una o más
                  fichas rivales entre la nueva y otra ficha propia.
                </li>
                <li>
                  Las fichas encerradas en cualquier dirección se voltean y pasan a ser
                  tuyas.
                </li>
                <li>
                  Si un bando no tiene jugada legal, pasa el turno; la partida termina cuando
                  ninguno puede jugar y gana quien tenga más fichas.
                </li>
              </ol>
            </section>
          </div>
          <div class="hero-tablero tablero-previa">
            <Board
              :position="posicionPresentacion"
              :recursos="recursos"
              :interactive="false"
              :show-legal="false"
              :muestra="true"
              label="Tablero de presentación de una partida de Reversi"
            />
          </div>
        </div>
      </section>

      <section
        class="inicio-seccion inicio-protagonistas"
        aria-labelledby="titulo-protagonistas"
      >
        <h2 id="titulo-protagonistas" class="titulo-seccion">Protagonistas</h2>
        <div class="rejilla-protagonistas">
          <PanelElenco
            grupo="personalidades"
            :seleccion="personaje"
            mostrar-accion
            @abrir="emit('abrir-ficha', $event)"
            @configurar="emit('ir', 'configuracion')"
          />
          <PanelElenco
            grupo="adversarios"
            :seleccion="adversario"
            mostrar-accion
            @abrir="emit('abrir-ficha', $event)"
            @configurar="emit('ir', 'configuracion')"
          />
        </div>
      </section>

      <section
        class="inicio-seccion inicio-academia-seccion"
        aria-labelledby="titulo-inicio-academia"
      >
        <div class="inicio-academia">
          <div class="inicio-academia-texto">
            <p class="inicio-academia-etiqueta">Academia de Estrategia</p>
            <h2 id="titulo-inicio-academia">El conocimiento es tu ventaja.</h2>
            <SeparadorOrnamental class="inicio-academia-separador" />
            <p class="inicio-academia-desc">
              Descubre los principios fundamentales de la estrategia mediante ocho tratados,
              demostraciones interactivas y ejercicios prácticos.
            </p>
            <button type="button" class="boton primario" @click="emit('ir', 'academia')">
              <img class="boton-icono" :src="iconos.academia" alt="" aria-hidden="true" />
              <span>Entrar en la Academia.</span>
            </button>
          </div>
          <ul class="inicio-tratados" aria-label="Academia de Estrategia">
            <li
              v-for="tratado in tratadosPortada"
              :key="tratado.id"
              class="inicio-tratado"
              :class="`inicio-tratado-${ACENTOS_TRATADO[tratado.id]}`"
            >
              <figure class="inicio-tratado-figura">
                <button
                  type="button"
                  class="inicio-tratado-boton"
                  :aria-label="`Abrir el tratado ${tratado.numeroRomano}: ${tratado.titulo}`"
                  @click="emit('abrir-academia', tratado.id)"
                >
                  <span class="inicio-tratado-portada">
                    <img
                      :src="tratado.portada"
                      alt=""
                      width="600"
                      height="800"
                      loading="lazy"
                      decoding="async"
                      draggable="false"
                    />
                  </span>
                  <span class="inicio-tratado-cartela">
                    <span class="inicio-tratado-numero">{{ tratado.numeroRomano }}</span>
                    <span class="inicio-tratado-titulo">{{ tratado.titulo }}</span>
                  </span>
                </button>
              </figure>
            </li>
          </ul>
        </div>
      </section>

      <section class="inicio-seccion inicio-honores" aria-label="La vitrina de honores.">
        <VitrinaHonores
          class="vitrina-inicio"
          :logros="vitrinaActiva"
          :desbloqueados="honoresActivosConseguidos"
          titulo="La vitrina de honores."
          :subtitulo="`Cada victoria de ${nombrePersonaje} escribe una página de tu historia.`"
        >
          <template #pie>
            <div class="inicio-honores-pie">
              <p class="inicio-honores-contador">
                {{ nombrePersonaje }}: {{ honoresActivosConseguidos }} de
                {{ vitrinaActiva.length }} condecoraciones conseguidas.
              </p>
              <button
                type="button"
                class="boton secundario"
                @click="emit('ir', 'progreso')"
              >
                <img
                  class="boton-icono"
                  :src="iconos.progreso"
                  alt=""
                  aria-hidden="true"
                />
                <span>Consultar mi progreso.</span>
              </button>
            </div>
          </template>
        </VitrinaHonores>
      </section>
    </div>
  </section>
</template>
