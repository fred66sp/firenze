# Solicitud de arte 01 — Identidad y cabeceras

Referencia de la tarea de Firenze: **fz-13** (épica **fz-8**).
Referencia aprobada de dirección artística: `docs/Firenze_ Reversi en la Florencia renacentista.png`.

**Objetivo del lote**: crear la identidad gráfica básica de FIRENZE y los cinco paisajes exteriores de cabecera del juego. Es el primer lote de arte definitivo de Firenze.

**Número exacto de imágenes solicitadas**: 7 (siete).

| Archivo | Uso | Dimensiones objetivo | Fondo |
|---|---|---|---|
| `emblema-firenze.png` | Emblema principal en cabecera, portada y pie | 1600 × 640 px | Transparente real |
| `favicon-firenze.png` | Pestaña del navegador e icono de la aplicación PWA | 512 × 512 px | Transparente real |
| `cabecera-01-arno.png` | Cabecera rotativa: Florencia desde el Arno al amanecer | 1920 × 640 px | Opaco |
| `cabecera-02-duomo.png` | Cabecera rotativa: cúpula de Santa María del Fiore y tejados a mediodía | 1920 × 640 px | Opaco |
| `cabecera-03-palazzo.png` | Cabecera rotativa: Palazzo della Signoria y plaza al atardecer | 1920 × 640 px | Opaco |
| `cabecera-04-jardin.png` | Cabecera rotativa: jardines y villa toscana entre cipreses y olivos | 1920 × 640 px | Opaco |
| `cabecera-05-colinas.png` | Cabecera rotativa: vista panorámica de Florencia desde las colinas de Fiesole | 1920 × 640 px | Opaco |

La cartela ornamental independiente **no se solicita** en este lote: el emblema principal asume esa función. El estudio humanista interior queda reservado para una futura escena ambiental.

---

## Prompt para ChatGPT (copiar tal cual)

```text
Referencia de la tarea de Firenze: fz-13 (épica fz-8) — Identidad visual de Firenze.

Objetivo del lote: crear la identidad gráfica básica de FIRENZE y los cinco paisajes exteriores de cabecera del juego.

Número exacto de imágenes solicitadas: 7 (siete) imágenes.

Nombres previstos de los archivos:
1. emblema-firenze.png
2. favicon-firenze.png
3. cabecera-01-arno.png
4. cabecera-02-duomo.png
5. cabecera-03-palazzo.png
6. cabecera-04-jardin.png
7. cabecera-05-colinas.png

Uso concreto en la interfaz:
- emblema-firenze.png: emblema principal de FIRENZE en la cabecera, la portada y el pie.
- favicon-firenze.png: icono de la pestaña del navegador y de la aplicación PWA.
- cabecera-01 a cabecera-05: cinco paisajes panorámicos exteriores que rotan al azar en la cabecera de Firenze; sobre ellos se superponen el emblema y la navegación.

Dimensiones y proporciones:
- emblema-firenze.png: 1600 × 640 px (proporción 2,5:1), con margen de seguridad del 8 %.
- favicon-firenze.png: 512 × 512 px (1:1); debe seguir siendo reconocible al reducirse a 16 × 16 px.
- cabecera-01 a cabecera-05: 1920 × 640 px (proporción 3:1), encuadre horizontal panorámico.
Estas son las dimensiones objetivo de integración. Si entregas mayor resolución o una proporción ligeramente distinta, conserva la composición; se tratará al integrar.

Fondo transparente:
- emblema-firenze.png y favicon-firenze.png: fondo transparente real (canal alfa limpio, sin halo ni cuadro blanco).
- cabecera-01 a cabecera-05: imágenes opacas a sangre, sin transparencia.

Composición, encuadre y márgenes:
- Emblema: respeta el boceto aprobado. Debe incluir la palabra FIRENZE en mayúsculas renacentistas, el lirio florentino (giglio) y la inscripción «EL ARTE DE LA ESTRATEGIA». Ornamento dorado fino alrededor del emblema, sin fondo rectangular sólido. La composición debe leerse sobre fondo claro y sobre fondo oscuro. No añadas ningún otro texto.
- Favicon: medallón circular o escudo con el lirio florentino o una «F» capital renacentista, sobre burdeos y azul ultramar con oro envejecido; sin texto; legible a 16 px.
- Cabeceras: paisajes exteriores de Florencia y la Toscana, sin personajes en primer plano y sin texto. Mantén el centro y la parte superior con detalle moderado para no competir con el emblema y la navegación superpuestos.
  1. cabecera-01-arno.png: Florencia vista desde el río Arno al amanecer, con Ponte Vecchio y la cúpula de Santa María del Fiore al fondo.
  2. cabecera-02-duomo.png: la cúpula de Brunelleschi y los tejados de terracota bajo luz de mediodía.
  3. cabecera-03-palazzo.png: el Palazzo della Signoria y la plaza florentina al atardecer.
  4. cabecera-04-jardin.png: jardines y villa toscana entre cipreses y olivos, con luz dorada.
  5. cabecera-05-colinas.png: vista panorámica de Florencia desde las colinas de Fiesole, con luz de mañana.

Estilo artístico y materiales:
Pintura renacentista italiana del siglo XV combinada con ilustración editorial de alta calidad: temple, gouache, tinta sepia y veladuras sobre textura de pergamino. Materiales: mármol, madera noble (nogal), cuero, manuscritos iluminados y ornamentos dorados. Paleta: burdeos florentino, azul ultramar, oro envejecido, marfil y nogal. Sin fotografía, sin render 3D y sin estética de Roma imperial.

Variantes claro y oscuro:
No se solicitan variantes separadas en este lote. Cada pieza debe leerse bien sobre fondo claro (#F4EAD8) y sobre fondo oscuro (#16110E). Si alguna no cumpliera legibilidad en uno de los dos temas, avísalo y entrega una variante con sufijo -claro o -oscuro manteniendo la misma composición.

Referencias a imágenes previamente aprobadas:
Adjunta el boceto visual renacentista aprobado por Alfredo (docs/Firenze_ Reversi en la Florencia renacentista.png) como referencia principal de estilo y composición. No hay imágenes definitivas previas de Firenze.

Criterios de aceptación:
- Se reciben exactamente los 7 archivos con los nombres indicados.
- Las dimensiones coinciden con las dimensiones objetivo indicadas.
- emblema y favicon tienen transparencia real y sin halo; las cabeceras son opacas.
- Las cabeceras no contienen texto, interfaz, marcas de agua ni marcos de hoja.
- El emblema contiene FIRENZE, el lirio florentino y «EL ARTE DE LA ESTRATEGIA», y es legible en claro y en oscuro.
- Las seis piezas restantes son coherentes entre sí en paleta y materiales y no usan la estética descartada de Roma imperial.
- No se sustituye ninguna imagen aprobada sin autorización de Alfredo.

Formato de entrega:
PNG a la máxima calidad posible, con los nombres exactos, dentro de un único ZIP llamado firenze-arte-lote-01-identidad.zip. La optimización a los formatos servidos se hará después, conservando estos PNG como originales.
```
