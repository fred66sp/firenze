# Capa de dominio de Firenze

La capa `src/dominio/` modela el estado puro de una partida y de una serie sin
depender de Vue, del DOM ni del navegador. Reutiliza el motor de
[`src/motor/reversi.ts`](../src/motor/reversi.ts) como única fuente de
legalidad, transición, final y resultado, y el catálogo de niveles de
[`src/ia/niveles.ts`](../src/ia/niveles.ts).

## Tipos y catálogos

`src/dominio/partida.ts` exporta:

- `MODOS_JUEGO`: `clasica`, `rapida`, `mejor_de_tres` y `entrenamiento`.
- `ModoJuego` y `esModoJuego(valor)`.
- `COLORES`: `negras`, `blancas` y `aleatorio`.
- `ColorElegido` y `esColorElegido(valor)`.
- `Resultado`: `victoria`, `derrota` o `empate`, visto desde la persona.
- `AyudasPartida`: contadores `sugerencias`, `avisos` y `deshaceres`.
- `JugadaRegistrada`: `casilla`, `color`, `flips` y `passed`.
- `OpcionesPartida`: identificador, modalidad, nivel, color, personaje y,
  opcionalmente, posición inicial y función de azar.
- `Partida`: identificador, modalidad, nivel, color humano resuelto, personaje,
  posición actual, historial, ayudas y posición base.
- `PERSONAJE_PREDETERMINADO`: identificador interno provisional `estratega`.
- `MotivoRechazo` y `ResultadoJugada` para el resultado de aplicar jugadas.

`src/dominio/serie.ts` exporta:

- `ResultadoSerie`: `ganada`, `perdida` o `empate`.
- `Serie`: nivel, victorias, derrotas, empates y ronda.

## Contrato de partida

- `resolverColorHumano(color, azar?)`: asigna negras a `black` y blancas a
  `white`; con `aleatorio` devuelve `black` si `azar()` es menor que `0,5` y
  `white` en caso contrario. Por defecto el azar es `Math.random`, por lo que
  inyectar una función determinista hace reproducible la elección.
- `crearPartida(opciones)`: valida que el identificador y el personaje no estén
  vacíos, que el modo sea un `ModoJuego`, el nivel un `NivelIa` y el color un
  `ColorElegido`. Usa `initialPosition()` si no se pasa `posicionInicial`.
  Devuelve una partida congelada con historial vacío, ayudas a cero y la
  posición inicial como `posicionBase`.
- `turnoHumano(partida)` y `turnoMaquina(partida)`: devuelven `false` si la
  posición ha terminado; en otro caso comparan el turno del motor con
  `colorHumano`.
- `aplicarJugadaHumana(partida, casilla)` y
  `aplicarJugadaMaquina(partida, casilla)`: comprueban final y turno, y delegan
  la jugada en `applyMove`. En éxito devuelven una partida nueva congelada, la
  jugada registrada y el nuevo historial. En fallo devuelven `ok: false` con
  motivo `terminada`, `turno` o el motivo del motor (`invalid-move`, `occupied`,
  `not-legal`, `game-over`), conservando la partida de entrada sin cambios.
- `partidaTerminada(partida)`: refleja `posicion.over`.
- `resultadoParaHumano(partida)`: `null` si la partida sigue; `empate` si el
  motor declara empate; `victoria` o `derrota` según el ganador y el color
  humano.
- `puntuacion(partida)`: devuelve el `Score` del motor.
- `registrarSugerencia(partida)` y `registrarAviso(partida)`: devuelven una
  partida nueva con el contador incrementado si la partida no ha terminado, sin
  cambiar tablero, turno ni historial. Si ha terminado, no incrementan nada.
- `puedeDeshacer(partida)`: `true` solo en modalidad `entrenamiento` y si existe
  alguna jugada registrada del color humano.
- `deshacerJugada(partida)`: solo en `entrenamiento`; localiza la última jugada
  del color humano, elimina esa y todas las posteriores, reconstruye la posición
  desde `posicionBase` reaplicando el historial restante con `applyMove`,
  incrementa `ayudas.deshaceres` y devuelve una partida nueva. Funciona también
  si la partida ya había terminado. Devuelve `null` si el modo no es
  `entrenamiento` o no hay jugada humana, y nunca muta la entrada.

## Contrato de serie

- `crearSerie(nivel)`: valida el nivel con `esNivelIa` y devuelve una serie
  congelada con contadores a cero y `ronda: 1`.
- `registrarResultado(serie, resultado)`: incrementa el contador correspondiente
  y la ronda. Si la serie ya ha terminado, devuelve la misma serie.
- `serieTerminada(serie)`: `true` con dos victorias, dos derrotas o tres rondas
  jugadas (`victorias + derrotas + empates >= 3`).
- `resultadoSerie(serie)`: `null` si no ha terminado; `ganada` si hay más
  victorias que derrotas, `perdida` si hay más derrotas que victorias y `empate`
  en el resto.

## Invariantes

- **Pureza**: sin Vue, DOM, red, reloj ni estado global; el azar solo entra por
  la función inyectada.
- **Inmutabilidad**: las partidas, series, historiales y ayudas devueltos están
  congelados; las entradas no se mutan.
- **Legalidad delegada**: toda transición y validación de jugada pasa por
  `applyMove` del motor; el dominio no replica reglas de Reversi.
- **Reconstrucción exacta**: deshacer reaplica el historial restante sobre
  `posicionBase`, por lo que el tablero, turno y final coinciden con el motor.
- **Contadores fieles**: las ayudas no alteran la posición ni el resultado; tras
  el final no se incrementan sugerencias ni avisos.

## Relación con el motor y la IA

El contrato del motor y su semántica de pase, final y resultado están en
[`motor.md`](motor.md); las reglas normativas siguen en [`rules.md`](rules.md).
El catálogo de niveles y su validación están en [`ia.md`](ia.md). La capa de
dominio no implementa búsqueda ni elige jugadas de la máquina: recibe la casilla
elegida por la IA y la aplica con las mismas comprobaciones que la jugada
humana.

## Pruebas

Las pruebas viven en `src/dominio/dominio.test.ts` y usan `node:test` y
`node:assert/strict`, sin navegador. Desde la raíz del proyecto:

```sh
npm test
npm run typecheck
npm run build
```

`npm test` incluye la cadena `src/dominio/*.test.ts` y cubre creación y
validación de partidas, color aleatorio determinista, turnos, jugadas legales y
rechazos sin mutación, resultados desde ambos colores, ayudas, deshacer en
entrenamiento y tras el final, serie al mejor de tres y comprobación de pureza
sin Vue ni DOM.
