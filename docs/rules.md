# Reglas de Reversi para la PoC de Firenze

**Estado: aprobado por Alfredo el 30 de diciembre de 2026.** Esta especificación define la única modalidad de la PoC. El hito del framework fija el resto de su alcance.

## Posición inicial

El tablero tiene ocho columnas (`a`–`h`, de izquierda a derecha) y ocho filas (`1`–`8`, de arriba abajo). Las fichas negras ocupan `e4` y `d5`; las blancas, `d4` y `e5`. Las demás casillas están vacías. Empiezan las negras.

## Colocación y volteo

En su turno, un bando coloca una ficha de su color en una casilla vacía. La colocación es legal si, en al menos una de las ocho direcciones, desde esa casilla hay una o más fichas rivales contiguas seguidas de una ficha propia. Una casilla vacía o el borde interrumpen la línea. Una ficha propia inmediatamente adyacente no encierra fichas en esa dirección.

La jugada voltea todas las fichas encerradas en todas las direcciones válidas. Calcula las líneas sobre la posición anterior al volteo. Una jugada ilegal no altera el tablero ni el turno.

## Turno, pase y final

Tras una jugada legal, si el otro bando tiene una jugada legal, le toca jugar. Si no tiene ninguna y el bando que jugó todavía tiene alguna, el otro bando pasa automáticamente. No se permite pasar cuando existe una jugada legal.

Si ninguno de los dos bandos tiene jugada legal, la partida termina, incluso con casillas vacías. Se cuenta una ficha por cada casilla ocupada del color correspondiente. Gana quien tiene más fichas; a igualdad de fichas, hay empate. Las casillas vacías no se suman al resultado. No se admiten más jugadas tras el final.

## Casos reproducibles

Las casillas no indicadas están vacías, salvo que el caso indique cómo rellenarlas. Las coordenadas de cada caso describen la posición antes de la acción.

| Caso | Posición y acción | Resultado esperado |
|---|---|---|
| Apertura | Posición inicial, turno de negras. | Solo son legales `d3`, `c4`, `f5` y `e6`. Si negras juegan `c4`, voltean `d4` y el turno pasa a blancas. |
| Ocho direcciones | Blancas en `c3 d3 e3 c4 e4 c5 d5 e5`; negras en `b2 d2 f2 b4 f4 b6 d6 f6`. Negras juegan `d4`. | Se voltean las ocho blancas. |
| Línea interrumpida por vacío | Blanca en `b1`, negra en `d1`. Negras intentan `a1`. | Ilegal: `c1` interrumpe la línea. No cambian el tablero ni el turno. |
| Línea no cerrada en el borde | Negra en `g2`, blancas en `g1 h2`. Negras intentan `f2`. | Ilegal: hacia `h2` la ficha adyacente es propia y no encierra ninguna rival; hacia `g1` la línea acaba en el borde. |
| Casilla ocupada | Posición inicial. Negras intentan `d4`. | Ilegal. No cambian el tablero ni el turno. |
| Pase forzado tras jugar | Vacías `a1` y `a8`; blancas en `b1` y `b8`; negras en el resto. Negras juegan `a1`. | Se voltea `b1`. Blancas no tienen jugadas; negras siguen y pueden jugar `a8`. |
| Final con huecos | Vacía `a1`, blanca en `c2`, negras en el resto. | Ningún bando puede jugar. Ganan negras por 62–1; `a1` no puntúa. |
| Empate | Tablero lleno, colores alternos en damero empezando por negra en `a1`. | Ningún bando puede jugar. Empate 32–32. |
