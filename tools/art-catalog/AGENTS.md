# Generación y actualización del catálogo de arte PDF de Firenze

`tools/art-catalog/` contiene las fuentes versionadas del catálogo visual de arte de
Firenze: el generador `build.mjs`, la fuente LaTeX `firenze-asset-catalog.tex` y este
documento. El catálogo se genera desde el inventario canónico `docs/art-inventory.md`,
los ficheros de `public/art/` y la evidencia estática de `src/` e `index.html`. La
salida (PDF, miniaturas y caché) se escribe en `.explanations/art-catalog/`, que está
ignorado por Git y es reproducible desde un clon limpio.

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
   afectada. El precache PWA existe en `public/sw.js`: su array `ARTE` (124 imágenes)
   debe coincidir exactamente con los recursos de imagen de `public/art/` y la prueba
   `src/web/pwa.test.ts` lo exige; los WebM de la portada (diurno y nocturno) se declaran aparte en
   `VIDEO = ["art/escenas/portada-dia-v1.webm", "art/escenas/portada-noche-v2.webm"]`
   y se precargan ambos WebM, mientras que los MP4 no se precargan y se sirven desde la
   caché bajo demanda. El nombre de caché se deriva de `ARTE` y `VIDEO`, sin versión
   escrita a mano.

## Ficheros versionados y salida local

| Fichero | Ubicación | Función |
|---|---|---|
| `build.mjs` | `tools/art-catalog/build.mjs` (versionado) | Script Node.js sin dependencias npm: usa `node:fs`, `node:child_process`, `node:path`, el CLI `vips` y `pdflatex`. |
| `firenze-asset-catalog.tex` | `tools/art-catalog/firenze-asset-catalog.tex` (versionado) | Fuente LaTeX: portada, método, resumen por familia, una `longtable` por familia (una línea por recurso), tabla de originales no servidos, recursos sin consumidor y resultado de verificación. |
| `AGENTS.md` | `tools/art-catalog/AGENTS.md` (versionado) | Este documento. |
| `firenze-asset-catalog.pdf` | `.explanations/art-catalog/firenze-asset-catalog.pdf` (ignorado) | PDF compilado. No se edita directamente. |
| `thumbs/` | `.explanations/art-catalog/thumbs/` (ignorado) | 129 miniaturas PNG RGB (`3 bands`, sin alfa) de **440 × 280 px** sobre fondo blanco `#FFFFFF`, con la imagen escalada uniformemente (sin deformar) a un lado mayor de **232 px** y centrada (124 imágenes servidas, 4 vídeos con miniatura derivada de su póster y la cartela sin consumidor). Nombres: `01-emblema-firenze-webp.png`, `02-favicon-firenze-png.png`, `03-cabecera-01-arno-webp.png`, `04-cabecera-02-duomo-webp.png`, `05-cabecera-03-palazzo-webp.png`, `06-cabecera-04-jardin-webp.png`, `07-cabecera-05-colinas-webp.png`, `08-cartela-firenze-original-png.png`, `09-escenas-portada-dia-webp.png`, `10-escenas-portada-noche-webp.png`, `11-escenas-duelo-dia-webp.png`, `12-escenas-duelo-noche-webp.png`, `13-escenas-academia-dia-webp.png`, `14-escenas-academia-noche-webp.png`, `15-escenas-honores-dia-webp.png`, `16-escenas-honores-noche-webp.png`, `17-marco-tablero-webp.png`, `18-ficha-clara-webp.png`, `19-ficha-oscura-webp.png`, `20-barra-turno-webp.png`, `21-barra-marcador-webp.png`, `22-textura-nogal-webp.png`, `23-textura-marmol-webp.png`, `24-textura-cuero-webp.png`, `25-manuscrito-base-webp.png` y las del lote 04 `26-icono-inicio-webp.png`, `27-icono-jugar-webp.png`, `28-icono-academia-webp.png`, `29-icono-progreso-webp.png`, `30-icono-configuracion-webp.png`, `31-icono-sonido-activo-webp.png`, `32-icono-sonido-silenciado-webp.png`, `33-icono-tema-automatico-webp.png`, `34-icono-tema-claro-webp.png`, `35-icono-tema-oscuro-webp.png`, `36-icono-continuar-webp.png`, `37-icono-cerrar-webp.png`, `38-icono-anterior-webp.png`, `39-icono-siguiente-webp.png`, `40-icono-confirmar-webp.png`, `41-icono-sugerencia-webp.png`, `42-icono-aviso-webp.png`, `43-icono-deshacer-webp.png`, `44-icono-abandonar-webp.png`, `45-icono-nueva-partida-webp.png`, `46-icono-como-jugar-webp.png`, `47-icono-reiniciar-webp.png`, `48-icono-comprobar-webp.png`, `49-icono-ver-solucion-webp.png`, `50-icono-modalidad-clasica-webp.png`, `51-icono-modalidad-rapida-webp.png`, `52-icono-modalidad-mejor-de-tres-webp.png`, `53-icono-modalidad-entrenamiento-webp.png`, `54-icono-estado-victoria-webp.png`, `55-icono-estado-derrota-webp.png`, `56-icono-estado-empate-webp.png` y las del lote 05 `59-separador-ornamental-webp.png`, `60-esquina-ornamental-webp.png`, `61-filigrana-central-webp.png`, `62-banda-pie-webp.png`; las del lote 06 `63-retrato-estratega-webp.png`, `64-retrato-ingeniosa-webp.png`, `65-retrato-profesor-webp.png`, `66-retrato-humanista-webp.png`, `67-retrato-capitan-webp.png`, `68-retrato-aprendiz-webp.png`, `69-retrato-rival-webp.png`, `70-retrato-mecenas-webp.png`, `71-retrato-consejero-webp.png`, `72-retrato-magnifico-webp.png`, `73-medallon-estratega-webp.png`, `74-medallon-ingeniosa-webp.png`, `75-medallon-profesor-webp.png`, `76-medallon-humanista-webp.png`, `77-medallon-capitan-webp.png`, `78-medallon-aprendiz-webp.png`, `79-medallon-rival-webp.png`, `80-medallon-mecenas-webp.png`, `81-medallon-consejero-webp.png`, `82-medallon-magnifico-webp.png`, `83-cuerpo-estratega-webp.png`, `84-cuerpo-ingeniosa-webp.png`, `85-cuerpo-profesor-webp.png`, `86-cuerpo-humanista-webp.png`, `87-cuerpo-capitan-webp.png`, `88-cuerpo-aprendiz-webp.png`, `89-cuerpo-rival-webp.png`, `90-cuerpo-mecenas-webp.png`, `91-cuerpo-consejero-webp.png`, `92-cuerpo-magnifico-webp.png`; las nuevas `93-textura-cuero-tenido-webp.png`, `94-icono-personaje-webp.png` y `95-icono-adversario-webp.png`, las del lote 08 `96-academia-academia-01-encerrar-y-voltear-fichas-webp.png`, `97-academia-academia-02-las-esquinas-y-las-fichas-estables-webp.png`, `98-academia-academia-03-casillas-envenenadas-webp.png`, `99-academia-academia-04-movilidad-webp.png`, `100-academia-academia-05-la-frontera-webp.png`, `101-academia-academia-06-paridad-y-final-de-partida-webp.png`, `102-academia-academia-07-tempo-y-pases-webp.png`, `103-academia-academia-08-apertura-y-plan-webp.png`, `104-academia-capitular-a-webp.png`, `105-academia-capitular-c-webp.png`, `106-academia-capitular-e-webp.png`, `107-academia-capitular-f-webp.png`, `108-academia-capitular-l-webp.png`, `109-academia-capitular-m-webp.png`, `110-academia-capitular-p-webp.png`, `111-academia-capitular-t-webp.png` y las del lote 09 `112-condecoraciones-condecoracion-primera-victoria-conseguida-webp.png`, `113-condecoraciones-condecoracion-primera-victoria-bloqueada-webp.png`, `114-condecoraciones-condecoracion-racha-tres-conseguida-webp.png`, `115-condecoraciones-condecoracion-racha-tres-bloqueada-webp.png`, `116-condecoraciones-condecoracion-victoria-facil-conseguida-webp.png`, `117-condecoraciones-condecoracion-victoria-facil-bloqueada-webp.png`, `118-condecoraciones-condecoracion-victoria-dificil-conseguida-webp.png`, `119-condecoraciones-condecoracion-victoria-dificil-bloqueada-webp.png`, `120-condecoraciones-condecoracion-victoria-experto-conseguida-webp.png`, `121-condecoraciones-condecoracion-victoria-experto-bloqueada-webp.png`, `122-condecoraciones-condecoracion-victoria-sin-ayudas-conseguida-webp.png`, `123-condecoraciones-condecoracion-victoria-sin-ayudas-bloqueada-webp.png`, `124-condecoraciones-condecoracion-diez-partidas-conseguida-webp.png`, `125-condecoraciones-condecoracion-diez-partidas-bloqueada-webp.png`, `126-condecoraciones-condecoracion-serie-ganada-conseguida-webp.png`, `127-condecoraciones-condecoracion-serie-ganada-bloqueada-webp.png`, `128-escenas-portada-noche-v2-webm.png`, `129-escenas-portada-noche-v2-mp4.png`, `130-escenas-portada-dia-v1-webm.png` y `131-escenas-portada-dia-v1-mp4.png`. |

## Requisitos y regeneración desde un clon limpio

- Ejecutar siempre **desde la raíz del repositorio** (`build.mjs` usa `process.cwd()`
  como raíz).
- Un clon limpio ya contiene lo necesario en rutas versionadas: `tools/art-catalog/`
  (`build.mjs`, `firenze-asset-catalog.tex` y este `AGENTS.md`), `public/art/`,
  `docs/art/originals/` y `docs/art-inventory.md`. Nada de `.explanations/` se
  versiona. Con `node`, `/usr/bin/vips` y `/usr/bin/pdflatex` disponibles:
  ```bash
  node tools/art-catalog/build.mjs
  ```
  crea `.explanations/art-catalog/` con las 129 miniaturas, el PDF y la caché; el
  `.tex` versionado queda igual (idempotente). En frío tarda unos 23 s.
- Tener disponibles en el entorno `node` (solo módulos integrados) y los binarios
  `/usr/bin/vips` y `/usr/bin/pdflatex`. No instalar paquetes npm ni LaTeX.
- El script es **idempotente e incremental**: reejecutarlo no duplica filas ni cambia el
  `.tex` (dos ejecuciones seguidas producen el mismo SHA-256 del `.tex`). Guarda huellas
  por fichero en `.explanations/art-catalog/.cache-build.json` (ignorado por Git): sin
  cambios termina en décimas de segundo, solo regenera las miniaturas cuyo origen cambia
  (mtime o tamaño) y solo recompila el PDF si el `.tex` o el PDF no coinciden con la huella guardada (`.tex`, tamaño y SHA-256 del PDF). Si el
  `.tex` cambia, compila en unos segundos (dos pasadas de `pdflatex` solo porque
  `rerunfilecheck` pide la segunda para los marcadores).
- Paleta aprobada del catálogo: burdeos florentino `#7C2F2A`, azul ultramar `#1F4A7A`,
  oro envejecido `#7A5216` / `#A67C2E`, marfil `#F4EAD8`, fondo oscuro `#16110E` y nogal
  `#2A1D17`. Los colores LaTeX se llaman `fzbordeaux`, `fzblue`, `fzgold`, `fzgold2`,
  `fzink`, `fzmuted`, `fzline`, `fzbg`, `fzok`, `fzokbg`, `fzwarn` y `fzwarnbg`.

## Qué automatiza `build.mjs` y qué exige edición manual

`build.mjs` automatiza los objetos de los arrays `ITEMS` (los 128 recursos
servidos: 24 imágenes de los lotes 01–03, 33 iconos de los lotes 04 y 07, 4 ornamentos y pie
del lote 05, 30 piezas del elenco del lote 06, 16 piezas de Academia del lote 08, 16
condecoraciones del lote 09, el cuero teñido de colección y 4 vídeos del lote 10, dos
diurnos y dos nocturnos) y
`ORIGINALS` (los 131 originales: 127 PNG —126 de los lotes 01–09 y 1 de colección— y
4 vídeos del lote 10), más la miniatura de la cartela original sin consumidor. De los
131 originales, 3 no se sirven ni tienen consumidor (la cartela y los dos iconos
retirados del lote 04, `icono-estado-bloqueado.png` e `icono-candado.png`): quedan
documentados en la tabla de originales y en la sección «Recursos sin consumidor»:

- Comprueba recursivamente que el conjunto de ficheros de `public/art/` coincide
  exactamente con las rutas declaradas en `ITEMS`; falla si sobra un fichero no declarado
  o falta uno declarado.
- Comprueba con `vipsheader` que ancho, alto y bandas/alfa de cada recurso de imagen
  servido y de cada original PNG coinciden con lo esperado; falla si no coinciden. En los
  recursos con `tipo: "video"` no llama a `vipsheader`: usa `w`, `h` y `alpha` declarados
  y genera la miniatura desde `thumbSrc` (póster WebP validado con `vipsheader`).
- Comprueba que los ficheros y agujas de evidencia existen en el código (`src/web/app/App.vue`
  contiene los cinco nombres de cabecera, `'emblema-firenze.webp'`, `cabeceraUrl`,
  `emblemaUrl`, `header-art`, `estiloEscena('inicio')`, `estiloEscena('jugar')`,
  `estiloEscena('academia')`, `estiloEscena('progreso')`,
  `estiloEscena('configuracion')`, `LOGROS`, `barra--turno`, `barra--marcador`,
  `art-textura-nogal`, `art-textura-marmol`, `art-textura-cuero`, `art-cuero-tenido`,
  `art-manuscrito`, `recursosIconos`, `boton-icono`, `PieFirenze`, `PanelDuelo`,
  `FichaPersonaje`, `recursosCondecoraciones`, `DialogoDesbloqueo`, `VitrinaHonores`,
  `alternarSonido`, `sonidoActivo`, `sonidoSilenciado`, `ciclarApariencia`,
  `siguienteApariencia`, `irAInicio`, `indiceCabecera`, `accion-cabecera`,
  `vitrina-arena` y `videoPortada`; `src/web/app/VistaInicio.vue` contiene
  `<FondoAnimado`, `videoPortada`, `:recursos="recursos"`, `EsquinasPanel`,
  `PanelElenco`, `MODOS_PORTADA`, `rejilla-modos`, `modo-emblema`, `hero-duelo`,
  `hero-medallon`, `hero-indicadores`, `INDICADORES_PORTADA`, `como-jugar`,
  `inicio-academia`, `inicio-tratados`, `inicio-tratado-portada`,
  `SeparadorOrnamental`, `ACENTOS_TRATADO`, `vitrina-inicio`, `portadasTratados`,
  `tratadosPortada` e `iconos.continuar`; `src/web/app/VistaConfiguracion.vue`
  contiene `PreparacionPartida`; `src/web/progreso/VistaProgreso.vue` contiene
  `honor-imagen`; `src/web/duelo/preparacion/PreferenciasPreparacion.vue` contiene `animacion-fondo` y
  `Animación de la portada`; `src/web/comun/FondoAnimado.vue` contiene `visibilitychange`,
  `preload="none"` y `class="fondo-animado"`; `public/sw.js` contiene `const VIDEO`,
  `art/escenas/portada-dia-v1.webm` y `art/escenas/portada-noche-v2.webm`;
  `src/web/contenido/materiales.ts` contiene las diez
  rutas de materiales (incluida `'materiales/textura-cuero-tenido.webp'`) y
  `MARGEN_HUECO_TABLERO`; `src/web/duelo/Board.vue` contiene `board-marco`,
  `--marco-tablero`, `--ficha-clara`, `--ficha-oscura` y
  `recursos?: RecursosMateriales`; `src/web/contenido/escenas.ts` contiene las ocho rutas de
  escena, `VISTA_ESCENA`, `VIDEOS_ESCENAS`, `videoEscena` y los nombres
  `'escenas/portada-dia-v1.webm'`, `'escenas/portada-dia-v1.mp4'`,
  `'escenas/portada-noche-v2.webm'` y `'escenas/portada-noche-v2.mp4'`;
  `src/web/contenido/iconos.ts` contiene `'iconos/icono-inicio.webp'`,
  `'iconos/icono-personaje.webp'`,
  `'iconos/icono-adversario.webp'` y `ICONO_APARIENCIA`; `src/web/duelo/Lesson.vue` contiene
  `recursosIconos`, `boton-icono`, `iconos.anterior` e `iconos.siguiente`;
  `src/web/contenido/elenco.ts` contiene `PIEZAS_ELENCO`, `rutaElenco`, `recursosElenco` y
  `FIGURAS_ELENCO`; `src/web/comun/PanelElenco.vue` contiene `recursosElenco`,
  `recursos.retrato`, `elenco-retrato`, `iconos.confirmar`, `iconos.personaje`,
  `iconos.adversario`, `elenco-panel--`, `--art-cuero-tenido` y
  `--fz-grupo-personalidad-fondo`; `src/web/duelo/PanelDuelo.vue` contiene `recursosElenco`,
  `recursos.medallon`, `jugador-medallon-imagen`, `--art-cuero-tenido` y
  `--fz-grupo-personalidad-fondo`; `src/web/comun/FichaPersonaje.vue` contiene
  `contenido.value.retrato`, `contenido.value.cuerpo`, `ficha-imagen`,
  `FiligranaCentral`, `iconos.cerrar`, `iconos.confirmar`, `ficha-cerrar`, `ficha-nav`,
  `--art-cuero-tenido` y `--fz-grupo-personalidad-fondo`; `src/web/contenido/fichas.ts` contiene
  `recursos.retrato`, `recursos.cuerpo` y `contenidoFicha`; `src/web/tema.css` contiene
  `--fz-grupo-personalidad-fondo: #1b443c`, `--fz-grupo-adversario-fondo: #6a2521`,
  `--fz-grupo-oro: #e2c183` y `--fz-grupo-cuero-tamano: 300px`;
  `src/web/contenido/ornamentos.ts` contiene `'ornamentos/separador-ornamental.webp'`,
  `'pie/banda-pie.webp'` y `ORNAMENTOS`; `src/web/comun/SeparadorOrnamental.vue` contiene
  `separador-ornamental`; `src/web/comun/EsquinasPanel.vue` contiene `panel-esquina--si`,
  `panel-esquina--id` y `ornamentos.esquina`; `src/web/comun/FiligranaCentral.vue` contiene
  `filigrana-central`; `src/web/app/PieFirenze.vue` contiene `bandaPie` y `pie-banda`;
  `index.html` contiene `./art/favicon-firenze.png`;
  `src/web/progreso/VitrinaHonores.vue` contiene `recursosCondecoraciones` y `vitrina-imagen`;
  `src/web/contenido/academiaArte.ts` contiene `PORTADAS_ACADEMIA`, `rutaPortadaAcademia`,
  `portadasTratados`, `CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`;
  `src/web/academia/Academia.vue` contiene `rutaPortadaAcademia` y `rutaCapitularAcademia`;
  `src/web/academia/componentes/AcademiaIndice.vue` contiene `class="libro-imagen"`;
  `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` contiene
  `class="academia-leccion-portada-imagen"`; `src/web/academia/componentes/AcademiaLectura.vue`
  contiene `class="capitular"`; `src/web/academia/componentes/AcademiaPracticaPanel.vue`
  contiene `iconos.reiniciar`, `iconos.comprobar` y `iconos.verSolucion`; los estilos
  se comprueban en sus ficheros de `src/web/estilos/` (cabecera en
  `02-header-brand.css`, navegación en `03-nav-band.css`, `.escena-jugar` y
  `.escena-inicio .fondo-animado` en `04-content-scenes.css`, botones en
  `08-buttons.css`, paneles en `09-parchment-panels.css`, Progreso en
  `15-progress.css`, pie en `17-footer.css`, portada en `21-home.css` y adaptación
  estrecha en `22-narrow-screens-connect.css`). Falla si falta cualquier fichero o aguja.
- Rellena desde el disco lo que no haga falta declarar a mano: si un objeto de `ITEMS`
  omite `thumb`, le asigna el siguiente número libre (mayor prefijo existente + 1,
  ignorando los vídeos que numeran la suya a mano) y la ruta (`NN-<ruta-con-guiones>.png`);
  si omite `w`, `h` o `alpha`, los mide con `vipsheader`, salvo en `tipo: "video"`, que
  declara sus dimensiones y usa `thumbSrc` como origen de la miniatura; si omite
  `origen`, busca el único PNG de `docs/art/originals/` con el mismo nombre base que el
  recurso servido. En `ORIGINALS` pueden omitirse `w`, `h` y `alpha` (los vídeos los
  declaran). `thumb`, `thumbSrc`, `origen`, `formato` y `duracion` explícitos se
  respetan tal cual.
- Regenera solo las miniaturas 440 × 280 px RGB sobre blanco cuyo origen ha cambiado
  (huella mtime + tamaño + dimensiones en `.cache-build.json`) y reutiliza las demás;
  verifica dimensiones y bandas de las regeneradas. En los vídeos, la miniatura se
  genera desde `thumbSrc` (póster `public/art/escenas/portada-dia.webp` o
  `public/art/escenas/portada-noche.webp`) y se valida su meta.
- Reescribe de forma idempotente cada fila servida anclada en
  `\vspace{0pt}\includegraphics[width=3.15cm]{thumbs/<thumb>}` y cada fila de original
  anclada en `\texttt{\footnotesize docs/\allowbreak{}art/\allowbreak{}originals/\allowbreak{}<lote>/\allowbreak{}<fichero>}`
  con `<lote>` `lote-01` a `lote-10` o `coleccion`. Cada ancla debe existir exactamente
  una vez; falla si aparece 0 o más de 1 vez.
- Escribe ruta servida, `Origen`, `Consumo`, `Evidencia`, dimensiones, formato
  (`WebP con alfa` / `WebP sin alfa` / `PNG con alfa`, o `WebM VP9` / `MP4 H.264` con
  duración/fps/sin audio en los vídeos), bytes con `\,`, KiB con coma decimal y el
  estado generado desde `estado` de cada objeto de `ITEMS`: «En uso» con caja verde o
  «Reservado» con caja ámbar y el añadido «Sin consumo todavía». La fila del original
  escribe el `formato` indicado en `ORIGINALS` sin llamar a `checkMeta` en vídeos.
- Escribe el `.tex` solo si su contenido cambia. Si no cambia y el PDF está al día, no
  ejecuta `pdflatex` y lo indica («Sin cambios en el catálogo»). Si compila, ejecuta
  `pdflatex -interaction=nonstopmode -halt-on-error firenze-asset-catalog.tex` en este
  directorio, lanza una segunda pasada solo si el registro pide `Rerun` o referencias sin
  resolver, muestra el recuento de `Overfull` y las líneas `Overfull`, y borra `.aux`,
  `.log`, `.out` y `.toc`.

`build.mjs` **no hace** estas tareas; corresponden al agente:

- No descubre recursos nuevos en `public/art/`, ni inserta filas nuevas en las tablas,
  ni borra recursos retirados, ni elimina miniaturas antiguas de `thumbs/`.
- No recalcula los conteos de portada, de la tabla «Resumen por familia», de los
  párrafos descriptivos de cada subsección, de «Hallazgos principales», de la tabla de
  originales ni de «Resultado de la verificación».
- No actualiza `docs/art-inventory.md`, `docs/DESIGN.md` ni `docs/art-requests/`.
- No modifica la prosa de la sección de la cartela sin consumidor.
- No adivina el estado de uso: los recursos servidos sin consumo visual se declaran en
  `ITEMS` con `estado: "reservado"` (el resto usa «En uso»; hoy los 128 servidos están en
  uso y no hay reservados); las familias actuales son identidad y favicon, cabeceras
  exteriores, tablero/fichas/barras, materiales y manuscrito, escenas ambientales, los 33
  iconos de los lotes 04 y 07, los 4 ornamentos y pie del lote 05, las 30 piezas del
  elenco del lote 06, las 16 piezas de Academia del lote 08, las 16 condecoraciones del
  lote 09 y los 4 recursos audiovisuales del lote 10.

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
   node tools/art-catalog/build.mjs
   ```
6. Ejecutar la **verificación obligatoria** descrita más abajo.

## Procedimiento B: añadir o retirar recursos (cambia el total o los totales por familia)

Hacer primero todos los pasos del Procedimiento A que apliquen y, además:

1. **Para cada recurso añadido**:
   - Insertar su fila completa en la `longtable` de su familia en
     `firenze-asset-catalog.tex` (cada fila ocupa una sola línea y termina en `\\`
     seguido de `\hline`, como las vecinas).
   - Añadir su objeto a `ITEMS` con `rel`, `consumo`, `evid` y `estado` (`"en-uso"` o
     `"reservado"` si todavía no tiene consumo visual). `thumb`, `w`, `h`, `alpha` y
     `origen` pueden omitirse: `build.mjs` los deriva del disco y el número de orden
     (para un nombre de miniatura a medida, declara `thumb` explícito).
   - Si es un recurso servido, insertar también su original en `ORIGINALS` (`lote`,
     `name`, `estado`; `w`, `h` y `alpha` pueden omitirse) y su fila en la tabla de
     originales; si no tiene original conservado, dejarlo fuera de `ORIGINALS`.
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
5. Ejecutar `node tools/art-catalog/build.mjs` desde la raíz y verificar.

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
   `sha256sum tools/art-catalog/firenze-asset-catalog.tex`, reejecutar
   `build.mjs` y confirmar el mismo SHA-256.
   En recursos audiovisuales, comprobar los metadatos del vídeo (dimensiones, duración,
   fps y ausencia de audio) con el `ffmpeg` de Playwright para el WebM y un parser de
   cajas MP4 para el `.mp4`, y que las miniaturas del catálogo se ven como los pósteres
   `escenas/portada-dia.webp` y `escenas/portada-noche.webp`.
6. Declarar en `docs/verificacion.md` o en la entrega correspondiente la fecha, las
   páginas inspeccionadas y el resultado de la revisión visual.
