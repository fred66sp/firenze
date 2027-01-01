# Solicitud de arte 05 — Ornamentos y pie

Referencia aprobada de dirección artística:
`docs/Firenze_ Reversi en la Florencia renacentista.png`.

**Objetivo del lote**: crear los ornamentos y la banda del pie de FIRENZE
—separador ornamental entre secciones y filetes, esquina ornamental de paneles
principales, filigrana central de paneles principales y banda ilustrada del pie
común con identidad y lema— con un único estilo coherente con los lotes ya
entregados. Es el quinto paquete de arte definitivo que se solicita a ChatGPT y
corresponde al «Lote 8 — Ornamentos y pie» del inventario previsto en
[`DESIGN.md`](../DESIGN.md) §8.

Los lotes 4 (elenco: personalidades y adversarios), 6 (Academia: portadas de
tratado y capitulares) y 7 (condecoraciones) siguen **bloqueados** hasta que el PO
apruebe nombres, perfiles, temario y tipos; los protagonistas de la portada
pertenecen al elenco y tampoco forman parte de este lote. Los lotes 01, 02, 03 y
04 de Firenze ya están entregados (identidad y cabeceras; escenas interiores;
tablero, fichas, barras y materiales; iconografía).

**Número exacto de imágenes solicitadas**: 4 (cuatro).

Las cuatro piezas son **PNG con transparencia real**, con canal alfa limpio y sin
halo ni cuadro blanco, y dejan una zona de recorte segura en los cuatro lados.
Solo la banda del pie lleva texto: la identidad FIRENZE, el lirio florentino y el
lema «El arte de cambiar el destino»; ningún otro texto, letra ni número aparece
en el lote. Las piezas se integran con el fondo del tema claro (#F4EAD8) y del
tema oscuro (#16110E) sin bloques opacos y se leen en ambos.

| Archivo | Grupo | Uso | Dimensiones objetivo | Fondo |
|---|---|---|---|---|
| `separador-ornamental.png` | Ornamentos | Separador ornamental entre secciones y filetes | 1200 × 120 px | Transparente real |
| `esquina-ornamental.png` | Ornamentos | Esquina ornamental de paneles principales | 240 × 240 px | Transparente real |
| `filigrana-central.png` | Ornamentos | Filigrana central de paneles principales | 640 × 72 px | Transparente real |
| `banda-pie.png` | Pie | Banda ilustrada del pie común: identidad FIRENZE, lirio y lema «El arte de cambiar el destino» | 1920 × 640 px | Transparente real |

La esquina ornamental se dibuja para una sola esquinería y debe leerse bien al
espejarla en las otras tres. El separador debe leerse sobre tema claro y sobre
tema oscuro. El pie, según `DESIGN.md` §5.8, se integra con el fondo del tema y
no incluye enlaces externos ni recursos remotos.

---

## Prompt para ChatGPT (copiar tal cual)

```text
Objetivo del lote: crear los ornamentos y la banda ilustrada del pie de FIRENZE — El arte de cambiar el destino — para las secciones, los paneles principales y el pie común de la aplicación.

Número exacto de imágenes solicitadas: 4 (cuatro) imágenes.

Nombres exactos de los archivos:
1. separador-ornamental.png
2. esquina-ornamental.png
3. filigrana-central.png
4. banda-pie.png

Uso concreto en la interfaz:
- separador-ornamental.png: separador ornamental horizontal entre secciones y filetes; marca jerarquía sin recargar. Sin texto, sin letras ni números.
- esquina-ornamental.png: esquina ornamental para los paneles principales (portada, vitrina, diálogos y tablero). Se integra en las cuatro esquinerías del panel espejando la misma pieza. Sin texto, sin letras ni números.
- filigrana-central.png: filigrana ornamental centrada para los paneles principales, como remate o cabecera de panel. Sin texto, sin letras ni números.
- banda-pie.png: banda ilustrada del pie común de la aplicación. Incluye la identidad FIRENZE con el lirio florentino, el lema «El arte de cambiar el destino» y ornamento, y ningún otro texto.

Dimensiones y formato:
- separador-ornamental.png: 1200 × 120 px, PNG con transparencia real.
- esquina-ornamental.png: 240 × 240 px, PNG con transparencia real.
- filigrana-central.png: 640 × 72 px, PNG con transparencia real.
- banda-pie.png: 1920 × 640 px, PNG con transparencia real.
- Las cuatro piezas llevan canal alfa limpio, sin halo, sin cuadro blanco y sin fondo rectangular sólido.
- Zona de recorte segura: el dibujo deja aproximadamente el mismo margen en los cuatro lados (del orden del 8 %) y ningún motivo, trazo ni letra toca el borde.
- Estas son las dimensiones objetivo de integración. Si entregas mayor resolución o una proporción ligeramente distinta, conserva la composición; se tratará al integrar.

Composición, encuadre y márgenes:
- separador-ornamental.png: pieza horizontal y simétrica, con un motivo central y dos cuarteles que se abren hacia los extremos; filete y ornamento en oro envejecido con acentos de burdeos, azul ultramar y marfil, sin bloque opaco que tape el fondo del tema. Debe leerse con el mismo contraste sobre fondo claro (#F4EAD8) y sobre fondo oscuro (#16110E): evita tonos que desaparezcan en cualquiera de los dos y apóyate en el relieve y el filo claro. Sin texto.
- esquina-ornamental.png: pieza cuadrada, dibujada como esquina superior izquierda de un panel, con el motivo y el filete naciendo de esa esquina y un corte limpio hacia el interior; debe leerse correctamente al espejarla horizontal y verticalmente para las otras tres esquinerías, por lo que el modelado y la luz deben ser lo más simétricos posible. Ornamento dorado fino con acentos de burdeos, azul ultramar y marfil, sin fondo opaco. Sin texto.
- filigrana-central.png: pieza horizontal y simétrica respecto al eje vertical, con un motivo central de lirio o roleo y dos ramas iguales; ornamento dorado fino con acentos de burdeos, azul ultramar y marfil, sin bloque opaco. Debe leerse sobre tema claro y sobre tema oscuro. Sin texto.
- banda-pie.png: banda ilustrada horizontal y apaisada, de gran formato, con la identidad FIRENZE (lirio florentino) y el lema «El arte de cambiar el destino» integrados con ornamento dorado y motivos de manuscrito iluminado; el fondo es transparente real y la banda se integra con el fondo del tema sin taparlo con un rectángulo opaco. La palabra FIRENZE y el lema se escriben con la misma letra del emblema aprobado: mayúsculas renacentistas, oro envejecido con relieve y contraste suficiente para leerse tanto sobre fondo claro (#F4EAD8) como sobre fondo oscuro (#16110E). El lema dice exactamente «El arte de cambiar el destino», sin faltas y sin ninguna otra palabra, letra, cifra ni número en la pieza. Sin enlaces, sin URL, sin códigos QR y sin iconos.

Reglas críticas:
- Solo banda-pie.png lleva texto: la palabra FIRENZE, el lirio florentino y el lema «El arte de cambiar el destino». separador-ornamental.png, esquina-ornamental.png y filigrana-central.png no llevan texto, letras ni números de ninguna clase.
- Todas las piezas tienen transparencia real y zona de recorte segura; ninguna lleva fondo rectangular sólido ni borde de hoja.
- La esquina debe funcionar en las cuatro esquinerías por espejo: no la dibujes como las cuatro esquinas a la vez.
- El separador y la filigrana deben leerse en tema claro y en tema oscuro sin depender de un fondo propio.
- El pie se integra con el fondo del tema y no incluye enlaces externos ni recursos remotos.
- No añadir personajes, retratos, figuras humanas, manos, animales ni siluetas.

Estilo artístico y materiales:
Pintura renacentista italiana del siglo XV combinada con ilustración editorial de alta calidad: temple, gouache, tinta sepia y veladuras sobre textura de pergamino. Materiales: mármol, madera noble (nogal), cuero, manuscritos iluminados y ornamentos dorados. Paleta aprobada: burdeos florentino, azul ultramar, oro envejecido, marfil y nogal. Trazo y ornamento coherentes con el emblema y los lotes ya entregados (identidad y cabeceras, escenas interiores día/noche, tablero, fichas, barras y materiales, iconografía). Sin fotografía, sin render 3D y sin estética de Roma imperial.

Referencias adjuntas:
Adjunta el boceto aprobado (docs/Firenze_ Reversi en la Florencia renacentista.png) como referencia principal de estilo, paleta y materiales, el emblema ya aprobado con el lirio florentino y su letra como referencia de la identidad y del lema del pie, y las piezas ya entregadas de los lotes 01, 02, 03 y 04 de Firenze (identidad y cabeceras, escenas interiores día/noche, tablero, fichas, barras y materiales, e iconografía) como referencia de coherencia de trazo y ornamento.

Prohibiciones:
- Sin texto legible, letras, números, coordenadas ni inscripciones en separador-ornamental.png, esquina-ornamental.png y filigrana-central.png.
- En banda-pie.png, sin ningún otro texto que FIRENZE y «El arte de cambiar el destino».
- Sin marcas de agua ni firmas.
- Sin personajes, retratos, figuras humanas, manos, animales ni siluetas humanas.
- Sin interfaz, botones, controles, iconos, enlaces, URL ni códigos QR.
- Sin marco de hoja, sin bordes rectangulares artificiales ni recuadro opaco: las piezas van con transparencia real.
- No mezclar estilos dentro del lote: un único tratamiento de ornamento, un único grosor de filete y un único acabado del oro.
- No sustituir ni alterar piezas ya aprobadas sin autorización de Alfredo.

Criterios de aceptación:
- Se reciben exactamente los 4 archivos con los nombres indicados.
- Las dimensiones coinciden con las dimensiones objetivo indicadas: separador-ornamental.png 1200 × 120 px, esquina-ornamental.png 240 × 240 px, filigrana-central.png 640 × 72 px y banda-pie.png 1920 × 640 px.
- Las cuatro piezas son PNG con transparencia real, sin halo ni cuadro blanco, y conservan una zona de recorte segura homogénea.
- Solo banda-pie.png contiene texto: FIRENZE, el lirio florentino y el lema exacto «El arte de cambiar el destino», con la letra del emblema aprobado; el resto de piezas no contiene texto, letras ni números.
- separador-ornamental.png y filigrana-central.png se leen en tema claro y en tema oscuro sin bloque opaco.
- esquina-ornamental.png se lee correctamente en las cuatro esquinerías al espejarla.
- banda-pie.png se integra con el fondo del tema y se lee en tema claro y en tema oscuro, sin enlaces externos ni recursos remotos.
- Las cuatro piezas comparten paleta y materiales con el boceto aprobado y los lotes 01, 02, 03 y 04.
- Ninguna imagen contiene personajes, marcas de agua, firmas, interfaz, botones ni iconos.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

Formato de entrega:
PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP llamado firenze-arte-lote-05-ornamentos-y-pie.zip. La optimización a los formatos servidos se hará después, conservando estos PNG originales en docs/art/originals/.
```

## Criterios de aceptación

- Existen exactamente los 4 archivos con los nombres de la tabla, en los dos grupos
  indicados.
- Las dimensiones coinciden con las dimensiones objetivo indicadas:
  `separador-ornamental.png` 1200 × 120 px, `esquina-ornamental.png` 240 × 240 px,
  `filigrana-central.png` 640 × 72 px y `banda-pie.png` 1920 × 640 px.
- Las cuatro piezas son PNG con transparencia real, sin halo ni cuadro blanco, y
  conservan una zona de recorte segura homogénea.
- Solo `banda-pie.png` contiene texto: la identidad FIRENZE con el lirio
  florentino y el lema exacto «El arte de cambiar el destino» con la letra del
  emblema aprobado; `separador-ornamental.png`, `esquina-ornamental.png` y
  `filigrana-central.png` no contienen texto, letras ni números.
- `separador-ornamental.png` y `filigrana-central.png` se leen en tema claro y en
  tema oscuro sin bloque opaco.
- `esquina-ornamental.png` se lee correctamente en las cuatro esquinerías al
  espejarla.
- `banda-pie.png` se integra con el fondo del tema y se lee en tema claro y en
  tema oscuro, sin enlaces externos ni recursos remotos.
- Las cuatro piezas comparten paleta y materiales con el boceto aprobado y los
  lotes 01, 02, 03 y 04.
- No hay personajes, marcas de agua, firmas, interfaz, botones ni iconos.
- Los protagonistas de la portada y el elenco no aparecen en este lote.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

## Formato de entrega

PNG a la máxima calidad posible, con los nombres exactos, dentro de un único
ZIP llamado `firenze-arte-lote-05-ornamentos-y-pie.zip`. La optimización a los
formatos servidos se hará después, conservando estos PNG originales en
`docs/art/originals/`.
