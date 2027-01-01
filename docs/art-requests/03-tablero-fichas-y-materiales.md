# Solicitud de arte 03 — Tablero, fichas, marcos, barras, materiales y texturas

Referencia aprobada de dirección artística:
`docs/Firenze_ Reversi en la Florencia renacentista.png`.

**Objetivo del lote**: crear las piezas materiales del juego —mesa o marco del
tablero 8×8, fichas clara y oscura, barras ornamentales de turno y marcador,
texturas de material y fondo editorial de manuscrito iluminado— para integrar
el tablero, las fichas y los paneles de lectura en FIRENZE. Es el tercer lote
de arte definitivo de Firenze.

**Número exacto de imágenes solicitadas**: 9 (nueve).

| Archivo | Uso | Dimensiones objetivo | Fondo |
|---|---|---|---|
| `marco-tablero.png` | Mesa o marco del tablero 8×8 de Reversi: borde con baño de oro envejecido, nogal y talla; centro despejado para las 64 casillas, sin coordenadas ni texto | 1600 × 1600 px | Transparente real |
| `ficha-clara.png` | Ficha clara de marfil pulida, con brillo suave y aro interior grabado; sin texto ni letra; duelo y muestras de configuración | 512 × 512 px | Transparente real |
| `ficha-oscura.png` | Ficha oscura de nogal muy oscuro, con lirio estilizado central como marca interior; distinguible de la clara por forma, marca y color | 512 × 512 px | Transparente real |
| `barra-turno.png` | Barra o cartela ornamental de turno para la cabecera del duelo; zona central despejada para superponer texto HTML; sin texto ni números | 1200 × 240 px | Transparente real |
| `barra-marcador.png` | Barra o cartela ornamental de marcador para la cabecera del duelo; zona central despejada para superponer texto HTML; sin texto ni números | 1200 × 240 px | Transparente real |
| `textura-nogal.png` | Textura de madera de nogal, veta horizontal, sin costuras visibles, para tablero, marcos y paneles | 1024 × 1024 px | Opaco (sin alfa) |
| `textura-marmol.png` | Textura de mármol o papel pergamino claro para superficies de lectura | 1024 × 1024 px | Opaco (sin alfa) |
| `textura-cuero.png` | Textura de cuero envejecido para encuadernaciones y fichas | 512 × 512 px | Transparente real |
| `manuscrito-base.png` | Fondo editorial de manuscrito iluminado base para la Academia: pergamino, miniaturas y ornamentos dorados, sin texto legible | 1200 × 1600 px | Opaco |

Los protagonistas de la portada (personalidades y adversarios) se producirán
posteriormente como recursos independientes y **no** forman parte de este lote.

Las texturas se usarán con baja densidad y **no** sustituyen los colores de los
tokens ni reducen el contraste del texto. Las barras son ornamentales y no
llevan texto porque la interfaz superpondrá los textos en HTML. El tablero es
de Reversi 8×8 y no debe parecer otro juego.

---

## Prompt para ChatGPT (copiar tal cual)

```text
Objetivo del lote: crear las piezas materiales de FIRENZE — El arte de la estrategia — para integrar el tablero, las fichas, las barras ornamentales, las texturas de material y el fondo editorial de la Academia.

Número exacto de imágenes solicitadas: 9 (nueve) imágenes.

Nombres exactos de los archivos:
1. marco-tablero.png
2. ficha-clara.png
3. ficha-oscura.png
4. barra-turno.png
5. barra-marcador.png
6. textura-nogal.png
7. textura-marmol.png
8. textura-cuero.png
9. manuscrito-base.png

Uso concreto en la interfaz:
- marco-tablero.png: mesa o marco del tablero 8×8 de Reversi en la vista de duelo. El centro queda despejado para que la interfaz dibuje las 64 casillas; el borde es la mesa de nogal con baño de oro envejecido y talla. Sin coordenadas ni texto.
- ficha-clara.png: ficha clara de marfil pulida, con brillo suave y un aro interior grabado. Sin texto ni letra. Se usa en el tablero y en las muestras de configuración y elección de color.
- ficha-oscura.png: ficha oscura de nogal muy oscuro, con un lirio estilizado en el centro como marca interior. Es distinguible de la ficha clara por forma, marca y color, no solo por tono.
- barra-turno.png: barra o cartela ornamental de turno para la cabecera del duelo. Zona central despejada para superponer el texto de turno en HTML; sin texto ni números.
- barra-marcador.png: barra o cartela ornamental de marcador para la cabecera del duelo. Zona central despejada para superponer el recuento de fichas en HTML; sin texto ni números.
- textura-nogal.png: textura de madera de nogal, veta horizontal, sin costuras visibles, para tablero, marcos y paneles de la interfaz.
- textura-marmol.png: textura de mármol o papel pergamino claro para superficies de lectura.
- textura-cuero.png: textura de cuero envejecido para encuadernaciones y fichas.
- manuscrito-base.png: fondo editorial de manuscrito iluminado base para la Academia; pergamino, miniaturas y ornamentos dorados, sin texto legible.

Dimensiones y formato:
- marco-tablero.png: 1600 × 1600 px (1:1), PNG con transparencia real.
- ficha-clara.png: 512 × 512 px (1:1), PNG con transparencia real.
- ficha-oscura.png: 512 × 512 px (1:1), PNG con transparencia real.
- barra-turno.png y barra-marcador.png: 1200 × 240 px (5:1), PNG con transparencia real.
- textura-nogal.png: 1024 × 1024 px (1:1), PNG opaco (sin alfa).
- textura-marmol.png: 1024 × 1024 px (1:1), PNG opaco (sin alfa).
- textura-cuero.png: 512 × 512 px (1:1), PNG con transparencia real.
- manuscrito-base.png: 1200 × 1600 px (3:4), PNG opaco (sin alfa).
Estas son las dimensiones objetivo de integración. Si entregas mayor resolución o una proporción ligeramente distinta, conserva la composición; se tratará al integrar.

Fondo y transparencia:
- Transparencia real, con canal alfa limpio y sin halo ni cuadro blanco: marco-tablero.png, ficha-clara.png, ficha-oscura.png, barra-turno.png, barra-marcador.png, textura-cuero.png.
- Opacos, a sangre y sin transparencia: textura-nogal.png, textura-marmol.png, manuscrito-base.png.

Composición, encuadre y márgenes:
- marco-tablero.png: vista cenital y simétrica del marco o mesa del tablero, de proporción cuadrada. El borde rodea un centro cuadrado amplio y despejado para las 64 casillas del tablero de Reversi 8×8; nada de cuadrícula de casillas, nada de coordenadas, nada de fichas colocadas en el centro. Talla y baño de oro envejecido en las esquinas y el filete exterior, nogal macizo en el cuerpo. Sin texto.
- ficha-clara.png: ficha circular o medallón de marfil pulida vista en alzado liso, con brillo suave y un aro interior grabado; sin texto, sin número ni letra. Fondo transparente real.
- ficha-oscura.png: ficha de nogal muy oscuro con un lirio estilizado en el centro como marca interior, con silueta y relieve propios frente a la ficha clara; distinguible por forma, marca y color, no solo por el tono; sin texto, sin número ni letra. Fondo transparente real.
- barra-turno.png: barra o cartela ornamental horizontal, simétrica, con extremos y filetes en oro envejecido y cuerpo de nogal o burdeos; zona central amplia y despejada para superponer texto HTML. Sin texto, sin números, sin iconos.
- barra-marcador.png: barra o cartela ornamental horizontal, simétrica, de la misma familia que barra-turno.png pero con una composición y un adorno diferenciados; zona central despejada para superponer el marcador en HTML. Sin texto, sin números, sin iconos.
- textura-nogal.png: textura de madera de nogal con veta horizontal continua, sin costuras visibles, sin repeticiones evidentes, sin bordes ni marcos; debe poder repetirse en mosaico sin cortes. Opaca.
- textura-marmol.png: textura de mármol claro o papel pergamino con vetas suaves y grano fino, uniforme y de bajo contraste, sin texto, sin manchas que compitan con la lectura. Doble uso posible en superficies claras y oscuras; opaca.
- textura-cuero.png: textura de cuero envejecido con grano y costuras suaves, sin mojones de encuadernación ni texto; transparencia real con alfa limpio.
- manuscrito-base.png: fondo editorial de manuscrito iluminado, vertical (3:4), con pergamino envejecido, miniaturas y ornamentos dorados en los márgenes y las esquinas, y una zona central más tranquila para superponer texto HTML. Sin texto legible: las líneas son ornamentos abstractos, no letras.

Reglas críticas:
- Las texturas se usarán con baja densidad en la interfaz y NO sustituyen los colores de los tokens ni reducen el contraste del texto.
- Las barras no deben llevar texto porque la interfaz superpondrá los textos en HTML.
- El tablero es de Reversi 8×8 y no debe parecer otro juego.
- Los protagonistas de la portada se producirán posteriormente como recursos independientes; no forman parte de este lote.
- No añadir personajes, retratos, figuras humanas, manos, animales ni siluetas.

Estilo artístico y materiales:
Pintura renacentista italiana del siglo XV combinada con ilustración editorial de alta calidad: temple, gouache, tinta sepia y veladuras sobre textura de pergamino. Materiales: mármol, madera noble (nogal), cuero, manuscritos iluminados y ornamentos dorados. Paleta aprobada: burdeos florentino, azul ultramar, oro envejecido, marfil y nogal. Sin fotografía, sin render 3D y sin estética de Roma imperial.

Referencias adjuntas:
Adjunta el boceto aprobado (docs/Firenze_ Reversi en la Florencia renacentista.png) como referencia principal de estilo, paleta y materiales, y las piezas ya entregadas de los lotes 01 y 02 de Firenze (identidad y cabeceras, y escenas interiores día/noche) como referencia de coherencia.

Prohibiciones:
- Sin texto legible, letras, números ni coordenadas en ninguna pieza.
- Sin interfaz, botones, controles ni iconos.
- Sin marcas de agua ni firmas.
- Sin personajes, retratos ni figuras humanas.
- No deformar el tablero ni convertirlo en un tablero de otro juego: debe leerse como Reversi 8×8.
- No sustituir ni alterar piezas ya aprobadas sin autorización de Alfredo.

Criterios de aceptación:
- Se reciben exactamente los 9 archivos con los nombres indicados.
- Las dimensiones coinciden con las dimensiones objetivo indicadas.
- Marco, fichas y barras tienen transparencia real, sin halo ni cuadro blanco; las texturas de nogal y mármol y el manuscrito base son opacos.
- Ninguna imagen contiene texto legible, interfaz, botones, marcas de agua, firmas ni personajes.
- marco-tablero.png deja un centro cuadrado despejado para las 64 casillas y no dibuja casillas ni coordenadas.
- La ficha clara lleva un aro interior grabado y la ficha oscura un lirio estilizado; se distinguen por forma, marca y color.
- Las barras tienen zona central despejada para superponer texto HTML y no llevan texto ni números.
- Las texturas no compiten con la legibilidad y son coherentes con la paleta y los materiales aprobados.
- Todas las piezas son coherentes entre sí y con el boceto y los lotes 01 y 02.

Formato de entrega:
PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP llamado firenze-arte-lote-03-tablero-materiales.zip. La optimización a los formatos servidos se hará después, conservando estos PNG originales en docs/art/originals/.
```

## Criterios de aceptación

- Existen exactamente los 9 archivos con los nombres de la tabla.
- Las dimensiones coinciden con las dimensiones objetivo indicadas.
- `marco-tablero.png`, las dos fichas, las dos barras y `textura-cuero.png`
  tienen transparencia real sin halo; `textura-nogal.png`,
  `textura-marmol.png` y `manuscrito-base.png` son opacos.
- No hay texto legible, interfaz, botones, marcas de agua, firmas ni
  personajes en ninguna pieza.
- `marco-tablero.png` deja el centro despejado para las 64 casillas y no dibuja
  casillas ni coordenadas; se lee como tablero de Reversi 8×8.
- La ficha clara lleva un aro interior grabado y la ficha oscura un lirio estilizado; se distinguen por forma, marca y color.
- Las barras tienen zona central despejada para superponer texto HTML y no
  llevan texto ni números.
- Las texturas se integrarán con baja densidad y no sustituyen los colores de
  tokens ni reducen el contraste del texto.
- Las piezas comparten paleta y materiales con el boceto aprobado y los lotes
  01 y 02.
- Los protagonistas de la portada no aparecen en este lote.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

## Formato de entrega

PNG a la máxima calidad posible, con los nombres exactos, dentro de un único
ZIP llamado `firenze-arte-lote-03-tablero-materiales.zip`. La optimización a los
formatos servidos se hará después, conservando estos PNG originales en
`docs/art/originals/`.
