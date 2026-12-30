# Evidencia de aceptación de la PoC de Firenze

Alfredo aceptó la prueba de concepto de Firenze (`asf-1`) el 30 de diciembre de 2026. La aceptación cubre los cuatro criterios del hito, no la gráfica definitiva ni el alcance del estreno.

[Estándar de la colección aplicado](https://github.com/fred66sp/art-strategy-framework/blob/e76bec0205de03d72432a94fd103f68569ab9df0/docs/game-standard.md).

## Evidencia por criterio

| Criterio | Resultado observado | Fuente en Firenze |
|---|---|---|
| Duelo 8×8 contra la máquina | Una modalidad y un nivel. En la compilación estática se completó el duelo con teclado y ratón: 30 jugadas humanas, pase de negras tras `b2` y victoria de negras 50–14. | `fz-4`, comentario 5; [reglas](rules.md), [pruebas del motor](../src/motor/reversi.test.ts) y [del duelo](../src/duelo/duel.test.ts). |
| Reanudar sin duplicar resultado | Al recargar se conservaron el tablero y el turno. La partida continuó hasta 50–14. Dos recargas al finalizar conservaron el resultado sin añadir otro. Los datos inválidos permitieron empezar de nuevo y la versión no admitida se conservó sin afectar a otra clave. | `fz-5`, comentario 7; [pruebas de guardado](../src/duelo/save.test.ts). |
| Completar una lección | La demostración ejecutó `d3` y volteó `d4`. En el ejercicio, `a1` se rechazó y `c3` permitió reintentar sin alterar la posición. `e3` volteó `d4` y `e4` en dos direcciones. Volver al duelo no escribió en su guardado. | `fz-6`, comentario 8; [pruebas de la lección](../src/leccion/lesson.test.ts). |
| Conservar la composición en claro y oscuro | Con la misma apertura y foco en `d3`, coincidieron las posiciones y tamaños del encabezado, acceso a la lección, marcador, tablero, casilla e instrucciones a 1440 y 320 píxeles CSS. El contraste mínimo muestreado fue 9,11:1 y 10,33:1 para texto, y 5,94:1 y 8,58:1 para foco y marcadores, en claro y oscuro respectivamente. Alfredo validó la comparación. | `fz-7`, comentarios 9 y 10; [estilos de la escena](../src/web/styles.css). |

## Alcance de las comprobaciones

- `npm test` supera las suites de motor, rival, duelo, guardado y lección de la entrega aceptada. `npm run build` confirma los tipos y compila el sitio estático.
- La comprobación de interfaz se realizó sobre la compilación estática en Chromium sin ventana, con teclado, ratón, ancho móvil emulado y preferencias clara y oscura emuladas. Las comparativas proceden de las capturas de esa sesión.
- No se verificaron otros navegadores, lectores de pantalla, móviles físicos ni el uso simultáneo de varias pestañas. La escena revisada es provisional y no acredita una dirección artística para el estreno.
