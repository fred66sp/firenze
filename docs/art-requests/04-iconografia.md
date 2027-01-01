# Solicitud de arte 04 — Iconografía

Referencia aprobada de dirección artística:
`docs/Firenze_ Reversi en la Florencia renacentista.png`.

**Objetivo del lote**: crear la iconografía ilustrada de FIRENZE —navegación
principal, acciones globales y de partida, ayudas y control de partida,
modalidades y estados— con un único estilo coherente para todo el juego. Es el
cuarto paquete de arte definitivo que se solicita a ChatGPT y corresponde al
«Lote 5 — Iconografía» del inventario previsto en [`DESIGN.md`](../DESIGN.md) §8.

**Número exacto de imágenes solicitadas**: 33 (treinta y tres).

Todos los iconos miden **256 × 256 px**, son **PNG con transparencia real** y
comparten **un solo estilo** (medallón o sin medallón, pero uno solo para las
treinta y tres piezas), el mismo margen de seguridad homogéneo y la misma lectura en
tema claro y oscuro. Se leerán en la interfaz a **24–32 px**, por lo que su
forma y su silueta deben ser reconocibles sin depender solo del color. La
interfaz usará este único estilo para navegación, acciones, modalidades y
estados.

| Archivo | Grupo | Uso | Dimensiones objetivo | Fondo |
|---|---|---|---|---|
| `icono-inicio.png` | Navegación principal | Acceso a la sección Inicio | 256 × 256 px | Transparente real |
| `icono-jugar.png` | Navegación principal | Acceso a la sección Jugar | 256 × 256 px | Transparente real |
| `icono-academia.png` | Navegación principal | Acceso a la sección Academia | 256 × 256 px | Transparente real |
| `icono-progreso.png` | Navegación principal | Acceso a la sección Progreso | 256 × 256 px | Transparente real |
| `icono-configuracion.png` | Navegación principal | Acceso a la sección Configuración | 256 × 256 px | Transparente real |
| `icono-sonido-activo.png` | Acciones globales y de partida | Sonido activado en la cabecera | 256 × 256 px | Transparente real |
| `icono-sonido-silenciado.png` | Acciones globales y de partida | Sonido silenciado en la cabecera | 256 × 256 px | Transparente real |
| `icono-tema-automatico.png` | Acciones globales y de partida | Tema automático (sigue al sistema) | 256 × 256 px | Transparente real |
| `icono-tema-claro.png` | Acciones globales y de partida | Tema claro | 256 × 256 px | Transparente real |
| `icono-tema-oscuro.png` | Acciones globales y de partida | Tema oscuro | 256 × 256 px | Transparente real |
| `icono-continuar.png` | Acciones globales y de partida | Continuar una partida recuperable | 256 × 256 px | Transparente real |
| `icono-cerrar.png` | Acciones globales y de partida | Cerrar diálogos y paneles | 256 × 256 px | Transparente real |
| `icono-anterior.png` | Acciones globales y de partida | Paso o página anterior | 256 × 256 px | Transparente real |
| `icono-siguiente.png` | Acciones globales y de partida | Paso o página siguiente | 256 × 256 px | Transparente real |
| `icono-confirmar.png` | Acciones globales y de partida | Confirmar una acción o un diálogo | 256 × 256 px | Transparente real |
| `icono-sugerencia.png` | Ayudas y control de partida | Mostrar una sugerencia de jugada | 256 × 256 px | Transparente real |
| `icono-aviso.png` | Ayudas y control de partida | Mostrar un aviso de jugada | 256 × 256 px | Transparente real |
| `icono-deshacer.png` | Ayudas y control de partida | Deshacer la última jugada | 256 × 256 px | Transparente real |
| `icono-abandonar.png` | Ayudas y control de partida | Abandonar la partida en curso | 256 × 256 px | Transparente real |
| `icono-nueva-partida.png` | Ayudas y control de partida | Iniciar una nueva partida | 256 × 256 px | Transparente real |
| `icono-como-jugar.png` | Ayudas y control de partida | Abrir la ayuda breve de cómo se juega | 256 × 256 px | Transparente real |
| `icono-reiniciar.png` | Ayudas y control de partida | Reiniciar la demostración o el ejercicio de la Academia | 256 × 256 px | Transparente real |
| `icono-comprobar.png` | Ayudas y control de partida | Comprobar la solución del ejercicio | 256 × 256 px | Transparente real |
| `icono-ver-solucion.png` | Ayudas y control de partida | Mostrar la solución del ejercicio | 256 × 256 px | Transparente real |
| `icono-modalidad-clasica.png` | Modalidades | Modalidad clásica | 256 × 256 px | Transparente real |
| `icono-modalidad-rapida.png` | Modalidades | Modalidad rápida | 256 × 256 px | Transparente real |
| `icono-modalidad-mejor-de-tres.png` | Modalidades | Modalidad mejor de tres | 256 × 256 px | Transparente real |
| `icono-modalidad-entrenamiento.png` | Modalidades | Modalidad de entrenamiento | 256 × 256 px | Transparente real |
| `icono-estado-victoria.png` | Estados | Resultado de victoria | 256 × 256 px | Transparente real |
| `icono-estado-derrota.png` | Estados | Resultado de derrota | 256 × 256 px | Transparente real |
| `icono-estado-empate.png` | Estados | Resultado de empate | 256 × 256 px | Transparente real |
| `icono-estado-bloqueado.png` | Estados | Contenido o función aún no disponible | 256 × 256 px | Transparente real |
| `icono-candado.png` | Estados | Candado genérico de bloqueo | 256 × 256 px | Transparente real |

Los estados semánticos (victoria, derrota, empate, bloqueado) y las modalidades
se distinguen por **forma y símbolo**, no solo por color, y siempre conviven con
texto en la interfaz. La iconografía no sustituye al emblema, a las escenas ni
al tablero de los lotes anteriores.

---

## Prompt para ChatGPT (copiar tal cual)

```text
Objetivo del lote: crear la iconografía ilustrada de FIRENZE — El arte de la estrategia: navegación principal, acciones globales y de partida, ayudas y control de partida, modalidades y estados, con un único estilo coherente para todo el juego.

Número exacto de imágenes solicitadas: 33 (treinta y tres) imágenes.

Nombres exactos de los archivos:
Navegación principal (5):
1. icono-inicio.png
2. icono-jugar.png
3. icono-academia.png
4. icono-progreso.png
5. icono-configuracion.png

Acciones globales y de partida (10):
6. icono-sonido-activo.png
7. icono-sonido-silenciado.png
8. icono-tema-automatico.png
9. icono-tema-claro.png
10. icono-tema-oscuro.png
11. icono-continuar.png
12. icono-cerrar.png
13. icono-anterior.png
14. icono-siguiente.png
15. icono-confirmar.png

Ayudas y control de partida (9):
16. icono-sugerencia.png
17. icono-aviso.png
18. icono-deshacer.png
19. icono-abandonar.png
20. icono-nueva-partida.png
21. icono-como-jugar.png
   22. icono-reiniciar.png
   23. icono-comprobar.png
   24. icono-ver-solucion.png

Modalidades (4):
25. icono-modalidad-clasica.png
26. icono-modalidad-rapida.png
27. icono-modalidad-mejor-de-tres.png
28. icono-modalidad-entrenamiento.png

Estados (5):
29. icono-estado-victoria.png
30. icono-estado-derrota.png
31. icono-estado-empate.png
32. icono-estado-bloqueado.png
33. icono-candado.png

Uso concreto en la interfaz:
- Navegación principal: icono-inicio.png (sección Inicio), icono-jugar.png (sección Jugar), icono-academia.png (sección Academia), icono-progreso.png (sección Progreso), icono-configuracion.png (sección Configuración). La navegación principal tiene cinco secciones independientes y el estado activo se marca con texto, forma y relieve, no solo con color.
- Acciones globales y de partida: icono-sonido-activo.png y icono-sonido-silenciado.png (control de sonido en la cabecera), icono-tema-automatico.png, icono-tema-claro.png e icono-tema-oscuro.png (selector de apariencia de tres modos), icono-continuar.png (recuperar una partida guardada), icono-cerrar.png (cerrar diálogos y paneles), icono-anterior.png e icono-siguiente.png (navegación paso a paso o por páginas), icono-confirmar.png (confirmar una acción o un diálogo).
- Ayudas y control de partida: icono-sugerencia.png (sugerencia de jugada), icono-aviso.png (aviso de jugada), icono-deshacer.png (deshacer la última jugada), icono-abandonar.png (abandonar la partida en curso), icono-nueva-partida.png (iniciar una nueva partida), icono-como-jugar.png (abrir la ayuda breve de cómo se juega), icono-reiniciar.png (reiniciar demostración o ejercicio de la Academia), icono-comprobar.png (comprobar la solución del ejercicio) e icono-ver-solucion.png (mostrar la solución del ejercicio).
- Modalidades: icono-modalidad-clasica.png, icono-modalidad-rapida.png, icono-modalidad-mejor-de-tres.png, icono-modalidad-entrenamiento.png. Cada una se usa en la tarjeta y en la cabecera de su modalidad, siempre acompañada de su nombre.
- Estados: icono-estado-victoria.png, icono-estado-derrota.png, icono-estado-empate.png, icono-estado-bloqueado.png y icono-candado.png. Señalan el resultado de la partida o el bloqueo de un contenido; siempre se acompañan de texto y nunca se leen solo por el color.

Dimensiones y formato:
- Los 33 archivos miden 256 × 256 px (1:1), PNG con transparencia real y canal alfa limpio, sin halo ni cuadro blanco.
- Margen de seguridad homogéneo: el dibujo deja aproximadamente el mismo margen en los cuatro lados de todos los iconos, para que la forma y el tamaño óptico sean uniformes al colocarlos juntos en una fila de navegación o en un botón.
- Un solo estilo para las treinta y tres piezas: medallón o sin medallón, pero uno solo, decidido una vez y aplicado a todos los iconos.
- Estas son las dimensiones objetivo de integración. Si entregas mayor resolución o una proporción ligeramente distinta, conserva la composición; se tratará al integrar.

Lectura y legibilidad:
- Los iconos se mostrarán en la interfaz a 24–32 px: la forma y la silueta deben reconocerse de un vistazo a ese tamaño, sin depender solo del color.
- Cada icono debe leerse bien sobre fondo claro (#F4EAD8) y sobre fondo oscuro (#16110E), con trazo y contraste suficientes en ambos temas.
- Entre variantes de una misma familia debe haber diferencia clara de forma o símbolo: sonido activo frente a silenciado (con la marca de tachado), tema automático frente a claro y oscuro, anterior frente a siguiente, victoria frente a derrota frente a empate, bloqueado frente a candado.
- La modalidad clásica, rápida, mejor de tres y entrenamiento se diferencian por su emblema o motivo propio, no solo por el color: por ejemplo, tablero o reloj de arena, reloj o rayo, tres marcas o trofeos, y yunque o figura de práctica, sin texto ni números.

Estilo artístico y materiales:
Pintura renacentista italiana del siglo XV combinada con ilustración editorial de alta calidad: temple, gouache, tinta sepia y veladuras sobre textura de pergamino. Materiales: mármol, madera noble (nogal), cuero, manuscritos iluminados y ornamentos dorados. Paleta aprobada: burdeos florentino, azul ultramar, oro envejecido, marfil y nogal. Trazo y ornamento coherentes con el emblema y los lotes ya entregados (identidad y cabeceras, escenas interiores día/noche, tablero y materiales). Sin fotografía, sin render 3D y sin estética de Roma imperial.

Referencias adjuntas:
Adjunta el boceto aprobado (docs/Firenze_ Reversi en la Florencia renacentista.png) como referencia principal de estilo, paleta y materiales, y las piezas ya entregadas de los lotes 01, 02 y 03 de Firenze (identidad y cabeceras, escenas interiores día/noche, tablero, fichas, marcos y materiales) como referencia de coherencia de trazo y ornamento.

Prohibiciones:
- Sin texto legible, letras ni números en los iconos (incluidas cifras de puntuación, coordenadas o etiquetas).
- Sin marcas de agua ni firmas.
- Sin personajes, retratos, figuras humanas, manos, animales ni siluetas humanas.
- Sin marco de hoja, sin bordes rectangulares artificiales ni recuadro opaco: las piezas van con transparencia real.
- No mezclar estilos dentro del lote: un único tratamiento de medallón o sin medallón, un único grosor de trazo y un único margen de seguridad.
- No sustituir ni alterar piezas ya aprobadas sin autorización de Alfredo.

Criterios de aceptación:
- Se reciben exactamente los 33 archivos con los nombres indicados.
- Todos miden 256 × 256 px, son PNG con transparencia real y margen de seguridad homogéneo.
- Las treinta y tres piezas comparten un solo estilo, paleta y materiales, coherentes con el boceto aprobado y los lotes 01, 02 y 03.
- Cada icono se reconoce a 24–32 px por su forma y su silueta, y se lee en tema claro y en tema oscuro.
- Las variantes de una misma familia se distinguen por forma o símbolo además del color.
- Ninguna imagen contiene texto legible, números, marcas de agua, firmas ni personajes.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

Formato de entrega:
PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP llamado firenze-arte-lote-04-iconografia.zip. La optimización a los formatos servidos se hará después, conservando estos PNG originales en docs/art/originals/.
```

## Criterios de aceptación

- Existen exactamente los 33 archivos con los nombres de la tabla, en los cinco
  grupos indicados.
- Todos miden 256 × 256 px, son PNG con transparencia real, sin halo ni cuadro
  blanco, y conservan un margen de seguridad homogéneo.
- Las treinta y tres piezas comparten un único estilo (medallón o sin medallón, uno
  solo), paleta y materiales coherentes con el boceto aprobado y los lotes 01,
  02 y 03.
- Cada icono se lee a 24–32 px y es legible en tema claro y en tema oscuro.
- Las familias de variantes (sonido, tema, anterior/siguiente, modalidades,
  estados) se distinguen por forma o símbolo, no solo por color.
- No hay texto legible, números, marcas de agua, firmas ni personajes.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

## Formato de entrega

PNG a la máxima calidad posible, con los nombres exactos, dentro de un único
ZIP llamado `firenze-arte-lote-04-iconografia.zip`. La optimización a los
formatos servidos se hará después, conservando estos PNG originales en
`docs/art/originals/`.
