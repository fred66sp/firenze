# Condecoraciones

Propuesta de los ocho tipos de condecoración, aprobada por Alfredo (PO) el 1 de
enero de 2027, manteniendo los identificadores actuales. Los ocho tipos son compartidos por las cinco personalidades (8 ×
5 = 40 evaluaciones) y se derivan solo del historial real de partidas
terminadas. Los identificadores y criterios son los ya implementados en
[`src/progresion/logros.ts`](../src/progresion/logros.ts) y no se modifican;
esta propuesta concreta el nombre, la descripción para la interfaz y el motivo
del emblema.

## Reglas

- Cada condecoración se desbloquea una vez por personalidad y permanece.
- La evaluación es idempotente: repetirla no duplica ni revoca condecoraciones.
- El historial se filtra por personalidad: cada personalidad evalúa solo sus
  propias partidas terminadas.
- El desbloqueo se presenta al cerrar una partida real.
- La vitrina de honores muestra el avance real y distingue las bloqueadas sin
  depender solo del color.
- Son ocho tipos de arte reutilizados por las cinco personalidades; no se
  generan cuarenta recursos gráficos.

## Los ocho tipos

| Id | Nombre propuesto | Descripción para la interfaz | Criterio objetivo | Motivo del emblema |
|---|---|---|---|---|
| `primera_victoria` | Primer lauro | Gana una partida terminada. | Alguna partida del historial de la personalidad con resultado `victoria`. | Rama de laurel dorada atada con cinta marfil. |
| `racha_tres` | Tres lauros seguidos | Encadena tres victorias consecutivas. | Tres victorias consecutivas en el historial de la personalidad ordenado por fecha; cualquier resultado distinto de victoria reinicia la racha. | Tres coronas de laurel enlazadas en diagonal ascendente. |
| `victoria_facil` | Rival domado | Gana en nivel fácil o superior. | Alguna victoria en nivel fácil o superior, es decir, en fácil, normal, difícil o experto. | Yelmo de justa con penacho verde inglés, inclinado sobre un cojín. |
| `victoria_dificil` | Cabeza fría | Gana en nivel difícil o superior. | Alguna victoria en nivel difícil o superior, es decir, en difícil o experto. | Balanza de dos platillos en oro envejecido con fiel recto. |
| `victoria_experto` | Corona del Magnífico | Gana en nivel experto. | Alguna victoria en nivel experto. | Corona ducal con lirio florentino central. |
| `victoria_sin_ayudas` | A pulso | Gana sin sugerencias, avisos ni deshaceres. | Alguna victoria con sugerencias, avisos y deshaceres a cero. | Mano enguantada que sostiene una ficha de marfil entre dos dedos. |
| `diez_partidas` | Veterano del tablero | Termina diez partidas. | Al menos diez partidas terminadas en el historial de la personalidad. | Tablero de Reversi en perspectiva con diez fichas de marfil. |
| `serie_ganada` | Serie ganada | Gana una serie al mejor de tres. | Alguna partida del historial de la personalidad con `resultadoSerie` igual a `ganada`. | Tres fichas alineadas, dos de marfil y una de nogal, unidas por una cinta. |

Los criterios de nivel «fácil o superior» y «difícil o superior» siguen el orden
del catálogo de niveles (`principiante`, `facil`, `normal`, `dificil`,
`experto`); la racha se mide en orden cronológico por fecha y la corta cualquier
resultado distinto de victoria, incluida la derrota y el empate.
