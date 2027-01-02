# Arquitectura interna de Firenze

Firenze es un monolito modular de un único despliegue: una aplicación Vue 3 +
TypeScript + Vite con capas internas de responsabilidad acotada. La decisión
aprobada es mantener los límites dentro del repositorio, sin microfrontends y
sin paquetes compartidos entre juegos. La extracción de código común exige al
menos dos consumidores reales, un contrato estable y que cada juego siga siendo
independiente, según la [arquitectura de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/architecture.md)
y el [estándar de los juegos](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/game-standard.md).

## Capas y propietarios

| Capa | Propietario | Interfaz y dependencias |
|---|---|---|
| `src/motor/` | Reglas puras de Reversi | `reversi.ts` expone legalidad, transición, pase, final y resultado. No depende de Vue, DOM ni almacenamiento. Contrato en [motor.md](motor.md). |
| `src/ia/` | Rival artificial | `niveles.ts` fija niveles; `ia.ts` busca jugadas legales; `gestor.ts` coordina Worker con respaldo síncrono y ofrece `cancelar()` y `cerrar()`; `ia.worker.ts` es la entrada del Worker. No importa Vue. Contrato en [ia.md](ia.md). |
| `src/dominio/` | Estado de partida y serie | `partida.ts` y `serie.ts` modelan modalidades, turnos, ayudas, deshacer y series sobre el motor. No dependen de Vue ni del DOM. Contrato en [dominio.md](dominio.md). |
| `src/persistencia/` | Almacenamiento versionado | `almacen.ts` define el puerto `Almacen`; `registro.ts`, `preferencias.ts`, `instantanea.ts` y `legado.ts` leen y escriben registros `{version, datos}`. No usan `window`; el adaptador de navegador vive en `src/web/comun/almacenNavegador.ts`. Contrato en [persistencia.md](persistencia.md). |
| `src/duelo/`, `src/leccion/`, `src/academia/` | Reglas específicas de duelo, lección y tratados | `duelo/save.ts` conserva la validación del guardado legado que usa la migración; `leccion/lesson.ts` y `academia/` validan secuencias y ejercicios con el motor. No dependen de Vue. |
| `src/progresion/` | Historial, estadísticas y condecoraciones | Calcula estadísticas y registra historial y logros mediante dominio, niveles y `registro.ts`; no toca DOM. Contrato en [progresion.md](progresion.md). |
| `src/identidad.ts` | Identidad persistida | Fuente única de `CLAVES` (`firenze.preferencias`, `firenze.instantanea`, `firenze.historial`, `firenze.logros`) y `CLAVE_DUELO_LEGADO` (`firenze:duel`). `registro.ts` y `duelo/save.ts` las reexportan sin cambiar valores ni esquemas. |
| `src/web/` | Composición e interfaz | `app/`, `duelo/`, `academia/`, `progreso/`, `comun/`, `contenido/` y, en la raíz de `web`, `main.ts`, `styles.css`, `tema.css`, `estilos/` y las pruebas de interfaz. Posee Vue, DOM, `localStorage`, foco, limpieza, sonido, apariencia y los mapas de recursos de `contenido/`. |

## Dirección de dependencias

Las dependencias apuntan hacia capas puras: `web` puede usar cualquier capa
interna; las capas no web no pueden importar de `src/web/`; `src/motor/` no
puede importar Vue. `src/identidad.ts` es una hoja sin dependencias internas.
La configuración de `biome.json` hace cumplir las dos primeras prohibiciones en
`src/motor/`, `src/dominio/`, `src/ia/`, `src/duelo/`, `src/leccion/`,
`src/academia/`, `src/persistencia/` y `src/progresion/` mediante
`noRestrictedImports`.

La regla de lint no comprueba globales del DOM (`window`, `document`) en las
capas puras, ni ciclos entre módulos puros, ni imports profundos dentro de una
misma capa. Esas fronteras se sostienen con revisión, pruebas y la convención de
este documento; un uso de DOM en una capa pura no lo detecta Biome.

## Sesión de duelo, cancelación y limpieza

`src/web/duelo/useSesionDuelo.ts` concentra el estado, las acciones, la
cancelación de la IA y la persistencia de la sesión de duelo. Recibe el almacén,
las referencias de preferencias, historial y logros, y devuelve el estado y las
acciones que consume `src/web/app/App.vue`; los efectos de presentación entran
como funciones inyectadas (`reproducir`, `alActualizarPreferencias`,
`alConseguirDesbloqueos`, `limpiarEfectosVictoria`, `enfocarTablero`,
`iniciarReloj`, `detenerReloj`, `irA`) y permite sustituir el gestor de IA
mediante `crearGestor`.

- Cada turno de máquina y cada sugerencia llevan un token propio; una respuesta
  que llega después de reiniciar, cambiar de ronda, deshacer o abandonar
  se descarta. Cambiar una preferencia de juego sustituye la partida y cancela
  su respuesta pendiente solo si aún no tiene jugadas ni posición base propia.
  `cerrarGestor()` incrementa el
  token de turno, cancela y cierra el gestor activo y limpia el estado de espera.
- La instantánea, el historial y los logros se leen y escriben mediante las
  funciones versionadas de persistencia. Una partida terminada se registra una
  sola vez por id aunque se cierre dos veces; los desbloqueos se encolan aparte.
- Al desmontar la aplicación, `src/web/app/App.vue` cierra el gestor, cancela el resplandor
  de honores, termina la celebración y detiene el reloj. Al iniciar partida,
  ronda o deshacer se limpian mensajes y sugerencias pendientes. Reiniciar
  también cancela los efectos de victoria.
- `src/web/progreso/useDesbloqueos.ts` mantiene la cola de condecoraciones, el
  desbloqueo visible, el resplandor temporal y su cancelación como estado
  propio de la interfaz.
- `src/web/comun/trampaFoco.ts` concentra la captura y restauración del foco y
  la trampa de tabulación de los diálogos; `src/web/comun/sincronizacionPestanas.ts`
  escucha los cambios de `localStorage` de otras pestañas para recargar
  historial y logros y bloquear el guardado si otra pestaña modifica la
  instantánea.

## Preparación de partida y conservación visual

`src/web/duelo/PreparacionPartida.vue` compone la preparación separando elenco, reglas y
apariencia, preferencias y resumen previo. Cada parte conserva la estructura
DOM, las clases y los estilos de `src/web/estilos/` y los de la preparación; la
separación no cambia la composición visual, las opciones ni el flujo de
«Comenzar el duelo». El mismo criterio se aplica a los componentes de `app/`,
`duelo/`, `academia/`, `progreso/` y `comun/`: mover o dividir un archivo no
cambia marcado, estilos ni comportamiento.

## Foco y anuncios

El tablero expone `focusCell(index)` para devolver el foco a una casilla tras
reiniciar, avanzar de ronda o deshacer. Los diálogos atrapan el foco y lo
restauran al cerrarse.
Los mensajes de turno, pase y estado usan regiones `role="status"` con
`aria-live="polite"` y los errores o avisos de guardado usan `role="alert"`.

## Control estático con Biome

Biome 2.6.11 es la única herramienta de lint y formato añadida; `biome.json`
excluye arte, documentación Markdown y directorios generados o locales. El
comando `npm run lint` ejecuta `biome check .`; el workflow de GitHub Pages lo
ejecuta después de `npm ci`. El resto de comprobaciones son `npm run typecheck`,
`npm test`, `npm run build` y `npm run build:desktop`.

## Uso como base de futuros juegos

Un juego nuevo puede partir de una copia independiente de esta estructura y de
las piezas de interfaz que necesite, sin convertir Firenze en su dependencia.
Debe definir su propio motor, dominio, niveles y evaluación de IA,
contenidos didácticos, identidad persistida, preferencias, textos, elenco y
arte; no debe importar módulos desde el repositorio de Firenze ni arrastrar reglas
de Reversi, modalidades o claves `firenze.*`. Los contratos que guían la adaptación son:
puerto `Almacen`, interfaz de gestor de IA con cancelación, registros
versionados, separación de la sesión de duelo respecto de la presentación y
conservación de foco, limpieza y regiones vivas.

La configuración y el arte son propios de cada título: `vite.config.ts`,
`public/art/`, el inventario de arte y los tokens de `tema.css` pertenecen al
juego. Si dos juegos necesitan un mismo módulo, se documenta primero el
contrato y se comprueba que cada juego puede evolucionar por separado.

## Verificación

El contrato de capas y los comandos de control se comprueban con `npm run lint`,
`npm run typecheck`, `npm test`, `npm run build` y `npm run build:desktop`.
El estado y los resultados vigentes se registran en [verificacion.md](verificacion.md);
este documento no declara resultados de esas ejecuciones.
