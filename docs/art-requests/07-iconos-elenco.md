# Solicitud de arte 07 — Iconos del elenco

Referencia aprobada de dirección artística:
`docs/Firenze_ Reversi en la Florencia renacentista.png`.

**Objetivo del lote**: completar la iconografía ilustrada de FIRENZE con los dos
iconos propios del elenco que el boceto aprobado muestra en los paneles de
protagonistas: el busto para las personalidades y las espadas cruzadas para los
adversarios. Es el séptimo paquete de arte definitivo que se solicita a ChatGPT
y completa el «Lote 5 — Iconografía» de [`DESIGN.md`](../DESIGN.md) §8, cuyo
lote 04 excluyó las figuras humanas y no incluyó las espadas.

**Número exacto de imágenes solicitadas**: 2 (dos).

Los dos iconos miden **256 × 256 px**, son **PNG con transparencia real** y
comparten **el mismo estilo, paleta y margen de seguridad que los 33 iconos del
lote 04** (sin medallón, trazo de grabado y color contenido). Se leerán en la
interfaz a **24–32 px** sobre los paneles oscuros del elenco (verde inglés para
las personalidades y burdeos para los adversarios), y también en fondos claros,
por lo que la silueta debe reconocerse sin depender del color.

| Archivo | Grupo | Uso | Dimensiones objetivo | Fondo |
|---|---|---|---|---|
| `icono-personaje.png` | Elenco | Botón «Elegir personalidad» y cabecera del panel de personalidades (portada y Configuración) | 256 × 256 px | Transparente real |
| `icono-adversario.png` | Elenco | Botón «Elegir adversario» y cabecera del panel de adversarios (portada y Configuración) | 256 × 256 px | Transparente real |

- `icono-personaje.png`: **busto** de un personaje renacentista con birrete,
  visto de tres cuartos, en el mismo tratamiento de oro envejecido y esmalte
  que el resto de los iconos; se lee como «personaje/personalidad» a tamaño de
  botón.
- `icono-adversario.png`: **dos espadas cruzadas** renacentistas (con guarda y
  empuñadura reconocibles), en el mismo tratamiento; se lee como «adversario» a
  tamaño de botón y contrasta en silueta con el busto.

---

## Prompt para ChatGPT (copiar tal cual)

```text
Objetivo del lote: crear dos iconos más para FIRENZE — El arte de la estrategia, los propios del elenco de personalidades y adversarios: un busto de personaje y dos espadas cruzadas, con el mismo estilo que los 33 iconos ya entregados.

Número exacto de imágenes solicitadas: 2 (dos) imágenes.

Nombres exactos de los archivos:
1. icono-personaje.png
2. icono-adversario.png

Uso concreto en la interfaz:
- icono-personaje.png: botón «Elegir personalidad» y cabecera del panel de personalidades («Elige tu personalidad») en la portada y en Configuración.
- icono-adversario.png: botón «Elegir adversario» y cabecera del panel de adversarios («Desafía a tus adversarios») en la portada y en Configuración.
- Los dos botones se muestran sobre un panel oscuro verde inglés (personalidades) o burdeos (adversarios), junto a su etiqueta en texto, que nunca sustituyen.

Dimensiones y formato:
- Los 2 archivos miden 256 × 256 px (1:1), PNG con transparencia real y canal alfa limpio, sin halo ni cuadro blanco.
- Margen de seguridad homogéneo entre los dos y coherente con los 33 iconos del lote 04: el dibujo deja aproximadamente el mismo margen en los cuatro lados.
- Sin medallón ni marco, como los iconos del lote 04.
- Estas son las dimensiones objetivo de integración. Si entregas mayor resolución o una proporción ligeramente distinta, conserva la composición; se tratará al integrar.

Diseño de cada icono:
- icono-personaje.png: busto de un personaje renacentista con birrete, visto de tres cuartos, con hombros y cabeza, sin cuerpo entero; se debe leer como «personaje o personalidad» a 24–32 px.
- icono-adversario.png: dos espadas cruzadas en aspa, con hoja, guarda y empuñadura reconocibles; se debe leer como «adversario» a 24–32 px.
- Las dos siluetas deben ser claramente distintas entre sí a 24–32 px y legibles tanto sobre fondo oscuro (verde inglés oscuro y burdeos oscuro) como sobre fondo claro (#F4EAD8 y #16110E).
- Trazo de grabado y color contenido, con el oro envejecido y los esmaltes de la paleta, coherentes con los 33 iconos del lote 04 y con el boceto aprobado.

Estilo artístico y materiales:
Pintura renacentista italiana del siglo XV combinada con ilustración editorial de alta calidad: temple, gouache, tinta sepia y veladuras sobre textura de pergamino. Materiales: mármol, madera noble (nogal), cuero, manuscritos iluminados y ornamentos dorados. Paleta aprobada: burdeos florentino, azul ultramar, oro envejecido, marfil y nogal. Sin fotografía, sin render 3D y sin estética de Roma imperial.

Referencias adjuntas:
Adjunta el boceto aprobado (docs/Firenze_ Reversi en la Florencia renacentista.png) como referencia principal de estilo y de los dos iconos de los botones «Elegir personaje» y «Elegir adversario», y los 33 iconos ya entregados del lote 04 de Firenze como referencia obligatoria de trazo, grosor, paleta y margen de seguridad.

Prohibiciones:
- Sin texto legible, letras ni números en los iconos.
- Sin marcas de agua ni firmas.
- Sin medallón, marco de hoja, bordes rectangulares artificiales ni recuadro opaco: van con transparencia real.
- Sin personajes reales ni famosos: el busto es una figura genérica de época, sin rasgos reconocibles de personas reales.
- Sin escenas con más de un personaje: en icono-personaje.png solo hay un busto; en icono-adversario.png solo las dos espadas.
- No mezclar estilos dentro del lote ni respecto a los 33 iconos del lote 04: un único grosor de trazo, un único tratamiento de color y un único margen.
- No sustituir ni alterar piezas ya aprobadas sin autorización de Alfredo.

Criterios de aceptación:
- Se reciben exactamente los 2 archivos con los nombres indicados: icono-personaje.png e icono-adversario.png.
- Los dos miden 256 × 256 px, son PNG con transparencia real y margen de seguridad homogéneo, coherente con los 33 iconos del lote 04.
- icono-personaje.png muestra un busto de personaje renacentista con birrete, sin cuerpo entero; icono-adversario.png muestra dos espadas cruzadas.
- Las dos siluetas se distinguen entre sí y se reconocen a 24–32 px, y se leen sobre los paneles oscuros verde inglés y burdeos y sobre fondos claro y oscuro de la interfaz.
- Comparten estilo, paleta, materiales y grosor de trazo con los 33 iconos del lote 04 y con el boceto aprobado.
- Ninguna imagen contiene texto legible, números, marcas de agua, firmas, personajes reales ni escenas con más de un personaje.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

Formato de entrega:
PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP llamado firenze-arte-lote-07-iconos-elenco.zip. La optimización a los formatos servidos se hará después, conservando estos PNG originales en docs/art/originals/.
```

## Criterios de aceptación

- Existen exactamente los 2 archivos con los nombres de la tabla.
- Ambos miden 256 × 256 px, son PNG con transparencia real y conservan un margen
  de seguridad homogéneo y coherente con los 33 iconos del lote 04.
- `icono-personaje.png` muestra un busto de personaje renacentista con birrete y
  `icono-adversario.png` muestra dos espadas cruzadas; ambos se leen a 24–32 px
  sobre los paneles verde inglés y burdeos y sobre fondos claro y oscuro.
- Comparten estilo, paleta, materiales y grosor de trazo con el lote 04 y con el
  boceto aprobado.
- No hay texto legible, números, marcas de agua, firmas, personajes reales ni
  escenas con más de un personaje.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

## Formato de entrega

PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP
llamado `firenze-arte-lote-07-iconos-elenco.zip`. La optimización a los formatos
servidos se hará después, conservando estos PNG originales en
`docs/art/originals/`.
