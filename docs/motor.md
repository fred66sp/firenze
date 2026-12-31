# Contrato del motor de Reversi

El módulo `src/motor/reversi.ts` implementa el motor puro de Reversi 8×8 de
Firenze. Es la única fuente de legalidad, transición, final y resultado; las
reglas normativas están en [`rules.md`](rules.md) y este documento describe el
contrato de la implementación sin sustituirlas.

## Coordenadas e índice

- Tablero de 8×8 con columnas `a`–`h` de izquierda a derecha y filas `1`–`8`
  de arriba abajo.
- Las casillas se nombran como `columna + fila`, por ejemplo `a1` o `h8`.
- El tablero es una lista plana de 64 celdas en orden `a1..h1, a2..h2, …,
  a8..h8`. El índice es `fila * 8 + columna`, con fila y columna base cero.
- `parseSquare` acepta únicamente nombres válidos de dos caracteres en
  minúscula y devuelve el índice o `null`. `squareName` hace la conversión
  inversa y devuelve `null` fuera de rango.

## Tipos

- `Color`: `'black' | 'white'`.
- `Cell`: `Color | null`.
- `Board`: lista de solo lectura de 64 celdas.
- `Square`: nombre de casilla.
- `Position`: `{ board, turn, over }`, congelada en tiempo de ejecución.
- `MoveFailureReason`: `'invalid-move' | 'occupied' | 'not-legal' | 'game-over'`.
- `AppliedMove`: resultado correcto de `applyMove` con `ok: true`, `position`,
  `placed`, `color`, `flips` y `passed`.
- `MoveOutcome`: unión de `AppliedMove` y el fallo
  `{ ok: false, reason, position }`.
- `PlayOutcome`: `{ ok: true, position }` o
  `{ ok: false, reason, position }`.
- `Score`: `{ black, white, winner }`, donde `winner` es `'black'`,
  `'white'` o `'draw'`.

## Funciones exportadas

- `parseSquare(input)`: convierte un nombre de casilla en índice o `null`.
- `squareName(index)`: convierte un índice en nombre de casilla o `null`.
- `createPosition(board, turn)`: valida longitud, celdas y color de turno, y
  devuelve una posición congelada con `over` calculado.
- `initialPosition()`: posición inicial de `rules.md` con turno de negras.
- `legalMovesFor(board, color)`: casillas legales del color sobre un tablero,
  en orden estable de índice ascendente.
- `legalMoves(position)`: casillas legales del turno; lista vacía si la
  posición ha terminado.
- `applyMove(position, move)`: transición detallada de una jugada.
- `play(position, move)`: transición reducida que conserva exactamente el
  contrato `PlayOutcome` y delega en `applyMove`.
- `score(position)`: recuento de fichas ocupadas y ganador o empate.

## `applyMove`

En éxito devuelve:

- `ok: true`.
- `position`: posición nueva y congelada.
- `placed`: casilla donde se colocó la ficha.
- `color`: color que colocó la ficha, igual al turno de la posición de entrada.
- `flips`: casillas volteadas en orden estable: recorrido de las ocho
  direcciones del motor, sin duplicados por dirección.
- `passed`: color rival forzado a pasar por no tener jugada legal tras el
  movimiento, o `null` si no hubo pase. En posición terminal es `null`.

En fallo devuelve `{ ok: false, reason, position }` con la posición original
sin mutar y uno de estos motivos, comprobados en este orden:

1. `game-over`: la posición de entrada ya ha terminado.
2. `invalid-move`: el nombre de casilla no es válido.
3. `occupied`: la casilla ya está ocupada.
4. `not-legal`: la casilla está vacía pero no voltea ninguna ficha rival.

## Semántica de pase y final

- Tras una jugada legal, si el rival tiene alguna jugada legal, el turno pasa
  al rival y `passed` es `null`.
- Si el rival no tiene jugada legal pero el color que jugó sí tiene alguna, el
  rival pasa automáticamente: el turno sigue siendo del color que jugó y
  `passed` es el color rival.
- Si ninguno de los dos tiene jugada legal, la posición termina con `over:
  true`, el turno se conserva en el color que jugó y `passed` es `null`. Las
  casillas vacías no puntúan y `score` deriva el resultado.
- No se permite pasar cuando existe una jugada legal ni jugar tras el final.

## Invariantes

- **Pureza**: las funciones no leen ni escriben estado externo y no tienen
  efectos laterales.
- **Inmutabilidad**: la entrada nunca se muta; `Position`, su tablero y la
  lista de volteos devueltos están congelados.
- **Determinismo**: la misma posición y la misma jugada producen siempre el
  mismo resultado, con orden estable de casillas legales y de volteos.
- **Sin dependencias de navegador**: el módulo es TypeScript estándar sin DOM,
  reloj, azar ni red, y se ejecuta en Node y en el navegador.
- **Legalidad como única fuente**: todo consumidor debe obtener jugadas legales,
  transiciones, final y resultado del motor; no replica reglas propias.
- **Compatibilidad de `play`**: devuelve únicamente `{ ok: true, position }` o
  `{ ok: false, reason, position }`, sin propiedades adicionales, y coincide
  con `applyMove` en tablero, turno y final.

## Relación con las reglas

`docs/rules.md` es la fuente normativa. El motor implementa esa especificación
en `src/motor/reversi.ts`, y este documento describe su contrato de interfaz.
Ante cualquier discrepancia entre documentos, prevalece `rules.md`.

## Cobertura de pruebas

Las pruebas del motor viven en `src/motor/reversi.test.ts` y se ejecutan sin
navegador con:

```sh
npm test
```

Cubren la posición inicial y jugadas legales, las ocho direcciones, líneas
interrumpidas por huecos o bordes, casillas ocupadas, entradas mal formadas,
pase forzado, final con huecos, empate, determinismo, no mutación y la
coherencia entre `applyMove` y `play`, incluidos los cuatro motivos de fallo.
