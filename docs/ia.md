# IA local de Reversi

La IA de Firenze elige jugadas legales sobre el motor de `src/motor/reversi.ts`
sin modificar la posición recibida. Está formada por:

- `src/ia/niveles.ts`: catálogo inmutable de los cinco niveles.
- `src/ia/ia.ts`: búsqueda negamax con poda alfa-beta, evaluación propia y
  presupuestos de nodos, tiempo y cancelación.
- `src/ia/gestor.ts`: gestor de solicitudes con Web Worker y respaldo síncrono.
- `src/ia/ia.worker.ts`: punto de entrada del Worker.
- `src/ia/benchmark.ts`: batería fija de mediciones.

## Algoritmo

`buscarJugada(position, nivel, opciones)` obtiene primero las jugadas legales con
`legalMoves`. Si no hay ninguna, devuelve `null`. Después aplica:

1. Ordenación de jugadas en cada nodo: esquinas primero, control de bordes,
   incremento de fichas estables, menor movilidad rival y penalización de
   casillas X y C cuando la esquina correspondiente está vacía.
2. Profundización iterativa desde profundidad 1 hasta la profundidad máxima del
   nivel, conservando el mejor resultado de la última iteración completada.
3. Negamax con poda alfa-beta y evaluación estática en las hojas.
4. Comprobación de cancelación, presupuesto de nodos y tiempo máximo durante la
   búsqueda. Si el presupuesto se agota en profundidad 1 se devuelve la mejor
   jugada legal encontrada hasta ese momento.
5. En niveles con `probabilidadAzar > 0`, tras la búsqueda se puede sustituir la
   jugada elegida por otra legal uniforme, usando la función `azar` inyectada.

El reloj (`ahora`), el generador de azar (`azar`) y la cancelación (`cancelar`)
son inyectables mediante `OpcionesBusqueda`. Con las mismas funciones inyectadas
y la misma posición, el resultado es determinista.

## Evaluación

La evaluación es propia de Firenze y se calcula desde el punto de vista del
turno:

- Esquinas: +120 por esquina propia.
- Estabilidad: +14 por pieza estable, contando esquinas y cadenas de borde
  conectadas a una esquina propia.
- Movilidad: +10 por la diferencia entre jugadas legales propias y rivales.
- Control de bordes: +6 por casilla de borde no esquina.
- Paridad: +3 si el número de casillas vacías es impar, -3 si es par.
- Casillas peligrosas: -28 en X y -10 en C propias cuando la esquina asociada
  está vacía; el signo se invierte si la ficha es rival.
- Diferencia de fichas: peso 1 en medio juego, 4 con 24 o menos casillas vacías
  y 18 con 12 o menos.
- Final: si la posición ha terminado, la diferencia de fichas se multiplica por
  10000.

La estabilidad es una aproximación de borde, no un cálculo completo de todas
las piezas estables del tablero.

## Niveles

| id | Nombre | Profundidad máxima | Presupuesto de nodos | Tiempo máximo | Probabilidad de azar |
| --- | --- | ---: | ---: | ---: | ---: |
| `principiante` | Principiante | 1 | 60 | 40 ms | 0,60 |
| `facil` | Fácil | 2 | 250 | 80 ms | 0,35 |
| `normal` | Normal | 3 | 1200 | 180 ms | 0,10 |
| `dificil` | Difícil | 4 | 4500 | 400 ms | 0 |
| `experto` | Experto | 5 | 12000 | 900 ms | 0 |

El nivel predeterminado es `normal`. `esNivelIa` valida cadenas en tiempo de
ejecución y `nivelIa` devuelve la configuración correspondiente.

## Garantías

- Toda jugada devuelta pertenece a `legalMoves(position)`.
- Si no hay jugada legal o la posición ha terminado, `buscarJugada` devuelve
  `null`.
- La posición de entrada no se muta.
- Los presupuestos de nodos y tiempo se respetan sin dejar la partida bloqueada;
  al agotarse queda una jugada legal de respaldo si existe.
- Con `cancelar()` activo se devuelve la mejor jugada encontrada hasta el
  momento, o `null` si no hay ninguna, con motivo `cancelada`.
- El gestor usa `Worker` si el entorno lo ofrece y cae a `buscarJugada` síncrono
  si no existe o si la creación del Worker falla.
- Si llega una nueva solicitud o se cancela mientras hay una pendiente, la
  respuesta antigua se descarta por identificador y no altera la nueva partida.
  Cancelar termina el Worker activo y la siguiente solicitud crea otro.
- El Worker no usa Vue ni DOM más allá de `self` y `postMessage`.

## Pruebas y benchmark

Desde la raíz del proyecto:

```sh
npm test
npm run typecheck
npm run build
npm run ia:benchmark
```

`npm test` ejecuta, entre otras, `src/ia/ia.test.ts` con `node:test` y
`node:assert/strict`, sin navegador ni esperas artificiales. El benchmark usa
cuatro posiciones fijas (inicial, apertura, medio y final), un generador de azar
determinista y el reloj real para medir tiempos.

## Resultados medidos en esta máquina

Medición con Node v26.13.1. Los tiempos varían según la carga de la máquina; el
resto de columnas es reproducible con las semillas fijas del benchmark.

```text
Posición      Nivel         Jugada      Nodos     Prof.           ms  Puntuación
inicial       principiante  c4              4         1          1.3  0
inicial       facil         d3             14         2          1.8  -13
inicial       normal        d3             70         3          8.4  30
inicial       dificil       d3            208         4         26.7  -13
inicial       experto       d3            668         5         78.7  22
apertura      principiante  d7              7         1          1.1  -36
apertura      facil         f3             47         2          5.3  -39
apertura      normal        d7            139         3         20.1  -18
apertura      dificil       c7            406         4         57.8  -45
apertura      experto       c7           1423         5        182.8  -10
medio         principiante  g4             10         1          1.0  -156
medio         facil         b8             34         2          4.0  -201
medio         normal        b8            159         3         14.6  -196
medio         dificil       g3            560         4         84.1  -205
medio         experto       g3           2068         5        259.0  -196
final         principiante  h4              4         1          0.2  -262
final         facil         h4             21         2          1.6  -325
final         normal        b8             75         3          7.1  -318
final         dificil       b8            330         4         28.4  -361
final         experto       b8            871         5         82.7  -340
```

## Límites

- Comprobación pendiente: el Web Worker real (`src/ia/ia.worker.ts`) no se ha
  probado en un navegador. Las pruebas usan un doble de `Worker` y el respaldo
  síncrono; queda pendiente verificar su ejecución real dentro de Vite en
  navegador cuando la interfaz lo integre (`fz-14`).
- El nivel `experto` no es invencible: usa una heurística y una profundidad
  acotada, sin libro de aperturas ni resolutor exacto de finales.
- Las mediciones de tiempo y profundidad no demuestran superioridad estadística
  frente a otros niveles, jugadores o implementaciones.
- La evaluación de estabilidad solo aproxima las piezas estables conectadas a
  esquinas y bordes.
- El azar de los niveles bajos puede producir jugadas peores que la mejor
  calculada; su reproducibilidad depende de inyectar la misma función `azar`.
- El respaldo sin Worker es síncrono y puede bloquear el hilo que lo invoca
  durante el presupuesto de búsqueda.
- El benchmark usa reloj real; en una máquina muy cargada un corte por tiempo
  podría reducir la profundidad observada respecto a la tabla.
