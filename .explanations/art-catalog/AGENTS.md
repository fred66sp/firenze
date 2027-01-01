# Generación y actualización del catálogo de arte PDF de Firenze

Este directorio (`.explanations/art-catalog/`) contiene el catálogo PDF local de los
recursos gráficos servidos por Firenze. El catálogo se genera desde el inventario
canónico `docs/art-inventory.md`, los ficheros de `public/art/` y la evidencia estática
de `src/` e `index.html`.

Las referencias permanentes de estructura, metodología y presentación son los proyectos
hermanos **Jade VI** (`../jade-vi/.explanations/art-catalog/` y
`../jade-vi/docs/art-inventory.md`) y **Connect IV**
(`../connect-iv/.explanations/art-catalog/` y `../connect-iv/docs/art-inventory.md`).

## Regla obligatoria

Cuando el agente añada, sustituya, retire o modifique cualquier recurso gráfico servido
en `public/art/`, el agente **debe** actualizar en la misma entrega, sin aplazarlo al
commit ni a otra tarea:

1. `docs/art-inventory.md`, que es el inventario canónico (dimensiones, pesos en bytes y
   KiB, formato, transparencia, origen, uso, estado y originales conservados en
   `docs/art/originals/`).
2. Este catálogo PDF (`firenze-asset-catalog.pdf` y su fuente
   `firenze-asset-catalog.tex`), incluidas las miniaturas `thumbs/` de los recursos cuyo
   dibujo haya cambiado.
3. `docs/DESIGN.md` cuando describa los recursos o la revisión visual
   afectada. El precache PWA existe en `public/sw.js`: su array `ARTE` (61 entradas)
   debe coincidir exactamente con los recursos de `public/art/` y la prueba
   `src/web/pwa.test.ts` lo exige; el nombre de caché se deriva de esa lista, sin versión
   escrita a mano.

## Ficheros de este directorio

| Fichero | Función |
|---|---|
| `firenze-asset-catalog.pdf` | PDF compilado. No se edita directamente. |
| `firenze-asset-catalog.tex` | Fuente LaTeX: portada, método, resumen por familia, una `longtable` por familia (una línea por recurso), tabla de originales no servidos, cartela sin consumidor y resultado de verificación. |
| `thumbs/` | Miniaturas PNG RGB (`3 bands`, sin alfa) de **440 × 280 px** sobre fondo blanco `#FFFFFF`, con la imagen escalada uniformemente (sin deformar) a un lado mayor de **232 px** y centrada. Nombres: `01-emblema-firenze-webp.png`, `02-favicon-firenze-png.png`, `03-cabecera-01-arno-webp.png`, `04-cabecera-02-duomo-webp.png`, `05-cabecera-03-palazzo-webp.png`, `06-cabecera-04-jardin-webp.png`, `07-cabecera-05-colinas-webp.png`, `08-cartela-firenze-original-png.png`, `09-escenas-portada-dia-webp.png`, `10-escenas-portada-noche-webp.png`, `11-escenas-duelo-dia-webp.png`, `12-escenas-duelo-noche-webp.png`, `13-escenas-academia-dia-webp.png`, `14-escenas-academia-noche-webp.png`, `15-escenas-honores-dia-webp.png`, `16-escenas-honores-noche-webp.png`, `17-marco-tablero-webp.png`, `18-ficha-clara-webp.png`, `19-ficha-oscura-webp.png`, `20-barra-turno-webp.png`, `21-barra-marcador-webp.png`, `22-textura-nogal-webp.png`, `23-textura-marmol-webp.png`, `24-textura-cuero-webp.png`, `25-manuscrito-base-webp.png` y las del lote 04 `26-icono-inicio-webp.png`, `27-icono-jugar-webp.png`, `28-icono-academia-webp.png`, `29-icono-progreso-webp.png`, `30-icono-configuracion-webp.png`, `31-icono-sonido-activo-webp.png`, `32-icono-sonido-silenciado-webp.png`, `33-icono-tema-automatico-webp.png`, `34-icono-tema-claro-webp.png`, `35-icono-tema-oscuro-webp.png`, `36-icono-continuar-webp.png`, `37-icono-cerrar-webp.png`, `38-icono-anterior-webp.png`, `39-icono-siguiente-webp.png`, `40-icono-confirmar-webp.png`, `41-icono-sugerencia-webp.png`, `42-icono-aviso-webp.png`, `43-icono-deshacer-webp.png`, `44-icono-abandonar-webp.png`, `45-icono-nueva-partida-webp.png`, `46-icono-como-jugar-webp.png`, `47-icono-reiniciar-webp.png`, `48-icono-comprobar-webp.png`, `49-icono-ver-solucion-webp.png`, `50-icono-modalidad-clasica-webp.png`, `51-icono-modalidad-rapida-webp.png`, `52-icono-modalidad-mejor-de-tres-webp.png`, `53-icono-modalidad-entrenamiento-webp.png`, `54-icono-estado-victoria-webp.png`, `55-icono-estado-derrota-webp.png`, `56-icono-estado-empate-webp.png`, `57-icono-estado-bloqueado-webp.png`, `58-icono-candado-webp.png` y las del lote 05 `59-separador-ornamental-webp.png`, `60-esquina-ornamental-webp.png`, `61-filigrana-central-webp.png` y `62-banda-pie-webp.png`. |
| `build.mjs` | Script Node.js sin dependencias npm: usa `node:fs`, `node:child_process`, `node:path`, el CLI `vips` y `pdflatex`. |

## Requisitos

- Ejecutar siempre **desde la raíz del repositorio** (`build.mjs` usa `process.cwd()`
  como raíz).
- Tener disponibles en el entorno `node` (solo módulos integrados) y los binarios
  `/usr/bin/vips` y `/usr/bin/pdflatex`. No instalar paquetes npm ni LaTeX.
- El script es **idempotente**: reejecutarlo no duplica filas ni cambia el `.tex`
  (dos ejecuciones seguidas producen el mismo SHA-256 del `.tex`).
- Paleta aprobada del catálogo: burdeos florentino `#7C2F2A`, azul ultramar `#1F4A7A`,
  oro envejecido `#7A5216` / `#A67C2E`, marfil `#F4EAD8`, fondo oscuro `#16110E` y nogal
  `#2A1D17`. Los colores LaTeX se llaman `fzbordeaux`, `fzblue`, `fzgold`, `fzgold2`,
  `fzink`, `fzmuted`, `fzline`, `fzbg`, `fzok`, `fzokbg`, `fzwarn` y `fzwarnbg`.

## Qué automatiza `build.mjs` y qué exige edición manual

`build.mjs` automatiza los objetos de los arrays `ITEMS` (los sesenta y un recursos
servidos, 24 de los lotes 01–03, 33 iconos del lote 04 y 4 ornamentos y pie del lote 05)
y `ORIGINALS` (los sesenta y dos PNG originales), más la miniatura de la cartela:

- Comprueba recursivamente que el conjunto de ficheros de `public/art/` coincide
  exactamente con las rutas declaradas en `ITEMS`; falla si sobra un fichero no declarado
  o falta uno declarado.
- Comprueba con `vipsheader` que ancho, alto y bandas/alfa de cada recurso servido y de
  cada original coinciden con lo esperado; falla si no coinciden.
- Comprueba que los ficheros y agujas de evidencia existen en el código (`src/web/App.vue`
  contiene los cinco nombres de cabecera, `'emblema-firenze.webp'`, `cabeceraUrl`,
  `emblemaUrl`, `header-art`, `estiloEscena('inicio')`, `estiloEscena('jugar')`,
  `estiloEscena('academia')`, `estiloEscena('progreso')`,
  `estiloEscena('configuracion')`, `LOGROS`, `barra--turno`, `barra--marcador`,
  `art-textura-nogal`, `art-textura-marmol`, `art-textura-cuero`, `art-manuscrito` y
  `:recursos="recursos"`; `src/web/materiales.ts` contiene las nueve rutas de
  materiales y `MARGEN_HUECO_TABLERO`; `src/web/Board.vue` contiene `board-marco`,
  `--marco-tablero`, `--ficha-clara`, `--ficha-oscura` y
  `recursos?: RecursosMateriales`; `src/web/escenas.ts` contiene las ocho rutas de
  escena y `VISTA_ESCENA`; `src/web/iconos.ts` contiene `'iconos/icono-inicio.webp'`,
  `'iconos/icono-candado.webp'` y `ICONO_APARIENCIA`; `src/web/Lesson.vue` contiene
  `recursosIconos`, `boton-icono`, `iconos.anterior` e `iconos.siguiente`;
  `src/web/App.vue` contiene `recursosIconos`, `boton-icono`, `PieFirenze`,
  `panel-ornamentado`, `EsquinasPanel` y `FiligranaCentral`;
  `src/web/ornamentos.ts` contiene `'ornamentos/separador-ornamental.webp'`,
  `'pie/banda-pie.webp'` y `ORNAMENTOS`; `src/web/SeparadorOrnamental.vue` contiene
  `separador-ornamental`; `src/web/EsquinasPanel.vue` contiene `panel-esquina--si`,
  `panel-esquina--id` y `ornamentos.esquina`; `src/web/FiligranaCentral.vue` contiene
  `filigrana-central`; `src/web/PieFirenze.vue` contiene `bandaPie` y `pie-banda`;
  `index.html` contiene `./art/favicon-firenze.png`;
  `src/web/styles.css` contiene `.header-art`, `.header-paisaje`, `.header-emblema`,
  `.boton`, `.boton-icono`, `.panel-esquina--sd`, `scaleX(-1)` y `.pie-banda`). Falla si
  falta cualquier fichero o aguja.
- Regenera las sesenta y dos miniaturas 440 × 280 px RGB sobre blanco y verifica sus bandas.
- Reescribe de forma idempotente cada fila servida anclada en
  `\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/<thumb>}` y cada fila de original
  anclada en `\texttt{\footnotesize docs/\allowbreak{}art/\allowbreak{}originals/\allowbreak{}<lote>/\allowbreak{}<fichero>}`
  con `<lote>` `lote-01`, `lote-02`, `lote-03`, `lote-04` o `lote-05`. Cada ancla debe existir
  exactamente una vez; falla si aparece 0 o más de 1 vez.
- Escribe ruta servida, `Origen`, `Consumo`, `Evidencia`, dimensiones, formato
  (`WebP con alfa` / `WebP sin alfa` / `PNG con alfa`), bytes con `\,`, KiB con coma
  decimal y el estado generado desde `estado` de cada objeto de `ITEMS`: «En uso» con
  caja verde o «Reservado» con caja ámbar y el añadido «Sin consumo todavía».
- Ejecuta dos pasadas de `pdflatex -interaction=nonstopmode -halt-on-error
  firenze-asset-catalog.tex` en este directorio, muestra el recuento de `Overfull` y las
  líneas `Overfull`, y borra `.aux`, `.log`, `.out` y `.toc`.

`build.mjs` **no hace** estas tareas; corresponden al agente:

- No descubre recursos nuevos en `public/art/`, ni inserta filas nuevas en las tablas,
  ni borra recursos retirados, ni elimina miniaturas antiguas de `thumbs/`.
- No recalcula los conteos de portada, de la tabla «Resumen por familia», de los
  párrafos descriptivos de cada subsección, de «Hallazgos principales», de la tabla de
  originales ni de «Resultado de la verificación».
- No actualiza `docs/art-inventory.md`, `docs/DESIGN.md` ni `docs/art-requests/`.
- No modifica la prosa de la sección de la cartela sin consumidor.
- No adivina el estado de uso: los recursos servidos sin consumo visual se declaran en
  `ITEMS` con `estado: "reservado"` (el resto usa «En uso»); las familias actuales son
  identidad y cabeceras, cabeceras exteriores, tablero/fichas/barras, materiales y
  manuscrito, escenas ambientales, los 33 iconos del lote 04 y los 4 ornamentos y pie del
  lote 05.

## Procedimiento A: sustituir o modificar recursos (sin cambiar el número de recursos)

1. Sustituir los ficheros en `public/art/` manteniendo rutas y nombres si es lo acordado.
   Conservar los PNG originales en `docs/art/originals/` y comprobar que su SHA-256
   coincide con el del ZIP de entrega (`sha256sum`).
2. Obtener las referencias de consumo reales en el código (sin contar pruebas):
   `grep -rn "<fragmento-de-ruta>" src/ index.html | grep -v "\.test\."`.
3. Actualizar `docs/art-inventory.md` midiendo pesos reales en disco con `stat -c%s` y
   metadatos con `vipsheader -a` (bytes con separador de espacio y KiB con coma decimal),
   y `docs/DESIGN.md` si aplica.
4. Editar en `build.mjs` el objeto correspondiente de `ITEMS` u `ORIGINALS` (`rel`,
   `thumb`, `origen`, `consumo`, `evid`, `w`, `h`, `alpha`, y destino/estado en su caso)
   y las agujas de `CHECKS` si cambia la evidencia. Para caracteres especiales LaTeX,
   usar `String.raw`; `build.mjs` añade `\allowbreak{}` tras las barras de las rutas.
5. Ejecutar desde la raíz:
   ```bash
   node .explanations/art-catalog/build.mjs
   ```
6. Ejecutar la **verificación obligatoria** descrita más abajo.

## Procedimiento B: añadir o retirar recursos (cambia el total o los totales por familia)

Hacer primero todos los pasos del Procedimiento A que apliquen y, además:

1. **Para cada recurso añadido**:
   - Elegir un nombre de miniatura único con prefijo numérico no usado en `thumbs/`
     (`ls .explanations/art-catalog/thumbs/ | sort | tail -5`).
   - Insertar su fila completa en la `longtable` de su familia en
     `firenze-asset-catalog.tex` (cada fila ocupa una sola línea y termina en `\\`
     seguido de `\hline`, como las vecinas). Si va a gestionarlo `build.mjs`, añadir su
     objeto a `ITEMS` con el mismo nombre en `thumb` y su `estado` (`"en-uso"` o
     `"reservado"` si todavía no tiene consumo visual).
   - Si es un recurso servido, insertar también su original en `ORIGINALS` y su fila en la
     tabla de originales; si no tiene original conservado, dejarlo fuera de `ORIGINALS`.
2. **Para cada recurso retirado**:
   - Borrar su línea completa de la `longtable` de su familia en el `.tex`.
   - Borrar su miniatura de `thumbs/`.
   - Quitar su objeto de `ITEMS` en `build.mjs` (si se deja tras borrar el fichero o la
     fila, `build.mjs` falla). Hacer lo mismo en `ORIGINALS` si el original deja de
     conservarse.
   - Actualizar las secciones «Recursos sin consumidor» y «Conclusión y límites» si el
     recurso retirado aparecía citado.
3. **Actualizar los conteos en `firenze-asset-catalog.tex` antes de ejecutar `build.mjs`**:
   - Portada: recursos servidos, en uso visual, sin consumo visual, originales
     conservados y recursos sin consumidor.
   - Tabla «Resumen por familia»: columnas Total, En uso y Sin uso de la familia afectada
     y fila final `\textbf{Total}`.
   - Párrafo introductorio y bloque `\textit{(N recursos; ...)}` de la subsección.
   - «Hallazgos principales», totales de originales y primera frase de «Conclusión y
     límites».
4. Actualizar `docs/art-inventory.md` en todos los puntos que reflejen el total, la
   familia, los originales y el ZIP.
5. Ejecutar `node .explanations/art-catalog/build.mjs` desde la raíz y verificar.

## Receta manual de miniatura (`vips`) para recursos fuera de `ITEMS`

Con `scale = 232 / max(ancho, alto)`, `left = round((440 - ancho_escalado) / 2)` y
`top = round((280 - alto_escalado) / 2)`:

```bash
# Ejemplo; sustituir ruta de origen y factores según el recurso
vips resize ORIGEN /tmp/opencode/thumb-scaled.png 0.130778 --vscale 0.130778
vips embed /tmp/opencode/thumb-scaled.png /tmp/opencode/thumb-embedded.png 104 82 440 280 --extend background --background "255 255 255 0"
vips flatten /tmp/opencode/thumb-embedded.png .explanations/art-catalog/thumbs/NOMBRE-THUMB.png --background "255 255 255"
vipsheader .explanations/art-catalog/thumbs/NOMBRE-THUMB.png   # debe indicar 440x280 uchar, 3 bands
rm -f /tmp/opencode/thumb-scaled.png /tmp/opencode/thumb-embedded.png
```

## Verificación obligatoria del PDF generado

El código de salida 0 de `pdflatex` **no demuestra** que el catálogo sea correcto. Antes
de presentar el trabajo:

1. Ejecutar `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` y comprobar que
   el PDF abre, tiene páginas y metadatos correctos.
2. Comprobar que la salida de `build.mjs` no lista `Overfull` nuevos (`Overfull: 0`).
   Cualquier `Overfull` en filas modificadas indica texto que desborda la celda y debe
   corregirse en el `.tex` (usando `\allowbreak{}` tras `/` o acortando textos).
3. Localizar las páginas de las fichas tocadas con `pdftotext` y renderizarlas a imagen:
   ```bash
   mkdir -p /tmp/opencode/catalogo-pdf-check
   pdftotext .explanations/art-catalog/firenze-asset-catalog.pdf - | grep -n "<nombre-del-recurso>"
   pdftoppm -png -r 110 -f <pagina-inicio> -l <pagina-fin> \
     .explanations/art-catalog/firenze-asset-catalog.pdf /tmp/opencode/catalogo-pdf-check/p
   ```
   Para averiguar la página exacta, separar la salida de `pdftotext` por el salto de
   página `\f`.
4. **Abrir e inspeccionar las imágenes renderizadas** y comprobar en cada ficha:
   - La miniatura muestra el recurso correcto, sin recortes.
   - Dimensiones, formato, bytes y KiB coinciden con el disco.
   - Origen, consumo y evidencia son legibles y no se salen de la columna.
   - Los conteos de portada, resumen por familia y conclusión concuerdan con
     `docs/art-inventory.md`.
5. Comprobar la idempotencia del `.tex`:
   `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex`, reejecutar
   `build.mjs` y confirmar el mismo SHA-256.
6. Declarar en `docs/verificacion.md` o en la entrega correspondiente la fecha, las
   páginas inspeccionadas y el resultado de la revisión visual.
