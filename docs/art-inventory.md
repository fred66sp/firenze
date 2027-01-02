# Inventario de arte de FIRENZE

Estado a 1 de enero de 2027. Este es el inventario canónico del arte de
FIRENZE: los recursos servidos desde `public/art/`, los originales conservados
fuera del directorio servido en `docs/art/originals/`, su procedencia,
transformaciones y el circuito de actualización con cada lote nuevo. El catálogo
visual hermano se publica en `.explanations/art-catalog/firenze-asset-catalog.pdf`
y se regenera con `node tools/art-catalog/build.mjs`, siguiendo
`tools/art-catalog/AGENTS.md`; el generador y la fuente LaTeX están versionados en
`tools/art-catalog/`.

Cifras vigentes: **128 recursos servidos** (124 imágenes y 4 vídeos), **128 en
uso visual**, **0 reservados**, **131 originales conservados** (127 PNG: 8 del
lote 01, 8 del lote 02, 9 del lote 03, 33 del lote 04, 4 del lote 05, 30 del
lote 06, 2 del lote 07, 16 del lote 08 y 16 del lote 09, no servidos, más 1
original de colección `leather-original.png` de Connect IV; y 4 vídeos del lote
10, dos diurnos y dos nocturnos) y **3 recursos sin consumidor** (`cartela-firenze.png`,
`icono-candado.png` e `icono-estado-bloqueado.png`; estos dos últimos no se
sirven pero conservan su original). Alfredo registró el 1 de enero de 2027 la
aceptación visual de la portada animada (lote 10) («revisado visualmente y todo
ok»).

Aceptaciones registradas en §7: los lotes 01 y 02 se aceptaron el 1 de enero de
2027 tras revisar sus artefactos y el catálogo visual; los artefactos de los
lotes 03 y 04 (`.explanations/lote-04-iconografia.html`) se aceptaron el 1 de
enero de 2027 tras revisión de Alfredo; la cabecera y el menú de la aplicación
—paisajes con su velo por tema, botones de sonido y apariencia, rotación del
paisaje y geometría igualada a Connect IV y Jade VI— se dieron por válidos por
Alfredo el 1 de enero de 2027; y Alfredo registró el 1 de enero de 2027 la
aceptación visual de los lotes 05, 06, 07, 08 y 09 y de la portada («ya está
todo revisado y ok»); y la de la portada animada (lote 10) el 1 de enero de
2027 («revisado visualmente y todo ok»); el refinamiento visual del duelo (casillas de mármol y
nogal, marco atenuado, coordenadas en medallón, fichas con volumen y volteo,
barra de estado de tres zonas con las barras de turno y marcador, avisos solo
con contenido, botones de ayuda y gestión diferenciados y escena completa tras
la arena) se aceptó el 1 de enero de 2027 con una vuelta de acabado pendiente. El render de la aplicación en navegador de los lotes
03–09 sigue pendiente de verificación final fuera del alcance revisado. La
interfaz de la Academia fue revisada y aceptada visualmente por Alfredo el 1 de
enero de 2027 («revisado y ok»); su verificación en navegador está registrada en
`fz-16` (tablero local).

Referencias permanentes de estructura, metodología y presentación: **Jade VI**
(`../jade-vi/.explanations/art-catalog/`, `../jade-vi/docs/art-inventory.md`) y
**Connect IV** (`../connect-iv/.explanations/art-catalog/`,
`../connect-iv/docs/art-inventory.md`).

## 1. Clasificación por familias

| Familia | Recursos servidos | En uso | Sin uso | Formatos |
|---|---:|---:|---:|---|
| Identidad y favicon | 2 | 2 | 0 | WebP con alfa, PNG con alfa |
| Cabeceras exteriores | 5 | 5 | 0 | WebP sin alfa |
| Tablero, fichas y barras | 5 | 5 | 0 | WebP con alfa |
| Materiales y manuscrito | 5 | 5 | 0 | WebP con alfa, WebP sin alfa |
| Escenas ambientales día/noche | 8 | 8 | 0 | WebP sin alfa |
| Iconografía | 33 | 33 | 0 | WebP con alfa |
| Ornamentos y pie | 4 | 4 | 0 | WebP con alfa |
| Elenco | 30 | 30 | 0 | WebP con alfa, WebP sin alfa |
| Academia | 16 | 16 | 0 | WebP con alfa |
| Condecoraciones | 16 | 16 | 0 | WebP con alfa |
| Recursos audiovisuales | 4 | 4 | 0 | WebM (VP9) y MP4 (H.264) sin audio |
| **Total** | **128** | **128** | **0** | |

Los 128 recursos servidos tienen uso visual confirmado y no queda ningún recurso
reservado. Los 3 recursos sin consumidor (§4) no se sirven: la cartela
ornamental y los dos iconos retirados (`icono-estado-bloqueado.png` e
`icono-candado.png`), cuyos originales se conservan. Las ocho capitulares de
Academia están consumidas en los tratados (§2.9).

## 2. Arte servido por función

Los ficheros se sirven desde `public/art/`, `public/art/escenas/`,
`public/art/tablero/`, `public/art/materiales/`, `public/art/iconos/`,
`public/art/ornamentos/`, `public/art/pie/`, `public/art/elenco/`,
`public/art/academia/` y `public/art/condecoraciones/`; los vídeos se sirven
desde `public/art/escenas/`. El peso es el tamaño real en disco en bytes y
kibibytes (1 KiB = 1024 bytes); el total servido es 28 513 118 bytes
(27 844,8 KiB) y los cuatro vídeos suman 12 488 618 bytes (12 195,9 KiB):
diurnos 5 757 000 bytes (5 622,1 KiB) y nocturnos 6 731 618 bytes
(6 573,8 KiB).

### 2.1 Identidad y favicon

Dos recursos: el emblema principal con transparencia y el favicon / icono de
aplicación.

_2 recursos; 2 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/emblema-firenze.webp` | Emblema principal FIRENZE con lirio y «El arte de la estrategia»; se superpone centrado sobre el paisaje de cabecera. | 1280 × 640 px | WebP con alfa (4 bandas) | 362 960 | 354,5 | `docs/art/originals/lote-01/logo-firenze.png` | Sí | `src/web/app/App.vue` (`emblemaUrl = rutaArte('emblema-firenze.webp')`) y `src/web/app/App.vue` (`<img class="header-emblema" :src="emblemaUrl">`) dentro de `.header-art` (`src/web/estilos/02-header-brand.css`) |
| `art/favicon-firenze.png` | Favicon de la pestaña e icono de aplicación (`icon` y `apple-touch-icon`). | 512 × 512 px | PNG con alfa (4 bandas) | 140 552 | 137,3 | `docs/art/originals/lote-01/favicon-firenze.png` | Sí | `index.html` (`<link rel="icon" type="image/png" ...>` y `<link rel="apple-touch-icon" ...>` hacia `./art/favicon-firenze.png`) |

### 2.2 Cabeceras exteriores

Cinco paisajes exteriores de Florencia y la Toscana, opacos, de 1920 × 640 px
(proporción 3:1). La aplicación elige uno al azar en cada carga, lo rota al
pulsar la cabecera y vuelve a Inicio, como en Connect IV y Jade VI, y lo muestra
recortado con `object-fit: cover` bajo el emblema.

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/cabecera-01-arno.webp` | Cabecera rotativa: Florencia vista desde el Arno al amanecer, con Ponte Vecchio y la cúpula al fondo. | 1920 × 640 px | WebP sin alfa (3 bandas) | 412 546 | 402,9 | `docs/art/originals/lote-01/cabecera-01-arno.png` | Sí | `src/web/app/App.vue` (`CABECERAS`), `src/web/app/App.vue` (selección aleatoria y `indiceCabecera`/`cabeceraUrl`) y `src/web/app/App.vue` (`<img class="header-paisaje" :src="cabeceraUrl">`); composición en `src/web/estilos/02-header-brand.css` |
| `art/cabecera-02-duomo.webp` | Cabecera rotativa: la cúpula de Santa María del Fiore y los tejados de terracota a mediodía. | 1920 × 640 px | WebP sin alfa (3 bandas) | 403 880 | 394,4 | `docs/art/originals/lote-01/cabecera-02-duomo.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-03-palazzo.webp` | Cabecera rotativa: Palazzo della Signoria y la plaza florentina al atardecer. | 1920 × 640 px | WebP sin alfa (3 bandas) | 386 098 | 377,0 | `docs/art/originals/lote-01/cabecera-03-palazzo.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-04-jardin.webp` | Cabecera rotativa: jardines y villa toscana entre cipreses y olivos, con luz dorada. | 1920 × 640 px | WebP sin alfa (3 bandas) | 463 006 | 452,2 | `docs/art/originals/lote-01/cabecera-04-jardin.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-05-colinas.webp` | Cabecera rotativa: vista panorámica de Florencia desde las colinas de Fiesole, con luz de mañana. | 1920 × 640 px | WebP sin alfa (3 bandas) | 364 824 | 356,3 | `docs/art/originals/lote-01/cabecera-05-colinas.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |

La composición de cabecera está definida en `src/web/estilos/02-header-brand.css`:
`.cabecera` y `.marca`, `.header-art` (`overflow: hidden`),
`.header-paisaje` (`object-fit: cover`), el velo de
`.header-art::after` y `.marca-cartela` / `.header-emblema`
(superpuesto y centrado).

### 2.3 Tablero, fichas y barras

Cinco recursos del lote 03 para el tablero de Reversi 8×8 y las barras
ornamentales de Jugar. El marco de 800 × 800 px con alfa deja un hueco interior
transparente de 620 × 620 px (margen del 11,25 % y hueco del 77,5 %) donde se
dibuja la cuadrícula; las fichas clara y oscura miden 256 × 256 px con alfa; y
las barras de turno (1200 × 207 px, burdeos) y marcador (1200 × 209 px, azul
ultramar) se recortan de los márgenes transparentes de sus originales. El
módulo `src/web/contenido/materiales.ts` define las diez rutas de materiales y la
geometría del hueco (11,25 % + 77,5 % + 11,25 % = 100 %), y el componente
`Board` se reutiliza en la portada, la preparación, Jugar y Academia (`src/web/academia/Academia.vue`) y en la lección (`src/web/duelo/Lesson.vue`). Las casillas se texturan con mármol (claras) y nogal (oscuras) (`src/web/estilos/11-board-pieces.css`), el marco se atenúa con un velo (`src/web/estilos/11-board-pieces.css`), las coordenadas van en medallones dentro del marco (`src/web/estilos/11-board-pieces.css`) y las fichas llevan aro, sombra y brillo con volteo animado (`src/web/estilos/11-board-pieces.css`); la barra de estado de tres zonas usa `barra-marcador` y `barra-turno` como `border-image` (`src/web/duelo/DueloMesa.vue`).

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `tablero/marco-tablero.webp` | Marco o mesa del tablero 8×8, atenuado con un velo para que domine la superficie de juego; hueco interior transparente de 620 × 620 px donde se dibuja la cuadrícula, con coordenadas en medallón. | 800 × 800 px | WebP con alfa (4 bandas) | 107 474 | 105,0 | `docs/art/originals/lote-03/marco-tablero.png` | Sí | `src/web/duelo/Board.vue` (`--marco-tablero` en `estiloTablero` y `.board-marco`), `src/web/estilos/11-board-pieces.css` (`.board-marco` y `.board` con el hueco), `src/web/estilos/11-board-pieces.css` (`.board-marco::before`) y `src/web/contenido/materiales.ts` (`MATERIALES.marcoTablero`) |
| `tablero/ficha-clara.webp` | Ficha clara de marfil con aro interior grabado; piezas blancas del tablero y muestra de blancas en la barra de estado. | 256 × 256 px | WebP con alfa (4 bandas) | 18 056 | 17,6 | `docs/art/originals/lote-03/ficha-clara.png` | Sí | `src/web/duelo/Board.vue` (`--ficha-clara`), `src/web/estilos/11-board-pieces.css` (`.piece` y `.piece--white`) y `src/web/duelo/DueloMesa.vue` (`.estado-turno-ficha`) |
| `tablero/ficha-oscura.webp` | Ficha oscura de nogal con lirio estilizado; piezas negras del tablero y muestra de negras en la barra de estado. | 256 × 256 px | WebP con alfa (4 bandas) | 16 136 | 15,8 | `docs/art/originals/lote-03/ficha-oscura.png` | Sí | `src/web/duelo/Board.vue` (`--ficha-oscura`), `src/web/estilos/11-board-pieces.css` (`.piece--black`) y `src/web/duelo/DueloMesa.vue` (`.estado-turno-ficha`) |
| `tablero/barra-turno.webp` | Barra burdeos ornamental del estado del duelo cuando juega el rival o la partida se pierde; usada como `border-image` en la barra de tres zonas. | 1200 × 207 px | WebP con alfa (4 bandas) | 61 792 | 60,3 | `docs/art/originals/lote-03/barra-turno.png` | Sí | `src/web/app/App.vue` (`--art-barra-turno`) y `src/web/duelo/DueloMesa.vue` (`.estado-turno` y su variante de turno rival o derrota) |
| `tablero/barra-marcador.webp` | Barra azul ultramar ornamental del estado del duelo cuando juegas, ganas o empatas; usada como `border-image` en la barra de tres zonas, con el marcador de negras y blancas dentro. | 1200 × 209 px | WebP con alfa (4 bandas) | 56 312 | 55,0 | `docs/art/originals/lote-03/barra-marcador.png` | Sí | `src/web/app/App.vue` (`--art-barra-marcador`) y `src/web/duelo/DueloMesa.vue` (`.estado-turno`) |

Suma de los 5 recursos: 259 770 bytes (253,7 KiB). `src/web/materiales.test.ts`
(3 pruebas) verifica las diez claves de `MATERIALES`, la existencia de los
diez ficheros en `public/art/` y la geometría 11,25 + 77,5 + 11,25 = 100.

### 2.4 Materiales y manuscrito

Cinco recursos: cuatro del lote 03 para los paneles de lectura y el cuero
teñido compartido con Connect IV. Las texturas de nogal (1024 × 1024 px, sin
alfa) y mármol (1024 × 1024 px, sin alfa) cubren el panel con
`background-size: cover` bajo un velo del 92 % en Jugar y del 94 % en Progreso;
la textura de cuero (512 × 512 px, con alfa) cubre Configuración bajo un velo
del 92 %. El cuero teñido (300 × 300 px, con alfa) se repite como mosaico a
`--fz-grupo-cuero-tamano` en los paneles de grupo y en la columna de
ilustración de la ficha narrativa. El manuscrito base (1086 × 1448 px, sin
alfa) es el fondo editorial del panel de Academia, con el contenido en HTML y
un velo del 88 % (82 % en tema oscuro).

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `materiales/textura-nogal.webp` | Textura de nogal bajo velo del 92 % en el panel de cabecera de Jugar y en las casillas oscuras del tablero. | 1024 × 1024 px | WebP sin alfa (3 bandas) | 169 114 | 165,2 | `docs/art/originals/lote-03/textura-nogal.png` | Sí | `src/web/app/App.vue` (`--art-textura-nogal`), `src/web/duelo/Board.vue` (`--textura-nogal`), `src/web/estilos/09-parchment-panels.css` y `src/web/estilos/11-board-pieces.css` (`.cell`) |
| `materiales/textura-marmol.webp` | Textura de mármol bajo velo del 94 % en el panel de Progreso y en las casillas claras del tablero. | 1024 × 1024 px | WebP sin alfa (3 bandas) | 28 876 | 28,2 | `docs/art/originals/lote-03/textura-marmol.png` | Sí | `src/web/app/App.vue` (`--art-textura-marmol`), `src/web/duelo/Board.vue` (`--textura-marmol`), `src/web/estilos/09-parchment-panels.css` y `src/web/estilos/11-board-pieces.css` (`.cell`) |
| `materiales/textura-cuero.webp` | Textura de cuero bajo velo del 92 % en el panel de Configuración. | 512 × 512 px | WebP con alfa (4 bandas) | 71 928 | 70,2 | `docs/art/originals/lote-03/textura-cuero.png` | Sí | `src/web/app/App.vue` (`--art-textura-cuero`) y `src/web/estilos/09-parchment-panels.css` (`.vista--configuracion .vista-panel`) |
| `materiales/textura-cuero-tenido.webp` | Cuero teñido de colección (Connect IV) repetido como mosaico en los paneles de personalidades y adversarios y en la columna de ilustración de la ficha narrativa. | 300 × 300 px | WebP con alfa (4 bandas) | 57 690 | 56,3 | `docs/art/originals/coleccion/leather-original.png` | Sí | `src/web/contenido/materiales.ts` (`MATERIALES.texturaCueroTenido` y `recursosMateriales`), `src/web/app/App.vue` (`--art-cuero-tenido` en `estiloRecursos`), `src/web/comun/PanelElenco.vue`, `src/web/duelo/PanelDuelo.vue`, `src/web/comun/FichaPersonaje.vue` y `src/web/tema.css` |
| `materiales/manuscrito-base.webp` | Fondo editorial del panel de Academia, con el contenido en HTML. | 1086 × 1448 px | WebP sin alfa (3 bandas) | 226 844 | 221,5 | `docs/art/originals/lote-03/manuscrito-base.png` | Sí | `src/web/app/App.vue` (`--art-manuscrito`) y `src/web/estilos/09-parchment-panels.css` (`.vista--academia .vista-panel`, con variante oscura) |

Suma de los 5 recursos: 554 452 bytes (541,5 KiB). La suma del lote 03
completo servido es 756 532 bytes (738,8 KiB); con el cuero teñido de colección
el conjunto de materiales suma 554 452 bytes.

### 2.5 Escenas ambientales día/noche

Ocho escenas interiores en cuatro parejas de día y noche de composición
idéntica, opacas, de 1672 × 941 px. La interfaz muestra cada pareja como fondo
de la vista correspondiente con `background-size: cover` (sin deformar) y elige
la variante diurna o nocturna con `prefers-color-scheme`. La solicitud 02 pedía
1920 × 1080 px; ChatGPT entregó 1672 × 941 px y Alfredo indicó conservar la
resolución original de 1672 × 941 px. Los protagonistas de la portada no forman
parte de este lote y se producirán posteriormente como recursos independientes.

El cambio día/noche respeta el selector de apariencia (claro, oscuro o automático),
persistido en `firenze.preferencias` y aplicado con `data-apariencia` en el elemento raíz
(`src/web/comun/apariencia.ts`, `src/web/app/App.vue`, `src/web/tema.css`, `src/web/estilos/04-content-scenes.css`);
el modo automático no fija atributo y sigue `prefers-color-scheme`.

_8 recursos; 8 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `escenas/portada-dia.webp` | Escena de portada (día): loggia o balcón florentino con la cúpula al fondo y mesa con tablero de Reversi; hero de Inicio. | 1672 × 941 px | WebP sin alfa (3 bandas) | 282 178 | 275,6 | `docs/art/originals/lote-02/portada-dia.png` | Sí | `src/web/contenido/escenas.ts` (`ESCENAS.portada.dia`), `src/web/contenido/escenas.ts` (`VISTA_ESCENA.inicio`), `src/web/app/App.vue` (`estiloEscena`) y `src/web/app/App.vue` (`:style="estiloEscena('inicio')"`); fondo en `src/web/estilos/04-content-scenes.css` |
| `escenas/portada-noche.webp` | Escena de portada (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 301 900 | 294,8 | `docs/art/originals/lote-02/portada-noche.png` | Sí | Igual que portada-dia con `ESCENAS.portada.noche` y la variante `--escena-noche` de `src/web/estilos/04-content-scenes.css` (`@media (prefers-color-scheme: dark)` y `data-apariencia="oscuro"`) |
| `escenas/duelo-dia.webp` | Escena de duelo (día): sala renacentista con mesa de nogal y tablero de Reversi 8×8; fondo de Jugar, donde se muestra entera a su proporción 1672:941 y se desvanece al pie. | 1672 × 941 px | WebP sin alfa (3 bandas) | 279 326 | 272,8 | `docs/art/originals/lote-02/duelo-dia.png` | Sí | `src/web/contenido/escenas.ts` (`ESCENAS.duelo.dia`), `src/web/contenido/escenas.ts` (`VISTA_ESCENA.duelo`), `src/web/app/App.vue` (`estiloEscena`) y `src/web/app/App.vue` (`:style="estiloEscena('jugar')"`); fondo en `src/web/estilos/04-content-scenes.css` |
| `escenas/duelo-noche.webp` | Escena de duelo (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 243 276 | 237,6 | `docs/art/originals/lote-02/duelo-noche.png` | Sí | Igual que duelo-dia con `ESCENAS.duelo.noche` y la variante `--escena-noche` de `src/web/estilos/04-content-scenes.css` |
| `escenas/academia-dia.webp` | Escena de Academia (día): sala de manuscritos iluminados y atriles; fondo de Academia. | 1672 × 941 px | WebP sin alfa (3 bandas) | 342 184 | 334,2 | `docs/art/originals/lote-02/academia-dia.png` | Sí | `src/web/contenido/escenas.ts` (`ESCENAS.academia.dia`), `src/web/contenido/escenas.ts` (`VISTA_ESCENA.academia`), `src/web/app/App.vue` (`estiloEscena`) y `src/web/app/App.vue` (`:style="estiloEscena('academia')"`); fondo en `src/web/estilos/04-content-scenes.css` |
| `escenas/academia-noche.webp` | Escena de Academia (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 301 264 | 294,2 | `docs/art/originals/lote-02/academia-noche.png` | Sí | Igual que academia-dia con `ESCENAS.academia.noche` y la variante `--escena-noche` de `src/web/estilos/04-content-scenes.css` |
| `escenas/honores-dia.webp` | Escena de honores (día): galería de palazzo con medallones heráldicos; fondo de Progreso y de Configuración (secciones independientes). | 1672 × 941 px | WebP sin alfa (3 bandas) | 332 062 | 324,3 | `docs/art/originals/lote-02/honores-dia.png` | Sí | `src/web/contenido/escenas.ts` (`ESCENAS.honores.dia`), `src/web/contenido/escenas.ts` (`VISTA_ESCENA.progreso` y `VISTA_ESCENA.configuracion`), `src/web/app/App.vue` (`estiloEscena`), `src/web/app/App.vue` (`:style="estiloEscena('progreso')"`) y `src/web/app/App.vue` (`:style="estiloEscena('configuracion')"`); fondo en `src/web/estilos/04-content-scenes.css` |
| `escenas/honores-noche.webp` | Escena de honores (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 354 506 | 346,2 | `docs/art/originals/lote-02/honores-noche.png` | Sí | Igual que honores-dia con `ESCENAS.honores.noche` y la variante `--escena-noche` de `src/web/estilos/04-content-scenes.css` |

Suma de las 8 escenas: 2 436 696 bytes (2 379,6 KiB). Las reglas de las cuatro
parejas, las ocho rutas únicas y las cuatro asignaciones de vista están cubiertas
por `src/web/escenas.test.ts` (3 pruebas).

### 2.6 Iconografía

Treinta y tres iconos: los 31 del lote 04 y los 2 del lote 07, todos de
256 × 256 px y WebP con alfa (4 bandas), sin reescalar desde sus originales. Se
sirven desde `public/art/iconos/`. El módulo `src/web/contenido/iconos.ts` declara las 33
claves (`ICONOS`), la tabla `ICONO_APARIENCIA` y las utilidades `rutaIcono` y
`recursosIconos`. La hoja `src/web/estilos/08-buttons.css` define la base `.boton`
(`src/web/estilos/08-buttons.css`) y el icono `.boton-icono` de 22 px
(`src/web/estilos/08-buttons.css`), con un desplazamiento para `.notice .boton-icono`
(`src/web/estilos/12-score-turn-notices.css`); los botones de icono de la cabecera
(`.accion-cabecera`, `44 × 44 px` con `.boton-icono` de 24 px) usan
`src/web/estilos/03-nav-band.css`.

Los 33 iconos tienen consumo visual hoy. Los dos iconos de bloqueo del lote 04
(`icono-estado-bloqueado` e `icono-candado`) carecían de consumidor visual y se
retiraron de `public/art/iconos/`, de `public/sw.js` (`ARTE`) y de
`src/web/contenido/iconos.ts`; sus originales se conservan sin servir (§3 y §4). En la
Academia se consumen `icono-reiniciar`, `icono-comprobar`
e `icono-ver-solucion` en los controles de demostración y práctica
(`src/web/academia/componentes/AcademiaDemoPanel.vue` y `src/web/academia/componentes/AcademiaPracticaPanel.vue`). En el duelo se consumen `icono-sugerencia`, `icono-aviso`,
`icono-deshacer` y `icono-abandonar` en los botones de ayuda y gestión
(`src/web/duelo/DueloMensajes.vue` y `src/web/duelo/DueloAcciones.vue`) e `icono-cerrar` en la salida de la
cabecera (`src/web/duelo/DueloCabecera.vue`). El icono `icono-continuar` se usa en el botón
«Continuar partida» del hero cuando hay una partida recuperable. Los cuatro iconos de modalidad
(`icono-modalidad-clasica`, `icono-modalidad-rapida`,
`icono-modalidad-mejor-de-tres` y `icono-modalidad-entrenamiento`) se consumen
como emblemas circulares de las tarjetas de modalidades de la portada. Los dos
iconos de sonido
(`icono-sonido-activo` e `icono-sonido-silenciado`) se usan en el botón de
sonido de la cabecera. `icono-cerrar` e `icono-confirmar` tienen consumo real en
el diálogo de ficha y en los paneles del elenco; los dos iconos del lote 07
(`icono-personaje` e `icono-adversario`) identifican los paneles de
personalidades y adversarios de la portada.

_33 recursos; 33 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `iconos/icono-inicio.webp` | Acceso a la sección Inicio. | 256 × 256 px | WebP con alfa (4 bandas) | 20 382 | 19,9 | `docs/art/originals/lote-04/icono-inicio.png` | Sí | `src/web/app/App.vue` (`VISTAS`, clave `inicio`), `src/web/app/App.vue` (`.nav-boton` con `.boton-icono`) y `src/web/contenido/iconos.ts` (`ICONOS.inicio`) |
| `iconos/icono-jugar.webp` | Acceso a la sección Jugar. | 256 × 256 px | WebP con alfa (4 bandas) | 16 650 | 16,3 | `docs/art/originals/lote-04/icono-jugar.png` | Sí | `src/web/app/App.vue` (`VISTAS`), `src/web/app/App.vue` (`.nav-boton`) y `src/web/app/VistaInicio.vue` (botón «Jugar ahora» del hero); `src/web/contenido/iconos.ts` |
| `iconos/icono-academia.webp` | Acceso a la sección Academia. | 256 × 256 px | WebP con alfa (4 bandas) | 16 720 | 16,3 | `docs/art/originals/lote-04/icono-academia.png` | Sí | `src/web/app/App.vue` (`VISTAS`), `src/web/app/App.vue` (`.nav-boton`) y `src/web/app/VistaInicio.vue` (botones «Entrar en la Academia.» del hero y de la sección de Academia); `src/web/contenido/iconos.ts` |
| `iconos/icono-progreso.webp` | Acceso a la sección Progreso. | 256 × 256 px | WebP con alfa (4 bandas) | 21 374 | 20,9 | `docs/art/originals/lote-04/icono-progreso.png` | Sí | `src/web/app/App.vue` (`VISTAS`), `src/web/app/App.vue` (`.nav-boton`) y `src/web/contenido/iconos.ts` (`ICONOS.progreso`) |
| `iconos/icono-configuracion.webp` | Acceso a la sección Configuración. | 256 × 256 px | WebP con alfa (4 bandas) | 22 154 | 21,6 | `docs/art/originals/lote-04/icono-configuracion.png` | Sí | `src/web/app/App.vue` (`VISTAS`), `src/web/app/App.vue` (`.nav-boton`) y `src/web/contenido/iconos.ts` (`ICONOS.configuracion`) |
| `iconos/icono-sonido-activo.webp` | Sonido activado en la cabecera: botón de icono del control de sonido cuando la preferencia `sonido` está activa. | 256 × 256 px | WebP con alfa (4 bandas) | 20 036 | 19,6 | `docs/art/originals/lote-04/icono-sonido-activo.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.sonidoActivo` y `recursosIconos`), `src/web/app/App.vue` (`alternarSonido`, `:aria-pressed="sonido"` e icono `sonidoActivo`/`sonidoSilenciado` en `.accion-cabecera`) y `src/web/comun/sonido.ts` (`crearReproductorSonido` con `AudioContext` perezoso) |
| `iconos/icono-sonido-silenciado.webp` | Sonido silenciado en la cabecera: botón de icono del control de sonido cuando la preferencia `sonido` está desactivada. | 256 × 256 px | WebP con alfa (4 bandas) | 19 304 | 18,9 | `docs/art/originals/lote-04/icono-sonido-silenciado.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.sonidoSilenciado` y `recursosIconos`), `src/web/app/App.vue` (`alternarSonido`, `:aria-pressed="sonido"` e icono `sonidoActivo`/`sonidoSilenciado` en `.accion-cabecera`) y `src/web/comun/sonido.ts` (`crearReproductorSonido` con `AudioContext` perezoso) |
| `iconos/icono-tema-automatico.webp` | Tema automático (sigue al sistema) en el botón de apariencia de la cabecera y en el selector de Configuración. | 256 × 256 px | WebP con alfa (4 bandas) | 23 426 | 22,9 | `docs/art/originals/lote-04/icono-tema-automatico.png` | Sí | `src/web/contenido/iconos.ts` (`ICONO_APARIENCIA['']`), `src/web/app/App.vue` (`iconoApariencia`), `src/web/app/App.vue` (botón de apariencia de la cabecera que cicla con `ciclarApariencia`) y `src/web/duelo/preparacion/ReglasPreparacion.vue` (selector de Configuración) |
| `iconos/icono-tema-claro.webp` | Tema claro en el botón de apariencia de la cabecera y en el selector de Configuración. | 256 × 256 px | WebP con alfa (4 bandas) | 21 694 | 21,2 | `docs/art/originals/lote-04/icono-tema-claro.png` | Sí | `src/web/contenido/iconos.ts` (`ICONO_APARIENCIA.claro`), `src/web/app/App.vue` (`iconoApariencia`), `src/web/app/App.vue` (botón de apariencia de la cabecera que cicla con `ciclarApariencia`) y `src/web/duelo/preparacion/ReglasPreparacion.vue` (selector de Configuración) |
| `iconos/icono-tema-oscuro.webp` | Tema oscuro en el botón de apariencia de la cabecera y en el selector de Configuración. | 256 × 256 px | WebP con alfa (4 bandas) | 16 812 | 16,4 | `docs/art/originals/lote-04/icono-tema-oscuro.png` | Sí | `src/web/contenido/iconos.ts` (`ICONO_APARIENCIA.oscuro`), `src/web/app/App.vue` (`iconoApariencia`), `src/web/app/App.vue` (botón de apariencia de la cabecera que cicla con `ciclarApariencia`) y `src/web/duelo/preparacion/ReglasPreparacion.vue` (selector de Configuración) |
| `iconos/icono-continuar.webp` | Continuar una partida recuperable. | 256 × 256 px | WebP con alfa (4 bandas) | 23 586 | 23,0 | `docs/art/originals/lote-04/icono-continuar.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.continuar` y `recursosIconos`), `src/web/app/VistaInicio.vue` (botón «Continuar partida» del hero con `iconos.continuar`) y `src/web/estilos/21-home.css` (`.continuar` y `.continuar .boton-icono`) |
| `iconos/icono-cerrar.webp` | Cerrar diálogos y paneles y salir del duelo. | 256 × 256 px | WebP con alfa (4 bandas) | 20 896 | 20,4 | `docs/art/originals/lote-04/icono-cerrar.png` | Sí | `src/web/comun/FichaPersonaje.vue` (botón de cierre con `iconos.cerrar`), `src/web/duelo/DueloCabecera.vue` (salida de la cabecera del duelo) y `src/web/contenido/iconos.ts` (`ICONOS.cerrar`) |
| `iconos/icono-anterior.webp` | Paso o página anterior. | 256 × 256 px | WebP con alfa (4 bandas) | 12 608 | 12,3 | `docs/art/originals/lote-04/icono-anterior.png` | Sí | `src/web/duelo/Lesson.vue` (botón «Volver» de la lección, con `volverLabel`) y `src/web/duelo/Lesson.vue` (`recursosIconos`), y `src/web/comun/FichaPersonaje.vue` (flecha lateral con `iconos.anterior`) |
| `iconos/icono-siguiente.webp` | Paso o página siguiente. | 256 × 256 px | WebP con alfa (4 bandas) | 12 220 | 11,9 | `docs/art/originals/lote-04/icono-siguiente.png` | Sí | `src/web/duelo/Lesson.vue` (botón «Ejecutar demostración») y `src/web/duelo/Lesson.vue` (`recursosIconos`), y `src/web/comun/FichaPersonaje.vue` (flecha lateral con `iconos.siguiente`) |
| `iconos/icono-confirmar.webp` | Confirmar una acción o un diálogo. | 256 × 256 px | WebP con alfa (4 bandas) | 13 018 | 12,7 | `docs/art/originals/lote-04/icono-confirmar.png` | Sí | `src/web/comun/PanelElenco.vue` (distintivo de figura seleccionada con `iconos.confirmar`), `src/web/comun/FichaPersonaje.vue` (botón «Elegir» con `iconos.confirmar`) y `src/web/contenido/iconos.ts` (`ICONOS.confirmar`) |
| `iconos/icono-sugerencia.webp` | Mostrar una sugerencia de jugada y el mensaje de ayuda del duelo. | 256 × 256 px | WebP con alfa (4 bandas) | 13 846 | 13,5 | `docs/art/originals/lote-04/icono-sugerencia.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.sugerencia`), `src/web/duelo/DueloMensajes.vue` y `src/web/duelo/DueloAcciones.vue` (icono del aviso de sugerencia) y `src/web/duelo/DueloAcciones.vue` (botón «Sugerir jugada») |
| `iconos/icono-aviso.webp` | Mostrar un aviso de jugada y del pase o del error. | 256 × 256 px | WebP con alfa (4 bandas) | 15 042 | 14,7 | `docs/art/originals/lote-04/icono-aviso.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.aviso`), `src/web/duelo/DueloMensajes.vue` y `src/web/duelo/DueloAcciones.vue` (avisos del duelo) y `src/web/app/App.vue` (`illegalNotice`, `avisoMaquina` y `saveNotice`) |
| `iconos/icono-deshacer.webp` | Deshacer la última jugada en entrenamiento. | 256 × 256 px | WebP con alfa (4 bandas) | 15 444 | 15,1 | `docs/art/originals/lote-04/icono-deshacer.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.deshacer`) y `src/web/duelo/DueloAcciones.vue` (botón «Deshacer») |
| `iconos/icono-abandonar.webp` | Salir al inicio y abandonar la partida en curso. | 256 × 256 px | WebP con alfa (4 bandas) | 19 974 | 19,5 | `docs/art/originals/lote-04/icono-abandonar.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.abandonar`) y `src/web/duelo/DueloAcciones.vue` (botón «Salir al inicio») |
| `iconos/icono-nueva-partida.webp` | Iniciar una nueva partida. | 256 × 256 px | WebP con alfa (4 bandas) | 17 078 | 16,7 | `docs/art/originals/lote-04/icono-nueva-partida.png` | Sí | `src/web/duelo/DueloAcciones.vue` (botón «Jugar de nuevo» con `iconos.nuevaPartida`) |
| `iconos/icono-como-jugar.webp` | Abrir la ayuda breve de cómo se juega desde el duelo. | 256 × 256 px | WebP con alfa (4 bandas) | 23 624 | 23,1 | `docs/art/originals/lote-04/icono-como-jugar.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.comoJugar`), `src/web/duelo/DueloAcciones.vue` (botón «Encerrar y voltear fichas» del duelo, `iconos.comoJugar`) |
| `iconos/icono-reiniciar.webp` | Reiniciar la demostración o el ejercicio de la Academia. | 256 × 256 px | WebP con alfa (4 bandas) | 19 284 | 18,8 | `docs/art/originals/lote-04/icono-reiniciar.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.reiniciar`) y `src/web/academia/componentes/AcademiaDemoPanel.vue` y `src/web/academia/componentes/AcademiaPracticaPanel.vue` (botones «Reiniciar» de demostración y ejercicio, `iconos.reiniciar`) |
| `iconos/icono-comprobar.webp` | Comprobar la solución del ejercicio. | 256 × 256 px | WebP con alfa (4 bandas) | 16 724 | 16,3 | `docs/art/originals/lote-04/icono-comprobar.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.comprobar`) y `src/web/academia/componentes/AcademiaPracticaPanel.vue` (botón «Comprobar» del ejercicio, `iconos.comprobar`) |
| `iconos/icono-ver-solucion.webp` | Mostrar la solución del ejercicio. | 256 × 256 px | WebP con alfa (4 bandas) | 21 742 | 21,2 | `docs/art/originals/lote-04/icono-ver-solucion.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.verSolucion`) y `src/web/academia/componentes/AcademiaPracticaPanel.vue` (botón «Ver solución» del ejercicio, `iconos.verSolucion`) |
| `iconos/icono-modalidad-clasica.webp` | Modalidad clásica como emblema circular de la tarjeta de modalidades de la portada. | 256 × 256 px | WebP con alfa (4 bandas) | 19 706 | 19,2 | `docs/art/originals/lote-04/icono-modalidad-clasica.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.modalidadClasica`), `src/web/contenido/modalidades.ts; src/web/app/VistaInicio.vue` (`MODOS_PORTADA` y tarjeta de modalidad) y `src/web/estilos/21-home.css` (`.modo-emblema`) |
| `iconos/icono-modalidad-rapida.webp` | Modalidad rápida como emblema circular de la tarjeta de modalidades de la portada. | 256 × 256 px | WebP con alfa (4 bandas) | 13 740 | 13,4 | `docs/art/originals/lote-04/icono-modalidad-rapida.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.modalidadRapida`), `src/web/contenido/modalidades.ts; src/web/app/VistaInicio.vue` (`MODOS_PORTADA` y tarjeta de modalidad) y `src/web/estilos/21-home.css` (`.modo-emblema`) |
| `iconos/icono-modalidad-mejor-de-tres.webp` | Modalidad mejor de tres como emblema circular de la tarjeta de modalidades de la portada. | 256 × 256 px | WebP con alfa (4 bandas) | 19 326 | 18,9 | `docs/art/originals/lote-04/icono-modalidad-mejor-de-tres.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.modalidadMejorDeTres`), `src/web/contenido/modalidades.ts; src/web/app/VistaInicio.vue` (`MODOS_PORTADA` y tarjeta de modalidad) y `src/web/estilos/21-home.css` (`.modo-emblema`) |
| `iconos/icono-modalidad-entrenamiento.webp` | Modalidad de entrenamiento como emblema circular de la tarjeta de modalidades de la portada. | 256 × 256 px | WebP con alfa (4 bandas) | 20 706 | 20,2 | `docs/art/originals/lote-04/icono-modalidad-entrenamiento.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.modalidadEntrenamiento`), `src/web/contenido/modalidades.ts; src/web/app/VistaInicio.vue` (`MODOS_PORTADA` y tarjeta de modalidad) y `src/web/estilos/21-home.css` (`.modo-emblema`) |
| `iconos/icono-estado-victoria.webp` | Resultado de victoria. | 256 × 256 px | WebP con alfa (4 bandas) | 18 836 | 18,4 | `docs/art/originals/lote-04/icono-estado-victoria.png` | Sí | `src/web/duelo/DueloMesa.vue` (`iconoResultado`, `victoria`) y `src/web/duelo/DueloMesa.vue` (icono del estado en la barra de turno); el jugador juega negras por defecto (`src/persistencia/preferencias.ts`) |
| `iconos/icono-estado-derrota.webp` | Resultado de derrota. | 256 × 256 px | WebP con alfa (4 bandas) | 18 040 | 17,6 | `docs/art/originals/lote-04/icono-estado-derrota.png` | Sí | `src/web/duelo/DueloMesa.vue` (`iconoResultado`, `derrota`) y `src/web/duelo/DueloMesa.vue` (icono del estado en la barra de turno) |
| `iconos/icono-estado-empate.webp` | Resultado de empate. | 256 × 256 px | WebP con alfa (4 bandas) | 21 850 | 21,3 | `docs/art/originals/lote-04/icono-estado-empate.png` | Sí | `src/web/duelo/DueloMesa.vue` (`iconoResultado`, `empate`) y `src/web/duelo/DueloMesa.vue` (icono del estado en la barra de turno) |
| `iconos/icono-personaje.webp` | Personalidades del elenco: cabecera de su panel y botón «Elegir personalidad». | 256 × 256 px | WebP con alfa (4 bandas) | 14 642 | 14,3 | `docs/art/originals/lote-07/icono-personaje.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.personaje` y `recursosIconos`), `src/web/comun/PanelElenco.vue` (`iconoGrupo` en cabecera y botón) y `src/web/app/VistaInicio.vue` (portada) |
| `iconos/icono-adversario.webp` | Adversarios del elenco: cabecera de su panel y botón «Elegir adversario». | 256 × 256 px | WebP con alfa (4 bandas) | 15 470 | 15,1 | `docs/art/originals/lote-07/icono-adversario.png` | Sí | `src/web/contenido/iconos.ts` (`ICONOS.adversario` y `recursosIconos`), `src/web/comun/PanelElenco.vue` (`iconoGrupo` en cabecera y botón) y `src/web/app/VistaInicio.vue` (portada) |

Suma de los 33 recursos: 605 954 bytes (591,8 KiB). `src/web/iconos.test.ts`
(3 pruebas) verifica las 33 claves de `ICONOS`, la existencia de los 33 ficheros
en `public/art/iconos/` y la coincidencia de nombres con las tablas de
`docs/art-requests/04-iconografia.md` (33 solicitados menos los dos retirados)
y `docs/art-requests/07-iconos-elenco.md` (2).

### 2.7 Ornamentos y pie

Cuatro recursos del lote 05, todos WebP con alfa (4 bandas), sin reescalar desde
sus originales: tres ornamentos en `public/art/ornamentos/` y la banda ilustrada
en `public/art/pie/`. El módulo `src/web/contenido/ornamentos.ts` declara las cuatro claves
(`ORNAMENTOS`), la ruta `rutaOrnamento` y `recursosOrnamentos`.

El **pie común** (`src/web/app/PieFirenze.vue`) muestra el separador sobre la banda y
se monta en `src/web/app/App.vue` al pie de las cinco secciones, oculto cuando la
lección está abierta (`v-if="!lessonOpen"`, `src/web/app/App.vue`); la banda mide
el ancho completo con tope de 1000 px (`src/web/estilos/17-footer.css`). Los
**paneles ornamentados** (`.panel-ornamentado`) son la cabecera de Jugar
(`.vista-cabecera`) y el panel de Academia, Progreso y Configuración
(`.vista-panel`): llevan la misma esquina en las cuatro esquinerías, espejadas
por CSS (`scaleX(-1)`, `scaleY(-1)` y `rotate(180deg)`), y la filigrana como
remate superior.

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `ornamentos/separador-ornamental.webp` | Separador ornamental horizontal entre secciones y filetes; se muestra centrado sobre la banda del pie común. | 1200 × 120 px | WebP con alfa (4 bandas) | 32 088 | 31,3 | `docs/art/originals/lote-05/separador-ornamental.png` | Sí | `src/web/contenido/ornamentos.ts` (`ORNAMENTOS.separador`), `src/web/comun/SeparadorOrnamental.vue`, `src/web/app/PieFirenze.vue` y `src/web/estilos/17-footer.css` (`.separador-ornamental`) |
| `ornamentos/esquina-ornamental.webp` | Esquina ornamental de paneles principales, repetida en las cuatro esquinerías y espejada según la esquina. | 240 × 240 px | WebP con alfa (4 bandas) | 7 922 | 7,7 | `docs/art/originals/lote-05/esquina-ornamental.png` | Sí | `src/web/contenido/ornamentos.ts` (`ORNAMENTOS.esquina`), `src/web/comun/EsquinasPanel.vue` (cuatro imágenes espejadas), `src/web/app/VistaInicio.vue` y `src/web/comun/PanelElenco.vue` (Inicio, Jugar, Academia, Progreso y Configuración) y `src/web/estilos/09-parchment-panels.css` (`.panel-esquina--si/sd/ii/id` con `scaleX(-1)`, `scaleY(-1)` y `rotate(180deg)`) |
| `ornamentos/filigrana-central.webp` | Filigrana ornamental centrada como remate superior de los paneles principales. | 640 × 72 px | WebP con alfa (4 bandas) | 18 448 | 18,0 | `docs/art/originals/lote-05/filigrana-central.png` | Sí | `src/web/contenido/ornamentos.ts` (`ORNAMENTOS.filigrana`), `src/web/comun/FiligranaCentral.vue`, `src/web/comun/FichaPersonaje.vue` y `src/web/duelo/DialogoResultado.vue` y `src/web/estilos/09-parchment-panels.css` (`.filigrana-central`) |
| `pie/banda-pie.webp` | Banda ilustrada del pie común con identidad FIRENZE, lirio florentino y lema «El arte de cambiar el destino». | 1920 × 640 px | WebP con alfa (4 bandas) | 417 970 | 408,2 | `docs/art/originals/lote-05/banda-pie.png` | Sí | `src/web/contenido/ornamentos.ts` (`ORNAMENTOS.bandaPie`), `src/web/app/PieFirenze.vue` (banda y `alt` «Firenze — El arte de cambiar el destino»), `src/web/app/PieFirenze.vue` y `src/web/estilos/17-footer.css` (`.pie`, `.pie-banda`) |

Suma de los 4 recursos: 476 428 bytes (465,3 KiB). `src/web/ornamentos.test.ts`
(4 pruebas) verifica las cuatro claves de `ORNAMENTOS`, la existencia de los
cuatro ficheros en `public/art/ornamentos/` y `public/art/pie/` y la
coincidencia de nombres con la tabla de
`docs/art-requests/05-ornamentos-y-pie.md`.

### 2.8 Elenco

Treinta recursos del lote 06 (Elenco), todos WebP sin reescalar desde sus
originales y servidos en `public/art/elenco/`: diez retratos opacos de
512 × 512 px (WebP sin alfa, 3 bandas), diez medallones con alfa real de
512 × 512 px (WebP con alfa, 4 bandas) y diez fichas de cuerpo entero con alfa
real de 1024 × 1536 px (WebP con alfa, 4 bandas), para los diez slugs del elenco
aprobado: cinco personalidades (`estratega`, `ingeniosa`, `profesor`,
`humanista`, `capitan`) y cinco adversarios (`aprendiz`, `rival`, `mecenas`,
`consejero`, `magnifico`).

El módulo `src/web/contenido/elenco.ts` declara el catálogo tipado (`PERSONALIDADES`,
`ADVERSARIOS`, `FIGURAS_ELENCO`, `FIGURAS_PERSONALIDADES`,
`FIGURAS_ADVERSARIOS`), las piezas (`PIEZAS_ELENCO`), la ruta
`rutaElenco(slug, pieza)` y `recursosElenco(base)`; `src/web/elenco.test.ts`
(6 pruebas) comprueba las diez figuras, sus campos aprobados, la
correspondencia con los cinco niveles de IA, las guardas, la existencia de las
30 piezas en `public/art/elenco/` y la coincidencia de nombres con
`docs/art-requests/06-elenco.md`. El flujo de consumo es: el **retrato** se
muestra en los paneles de protagonistas de la portada (`src/web/app/VistaInicio.vue`)
mediante `src/web/comun/PanelElenco.vue`, con el código de color de su grupo, el
mosaico de cuero teñido y el icono de grupo del lote 07; en Configuración se
muestra en `src/web/duelo/preparacion/ElencoPreparacion.vue` (`img.nivel-retrato`)
y `src/web/duelo/preparacion/PreviaPreparacion.vue` (`img.previa-retrato`); sirve
de respaldo de la ficha si falla la carga del
cuerpo entero; el **medallón** se muestra en el enfrentamiento del hero de la
portada (`src/web/app/VistaInicio.vue`) y en los paneles de jugador del
duelo mediante `src/web/duelo/PanelDuelo.vue` (`src/web/app/App.vue`), también con el
color de grupo y el cuero teñido; y la **ficha de cuerpo entero** se muestra en el
diálogo modal `src/web/comun/FichaPersonaje.vue` abierto desde `src/web/app/App.vue`, con
navegación y contenido resueltos en `src/web/contenido/fichas.ts`. `src/web/elenco.test.ts` también verifica que el directorio
`public/art/elenco/` coincide exactamente con las 30 rutas declaradas.

_30 recursos; 30 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `art/elenco/retrato-estratega.webp` | Retrato de El Estratega (personalidad) en los paneles de protagonistas de portada y Configuración, con el color verde inglés, el icono de grupo y el cuero teñido, y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 111 072 | 108,5 | `docs/art/originals/lote-06/retrato-estratega.png` | Sí | `src/web/contenido/elenco.ts` (`PIEZAS_ELENCO`, `rutaElenco`, `recursosElenco`), `src/web/comun/PanelElenco.vue` (`recursos.retrato` en `img.elenco-retrato`), `src/web/app/VistaInicio.vue` (portada), `src/web/duelo/preparacion/ElencoPreparacion.vue` (`personaje.retrato` y `nivel.retrato` en `img.nivel-retrato`) y `src/web/duelo/preparacion/PreviaPreparacion.vue` (`elenco.retrato` en `img.previa-retrato`), `src/web/contenido/fichas.ts` y `src/web/comun/FichaPersonaje.vue` (respaldo de la ficha) |
| `art/elenco/retrato-ingeniosa.webp` | Retrato de La Ingeniosa (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 111 990 | 109,4 | `docs/art/originals/lote-06/retrato-ingeniosa.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-profesor.webp` | Retrato de El Profesor (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 106 020 | 103,5 | `docs/art/originals/lote-06/retrato-profesor.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-humanista.webp` | Retrato de La Humanista (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 103 706 | 101,3 | `docs/art/originals/lote-06/retrato-humanista.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-capitan.webp` | Retrato de El Capitán (personalidad) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 117 436 | 114,7 | `docs/art/originals/lote-06/retrato-capitan.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-aprendiz.webp` | Retrato de El Aprendiz (adversario, nivel principiante) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 109 680 | 107,1 | `docs/art/originals/lote-06/retrato-aprendiz.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-rival.webp` | Retrato de El Rival (adversario, nivel fácil) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 107 216 | 104,7 | `docs/art/originals/lote-06/retrato-rival.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-mecenas.webp` | Retrato de La Mecenas (adversario, nivel normal) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 108 956 | 106,4 | `docs/art/originals/lote-06/retrato-mecenas.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-consejero.webp` | Retrato de El Consejero (adversario, nivel difícil) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 110 026 | 107,4 | `docs/art/originals/lote-06/retrato-consejero.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/retrato-magnifico.webp` | Retrato de El Magnífico (adversario, nivel experto) en los paneles de protagonistas de portada y Configuración y como respaldo de su ficha. | 512 × 512 px | WebP sin alfa (3 bandas) | 107 526 | 105,0 | `docs/art/originals/lote-06/retrato-magnifico.png` | Sí | Igual que el retrato de El Estratega (`src/web/comun/PanelElenco.vue`, `src/web/duelo/preparacion/ElencoPreparacion.vue`, `src/web/duelo/preparacion/PreviaPreparacion.vue`, `src/web/app/App.vue`, `src/web/contenido/fichas.ts`, `src/web/comun/FichaPersonaje.vue`) |
| `art/elenco/medallon-estratega.webp` | Medallón de El Estratega (personalidad) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 76 726 | 74,9 | `docs/art/originals/lote-06/medallon-estratega.png` | Sí | `src/web/contenido/elenco.ts`, `src/web/duelo/PanelDuelo.vue` (`recursos.medallon` en `img.duelo-medallon-imagen`) y `src/web/app/VistaInicio.vue; src/web/app/App.vue` (paneles de jugador de Jugar) |
| `art/elenco/medallon-ingeniosa.webp` | Medallón de La Ingeniosa (personalidad) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 78 342 | 76,5 | `docs/art/originals/lote-06/medallon-ingeniosa.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-profesor.webp` | Medallón de El Profesor (personalidad) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 76 332 | 74,5 | `docs/art/originals/lote-06/medallon-profesor.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-humanista.webp` | Medallón de La Humanista (personalidad) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 75 230 | 73,5 | `docs/art/originals/lote-06/medallon-humanista.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-capitan.webp` | Medallón de El Capitán (personalidad) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 80 864 | 79,0 | `docs/art/originals/lote-06/medallon-capitan.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-aprendiz.webp` | Medallón de El Aprendiz (adversario, nivel principiante) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 76 462 | 74,7 | `docs/art/originals/lote-06/medallon-aprendiz.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-rival.webp` | Medallón de El Rival (adversario, nivel fácil) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 76 018 | 74,2 | `docs/art/originals/lote-06/medallon-rival.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-mecenas.webp` | Medallón de La Mecenas (adversario, nivel normal) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 77 138 | 75,3 | `docs/art/originals/lote-06/medallon-mecenas.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-consejero.webp` | Medallón de El Consejero (adversario, nivel difícil) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 76 286 | 74,5 | `docs/art/originals/lote-06/medallon-consejero.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/medallon-magnifico.webp` | Medallón de El Magnífico (adversario, nivel experto) en el panel de jugador del duelo. | 512 × 512 px | WebP con alfa (4 bandas) | 74 196 | 72,5 | `docs/art/originals/lote-06/medallon-magnifico.png` | Sí | Igual que el medallón de El Estratega (`src/web/duelo/PanelDuelo.vue`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-estratega.webp` | Ficha de cuerpo entero de El Estratega (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 160 466 | 156,7 | `docs/art/originals/lote-06/cuerpo-estratega.png` | Sí | `src/web/contenido/elenco.ts`, `src/web/comun/FichaPersonaje.vue` (`imagenActual` e `img.ficha-imagen`), `src/web/contenido/fichas.ts` (`recursos.cuerpo`) y `src/web/app/App.vue` (diálogo abierto) |
| `art/elenco/cuerpo-ingeniosa.webp` | Ficha de cuerpo entero de La Ingeniosa (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 195 300 | 190,7 | `docs/art/originals/lote-06/cuerpo-ingeniosa.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-profesor.webp` | Ficha de cuerpo entero de El Profesor (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 172 552 | 168,5 | `docs/art/originals/lote-06/cuerpo-profesor.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-humanista.webp` | Ficha de cuerpo entero de La Humanista (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 182 726 | 178,4 | `docs/art/originals/lote-06/cuerpo-humanista.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-capitan.webp` | Ficha de cuerpo entero de El Capitán (personalidad) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 208 732 | 203,8 | `docs/art/originals/lote-06/cuerpo-capitan.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-aprendiz.webp` | Ficha de cuerpo entero de El Aprendiz (adversario, nivel principiante) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 134 598 | 131,4 | `docs/art/originals/lote-06/cuerpo-aprendiz.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-rival.webp` | Ficha de cuerpo entero de El Rival (adversario, nivel fácil) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 118 764 | 116,0 | `docs/art/originals/lote-06/cuerpo-rival.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-mecenas.webp` | Ficha de cuerpo entero de La Mecenas (adversario, nivel normal) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 199 432 | 194,8 | `docs/art/originals/lote-06/cuerpo-mecenas.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-consejero.webp` | Ficha de cuerpo entero de El Consejero (adversario, nivel difícil) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 168 144 | 164,2 | `docs/art/originals/lote-06/cuerpo-consejero.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |
| `art/elenco/cuerpo-magnifico.webp` | Ficha de cuerpo entero de El Magnífico (adversario, nivel experto) en el diálogo de ficha narrativa. | 1024 × 1536 px | WebP con alfa (4 bandas) | 175 558 | 171,4 | `docs/art/originals/lote-06/cuerpo-magnifico.png` | Sí | Igual que el cuerpo entero de El Estratega (`src/web/comun/FichaPersonaje.vue`, `src/web/contenido/fichas.ts`, `src/web/app/App.vue`) |

Suma de los 30 recursos: 3 577 494 bytes (3 493,6 KiB): retratos 1 093 628
bytes (1 068,0 KiB), medallones 767 594 bytes (749,6 KiB) y cuerpos enteros
1 716 272 bytes (1 676,0 KiB). `src/web/elenco.test.ts` (6 pruebas) cubre el
catálogo, la existencia y correspondencia de las 30 piezas y los campos
aprobados.

### 2.9 Academia

Dieciséis recursos del lote 08 servidos en `public/art/academia/`, sin reescalar
desde sus originales PNG: ocho portadas de tratado de 1200 × 1600 px (WebP con
alfa, 4 bandas) y ocho capitulares ilustradas de 512 × 512 px (WebP con alfa,
4 bandas). Las portadas no llevan texto y la interfaz superpone el número
romano y el título; cada capitular integra su letra mayúscula ilustrada como
única letra de la pieza.

Las ocho **portadas** tienen consumo visual en la portada de Inicio y en la
Academia: `src/web/contenido/academiaArte.ts` declara `PORTADAS_ACADEMIA`,
`rutaPortadaAcademia` y `portadasTratados`, que combina cada ruta con el número
romano y el título de `TRATADOS`; `src/web/app/App.vue` las recorre en la rejilla de
tratados de la portada (`src/web/app/VistaInicio.vue`) y cada botón abre el
tratado correspondiente con `abrirAcademia` (`src/web/app/App.vue`), y
`src/web/academia/Academia.vue` muestra cada portada en el índice y en la cabecera del
tratado (`src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue`). Las ocho **capitulares**
tienen consumo visual como inicial del primer párrafo de su tratado:
`src/web/contenido/academiaArte.ts` declara `CAPITULARES_ACADEMIA` y
`rutaCapitularAcademia` (`src/web/contenido/academiaArte.ts`), y
`src/web/academia/Academia.vue` resuelve `capitularPrimera` y la muestra en
`img.capitular` cuando la inicial del párrafo coincide (`src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue`).
`src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/Academia.vue` aplican los acentos
por tratado con los tokens
`--fz-academia-*` de `src/web/tema.css` y las tarjetas sin marcos; el precache
PWA (`public/sw.js`) incluye las dieciséis piezas entre los 124 recursos
de imagen servidos.

_16 recursos; 16 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/academia/academia-01-encerrar-y-voltear-fichas.webp` | Portada del tratado I «Encerrar y voltear fichas»: fichas de nogal que encierran una ficha de marfil en línea sobre el tablero, mostrando el volteo. | 1200 × 1600 px | WebP con alfa (4 bandas) | 345 214 | 337,1 | `docs/art/originals/lote-08/academia-01-encerrar-y-voltear-fichas.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-02-las-esquinas-y-las-fichas-estables.webp` | Portada del tratado II «Las esquinas y las fichas estables»: esquina del tablero con una ficha asentada como piedra angular y una cadena estable en el borde. | 1200 × 1600 px | WebP con alfa (4 bandas) | 356 510 | 348,2 | `docs/art/originals/lote-08/academia-02-las-esquinas-y-las-fichas-estables.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-03-casillas-envenenadas.webp` | Portada del tratado III «Casillas envenenadas: la X y la C»: casillas de la X y de la C trazadas con tinta sepia junto a una esquina. | 1200 × 1600 px | WebP con alfa (4 bandas) | 286 354 | 279,6 | `docs/art/originals/lote-08/academia-03-casillas-envenenadas.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-04-movilidad.webp` | Portada del tratado IV «Movilidad: las opciones del rival»: casillas vacías iluminadas como una rosa de los vientos alrededor de las fichas rivales. | 1200 × 1600 px | WebP con alfa (4 bandas) | 383 928 | 374,9 | `docs/art/originals/lote-08/academia-04-movilidad.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-05-la-frontera.webp` | Portada del tratado V «La frontera: no exponer fichas»: línea de tinta que marca la frontera entre fichas propias y casillas vacías. | 1200 × 1600 px | WebP con alfa (4 bandas) | 398 700 | 389,4 | `docs/art/originals/lote-08/academia-05-la-frontera.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-06-paridad-y-final-de-partida.webp` | Portada del tratado VI «Paridad y final de partida»: tablero casi lleno con pocas casillas libres y casillas pares contadas como cuentas de ábaco. | 1200 × 1600 px | WebP con alfa (4 bandas) | 325 136 | 317,5 | `docs/art/originals/lote-08/academia-06-paridad-y-final-de-partida.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-07-tempo-y-pases.webp` | Portada del tratado VII «Tempo y pases»: reloj de arena renacentista junto a un tablero donde un bando cede el turno. | 1200 × 1600 px | WebP con alfa (4 bandas) | 346 342 | 338,2 | `docs/art/originals/lote-08/academia-07-tempo-y-pases.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/academia-08-apertura-y-plan.webp` | Portada del tratado VIII «Apertura y plan de partida»: cuatro primeras jugadas trazadas con compás sobre el tablero y un plano de Florencia con el lirio. | 1200 × 1600 px | WebP con alfa (4 bandas) | 390 528 | 381,4 | `docs/art/originals/lote-08/academia-08-apertura-y-plan.png` | Sí | `src/web/contenido/academiaArte.ts` (`PORTADAS_ACADEMIA`, `rutaPortadaAcademia` y `portadasTratados`), `src/web/app/VistaInicio.vue` y `src/web/app/App.vue` (rejilla de la portada de Inicio y apertura del tratado) y `src/web/academia/componentes/AcademiaIndice.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue` (índice y cabecera del tratado) |
| `art/academia/capitular-a.webp` | Capitular ilustrada del tratado VIII «Apertura y plan de partida» con la letra mayúscula A como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 74 708 | 73,0 | `docs/art/originals/lote-08/capitular-a.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-c.webp` | Capitular ilustrada del tratado III «Casillas envenenadas: la X y la C» con la letra mayúscula C como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 51 962 | 50,7 | `docs/art/originals/lote-08/capitular-c.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-e.webp` | Capitular ilustrada del tratado I «Encerrar y voltear fichas» con la letra mayúscula E como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 66 286 | 64,7 | `docs/art/originals/lote-08/capitular-e.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-f.webp` | Capitular ilustrada del tratado V «La frontera: no exponer fichas» con la letra mayúscula F como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 56 094 | 54,8 | `docs/art/originals/lote-08/capitular-f.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-l.webp` | Capitular ilustrada del tratado II «Las esquinas y las fichas estables» con la letra mayúscula L como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 51 468 | 50,3 | `docs/art/originals/lote-08/capitular-l.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-m.webp` | Capitular ilustrada del tratado IV «Movilidad: las opciones del rival» con la letra mayúscula M como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 96 240 | 94,0 | `docs/art/originals/lote-08/capitular-m.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-p.webp` | Capitular ilustrada del tratado VI «Paridad y final de partida» con la letra mayúscula P como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 71 144 | 69,5 | `docs/art/originals/lote-08/capitular-p.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |
| `art/academia/capitular-t.webp` | Capitular ilustrada del tratado VII «Tempo y pases» con la letra mayúscula T como única letra de la pieza. | 512 × 512 px | WebP con alfa (4 bandas) | 69 232 | 67,6 | `docs/art/originals/lote-08/capitular-t.png` | Sí | `src/web/contenido/academiaArte.ts` (`CAPITULARES_ACADEMIA` y `rutaCapitularAcademia`), `src/web/academia/Academia.vue` y `src/web/academia/componentes/AcademiaLectura.vue` (`capitularPrimera` e `img.capitular` como inicial del primer párrafo) y `public/sw.js` (precache) |

Suma de los 16 recursos: 3 369 846 bytes (3290,9 KiB): portadas 2 832 712 bytes
(2766,3 KiB) y capitulares 537 134 bytes (524,5 KiB). `src/web/contenido/academiaArte.ts`
resuelve las ocho portadas y las ocho capitulares consumidas en la portada de
Inicio y en la interfaz de la Academia (`src/web/academia/Academia.vue`).

### 2.10 Condecoraciones

Dieciséis recursos del lote 09 servidos en `public/art/condecoraciones/`, sin reescalar desde sus originales PNG de 800 × 960 px (WebP con alfa, 4 bandas): ocho tipos de condecoración en versión conseguida y ocho en versión bloqueada. Los ocho tipos son compartidos por las cinco personalidades (`primera_victoria`, `racha_tres`, `victoria_facil`, `victoria_dificil`, `victoria_experto`, `victoria_sin_ayudas`, `diez_partidas` y `serie_ganada`). El módulo `src/web/contenido/condecoraciones.ts` declara `CONDECORACIONES`, la ruta `rutaCondecoracion(id, estado)` y `recursosCondecoraciones(base)`. La **vitrina de honores** del componente compartido `src/web/progreso/VitrinaHonores.vue` (`src/web/progreso/VitrinaHonores.vue`) muestra la ilustración conseguida o bloqueada con medallones y tooltips; se usa en la portada (`src/web/app/VistaInicio.vue`, `src/web/estilos/21-home.css`) y en el lateral del duelo (`src/web/app/App.vue`, `src/web/duelo/DueloMesa.vue`), mientras que Progreso conserva la vitrina detallada (`src/web/progreso/VistaProgreso.vue`, `src/web/estilos/15-progress.css`). El **diálogo de desbloqueo** (`src/web/progreso/DialogoDesbloqueo.vue`, alimentado desde `src/web/app/App.vue`) muestra la versión conseguida junto al nombre y la descripción.

_16 recursos; 16 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/condecoraciones/condecoracion-primera-victoria-conseguida.webp` | Condecoración «Primer lauro» (primera_victoria) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 146 848 | 143,4 | `docs/art/originals/lote-09/condecoracion-primera-victoria-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-primera-victoria-bloqueada.webp` | Condecoración «Primer lauro» (primera_victoria) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 123 708 | 120,8 | `docs/art/originals/lote-09/condecoracion-primera-victoria-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-racha-tres-conseguida.webp` | Condecoración «Tres lauros seguidos» (racha_tres) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 146 956 | 143,5 | `docs/art/originals/lote-09/condecoracion-racha-tres-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-racha-tres-bloqueada.webp` | Condecoración «Tres lauros seguidos» (racha_tres) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 124 714 | 121,8 | `docs/art/originals/lote-09/condecoracion-racha-tres-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-facil-conseguida.webp` | Condecoración «Rival domado» (victoria_facil) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 153 404 | 149,8 | `docs/art/originals/lote-09/condecoracion-victoria-facil-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-facil-bloqueada.webp` | Condecoración «Rival domado» (victoria_facil) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 130 366 | 127,3 | `docs/art/originals/lote-09/condecoracion-victoria-facil-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-dificil-conseguida.webp` | Condecoración «Cabeza fría» (victoria_dificil) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 143 186 | 139,8 | `docs/art/originals/lote-09/condecoracion-victoria-dificil-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-dificil-bloqueada.webp` | Condecoración «Cabeza fría» (victoria_dificil) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 120 606 | 117,8 | `docs/art/originals/lote-09/condecoracion-victoria-dificil-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-experto-conseguida.webp` | Condecoración «Corona del Magnífico» (victoria_experto) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 176 670 | 172,5 | `docs/art/originals/lote-09/condecoracion-victoria-experto-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-experto-bloqueada.webp` | Condecoración «Corona del Magnífico» (victoria_experto) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 148 540 | 145,1 | `docs/art/originals/lote-09/condecoracion-victoria-experto-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp` | Condecoración «A pulso» (victoria_sin_ayudas) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 171 366 | 167,3 | `docs/art/originals/lote-09/condecoracion-victoria-sin-ayudas-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp` | Condecoración «A pulso» (victoria_sin_ayudas) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 146 264 | 142,8 | `docs/art/originals/lote-09/condecoracion-victoria-sin-ayudas-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-diez-partidas-conseguida.webp` | Condecoración «Veterano del tablero» (diez_partidas) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 115 642 | 112,9 | `docs/art/originals/lote-09/condecoracion-diez-partidas-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-diez-partidas-bloqueada.webp` | Condecoración «Veterano del tablero» (diez_partidas) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 94 988 | 92,8 | `docs/art/originals/lote-09/condecoracion-diez-partidas-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-serie-ganada-conseguida.webp` | Condecoración «Serie ganada» (serie_ganada) en estado conseguido: ilustración de la vitrina de honores compartida y del diálogo de desbloqueo. | 800 × 960 px | WebP con alfa (4 bandas) | 145 200 | 141,8 | `docs/art/originals/lote-09/condecoracion-serie-ganada-conseguida.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar, Progreso y diálogo), `src/web/progreso/DialogoDesbloqueo.vue` (prop `imagen` y `desbloqueo-icono`) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` de Progreso, vitrina de portada y lateral) |
| `art/condecoraciones/condecoracion-serie-ganada-bloqueada.webp` | Condecoración «Serie ganada» (serie_ganada) en estado bloqueado: ilustración de la vitrina de honores compartida. | 800 × 960 px | WebP con alfa (4 bandas) | 121 536 | 118,7 | `docs/art/originals/lote-09/condecoracion-serie-ganada-bloqueada.png` | Sí | `src/web/contenido/condecoraciones.ts` (`CONDECORACIONES`, `rutaCondecoracion`, `recursosCondecoraciones`), `src/web/progreso/VitrinaHonores.vue` (componente compartido de la vitrina de honores), `src/web/app/VistaInicio.vue`, `src/web/app/App.vue` y `src/web/progreso/VistaProgreso.vue` (portada, lateral de Jugar y Progreso) y `src/web/estilos/15-progress.css` y `src/web/estilos/21-home.css` (`.honor-imagen` y `.honor--bloqueado` de Progreso, vitrina de portada y lateral) |

Suma de los 16 recursos: 2 209 994 bytes (2158,2 KiB): conseguidas 1 199 272 bytes (1171,2 KiB) y bloqueadas 1 010 722 bytes (987,0 KiB). `src/web/condecoraciones.test.ts` cubre el catálogo de los ocho tipos y las rutas de los dieciséis ficheros; Alfredo registró la aceptación visual de los lotes 08 y 09 el 1 de enero de 2027 («ya está todo revisado y ok»).

### 2.11 Recursos audiovisuales

Cuatro vídeos del lote 10 sin audio, de 1600 × 900 px, 12 s y 24 fps, que forman
el fondo animado del hero de Inicio: en tema oscuro el vídeo nocturno con póster
y respaldo `public/art/escenas/portada-noche.webp`, y en tema claro el vídeo
diurno con póster y respaldo `public/art/escenas/portada-dia.webp`; la
ilustración estática permanece debajo en ambos temas. Cada variante tiene su
WebM VP9 prioritario (primero en `<source>`) y su MP4 H.264 alternativo; los
cuatro son copia byte a byte sin recodificar de los originales de `lote-10/`.
`src/web/contenido/escenas.ts` declara `VIDEOS_ESCENAS` y `videoEscena`, con
`portada.dia` y `portada.noche` definidas; `src/web/app/App.vue` resuelve `videoPortada`
según el tema y `src/web/app/VistaInicio.vue` monta `src/web/comun/FondoAnimado.vue` sobre la escena
estática, con la misma máscara, encuadre y adaptación responsive que
`.escena-inicio::before`, bajo el velo `::after`. El vídeo se reproduce con
`autoplay`/`muted`/`loop`/`playsinline` sin controles, tras el primer pintado y
sin parpadeo porque debajo permanece la imagen estática; se detiene al abandonar
Inicio o con la pestaña oculta (`visibilitychange`), y se desactiva con
`prefers-reduced-motion` o con la preferencia persistida `animacionFondo` (interruptor
«Animación de la portada» en Configuración). `public/sw.js` precarga
los dos WebM (`const VIDEO = ["art/escenas/portada-dia-v1.webm",
"art/escenas/portada-noche-v2.webm"]`) y sirve los MP4 desde la caché bajo
demanda. Alfredo registró la aceptación visual de la portada animada el 1 de
enero de 2027 («revisado visualmente y todo ok»).

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/escenas/portada-noche-v2.webm` | Fondo animado del hero de Inicio en tema oscuro (vídeo prioritario, primero en `<source>`); en tema claro se usa el vídeo diurno y el póster nocturno es `escenas/portada-noche.webp`. | 1600 × 900 px | WebM VP9 sin audio (12 s, 24 fps) | 1 327 516 | 1 296,4 | `docs/art/originals/lote-10/firenze-portada-noche-v2.webm` | Sí | `src/web/contenido/escenas.ts` (`VIDEOS_ESCENAS`, `videoEscena`); `src/web/app/App.vue` (`videoPortada`); `src/web/app/VistaInicio.vue` (`<FondoAnimado>`); `src/web/comun/FondoAnimado.vue` (`visibilitychange`, `preload="none"`, `autoplay`/`muted`/`loop`/`playsinline`, póster y fuentes WebM/MP4); `src/web/duelo/preparacion/PreferenciasPreparacion.vue` (interruptor «Animación de la portada», `name="animacion-fondo"`); `src/web/estilos/04-content-scenes.css` y `src/web/estilos/22-narrow-screens-connect.css` (`.escena-inicio .fondo-animado`); `public/sw.js` (`const VIDEO` con ambos WebM, nombre de caché y precache) |
| `art/escenas/portada-noche-v2.mp4` | Fondo animado del hero de Inicio en tema oscuro (vídeo alternativo para navegadores sin WebM, segundo en `<source>`); no se precarga en la PWA y se sirve desde la caché bajo demanda. | 1600 × 900 px | MP4 H.264 sin audio (12 s, 24 fps) | 5 404 102 | 5 277,4 | `docs/art/originals/lote-10/firenze-portada-noche-v2.mp4` | Sí | `src/web/contenido/escenas.ts` (`VIDEOS_ESCENAS`, `videoEscena`); `src/web/app/App.vue` (`videoPortada`); `src/web/app/VistaInicio.vue` (`<FondoAnimado>`); `src/web/comun/FondoAnimado.vue` (`visibilitychange`, `preload="none"`, `autoplay`/`muted`/`loop`/`playsinline`, póster y fuentes WebM/MP4); `src/web/duelo/preparacion/PreferenciasPreparacion.vue` (interruptor «Animación de la portada», `name="animacion-fondo"`); `src/web/estilos/04-content-scenes.css` y `src/web/estilos/22-narrow-screens-connect.css` (`.escena-inicio .fondo-animado`); `public/sw.js` (`const VIDEO` con ambos WebM; caché bajo demanda del MP4) |
| `art/escenas/portada-dia-v1.webm` | Fondo animado del hero de Inicio en tema claro (vídeo prioritario, primero en `<source>`); en tema oscuro se usa el vídeo nocturno y el póster diurno es `escenas/portada-dia.webp`. | 1600 × 900 px | WebM VP9 sin audio (12 s, 24 fps) | 1 149 743 | 1 122,8 | `docs/art/originals/lote-10/firenze-portada-dia-v1.webm` | Sí | `src/web/contenido/escenas.ts` (`VIDEOS_ESCENAS`, `videoEscena`); `src/web/app/App.vue` (`videoPortada`); `src/web/app/VistaInicio.vue` (`<FondoAnimado>`); `src/web/comun/FondoAnimado.vue` (`visibilitychange`, `preload="none"`, `autoplay`/`muted`/`loop`/`playsinline`, póster y fuentes WebM/MP4); `src/web/duelo/preparacion/PreferenciasPreparacion.vue` (interruptor «Animación de la portada», `name="animacion-fondo"`); `src/web/estilos/04-content-scenes.css` y `src/web/estilos/22-narrow-screens-connect.css` (`.escena-inicio .fondo-animado`); `public/sw.js` (`const VIDEO` con ambos WebM, nombre de caché y precache) |
| `art/escenas/portada-dia-v1.mp4` | Fondo animado del hero de Inicio en tema claro (vídeo alternativo para navegadores sin WebM, segundo en `<source>`); no se precarga en la PWA y se sirve desde la caché bajo demanda. | 1600 × 900 px | MP4 H.264 sin audio (12 s, 24 fps) | 4 607 257 | 4 499,3 | `docs/art/originals/lote-10/firenze-portada-dia-v1.mp4` | Sí | `src/web/contenido/escenas.ts` (`VIDEOS_ESCENAS`, `videoEscena`); `src/web/app/App.vue` (`videoPortada`); `src/web/app/VistaInicio.vue` (`<FondoAnimado>`); `src/web/comun/FondoAnimado.vue` (`visibilitychange`, `preload="none"`, `autoplay`/`muted`/`loop`/`playsinline`, póster y fuentes WebM/MP4); `src/web/duelo/preparacion/PreferenciasPreparacion.vue` (interruptor «Animación de la portada», `name="animacion-fondo"`); `src/web/estilos/04-content-scenes.css` y `src/web/estilos/22-narrow-screens-connect.css` (`.escena-inicio .fondo-animado`); `public/sw.js` (`const VIDEO` con ambos WebM; caché bajo demanda del MP4) |

Suma de los 4 recursos: 12 488 618 bytes (12 195,9 KiB): diurnos 5 757 000
bytes (5 622,1 KiB) y nocturnos 6 731 618 bytes (6 573,8 KiB). La entrega
nocturna v1 se descartó por un defecto; Alfredo entregó el 1 de enero de 2027
la nocturna v2, conservada y servida junto a los dos vídeos diurnos. La
preferencia `animacionFondo` se persiste en
`src/persistencia/preferencias.ts` (`animacionFondo`) y `prefers-reduced-motion`
se sigue en `src/web/comun/useMedioVisual.ts` (`useMedioVisual`)
y `src/web/app/App.vue` (`videoPortada`); los pósteres y respaldos son
`public/art/escenas/portada-dia.webp` (1672 × 941 px, 282 178 bytes) y
`public/art/escenas/portada-noche.webp` (1672 × 941 px, 301 900 bytes).

## 3. Originales conservados fuera del directorio servido

Se conservan nueve paquetes con 126 PNG de los lotes 01 a 09 (8 del lote 01,
8 del lote 02, 9 del lote 03, 33 del lote 04, 4 del lote 05, 30 del lote 06,
2 del lote 07, 16 del lote 08 y 16 del lote 09) más 1 original de colección
(`docs/art/originals/coleccion/leather-original.png`) y 4 vídeos del lote 10
(`docs/art/originals/lote-10/firenze-portada-dia-v1.webm`,
`firenze-portada-dia-v1.mp4`, `firenze-portada-noche-v2.webm` y
`firenze-portada-noche-v2.mp4`), 131 originales en total, todos fuera del
directorio servido en `docs/art/originals/`.

El paquete recibido del lote 01 es
`docs/art/originals/firenze-arte-lote-01-identidad.zip` (24 155 207 bytes,
SHA-256 `1b0c947ee79979057db4fb27dc3a277b480207bc5f22344fbfd67c5879f2072c`).
Contiene 8 PNG (24 153 835 bytes sin comprimir, 23 587,7 KiB), extraídos y
conservados sin modificar en `docs/art/originals/lote-01/`, fuera del
directorio servido. Los 8 PNG coinciden por SHA-256 con las entradas del ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-01/logo-firenze.png` | 1774 × 887 px | PNG RGBA (4 bandas) | 2 726 812 | 2 662,9 | `2a7547fa8885ca18bb2170f6de19afa4b17aa85a469abeb8acde9d7e98131554` | Origen de `public/art/emblema-firenze.webp`; no se sirve |
| `docs/art/originals/lote-01/favicon-firenze.png` | 1254 × 1254 px | PNG RGBA (4 bandas) | 2 144 912 | 2 094,6 | `42a4cbee4b008442ad52b195543da96e1ba23c265cfa2726acc0996fe23bcb18` | Origen de `public/art/favicon-firenze.png`; no se sirve |
| `docs/art/originals/lote-01/cartela-firenze.png` | 1774 × 887 px | PNG RGBA (4 bandas) | 2 155 882 | 2 105,4 | `f9dc45f54db1a65443059920b9f3da9e8c26c9dfd13af0ecd54662dd501294b2` | Sin consumidor; no se sirve (ver §4) |
| `docs/art/originals/lote-01/cabecera-01-arno.png` | 2172 × 724 px | PNG RGB (3 bandas) | 3 455 731 | 3 374,7 | `e7770393663637c674f02b48cb996ee104399fecd85c81a95064ca7c3359267b` | Origen de `public/art/cabecera-01-arno.webp`; no se sirve |
| `docs/art/originals/lote-01/cabecera-02-duomo.png` | 2172 × 724 px | PNG RGB (3 bandas) | 3 442 829 | 3 362,1 | `c17ec9712191be6ea45492ddcb8cded77c9d5b17ba127c8bcd18ab0374706449` | Origen de `public/art/cabecera-02-duomo.webp`; no se sirve |
| `docs/art/originals/lote-01/cabecera-03-palazzo.png` | 2172 × 724 px | PNG RGB (3 bandas) | 3 320 118 | 3 242,3 | `d01c4b5d86b2459267eb2859632c4bedfec210ed7b1ce684c0bc265626015b8d` | Origen de `public/art/cabecera-03-palazzo.webp`; no se sirve |
| `docs/art/originals/lote-01/cabecera-04-jardin.png` | 2172 × 724 px | PNG RGB (3 bandas) | 3 654 609 | 3 569,0 | `17a1c5891fe9001018308f3a2ac8fc02cee20fce7410c033ffd3133149b4c94f` | Origen de `public/art/cabecera-04-jardin.webp`; no se sirve |
| `docs/art/originals/lote-01/cabecera-05-colinas.png` | 2172 × 724 px | PNG RGB (3 bandas) | 3 252 942 | 3 176,7 | `eb9539cce1cf29c2e8c498be7ffc2e2763fae2406311108a70666c7316f7f774` | Origen de `public/art/cabecera-05-colinas.webp`; no se sirve |

Notas de correspondencia con la solicitud 01
(`docs/art-requests/01-identidad-y-cabeceras.md`):

- El emblema solicitado como `emblema-firenze.png` se entregó como
  `logo-firenze.png`. Se conserva el nombre original en el paquete y se sirve
  como `emblema-firenze.webp`.
- La quinta cabecera es `cabecera-05-colinas.png` (colinas de Fiesole), conforme
  a lo aprobado; el estudio humanista no forma parte de este lote.
- El ZIP incluye además `cartela-firenze.png`, que no se solicitaba en el
  lote 01.
- Los originales tienen mayor resolución que los objetivos de integración
  (emblema 1774 × 887, favicon 1254 × 1254, cabeceras 2172 × 724 = 3:1 exacto),
  por lo que se conservan íntegros y se optimizan para el directorio servido.

El paquete recibido del lote 02 es
`docs/art/originals/firenze-arte-lote-02-escenas.zip` (21 920 697 bytes,
21 406,9 KiB, SHA-256
`f3015322550a5f312b678cf963e057d7e611622baf43a78654eb6ccc431358b0`).
Contiene 8 PNG opacos de 1672 × 941 px (21 919 399 bytes sin comprimir,
21 405,7 KiB), extraídos y conservados sin modificar en
`docs/art/originals/lote-02/`, fuera del directorio servido. Los 8 PNG coinciden
por SHA-256 con las entradas del ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-02/academia-dia.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 996 262 | 2 926,0 | `e033e2eb419df95f8b1ebb53908fb76565bf33cf6bc67df3a543424406b67923` | Origen de `public/art/escenas/academia-dia.webp`; no se sirve |
| `docs/art/originals/lote-02/academia-noche.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 696 221 | 2 633,0 | `4cd78790425d274f67525fe6105f3a5930bc554f207a95db5a8b2c2a665c7ac9` | Origen de `public/art/escenas/academia-noche.webp`; no se sirve |
| `docs/art/originals/lote-02/duelo-dia.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 719 010 | 2 655,3 | `94a74ef9ab2f64b5ff28c1dff72e6fe68be4915bfc7592223fccf0c8d6faa99e` | Origen de `public/art/escenas/duelo-dia.webp`; no se sirve |
| `docs/art/originals/lote-02/duelo-noche.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 409 985 | 2 353,5 | `92d39597dcba66e58e63c590a2b0ffb903e7fffcdf6764fb31be84de06eb577d` | Origen de `public/art/escenas/duelo-noche.webp`; no se sirve |
| `docs/art/originals/lote-02/honores-dia.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 915 517 | 2 847,2 | `d92e0533814f354517034bb9b1a3f8eafbfc57ef462410f8c5850cccfe9f4522` | Origen de `public/art/escenas/honores-dia.webp`; no se sirve |
| `docs/art/originals/lote-02/honores-noche.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 861 169 | 2 794,1 | `35a9ef491ba2e8304c545c65a8ff52ad852f1a3295037829475a2bc7e95c6062` | Origen de `public/art/escenas/honores-noche.webp`; no se sirve |
| `docs/art/originals/lote-02/portada-dia.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 707 872 | 2 644,4 | `a54bce72b93b23e822b047889fd53d8507b4377ae90327f6a5be8c4b199e7d0b` | Origen de `public/art/escenas/portada-dia.webp`; no se sirve |
| `docs/art/originals/lote-02/portada-noche.png` | 1672 × 941 px | PNG RGB (3 bandas) | 2 613 363 | 2 552,1 | `e0257bec84fff716dac818b1997be4727b7be07832fee380cd06e7864ff5f6a5` | Origen de `public/art/escenas/portada-noche.webp`; no se sirve |

Notas de correspondencia con la solicitud 02
(`docs/art-requests/02-escenas-interiores.md`):

- La solicitud pedía 1920 × 1080 px (16:9). ChatGPT entregó 1672 × 941 px y
  Alfredo indicó conservar la resolución original de 1672 × 941 px; los PNG se
  conservan íntegros y se optimizan sin reescalar.
- Los 8 archivos recibidos tienen los nombres exactos y son PNG opacos, sin
  transparencia.
- Los protagonistas de la portada no forman parte de este lote: se producirán
  posteriormente como recursos independientes.

El paquete recibido del lote 03 es
`docs/art/originals/firenze-arte-lote-03-tablero-materiales.zip` (19 140 017
bytes, 18 691,4 KiB, SHA-256
`e9dbc5469da3fa32edf122686d4d8d89a96217b059b7ec995c6bbca1caea4e1b`).
Contiene 9 PNG (19 138 539 bytes sin comprimir, 18 690,0 KiB), extraídos y
conservados sin modificar en `docs/art/originals/lote-03/`, fuera del
directorio servido. Los 9 PNG coinciden por SHA-256 con las entradas del ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-03/marco-tablero.png` | 1254 × 1254 px | PNG RGBA (4 bandas) | 1 275 677 | 1 245,8 | `0653f6d0f637442cf4219114e6eef7bad24e8f40c6ddfa66e0aa9325c7c1838b` | Origen de `public/art/tablero/marco-tablero.webp`; no se sirve |
| `docs/art/originals/lote-03/ficha-clara.png` | 1254 × 1254 px | PNG RGBA (4 bandas) | 2 076 179 | 2 027,5 | `ab3f7aba0c1beb2c0803098fc1946e8889205e26de10a2e5c1c75c60bd7e6f26` | Origen de `public/art/tablero/ficha-clara.webp`; no se sirve |
| `docs/art/originals/lote-03/ficha-oscura.png` | 1254 × 1254 px | PNG RGBA (4 bandas) | 1 900 390 | 1 855,9 | `8c18805c3d5710ade9ebbc2c1ec99b34659d53fcd1e9ec1eb0679d3d16c0a6e7` | Origen de `public/art/tablero/ficha-oscura.webp`; no se sirve |
| `docs/art/originals/lote-03/barra-turno.png` | 2172 × 724 px | PNG RGBA (4 bandas) | 1 618 940 | 1 581,0 | `3584f13672916da8a241ef3bf34f14ad574310e226c450ed650ef89c67cafd8d` | Origen de `public/art/tablero/barra-turno.webp`; no se sirve |
| `docs/art/originals/lote-03/barra-marcador.png` | 2172 × 724 px | PNG RGBA (4 bandas) | 1 446 932 | 1 413,0 | `e426442e35482b8a93b69fd8a637f99ac0f10ed28ce9cd227e13e2d954884e1f` | Origen de `public/art/tablero/barra-marcador.webp`; no se sirve |
| `docs/art/originals/lote-03/textura-nogal.png` | 1254 × 1254 px | PNG RGB (3 bandas) | 2 485 085 | 2 426,8 | `a1a5f2177af40b3ce9749e66478e83d1c34023cedc587ad0e2de871b17eed2be` | Origen de `public/art/materiales/textura-nogal.webp`; no se sirve |
| `docs/art/originals/lote-03/textura-marmol.png` | 1254 × 1254 px | PNG RGB (3 bandas) | 2 038 661 | 1 990,9 | `0e4bfd976beb8a549aca68b895bce35e7a6170391ee691336e75138060d144d0` | Origen de `public/art/materiales/textura-marmol.webp`; no se sirve |
| `docs/art/originals/lote-03/textura-cuero.png` | 1254 × 1254 px | PNG RGBA (4 bandas) | 3 503 977 | 3 421,9 | `fe6d67564aa157099c1c27d0413d75e9e49931c371f14d5321284a3fbc6b7b2a` | Origen de `public/art/materiales/textura-cuero.webp`; no se sirve |
| `docs/art/originals/lote-03/manuscrito-base.png` | 1086 × 1448 px | PNG RGB (3 bandas) | 2 792 698 | 2 727,2 | `f39dabf8b2932185bc740b12ff9796806847dcb819d660dee3e77d6991c7fcae` | Origen de `public/art/materiales/manuscrito-base.webp`; no se sirve |

Notas de correspondencia con la solicitud 03
(`docs/art-requests/03-tablero-fichas-y-materiales.md`):

- Los 9 archivos recibidos tienen los nombres exactos. ChatGPT entregó los PNG
  a resoluciones distintas de las solicitadas (1254 × 1254 px para marco,
  fichas y texturas; 2172 × 724 px para las barras; 1086 × 1448 px para el
  manuscrito) y se conservan íntegros sin modificar.
- Las dos barras y la textura de cuero se recortaron de sus márgenes
  transparentes antes de escalar: barra de turno `12,174,2148,371`, barra de
  marcador `8,170,2159,376` y textura de cuero `14,14,1226,1226`.
- El marco conserva el hueco interior transparente de 620 × 620 px, que a
  800 × 800 px corresponde a un margen del 11,25 % y un hueco del 77,5 %.
- La aceptación visual del artefacto del lote 03 se registró el 1 de enero de
  2027 tras revisión de Alfredo; la del lote 03 en la aplicación renderizada en
  navegador sigue pendiente (§7).

El paquete recibido del lote 04 es
`docs/art/originals/firenze-arte-lote-04-iconografia.zip` (2 354 467 bytes,
2 299,3 KiB, SHA-256
`de29f1113d2f1fc9d2b6c1c77d4bc175d8c6ed7a8355e8f1b23daeae80a6bdc0`).
Contiene 33 PNG RGBA de 256 × 256 px (2 350 525 bytes sin comprimir,
2 295,4 KiB), extraídos y conservados sin modificar en
`docs/art/originals/lote-04/`, fuera del directorio servido. Los 33 PNG
coinciden por SHA-256 con las entradas del ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-04/icono-abandonar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 86 688 | 84,7 | `d3413c7552f359934f731ca7e0c0936c9526f73932ad2dab4a5ecf675a604e38` | Origen de `public/art/iconos/icono-abandonar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-academia.png` | 256 × 256 px | PNG RGBA (4 bandas) | 70 030 | 68,4 | `163f5026ec1889b4d30e29029e8759228538afa985758f5f49c9a014d63e076b` | Origen de `public/art/iconos/icono-academia.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-anterior.png` | 256 × 256 px | PNG RGBA (4 bandas) | 50 209 | 49,0 | `6e2658d427a7bf61efb823a8a8df3bff17e03113209857601ed19cdcd754beff` | Origen de `public/art/iconos/icono-anterior.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-aviso.png` | 256 × 256 px | PNG RGBA (4 bandas) | 62 669 | 61,2 | `91102be494289562b164944ddeb1f10cc21f3913ad2119a00eae8848b87436ec` | Origen de `public/art/iconos/icono-aviso.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-candado.png` | 256 × 256 px | PNG RGBA (4 bandas) | 73 721 | 72,0 | `8a0566634299d1146b8090ad89bf718a8787c4d1de6aae68e3bac2dc2b765e6d` | Sin consumidor; no se sirve (ver §4) |
| `docs/art/originals/lote-04/icono-cerrar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 87 954 | 85,9 | `6772949bff46df2b2aca4d7b0f02c17e7224b1ec96dc12d41edd05441541e333` | Origen de `public/art/iconos/icono-cerrar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-como-jugar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 96 882 | 94,6 | `c4b5ae11562ab4783a06f4c4c8dceac8796136d6fb0e8d0c0a3232e54cd49c33` | Origen de `public/art/iconos/icono-como-jugar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-comprobar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 76 138 | 74,4 | `e14f08f95fa4c491f874fb20425f58719ce3a30972e22f97d3724d6add39a7c8` | Origen de `public/art/iconos/icono-comprobar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-configuracion.png` | 256 × 256 px | PNG RGBA (4 bandas) | 79 331 | 77,5 | `125cd99851cf022926bc2eb51e2b69fd6f307e5ae8aadd1a46333260e6b1489a` | Origen de `public/art/iconos/icono-configuracion.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-confirmar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 49 572 | 48,4 | `7ee2b1b08e0770ea0b761657e8b596c06dca8564035be0684dfb52b1c5d2b64f` | Origen de `public/art/iconos/icono-confirmar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-continuar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 76 327 | 74,5 | `a35a370fd9d41830a256851f4f0cfe5abf5639700576431dce961fb10c4e66d5` | Origen de `public/art/iconos/icono-continuar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-deshacer.png` | 256 × 256 px | PNG RGBA (4 bandas) | 56 145 | 54,8 | `123d8126de4efedb92296954944be0a203e50f2bef280b4aa08cfcd50294b536` | Origen de `public/art/iconos/icono-deshacer.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-estado-bloqueado.png` | 256 × 256 px | PNG RGBA (4 bandas) | 82 379 | 80,4 | `fbc895c2431b02dfd1bac87b98518f8cf0e1ee30a1fc1ddc004524de3c4604b3` | Sin consumidor; no se sirve (ver §4) |
| `docs/art/originals/lote-04/icono-estado-derrota.png` | 256 × 256 px | PNG RGBA (4 bandas) | 76 820 | 75,0 | `b5bb472d38d86b5ff670096c03e2707cc6de8676350af90a6ae7262fc9fd064a` | Origen de `public/art/iconos/icono-estado-derrota.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-estado-empate.png` | 256 × 256 px | PNG RGBA (4 bandas) | 64 381 | 62,9 | `faf052cf975c51bdfa0deb09003734c64abfc8440b805e2445c6cd750e12d94d` | Origen de `public/art/iconos/icono-estado-empate.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-estado-victoria.png` | 256 × 256 px | PNG RGBA (4 bandas) | 64 700 | 63,2 | `1db815641010c4be2887bf1865eb4d53deb89bb8977c754b141ebfe6b7edf0d7` | Origen de `public/art/iconos/icono-estado-victoria.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-inicio.png` | 256 × 256 px | PNG RGBA (4 bandas) | 82 205 | 80,3 | `4aab62bd5ca2298f871a3dc09d8da3665e79015695b8d1d882825d77bd1dd821` | Origen de `public/art/iconos/icono-inicio.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-jugar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 65 817 | 64,3 | `d57733ebdd856d4ec0e0460c8a46557ea3bcbea9412f82bc0f86d0e1db58711f` | Origen de `public/art/iconos/icono-jugar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-modalidad-clasica.png` | 256 × 256 px | PNG RGBA (4 bandas) | 96 745 | 94,5 | `6e10c7ef244ac81b0830a3d9a929642e221f7a51a7fb0fc6edcbb1f40599b5b4` | Origen de `public/art/iconos/icono-modalidad-clasica.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-modalidad-entrenamiento.png` | 256 × 256 px | PNG RGBA (4 bandas) | 85 751 | 83,7 | `acb6cc373a1f702b0b7773739c29433dc48ae1553caa6bb035f1a943da2c6ede` | Origen de `public/art/iconos/icono-modalidad-entrenamiento.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-modalidad-mejor-de-tres.png` | 256 × 256 px | PNG RGBA (4 bandas) | 63 698 | 62,2 | `a306495d6bc1e64eafe40272f4e67e2e6155da22a06a275fee2611ccd56c1613` | Origen de `public/art/iconos/icono-modalidad-mejor-de-tres.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-modalidad-rapida.png` | 256 × 256 px | PNG RGBA (4 bandas) | 47 105 | 46,0 | `b58e56ed53b714b39103284dec124461b38e8e4ca096731c6a91f773a062b886` | Origen de `public/art/iconos/icono-modalidad-rapida.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-nueva-partida.png` | 256 × 256 px | PNG RGBA (4 bandas) | 66 155 | 64,6 | `39b1688c4ac2094c308d6429b555f87ac4a42e446f1d95e5ea66934c3aa532c8` | Origen de `public/art/iconos/icono-nueva-partida.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-progreso.png` | 256 × 256 px | PNG RGBA (4 bandas) | 74 505 | 72,8 | `bfa425a623e4c2be85193eb6f672fd7148fe71c8a7be1e2166c9ca5816f90901` | Origen de `public/art/iconos/icono-progreso.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-reiniciar.png` | 256 × 256 px | PNG RGBA (4 bandas) | 68 120 | 66,5 | `ef5e69afe3ae9bc0c8110a1bbf2306c2c9f90c0440a161bd4ef6ec499f7a5102` | Origen de `public/art/iconos/icono-reiniciar.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-siguiente.png` | 256 × 256 px | PNG RGBA (4 bandas) | 49 409 | 48,3 | `ef3aa9b61908935d2d0392019ab2388fbd9df536fc7bba37cc50ad7de04c6967` | Origen de `public/art/iconos/icono-siguiente.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-sonido-activo.png` | 256 × 256 px | PNG RGBA (4 bandas) | 74 519 | 72,8 | `58eecea9a5decbce76f15dc1e74184d24adb42264679bdffe56ed6fef776d7b3` | Origen de `public/art/iconos/icono-sonido-activo.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-sonido-silenciado.png` | 256 × 256 px | PNG RGBA (4 bandas) | 77 472 | 75,7 | `69b66e47382d460c70f48bd2265a01bb793e3cfd890f91e2dd4508dedfe82d69` | Origen de `public/art/iconos/icono-sonido-silenciado.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-sugerencia.png` | 256 × 256 px | PNG RGBA (4 bandas) | 43 394 | 42,4 | `b0b8738b4afc8dec377d2c12d888d583fe1f0e98a1d35403c24e3ace37278062` | Origen de `public/art/iconos/icono-sugerencia.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-tema-automatico.png` | 256 × 256 px | PNG RGBA (4 bandas) | 83 345 | 81,4 | `0d61deecff50fa0338c85de7985e106a5137f2398e9526a4e8dd0a45f7079480` | Origen de `public/art/iconos/icono-tema-automatico.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-tema-claro.png` | 256 × 256 px | PNG RGBA (4 bandas) | 75 124 | 73,4 | `24ba7922afd2dadd1af60a655bfb05b84ab53d9e17ddc5a2a78abf40227336dc` | Origen de `public/art/iconos/icono-tema-claro.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-tema-oscuro.png` | 256 × 256 px | PNG RGBA (4 bandas) | 59 833 | 58,4 | `30c874170f849d8d2dac75758da756129abbc93029a1f159f5c24dad57957f44` | Origen de `public/art/iconos/icono-tema-oscuro.webp`; no se sirve |
| `docs/art/originals/lote-04/icono-ver-solucion.png` | 256 × 256 px | PNG RGBA (4 bandas) | 83 382 | 81,4 | `a2a702b434902f47ebf194b05b55316bd1cd34d5ff0eb2cca677f492dd4ce970` | Origen de `public/art/iconos/icono-ver-solucion.webp`; no se sirve |

Notas de correspondencia con la solicitud 04
(`docs/art-requests/04-iconografia.md`):

- Los 33 archivos recibidos tienen los nombres exactos de la tabla de la
  solicitud y miden 256 × 256 px en PNG RGBA (4 bandas).
- Se conservan íntegros y se sirven sin reescalar: la conversión a WebP con
  alfa mantiene 256 × 256 px y las 4 bandas.
- La aceptación visual del artefacto del lote 04
  (`.explanations/lote-04-iconografia.html`) se registró el 1 de enero de 2027;
  la del lote 04 en la aplicación renderizada en navegador sigue pendiente y no
  se declara en este inventario.

El paquete recibido del lote 05 es
`docs/art/originals/firenze-arte-lote-05-ornamentos-y-pie.zip` (1 585 079
bytes, 1 547,9 KiB, SHA-256
`e7f64c4eb9a1d8cca1743cc136759df74ef86b0ef1816f487f31727e345021f6`).
Contiene 4 PNG RGBA (4 bandas) (1 584 593 bytes sin comprimir, 1 547,5 KiB),
extraídos y conservados sin modificar en `docs/art/originals/lote-05/`, fuera
del directorio servido. Los 4 PNG coinciden por SHA-256 con las entradas del
ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-05/separador-ornamental.png` | 1200 × 120 px | PNG RGBA (4 bandas) | 95 043 | 92,8 | `f20fbaddb06ab3b2bc302ecff8b68ce14584260dacbb0797bf50580ca4bf4c10` | Origen de `public/art/ornamentos/separador-ornamental.webp`; no se sirve |
| `docs/art/originals/lote-05/esquina-ornamental.png` | 240 × 240 px | PNG RGBA (4 bandas) | 21 698 | 21,2 | `1625c2637c744ab912f36de0857462f5c5f61a2f28a31362d988cc2bc9e17ea8` | Origen de `public/art/ornamentos/esquina-ornamental.webp`; no se sirve |
| `docs/art/originals/lote-05/filigrana-central.png` | 640 × 72 px | PNG RGBA (4 bandas) | 46 732 | 45,6 | `245c5ad9862b29f5dafc9b8dfabbaa5535a0cd0633544ddcd61887a256b8bdc6` | Origen de `public/art/ornamentos/filigrana-central.webp`; no se sirve |
| `docs/art/originals/lote-05/banda-pie.png` | 1920 × 640 px | PNG RGBA (4 bandas) | 1 421 120 | 1 387,8 | `c64f5c021521eb0e9590aae9d2d92348e3594c8f30d7b1e2187e842871ed9de4` | Origen de `public/art/pie/banda-pie.webp`; no se sirve |

Notas de correspondencia con la solicitud 05
(`docs/art-requests/05-ornamentos-y-pie.md`):

- Los 4 archivos recibidos tienen los nombres exactos y las dimensiones
  objetivo, en PNG RGBA (4 bandas) con transparencia real.
- Se conservan íntegros y se sirven sin reescalar: la conversión a WebP con
  alfa mantiene dimensiones y las 4 bandas.
- Solo `banda-pie.png` lleva texto («FIRENZE» y el lema «El arte de cambiar el
  destino»), integrado en la pieza.
- Alfredo registró el 1 de enero de 2027 la aceptación visual del artefacto
  del lote 05 (`.explanations/lote-05-ornamentos-y-pie.html`) («ya está todo
  revisado y ok»).

El paquete recibido del lote 06 es
`docs/art/originals/firenze-arte-lote-06-elenco.zip` (22 676 608 bytes,
22 145,1 KiB, SHA-256
`cb27ec4d12148396580dcb456cf8d9ff994f7397d99eae419e1867fe1e3d690d`).
Contiene 30 PNG (22 742 586 bytes sin comprimir, 22 209,6 KiB): 10 retratos
opacos de 512 × 512 px en PNG RGB (3 bandas), 10 medallones de 512 × 512 px y
10 fichas de cuerpo entero de 1024 × 1536 px en PNG RGBA (4 bandas, alfa real
0..255), extraídos y conservados sin modificar en
`docs/art/originals/lote-06/`, fuera del directorio servido. Los 30 PNG
coinciden por SHA-256 con las entradas del ZIP. La hoja de contacto recibida se
conserva en `docs/art/originals/firenze-lote-06-elenco-hoja.png`
(1260 × 1752 px, PNG RGB de 3 bandas, 2 037 033 bytes, 1 989,3 KiB, SHA-256
`bfb56e4cdf6f97fb836e239abae409a217701511f71bf6ec7f4a1944833ddd77`); es un
material de revisión y no un original servible.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-06/cuerpo-aprendiz.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 858 319 | 838,2 | `20770a6a003f3fb1cf1660120b23b62e73f12b67474a90863decc4b171bda204` | Origen de `public/art/elenco/cuerpo-aprendiz.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-capitan.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 337 688 | 1 306,3 | `f703f279f183ceb3c5c9e80f583b78985d6f95ac73f58f621468d05b89c76922` | Origen de `public/art/elenco/cuerpo-capitan.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-consejero.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 120 532 | 1 094,3 | `3deba637fd73fbb87c35542e64fe90b6d3d43cf3cb9a22ee44d10789cf22bb50` | Origen de `public/art/elenco/cuerpo-consejero.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-estratega.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 093 899 | 1 068,3 | `06d91a41ca4f6fae11a9010d3079b87437b0f9daa654db0a5918c4613bfc2266` | Origen de `public/art/elenco/cuerpo-estratega.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-humanista.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 286 512 | 1 256,4 | `e3eaa1d0068c90bd4de48727e4f42477340bff383ccfef3665ec9d4065a17727` | Origen de `public/art/elenco/cuerpo-humanista.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-ingeniosa.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 289 105 | 1 258,9 | `5ed7e03eb3b74b321188fdeacde1a5859d09d10162c1d6c21a283d2f9fc5789d` | Origen de `public/art/elenco/cuerpo-ingeniosa.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-magnifico.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 271 604 | 1 241,8 | `336083d861e467f731debbbf11449a548211ed6f81863c9718406b6d590cec44` | Origen de `public/art/elenco/cuerpo-magnifico.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-mecenas.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 303 868 | 1 273,3 | `1ab7f69a6b4ac863d3ea8d0cfc3c1501c4a36788a75e766477130429d43d86d3` | Origen de `public/art/elenco/cuerpo-mecenas.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-profesor.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 1 185 276 | 1 157,5 | `7d298bdd254b7dc988f2198c2ca389485aa6a223e834d2398cdd05d15d3e4b22` | Origen de `public/art/elenco/cuerpo-profesor.webp`; no se sirve |
| `docs/art/originals/lote-06/cuerpo-rival.png` | 1024 × 1536 px | PNG RGBA (4 bandas) | 757 211 | 739,5 | `0e0f5e7d8d8aa2014b204ec097af3785205f9dbbe270b7234e9b8c07a4df6e6f` | Origen de `public/art/elenco/cuerpo-rival.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-aprendiz.png` | 512 × 512 px | PNG RGBA (4 bandas) | 487 201 | 475,8 | `c6586829bec108ae54a55daa0a12fb4797ce5b9183f62c830208365deb5fd656` | Origen de `public/art/elenco/medallon-aprendiz.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-capitan.png` | 512 × 512 px | PNG RGBA (4 bandas) | 493 220 | 481,7 | `4a3574f6d87d0361dd30b20f9d968c74e39faf64d79cc48ace6f6bc31f6f9de2` | Origen de `public/art/elenco/medallon-capitan.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-consejero.png` | 512 × 512 px | PNG RGBA (4 bandas) | 483 983 | 472,6 | `0e0198a87184b5b2d4afee5e0f3f2a4ec08af4985a6c9c4b228e5e6d56fd9464` | Origen de `public/art/elenco/medallon-consejero.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-estratega.png` | 512 × 512 px | PNG RGBA (4 bandas) | 485 161 | 473,8 | `719a66581801b7b21d615bb5e76023844633560256149d2dd9d5b1fbdb44ce54` | Origen de `public/art/elenco/medallon-estratega.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-humanista.png` | 512 × 512 px | PNG RGBA (4 bandas) | 480 648 | 469,4 | `9642079471e8b02d9adb3e05feaf8f666b7cdd985cce1ddffcf1419e01423ee2` | Origen de `public/art/elenco/medallon-humanista.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-ingeniosa.png` | 512 × 512 px | PNG RGBA (4 bandas) | 485 853 | 474,5 | `4eb14f6de31064b3d77cb0eb43a0f03c4918348d759662153f1df21a1a53d0e4` | Origen de `public/art/elenco/medallon-ingeniosa.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-magnifico.png` | 512 × 512 px | PNG RGBA (4 bandas) | 479 441 | 468,2 | `ba231cf03ee673dfe10e048138c07e3cce7768d3e3aace4eedb1fa4f3e553fa9` | Origen de `public/art/elenco/medallon-magnifico.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-mecenas.png` | 512 × 512 px | PNG RGBA (4 bandas) | 481 858 | 470,6 | `970437072553f300db1708421ec7d9086d9520f1793fa2b395eaf51570725126` | Origen de `public/art/elenco/medallon-mecenas.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-profesor.png` | 512 × 512 px | PNG RGBA (4 bandas) | 484 616 | 473,3 | `b03afbedaee14e930cb55392c3136237e5fe430f1a6d668cfd9af2da8027f91e` | Origen de `public/art/elenco/medallon-profesor.webp`; no se sirve |
| `docs/art/originals/lote-06/medallon-rival.png` | 512 × 512 px | PNG RGBA (4 bandas) | 482 911 | 471,6 | `0d5adda7eafebb066536eb876f2908999fbea323f10e23bca497e6348bdf2caa` | Origen de `public/art/elenco/medallon-rival.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-aprendiz.png` | 512 × 512 px | PNG RGB (3 bandas) | 643 846 | 628,8 | `8da0542f318e8dc8cae55f1407fd2c17bfc6fba2303e08684104b259090ccac1` | Origen de `public/art/elenco/retrato-aprendiz.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-capitan.png` | 512 × 512 px | PNG RGB (3 bandas) | 653 720 | 638,4 | `dfd901b4d9f3f0c3d9af5b5b798d79b8a5c10241889e0d3d540ae5f6892b3520` | Origen de `public/art/elenco/retrato-capitan.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-consejero.png` | 512 × 512 px | PNG RGB (3 bandas) | 643 251 | 628,2 | `1352101ecbe4672f6c04a1e7f02c1a0a8edee39d8ccd66e8a740ff059c5b22ec` | Origen de `public/art/elenco/retrato-consejero.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-estratega.png` | 512 × 512 px | PNG RGB (3 bandas) | 643 096 | 628,0 | `1562146d3cf9e046d183867d7b0ecef9f5256e7975693e8340e54bb4c9242d66` | Origen de `public/art/elenco/retrato-estratega.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-humanista.png` | 512 × 512 px | PNG RGB (3 bandas) | 630 021 | 615,3 | `ed82b0dc5417c541da1d1c946c5fc7a57abbeaf0f77225e07ab368d7419df483` | Origen de `public/art/elenco/retrato-humanista.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-ingeniosa.png` | 512 × 512 px | PNG RGB (3 bandas) | 639 930 | 624,9 | `86a96afe73e74e56e13979695971c4085384f3f305827fb7cb77b76fbe7ede14` | Origen de `public/art/elenco/retrato-ingeniosa.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-magnifico.png` | 512 × 512 px | PNG RGB (3 bandas) | 634 167 | 619,3 | `581153e81c8461a2b11f8dd23d89b075a40227ea950d9088b5647698330a309a` | Origen de `public/art/elenco/retrato-magnifico.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-mecenas.png` | 512 × 512 px | PNG RGB (3 bandas) | 632 943 | 618,1 | `767e737cc286fbb3f3e36b8154d52b5039a7feb6591bb77cba59f784ff2d8bd4` | Origen de `public/art/elenco/retrato-mecenas.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-profesor.png` | 512 × 512 px | PNG RGB (3 bandas) | 635 223 | 620,3 | `c9be26d22070c1d04424f27eb4aed7e5b4f5486a4a9f2f6d8d2c750187a01086` | Origen de `public/art/elenco/retrato-profesor.webp`; no se sirve |
| `docs/art/originals/lote-06/retrato-rival.png` | 512 × 512 px | PNG RGB (3 bandas) | 637 483 | 622,5 | `4b25eb04feedeed06ee19e2360133c253315c078faa15d0f68153b3eb724f6dc` | Origen de `public/art/elenco/retrato-rival.webp`; no se sirve |

Notas de correspondencia con la solicitud 06
(`docs/art-requests/06-elenco.md`):

- Los 30 archivos recibidos tienen los nombres exactos de la tabla de la
  solicitud: 10 retratos (`retrato-<slug>.png`), 10 medallones
  (`medallon-<slug>.png`) y 10 cuerpos enteros (`cuerpo-<slug>.png`).
- Los retratos son PNG RGB opacos de 512 × 512 px (3 bandas); los medallones
  (512 × 512 px) y los cuerpos enteros (1024 × 1536 px) son PNG RGBA con
  transparencia real (4 bandas, alfa 0..255).
- Se conservan íntegros y se sirven sin reescalar: la conversión a WebP con
  `vips copy ... [Q=82]` mantiene dimensiones y bandas.
- La hoja de contacto recibida
  (`docs/art/originals/firenze-lote-06-elenco-hoja.png`) se conserva como
  material de revisión, no como original servible.
- Alfredo registró el 1 de enero de 2027 la aceptación visual del lote 06
  («ya está todo revisado y ok»).

El paquete recibido del lote 07 es
`docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip` (144 779 bytes,
141,4 KiB, SHA-256
`7a252b3514c1e1c1dcc32a044f538c084bf9223811b33dedd389bef3dcac09d6`).
Contiene 2 PNG RGBA de 256 × 256 px con alfa real (144 800 bytes sin
comprimir, 141,4 KiB), extraídos y conservados sin modificar en
`docs/art/originals/lote-07/`, fuera del directorio servido. Los 2 PNG
coinciden por SHA-256 con las entradas del ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-07/icono-personaje.png` | 256 × 256 px | PNG RGBA (4 bandas) | 74 978 | 73,2 | `b1a6a4f9747bb9c1cd10dcaffb8e129914b64b53dd8e1804ed39317c4ac99070` | Origen de `public/art/iconos/icono-personaje.webp`; no se sirve |
| `docs/art/originals/lote-07/icono-adversario.png` | 256 × 256 px | PNG RGBA (4 bandas) | 69 822 | 68,2 | `7ee69236094508c18ea3324b8f6f9aa2b91a0d8541e386118d2a61a06ef0d601` | Origen de `public/art/iconos/icono-adversario.webp`; no se sirve |

Notas de correspondencia con la solicitud 07
(`docs/art-requests/07-iconos-elenco.md`):

- Los 2 archivos recibidos tienen los nombres exactos de la tabla de la
  solicitud, miden 256 × 256 px en PNG RGBA con transparencia real y comparten
  el estilo y margen de los 33 iconos del lote 04.
- Se conservan íntegros y se sirven sin reescalar con `vips copy ... [Q=82]`.
- Alfredo registró el 1 de enero de 2027 la aceptación visual del lote 07
  («ya está todo revisado y ok»).

El paquete recibido del lote 08 es
`docs/art/originals/firenze-arte-lote-08-academia.zip` (27 129 124 bytes,
26 493,3 KiB, SHA-256
`e0c93d220dc7f512d591b54699a2b1a4a3d6f37ddd6f5931c2cd011c560df1df`).
Contiene 16 PNG RGBA (4 bandas, alfa real) (27 134 890 bytes sin comprimir,
26 498,9 KiB): 8 portadas de 1200 × 1600 px y 8 capitulares de 512 × 512 px,
extraídos y conservados sin modificar en `docs/art/originals/lote-08/`, fuera
del directorio servido. Los 16 PNG coinciden por SHA-256 con las entradas del
ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-08/academia-01-encerrar-y-voltear-fichas.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 017 961 | 2947,2 | `f791034e7511afb7eca908525e941910c7000f7bb74d54e0a9a499bd379b8b8e` | Origen de `public/art/academia/academia-01-encerrar-y-voltear-fichas.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-02-las-esquinas-y-las-fichas-estables.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 031 901 | 2960,8 | `386675dd5a0fe65d4804988e8edee7598045e517224f13931cf4368d4ef6cbaf` | Origen de `public/art/academia/academia-02-las-esquinas-y-las-fichas-estables.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-03-casillas-envenenadas.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 2 989 052 | 2919,0 | `802fb8b5c933ef43a83b902962772595876aa7508b0f35a34d75b2c4c30bac9a` | Origen de `public/art/academia/academia-03-casillas-envenenadas.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-04-movilidad.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 090 240 | 3017,8 | `ad0d004b4d953409cadd0f5b74fe3d9ba8181f3b87f5833a280f58f4f6c4f139` | Origen de `public/art/academia/academia-04-movilidad.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-05-la-frontera.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 220 524 | 3145,0 | `dba58eac0da76fcb5d6dba5d9a6d675470580ed009b780dbd8869d2dc47c3f92` | Origen de `public/art/academia/academia-05-la-frontera.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-06-paridad-y-final-de-partida.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 159 243 | 3085,2 | `65086c48cdfcb317971524e775102cdf34d99f3742699c746a10c1391defc34b` | Origen de `public/art/academia/academia-06-paridad-y-final-de-partida.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-07-tempo-y-pases.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 006 654 | 2936,2 | `44b546b2241bb24c113df360c088fb8c3bca4ac134098af386a505ebd23eb01a` | Origen de `public/art/academia/academia-07-tempo-y-pases.webp`; no se sirve |
| `docs/art/originals/lote-08/academia-08-apertura-y-plan.png` | 1200 × 1600 px | PNG RGBA (4 bandas) | 3 182 909 | 3108,3 | `bfc5fbd30796aeb77d1b5695b6ccedea7d80f160a9d1454a3877a613fa19859e` | Origen de `public/art/academia/academia-08-apertura-y-plan.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-a.png` | 512 × 512 px | PNG RGBA (4 bandas) | 329 476 | 321,8 | `4500a392f72c2fd792f7b855a126daaab7b74c6d698e3d340ce6fea2816db34f` | Origen de `public/art/academia/capitular-a.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-c.png` | 512 × 512 px | PNG RGBA (4 bandas) | 275 468 | 269,0 | `3a514508af0b5e3223988d0108e53512406e59f5e515dc71ed04be425efed9d3` | Origen de `public/art/academia/capitular-c.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-e.png` | 512 × 512 px | PNG RGBA (4 bandas) | 312 838 | 305,5 | `1263f57b198193ca00609b90950bbb9e2f09eb1e96add66eef023387515f88a9` | Origen de `public/art/academia/capitular-e.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-f.png` | 512 × 512 px | PNG RGBA (4 bandas) | 256 961 | 250,9 | `d929c39e1a7d3f714cb2a7845c403248d9b7f76466f712c892da269ffa75ee57` | Origen de `public/art/academia/capitular-f.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-l.png` | 512 × 512 px | PNG RGBA (4 bandas) | 243 445 | 237,7 | `c5954101a553c5a5f486bbe540a0ec43173cf626da4e48955d15446d961adf3e` | Origen de `public/art/academia/capitular-l.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-m.png` | 512 × 512 px | PNG RGBA (4 bandas) | 420 922 | 411,1 | `93c59531f7a25b8c8852ce7a42ab061b9d1feaf5c3638a276cfcc7e8bc001630` | Origen de `public/art/academia/capitular-m.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-p.png` | 512 × 512 px | PNG RGBA (4 bandas) | 309 431 | 302,2 | `0f67f1e1a5b81365c7497f227d815ce51c379e9976cae338fe0be32df0881103` | Origen de `public/art/academia/capitular-p.webp`; no se sirve |
| `docs/art/originals/lote-08/capitular-t.png` | 512 × 512 px | PNG RGBA (4 bandas) | 287 865 | 281,1 | `100510f31cdb7fa5140c3ebb9503532f3af24015d4d460a1776bff4fece6ae5f` | Origen de `public/art/academia/capitular-t.webp`; no se sirve |

Notas de correspondencia con la solicitud 08
(`docs/art-requests/08-academia.md`):

- Los 16 archivos recibidos tienen los nombres exactos de la tabla de la
  solicitud: 8 portadas (`academia-01` a `academia-08`) y 8 capitulares
  (`capitular-a`, `c`, `e`, `f`, `l`, `m`, `p` y `t`).
- Las portadas son PNG RGBA de 1200 × 1600 px y las capitulares PNG RGBA de
  512 × 512 px, todas con transparencia real (4 bandas, alfa 0..255).
- Se conservan íntegros y se sirven sin reescalar con `vips copy ... [Q=82]`.
- Las 8 portadas y las 8 capitulares tienen consumo visual en la portada de
  Inicio y en la interfaz de la Academia; las capitulares son la inicial del
  primer párrafo de su tratado (`src/web/academia/Academia.vue`).
- Alfredo registró el 1 de enero de 2027 la aceptación visual del lote 08
  («ya está todo revisado y ok») y aceptó visualmente la interfaz de la Academia
  el 1 de enero de 2027 («revisado y ok»).

El paquete recibido del lote 09 es
`docs/art/originals/firenze-arte-lote-09-condecoraciones.zip` (13 138 548 bytes,
12 830,6 KiB, SHA-256
`1acfa994da0631b4eba25905fe0cbec78546c91e79c85efd2fb3b628389d212d`).
Contiene 16 PNG RGBA (4 bandas, alfa real) de 800 × 960 px (13 202 993 bytes sin
comprimir, 12 893,5 KiB): 8 tipos × versión conseguida y versión bloqueada,
extraídos y conservados sin modificar en `docs/art/originals/lote-09/`, fuera
del directorio servido. Los 16 PNG coinciden por SHA-256 con las entradas del
ZIP.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-09/condecoracion-diez-partidas-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 692 203 | 676,0 | `d297666b489b690a6208f1a9e5df664d502b7af20d4af1d6042c713fcdbb5a04` | Origen de `public/art/condecoraciones/condecoracion-diez-partidas-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-diez-partidas-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 823 850 | 804,5 | `66c127af117715fbeac233b45c1878b1d76d748793025c7d74eb4ef6ba6eb6dd` | Origen de `public/art/condecoraciones/condecoracion-diez-partidas-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-primera-victoria-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 747 997 | 730,5 | `a20f0ea57753c484dd3a19d2a8fa111a4feb29e3122d5f73c51a5207edd51573` | Origen de `public/art/condecoraciones/condecoracion-primera-victoria-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-primera-victoria-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 846 327 | 826,5 | `9f9cd7a34eed4ec6d9d316ca162641b3ec904bf8d2106f6d82b37d50cadb9364` | Origen de `public/art/condecoraciones/condecoracion-primera-victoria-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-racha-tres-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 753 875 | 736,2 | `0a51c9e7f42e5fbb7ffbe2a0bab8f9ae86025147d994bbbc53223f00d822faec` | Origen de `public/art/condecoraciones/condecoracion-racha-tres-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-racha-tres-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 849 288 | 829,4 | `8251ea5d7d505c80e74baadb7e7a9d191d79489611c33fb26fe1a82423f74aaf` | Origen de `public/art/condecoraciones/condecoracion-racha-tres-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-serie-ganada-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 751 701 | 734,1 | `15281d56113be2bcdfe859b08f79a70e60122954fc4fa22be006b328b3dbf314` | Origen de `public/art/condecoraciones/condecoracion-serie-ganada-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-serie-ganada-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 889 058 | 868,2 | `d1f509d84b41483235e7a55489340190c63959ce3ad44d9aa80c8daa0ef8213b` | Origen de `public/art/condecoraciones/condecoracion-serie-ganada-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-dificil-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 742 275 | 724,9 | `56956d25a4581eef884484dbdded19e566f9c642187d8bd4bf92b081471f2793` | Origen de `public/art/condecoraciones/condecoracion-victoria-dificil-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-dificil-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 865 749 | 845,5 | `bb183a04c7e0c51b60697ed62d4dbb67139935d9750866c94894fb698b378d0d` | Origen de `public/art/condecoraciones/condecoracion-victoria-dificil-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-experto-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 835 163 | 815,6 | `3c477d557cf0d2c5d66e8506f339344ce55403b17aa6bd01cd02253502b9936e` | Origen de `public/art/condecoraciones/condecoracion-victoria-experto-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-experto-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 963 437 | 940,9 | `af32da704e76ac71a98aae0777c715a160323bea7ff73f138972b51d3cb53248` | Origen de `public/art/condecoraciones/condecoracion-victoria-experto-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-facil-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 774 971 | 756,8 | `f56a117abe7cef47ae5c51eda3a734e06c145f6977a7821bfe64e85372b98103` | Origen de `public/art/condecoraciones/condecoracion-victoria-facil-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-facil-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 896 882 | 875,9 | `b0df0c25a7372d42b9f0d5fe61131792ca3a878499f7170f66c953032ea6356c` | Origen de `public/art/condecoraciones/condecoracion-victoria-facil-conseguida.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-sin-ayudas-bloqueada.png` | 800 × 960 px | PNG RGBA (4 bandas) | 820 549 | 801,3 | `8216d588f610ff349d6e983380c24cf1e513b1eb4dc6e1bc77f0ca736c14d976` | Origen de `public/art/condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp`; no se sirve |
| `docs/art/originals/lote-09/condecoracion-victoria-sin-ayudas-conseguida.png` | 800 × 960 px | PNG RGBA (4 bandas) | 949 668 | 927,4 | `1a4cb4609cff0244bc45b40eac21b9cdf62d226109910a52c7d4fef66b8d6129` | Origen de `public/art/condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp`; no se sirve |

Notas de correspondencia con la solicitud 09
(`docs/art-requests/09-condecoraciones.md`):

- Los 16 archivos recibidos tienen los nombres exactos de la tabla de la
  solicitud: 8 tipos (`primera-victoria`, `racha-tres`, `victoria-facil`,
  `victoria-dificil`, `victoria-experto`, `victoria-sin-ayudas`,
  `diez-partidas` y `serie-ganada`) en versión `-conseguida` y `-bloqueada`.
- Las 16 piezas son PNG RGBA de 800 × 960 px con transparencia real (4 bandas,
  alfa 0..255).
- Se conservan íntegras y se sirven sin reescalar con `vips copy ... [Q=82]`.
- Las 16 piezas tienen consumo visual en la interfaz: la vitrina de honores de
  Progreso muestra la versión conseguida o bloqueada y el diálogo de desbloqueo
  muestra la conseguida.
- Alfredo registró el 1 de enero de 2027 la aceptación visual del lote 09
  («ya está todo revisado y ok»).

**Lote 10 (vídeos de la portada diurna y nocturna)**: la entrega nocturna v1 se
descartó por un defecto y Alfredo entregó el 1 de enero de 2027 la nocturna v2,
conservada y servida junto a los dos vídeos diurnos. Los cuatro vídeos se
entregaron sueltos en `docs/art/originals/lote-10/`, sin ZIP de entrega. Son
copia byte a byte sin recodificar de los ficheros servidos en
`public/art/escenas/`; sus SHA-256 coinciden con los de las copias servidas.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/lote-10/firenze-portada-dia-v1.webm` | 1600 × 900 px | WebM VP9 sin audio (12 s, 24 fps) | 1 149 743 | 1 122,8 | `63ad954f7216d0b8e4b0e89ee7c22f465ac5abef7d75f74ef43cf19f9690079b` | Origen de `public/art/escenas/portada-dia-v1.webm` (copia byte a byte sin recodificar); no se sirve |
| `docs/art/originals/lote-10/firenze-portada-dia-v1.mp4` | 1600 × 900 px | MP4 H.264 sin audio (12 s, 24 fps) | 4 607 257 | 4 499,3 | `b91fb5800fe54d54bbfad80b4e879f031d6854781b963a4ad1c963913987301c` | Origen de `public/art/escenas/portada-dia-v1.mp4` (copia byte a byte sin recodificar); no se sirve |
| `docs/art/originals/lote-10/firenze-portada-noche-v2.webm` | 1600 × 900 px | WebM VP9 sin audio (12 s, 24 fps) | 1 327 516 | 1 296,4 | `8c49394cb03a96f979bd6c1e6cd7e288a822e996655db0a4ae0ed1918a5d35a9` | Origen de `public/art/escenas/portada-noche-v2.webm` (copia byte a byte sin recodificar); no se sirve |
| `docs/art/originals/lote-10/firenze-portada-noche-v2.mp4` | 1600 × 900 px | MP4 H.264 sin audio (12 s, 24 fps) | 5 404 102 | 5 277,4 | `c821dca6d75083a03938a78cfe76f225f5e6c3b9d4ee9c9ea6dd6c20940720fc` | Origen de `public/art/escenas/portada-noche-v2.mp4` (copia byte a byte sin recodificar); no se sirve |

**Original de colección (Connect IV)**: `docs/art/originals/coleccion/leather-original.png`
se copió sin modificar desde Connect IV
(`../connect-iv/docs/connect-iv-v3/assets/originales/leather-original.png`) y
es el origen de la textura de cuero teñido compartida.

| Original | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | SHA-256 | Destino / estado respecto al recurso servido |
|---|---|---|---:|---:|---|---|
| `docs/art/originals/coleccion/leather-original.png` | 300 × 300 px | PNG RGBA (4 bandas) | 77 278 | 75,5 | `0e154f864b7c60bfc1b8edc596f22f207533ee2be51b631ab1cf845df2a8acd1` | Origen de `public/art/materiales/textura-cuero-tenido.webp`; no se sirve (cuero teñido de colección) |

## 4. Recursos sin consumidor

- **`cartela-firenze.png`** (`docs/art/originals/lote-01/cartela-firenze.png`):
  original conservado, no servido en `public/art/` y sin consumidor en la
  interfaz. No tiene uso visual. Decisión vigente confirmada por Alfredo:
  conservarla entre los originales sin servirla mientras no tenga un consumidor
  real. Motivo: no se solicitaba en el lote 01 y no tiene una función visual
  diferenciada; el emblema principal asume su función (DESIGN §1.1 y §8;
  PRD §13). Condición para integrarla: solo se optimizará y servirá si una
  vista futura necesita una cartela propia con consumidor real y Alfredo lo
  aprueba. Entonces pasará a `public/art/`, figurará en §2 con su evidencia de
  consumo y se regenerará el catálogo.
- **`icono-estado-bloqueado.png`** (`docs/art/originals/lote-04/icono-estado-bloqueado.png`):
  original conservado, no servido en `public/art/` y sin consumidor visual. Se
  retiró de `public/art/iconos/`, de `public/sw.js` (`ARTE`) y de
  `src/web/contenido/iconos.ts` por no existir vistas de bloqueo que lo consuman.
- **`icono-candado.png`** (`docs/art/originals/lote-04/icono-candado.png`):
  original conservado, no servido en `public/art/` y sin consumidor visual. Se
  retiró de `public/art/iconos/`, de `public/sw.js` (`ARTE`) y de
  `src/web/contenido/iconos.ts` por no existir vistas de bloqueo que lo consuman. El
  candado no se usa en la vitrina de honores (las tarjetas bloqueadas se
  distinguen por estado y tooltip). Ninguno de los 128 recursos servidos carece
  de consumo visual comprobado en el código.

## 5. Procedencia y transformaciones reproducibles

Los recursos gráficos servidos se obtuvieron de los originales de los lotes 01,
02, 03, 04, 05, 06, 07, 08 y 09 (`docs/art/originals/lote-01/`,
`docs/art/originals/lote-02/`, `docs/art/originals/lote-03/`,
`docs/art/originals/lote-04/`, `docs/art/originals/lote-05/`,
`docs/art/originals/lote-06/`, `docs/art/originals/lote-07/`,
`docs/art/originals/lote-08/` y `docs/art/originals/lote-09/`) y del original de
colección
`docs/art/originals/coleccion/leather-original.png` con vips 8.18.0, ejecutando
desde la raíz del proyecto. Los cuatro vídeos del lote 10 (diurnos y nocturnos)
se copiaron byte a byte sin recodificar desde `docs/art/originals/lote-10/` y se
comprobó la identidad con `cmp` y `sha256sum`; las miniaturas representativas
del catálogo se derivan de `public/art/escenas/portada-dia.webp` y
`public/art/escenas/portada-noche.webp`:

```sh
# Emblema (WebP con alfa, 1280 × 640)
vips crop docs/art/originals/lote-01/logo-firenze.png /tmp/emblema-trim.png 1 0 1772 886
vips resize /tmp/emblema-trim.png /tmp/emblema-1280.png 0.7223476297968397 --kernel lanczos3
vips webpsave /tmp/emblema-1280.png public/art/emblema-firenze.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset text --keep none

# Favicon (PNG RGBA, 512 × 512)
vips crop docs/art/originals/lote-01/favicon-firenze.png /tmp/fav-trim.png 111 42 1028 1181
vips resize /tmp/fav-trim.png /tmp/fav-512h.png 0.4335310753598645 --kernel lanczos3
vips embed /tmp/fav-512h.png /tmp/fav-512.png 33 0 512 512 --extend background --background 0
vips pngsave /tmp/fav-512.png public/art/favicon-firenze.png --palette --Q 100 --effort 10 --compression 9 --keep none

# Cabeceras (WebP opaco, 1920 × 640)
for n in 01-arno 02-duomo 03-palazzo 04-jardin 05-colinas; do
  vips resize "docs/art/originals/lote-01/cabecera-$n.png" "/tmp/cab-$n.png" 0.8839779005524862 --kernel lanczos3
  vips webpsave "/tmp/cab-$n.png" "public/art/cabecera-$n.webp" --Q 85 --effort 6 --smart-subsample --preset picture --keep none
done

# Cartela independiente (solo muestra de revisión, no se sirve en public/art)
vips crop docs/art/originals/lote-01/cartela-firenze.png /tmp/cartela-trim.png 24 53 1723 727
vips webpsave /tmp/cartela-trim.png /tmp/opencode/cartela-firenze.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset text --keep none

# Escenas ambientales (WebP opaco, 1672 × 941, sin reescalar)
for n in academia-dia academia-noche duelo-dia duelo-noche honores-dia honores-noche portada-dia portada-noche; do
  vips webpsave "docs/art/originals/lote-02/$n.png" "public/art/escenas/$n.webp" --Q 85 --effort 6 --smart-subsample --preset picture --keep none
done

# Lote 03: marco y fichas (WebP con alfa)
vips resize docs/art/originals/lote-03/marco-tablero.png /tmp/marco-tablero-800.png 0.6379585326953748 --kernel lanczos3
vips webpsave /tmp/marco-tablero-800.png public/art/tablero/marco-tablero.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset picture --keep none
for n in ficha-clara ficha-oscura; do
  vips resize "docs/art/originals/lote-03/$n.png" "/tmp/$n-256.png" 0.20414673046251994 --kernel lanczos3
  vips webpsave "/tmp/$n-256.png" "public/art/tablero/$n.webp" --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset picture --keep none
done

# Lote 03: barras (recorte de márgenes transparentes y escala a 1200 px de ancho)
vips crop docs/art/originals/lote-03/barra-turno.png /tmp/barra-turno-crop.png 12 174 2148 371
vips resize /tmp/barra-turno-crop.png /tmp/barra-turno-1200.png 0.5586592178770949 --kernel lanczos3
vips webpsave /tmp/barra-turno-1200.png public/art/tablero/barra-turno.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset picture --keep none
vips crop docs/art/originals/lote-03/barra-marcador.png /tmp/barra-marcador-crop.png 8 170 2159 376
vips resize /tmp/barra-marcador-crop.png /tmp/barra-marcador-1200.png 0.5558128763316351 --kernel lanczos3
vips webpsave /tmp/barra-marcador-1200.png public/art/tablero/barra-marcador.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset picture --keep none

# Lote 03: texturas (nogal y mármol opacos a 1024 px; cuero con alfa a 512 px)
for n in textura-nogal textura-marmol; do
  vips resize "docs/art/originals/lote-03/$n.png" "/tmp/$n-1024.png" 0.8165876399043062 --kernel lanczos3
  vips webpsave "/tmp/$n-1024.png" "public/art/materiales/$n.webp" --Q 85 --effort 6 --smart-subsample --preset picture --keep none
done
vips crop docs/art/originals/lote-03/textura-cuero.png /tmp/textura-cuero-crop.png 14 14 1226 1226
vips resize /tmp/textura-cuero-crop.png /tmp/textura-cuero-512.png 0.4176182707993475 --kernel lanczos3
vips webpsave /tmp/textura-cuero-512.png public/art/materiales/textura-cuero.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset picture --keep none

# Lote 03: manuscrito base (WebP opaco, 1086 × 1448, sin reescalar)
vips webpsave docs/art/originals/lote-03/manuscrito-base.png public/art/materiales/manuscrito-base.webp --Q 85 --effort 6 --smart-subsample --preset picture --keep none

# Lote 04: iconografía (WebP con alfa, 256 × 256, sin reescalar)
# Transformación ejecutada para cada uno de los 31 iconos servidos:
for n in inicio jugar academia progreso configuracion sonido-activo sonido-silenciado tema-automatico tema-claro tema-oscuro continuar cerrar anterior siguiente confirmar sugerencia aviso deshacer abandonar nueva-partida como-jugar reiniciar comprobar ver-solucion modalidad-clasica modalidad-rapida modalidad-mejor-de-tres modalidad-entrenamiento estado-victoria estado-derrota estado-empate; do
  vips webpsave "docs/art/originals/lote-04/icono-$n.png" "public/art/iconos/icono-$n.webp" --Q 90 --alpha-q 100 --effort 6 --smart-subsample --keep none
done

# Lote 05: ornamentos y pie (WebP con alfa, sin reescalar)
for n in separador-ornamental esquina-ornamental filigrana-central; do
  vips webpsave "docs/art/originals/lote-05/$n.png" "public/art/ornamentos/$n.webp" --Q 90 --alpha-q 100 --effort 6 --smart-subsample --keep none
done
vips webpsave docs/art/originals/lote-05/banda-pie.png public/art/pie/banda-pie.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --keep none

# Lote 06: elenco (30 WebP sin reescalar, Q=82)
# Transformación ejecutada para cada pieza con vips copy:
for pieza in retrato medallon cuerpo; do
  for slug in estratega ingeniosa profesor humanista capitan aprendiz rival mecenas consejero magnifico; do
    vips copy "docs/art/originals/lote-06/$pieza-$slug.png" "public/art/elenco/$pieza-$slug.webp[Q=82]"
  done
done

# Colección Connect IV: cuero teñido compartido (WebP con alfa, 300 × 300)
vips webpsave docs/art/originals/coleccion/leather-original.png public/art/materiales/textura-cuero-tenido.webp --Q=82 --alpha-q=80 --effort=6

# Lote 07: iconos del elenco (2 WebP con alfa, 256 × 256, sin reescalar, Q=82)
for n in icono-personaje icono-adversario; do
  vips copy "docs/art/originals/lote-07/$n.png" "public/art/iconos/$n.webp[Q=82]"
done

# Lote 08: Academia (16 WebP con alfa, sin reescalar, Q=82)
for n in academia-01-encerrar-y-voltear-fichas academia-02-las-esquinas-y-las-fichas-estables academia-03-casillas-envenenadas academia-04-movilidad academia-05-la-frontera academia-06-paridad-y-final-de-partida academia-07-tempo-y-pases academia-08-apertura-y-plan; do
  vips copy "docs/art/originals/lote-08/$n.png" "public/art/academia/$n.webp[Q=82]"
done
for n in capitular-a capitular-c capitular-e capitular-f capitular-l capitular-m capitular-p capitular-t; do
  vips copy "docs/art/originals/lote-08/$n.png" "public/art/academia/$n.webp[Q=82]"
done

# Lote 09: Condecoraciones (16 WebP con alfa, sin reescalar, Q=82)
for tipo in primera-victoria racha-tres victoria-facil victoria-dificil victoria-experto victoria-sin-ayudas diez-partidas serie-ganada; do
  for estado in conseguida bloqueada; do
    vips copy "docs/art/originals/lote-09/condecoracion-$tipo-$estado.png" "public/art/condecoraciones/condecoracion-$tipo-$estado.webp[Q=82]"
  done
done

# Lote 10: vídeos de la portada diurna y nocturna (copia byte a byte sin recodificar)
cp docs/art/originals/lote-10/firenze-portada-dia-v1.webm public/art/escenas/portada-dia-v1.webm
cp docs/art/originals/lote-10/firenze-portada-dia-v1.mp4 public/art/escenas/portada-dia-v1.mp4
cp docs/art/originals/lote-10/firenze-portada-noche-v2.webm public/art/escenas/portada-noche-v2.webm
cp docs/art/originals/lote-10/firenze-portada-noche-v2.mp4 public/art/escenas/portada-noche-v2.mp4
cmp docs/art/originals/lote-10/firenze-portada-dia-v1.webm public/art/escenas/portada-dia-v1.webm
cmp docs/art/originals/lote-10/firenze-portada-dia-v1.mp4 public/art/escenas/portada-dia-v1.mp4
cmp docs/art/originals/lote-10/firenze-portada-noche-v2.webm public/art/escenas/portada-noche-v2.webm
cmp docs/art/originals/lote-10/firenze-portada-noche-v2.mp4 public/art/escenas/portada-noche-v2.mp4
```

SHA-256 de los recursos servidos:

| Fichero servido | SHA-256 |
|---|---|
| `public/art/emblema-firenze.webp` | `b4cd31684ad631b1264ae2bcd842246775dea8bb6c2ea96ba9124aede16f6aab` |
| `public/art/favicon-firenze.png` | `8c8d8afc069b1bb9b493cb42211ddc3262ab6ead4544e0ee82b7b8ae9bd080b7` |
| `public/art/cabecera-01-arno.webp` | `a1d3fd62b98b3fc461d5f8457f85560e28e983add26e9d601b21d1e9c8739150` |
| `public/art/cabecera-02-duomo.webp` | `61841ae057c1fa8e5a6138e5405a0ffc73d6845d4f7c607e66166c4e2c3ec1b2` |
| `public/art/cabecera-03-palazzo.webp` | `cb92b2cc6d8f651235f36fb26ed8f009b4c232490400458269c8c1cfab7b3600` |
| `public/art/cabecera-04-jardin.webp` | `e6302249a388f2ba5fca387e9e1550685a8d2a823d6a6bc5b31457beaf000786` |
| `public/art/cabecera-05-colinas.webp` | `1f36bcfaf981c354c9664968974675e6559e9d1c6c1277e3015627bcdb138fc5` |
| `public/art/escenas/academia-dia.webp` | `dfb8d795d6751d3a5da1df80e96ceba94847b3a36d64580ae74932b3df54433f` |
| `public/art/escenas/academia-noche.webp` | `a32d60408e0fa2bb73cc6b3d5330c4e830ac2b38f1708fd7a927d4423de7d22e` |
| `public/art/escenas/duelo-dia.webp` | `b79f627be13063a1cf43474a89fba604831515664da63a4d9170d03fae3abaac` |
| `public/art/escenas/duelo-noche.webp` | `8cbaf87bd9f327f7d93ff09c95aade0eb9fc06f39ffa072899a2ca528afce95a` |
| `public/art/escenas/honores-dia.webp` | `64c4612215bc032e05ec6e05ae8858e8f8a7a4d05bb167121322df780a905be1` |
| `public/art/escenas/honores-noche.webp` | `4300f4ed5518486898eb390fd7fe56472a282f4d08051b7b6186af89b21e5310` |
| `public/art/escenas/portada-dia.webp` | `8947439c353a51202ae3f0edd795b241be8ff02ad3ac5a13b687c998d0312e64` |
| `public/art/escenas/portada-noche.webp` | `64877418303b065f157abd05352c84f4fb89d65c8c077fdd55ed196d361c276b` |
| `public/art/escenas/portada-dia-v1.webm` | `63ad954f7216d0b8e4b0e89ee7c22f465ac5abef7d75f74ef43cf19f9690079b` |
| `public/art/escenas/portada-dia-v1.mp4` | `b91fb5800fe54d54bbfad80b4e879f031d6854781b963a4ad1c963913987301c` |
| `public/art/escenas/portada-noche-v2.webm` | `8c49394cb03a96f979bd6c1e6cd7e288a822e996655db0a4ae0ed1918a5d35a9` |
| `public/art/escenas/portada-noche-v2.mp4` | `c821dca6d75083a03938a78cfe76f225f5e6c3b9d4ee9c9ea6dd6c20940720fc` |
| `public/art/tablero/marco-tablero.webp` | `6c859e8ebc29867136cbb52ce3f1f0e30cddb43fff36440e786d584737bf263e` |
| `public/art/tablero/ficha-clara.webp` | `3d3b35bc230d52aff61312d7b7e458919b25823e27ef7077a8ede49d32c418dc` |
| `public/art/tablero/ficha-oscura.webp` | `f28107e24a3f69bc20da2e095a62f8af7cff5519a4d3a0f6e48008f129ef3575` |
| `public/art/tablero/barra-turno.webp` | `e0ef0634c889fc7f32d4ee045757d6921886f29f7181851104de07b682b25b70` |
| `public/art/tablero/barra-marcador.webp` | `9c47e0544c63b9713ccf0797997c9786d4544f3a11c8e35b23834dbcc6b3bb64` |
| `public/art/materiales/textura-nogal.webp` | `644e8bb4bc1e02f2328fe32d97eaa5b549ba623559d5250fc9fe8c5bdd62699f` |
| `public/art/materiales/textura-marmol.webp` | `145c63ba83a3de281629b9173ae397143d1860f74739d17550d4aaad0ee59c35` |
| `public/art/materiales/textura-cuero.webp` | `791d72f9a0b70f9be3cfb399c9c93b6a60a96969998e58fd535554ee198d614c` |
| `public/art/materiales/textura-cuero-tenido.webp` | `fb25e8e1a5502c883c046d6d1be8e8073ce34602a76e55d5b11b54a1c3caff47` |
| `public/art/materiales/manuscrito-base.webp` | `5e585c17317699562725c0e055e251f53f153a41e1932d5baddba3de94daba1a` |
| `public/art/iconos/icono-abandonar.webp` | `1cda4e3994bb8b65c9e566288ac782e17c86caa6daebe7d97ac2a3460c270e3e` |
| `public/art/iconos/icono-academia.webp` | `88c4c53649d0f8394e57db92a22561c89d0f8add72aa964472e5a80dc8a732e1` |
| `public/art/iconos/icono-anterior.webp` | `61479c05bdbd792df8440e3f5f59f6863d94795203b8e5a2ca8030dd665fce66` |
| `public/art/iconos/icono-aviso.webp` | `e34312e71d8e5a0301bb14f159dfb2d57a2be0deb3afbe0872901ff9d482c615` |
| `public/art/iconos/icono-cerrar.webp` | `89104e94c7a93324bcc1b880421695c27395a0370fff027ea3c3afc03500bb63` |
| `public/art/iconos/icono-como-jugar.webp` | `e0a22f553f10554e2f45632990c0899c6f73970d6479f2977ae83fc8c6ac1298` |
| `public/art/iconos/icono-comprobar.webp` | `b8e754192bfec36a7ed8d7706489a30b47760a3141c122527a36ec156e6828cf` |
| `public/art/iconos/icono-configuracion.webp` | `884ef61a6780b3dd8d1f72a8ced9305a2fed871d3fefa4719b92a85faf4bbb82` |
| `public/art/iconos/icono-confirmar.webp` | `9eda0680a6868760e4a4c1a3bad1064d39cb1f102f0fef9bfd34d1e07e33e695` |
| `public/art/iconos/icono-continuar.webp` | `8784d6bccfe34c8c32299f0183a316ec5c66cf08cd07bf23b851f2c712f602a0` |
| `public/art/iconos/icono-deshacer.webp` | `5519bb535eeb7ef89e8c4dc098706e646cb38a33c4b69e1dfb56a8ff0ae76cc3` |
| `public/art/iconos/icono-estado-derrota.webp` | `c2fb9bd922529ef88f62fd587dc8f12897f7fb1925e8688b8cde270826bb86cd` |
| `public/art/iconos/icono-estado-empate.webp` | `be1a958996b9fcb6d7beeadef4257c3f265b3d36b8a63cc60a77cc327386ca63` |
| `public/art/iconos/icono-estado-victoria.webp` | `9d46e39ed3f5aa55e61560f74a0ec57b14900c05f38db6adb9a6dcfc47c2226f` |
| `public/art/iconos/icono-inicio.webp` | `0c661b85a3faf310cb8db769213289adf9f8733e61716f6a96b8c68840e807bb` |
| `public/art/iconos/icono-jugar.webp` | `5f858e8538f8cf0c7066d51ab4dde4f6d60f3696b8bd2a74781ffe788c61c16f` |
| `public/art/iconos/icono-modalidad-clasica.webp` | `29c605ad5a3742d0c4785bca59df4ecd0f6706bd079f5d91cc9b8c6a781f200c` |
| `public/art/iconos/icono-modalidad-entrenamiento.webp` | `378012a88e70903170795a4a326f9c6a99d97e802bdfee25ee6c6e244445675f` |
| `public/art/iconos/icono-modalidad-mejor-de-tres.webp` | `c352acdbe5b57706118cf29322e06ba9c2cddde0a27fe3e49aa92a291013e209` |
| `public/art/iconos/icono-modalidad-rapida.webp` | `19f7c587eeb70e2b485938ffd3f852a25d2de5072fbf3349d0daa34d8989f7f1` |
| `public/art/iconos/icono-nueva-partida.webp` | `5df2d13d01c6edd4c3fedeff1330a2d01ad9a02ba804af8adc8dd0597b13a727` |
| `public/art/iconos/icono-progreso.webp` | `047ff472034f231d4bb65865ee17899f6b406cbf6b11458302d837a197ed28ea` |
| `public/art/iconos/icono-reiniciar.webp` | `b459347ea68304cee1354314139baba14b5cf358845546b39670ea5b14b422b5` |
| `public/art/iconos/icono-siguiente.webp` | `a29d44f0ecece5c344617aa2147c0a1b3c702ea247417d13eb3404abd42f99b3` |
| `public/art/iconos/icono-sonido-activo.webp` | `152859b56f78083962ec54d7adab81ffdab1d6a9cdffabecfcc51c7c76bd525e` |
| `public/art/iconos/icono-sonido-silenciado.webp` | `16f699f860b9072d008cd653a7bc110259d4f2f43b5d182bdf505228cd31125b` |
| `public/art/iconos/icono-sugerencia.webp` | `115c52bfdabd593a64b26a7f748a853525f9b05845cc3ec6ef97663536081314` |
| `public/art/iconos/icono-tema-automatico.webp` | `70cd2d028addb5a6b2bf0885594f06b5eb586682b64901e5db8df8833edf8746` |
| `public/art/iconos/icono-tema-claro.webp` | `3f299f067da2f795ef637d270ac1c9278bc28e89a67211d91bce0682be1c8ad6` |
| `public/art/iconos/icono-tema-oscuro.webp` | `44b0a231ebdf199efc71bc4e9618c9cdd8dcc85d2c4183f456d091b355d88371` |
| `public/art/iconos/icono-ver-solucion.webp` | `350847fdf483ec86dd148392947721016905ec6e1e95da6de976bb5de70d66f0` |
| `public/art/iconos/icono-personaje.webp` | `0d7fab756f9dfafd3279e03d021adebf996c947992032cbc337472a3d3bb5648` |
| `public/art/iconos/icono-adversario.webp` | `9a32e96e68feeb71c1b232ada286c18ffe24c21627485c7dbaf396226bfc6f27` |
| `public/art/ornamentos/separador-ornamental.webp` | `eee17b9b7d7e85f448d4740c3f691c0172c29d52be91b3d596039251139da44a` |
| `public/art/ornamentos/esquina-ornamental.webp` | `9bf90056f383b79a37843fa30f0c9d7663e21c1fc077182722dea80ad87a7bff` |
| `public/art/ornamentos/filigrana-central.webp` | `3b7378286f156c21479885edcfc829c98c4bf7430929c6aed85b992c85d353f5` |
| `public/art/pie/banda-pie.webp` | `915ad7064162c9d16537d8f04e13bbfafcf915a835697a8a00ce2bf492c99019` |
| `public/art/elenco/retrato-estratega.webp` | `19a87572ba347066cebbc9806a3354acfa9343ef20fb51154899b100dc8ceb0b` |
| `public/art/elenco/retrato-ingeniosa.webp` | `853e2f4f4c018a1dc252e449883536101f8ec5cf9abbf4faf986f620237dd436` |
| `public/art/elenco/retrato-profesor.webp` | `4ee8c5cda423e37ddb27ad0a33e1c6c2b4efe213b8fd899a3491ae7e78f2608c` |
| `public/art/elenco/retrato-humanista.webp` | `5e9484845fe667d8c09d1b0cd2cab18125292e6eeb3c217fd49220a25d981417` |
| `public/art/elenco/retrato-capitan.webp` | `f37d0701456cebc548a70f014a86e50aba4c45177e7b7a228492461fab36612d` |
| `public/art/elenco/retrato-aprendiz.webp` | `2095b575f05e35cc6aa6f784e62060f81a58ab2d96ae8faf77cf364d30d5ee24` |
| `public/art/elenco/retrato-rival.webp` | `8bfc73808fa886f1c57d84bd371539996ebcd9033ef46d9121570584f2ebce95` |
| `public/art/elenco/retrato-mecenas.webp` | `197c125808514625c7e2c5937dd34e7a8b1584f458bc7f8045b9438df1fde3b7` |
| `public/art/elenco/retrato-consejero.webp` | `6425f12a9a5b1ba1fd432e0c57588db86f49e556f55d73cc4bbf192883a0a62a` |
| `public/art/elenco/retrato-magnifico.webp` | `3b0d0fda17405d24599afb4d76e5ff87bc4acc191d817ef7cf84d3e47d64d23a` |
| `public/art/elenco/medallon-estratega.webp` | `7452f2b64d6ef81b5ad6af127d9675ab52927662b032493f00649ff48c474493` |
| `public/art/elenco/medallon-ingeniosa.webp` | `9bfc9d6145cf6653e84d2ede537ae49716e9ce54db377df5534badf14308c233` |
| `public/art/elenco/medallon-profesor.webp` | `0a8b2602fb37db9c5025269952257636e1b1cf4bff6d113f4bd9f15422b58b2a` |
| `public/art/elenco/medallon-humanista.webp` | `97d0d5d531ed8e4cb24aa1c81310c688c3d780c8ae4398f57e3b2aa8a47f3c67` |
| `public/art/elenco/medallon-capitan.webp` | `98e7bc57801ec8b408e2cf73e96e8ed58e96f9015de6d8ae40cf0898e3e6f390` |
| `public/art/elenco/medallon-aprendiz.webp` | `42eabc836615bb8e442cb361bf6745843a1e59391b5b57b343118abdaa16f563` |
| `public/art/elenco/medallon-rival.webp` | `d742dbb030a8e4280580cae9119457fdea1a6b833aa873ff1164c3553ec14bfb` |
| `public/art/elenco/medallon-mecenas.webp` | `7f8ee794530bf8a02f3254ba40547c4bfd45a557b6f841b42adbb53c5cf00f2f` |
| `public/art/elenco/medallon-consejero.webp` | `e4ce4a16bd1d48bd0fe55259beea5e2adcfd420cf3b17716a838f008b8784dda` |
| `public/art/elenco/medallon-magnifico.webp` | `c57faa4fc75733d67ee9876ce94694faf142fba0d071e0e3b47204ff4a19fd72` |
| `public/art/elenco/cuerpo-estratega.webp` | `0458d994e0ff43600bbfa5a8d6032393a37b8bcba71856409ab76bc567a0c03d` |
| `public/art/elenco/cuerpo-ingeniosa.webp` | `c8693d352e1f891a2b3db2dc3c7e65a1354153c3cc506c422574f2621529d55f` |
| `public/art/elenco/cuerpo-profesor.webp` | `115e974b969ef5748a5a364d803cfe1fd863557c71b820b939b9979edd35d041` |
| `public/art/elenco/cuerpo-humanista.webp` | `76825912fa3bf1051e19e848c2d0cff287923c667e96d0a2ca2bdffccb24f0ba` |
| `public/art/elenco/cuerpo-capitan.webp` | `ed376c7e3da6f9084bd10c6e2fdaa882097b84edbe6920ff5363d5eec653ba8a` |
| `public/art/elenco/cuerpo-aprendiz.webp` | `b9d4655e40bab35bdf76d654c599e3ca555efeb9462ea1ecde36878a69ece5fa` |
| `public/art/elenco/cuerpo-rival.webp` | `c3e87344217abd49af28af0a7dfc6b632b4a9bd3bfdc67c80d7bdb5d01c14bc0` |
| `public/art/elenco/cuerpo-mecenas.webp` | `40ce8a522ae414a52e50146d8efe752d9bb18a242b5db842283d432ffd7e0c2a` |
| `public/art/elenco/cuerpo-consejero.webp` | `cc8c98e15783a32c36e2a131241d247165a910d1c7c058917698ae4fb92c5f8f` |
| `public/art/elenco/cuerpo-magnifico.webp` | `7c0ac3c2efe4a28f50548108a9a3c9d5ad91e93cadb79660246f1cff1023d7ba` |
| `public/art/academia/academia-01-encerrar-y-voltear-fichas.webp` | `7fef5adf9ed6c5604be9d659bf5f56df6d11a5f53124e2f323992f44ee40ee22` |
| `public/art/academia/academia-02-las-esquinas-y-las-fichas-estables.webp` | `b2d66c5ab0b5a4079e35738012263a85b7a862443564d5594cde1ae583101e56` |
| `public/art/academia/academia-03-casillas-envenenadas.webp` | `48c76b52623783e7fa1822af6481dadcb6396efa4ee50c905ad0d0bfc10ccf4d` |
| `public/art/academia/academia-04-movilidad.webp` | `bc7add1da7b4495c60136dfe76fa6e91c7c7eb90b350235c133e6e07cb8c33bb` |
| `public/art/academia/academia-05-la-frontera.webp` | `d307b334283d1180a202898ffdd758dfabadb1e14f6c3687c9b9f5cce63df0f4` |
| `public/art/academia/academia-06-paridad-y-final-de-partida.webp` | `47d2c5d8dd1fc538a024b8065c007dba8b81c61af4ede7a3c6610ebeb0ee8313` |
| `public/art/academia/academia-07-tempo-y-pases.webp` | `be46f26b63dfaf3472614812079736bb528fc214bcc460243eb042948abc9024` |
| `public/art/academia/academia-08-apertura-y-plan.webp` | `52dc5a9ef5ec9dbe3f6382840e52de01b02cf1dde502c1b1ece74e30ae7d3135` |
| `public/art/academia/capitular-a.webp` | `d338a4e82b3bd80dd429e3ca9ef06a2b8d824fa3ec28e79c98ea653de6dc8ba1` |
| `public/art/academia/capitular-c.webp` | `5f361025953795b0891b438395402bd7e6dff8c1e4eae0827cd54bc15a177ac9` |
| `public/art/academia/capitular-e.webp` | `a25745e49cf38fa4286fa0bd8b22c3f2fa187d13b576452f99930cf5ff021917` |
| `public/art/academia/capitular-f.webp` | `d1e35acd305f69df935c4e88c7e906989f7a5bb149ceb05b0c772df358454f56` |
| `public/art/academia/capitular-l.webp` | `993a01e1ca548f939633165238b496e1a0a123dad2674a9678996c9eb31f5453` |
| `public/art/academia/capitular-m.webp` | `3a92e51945376a996063da646f4495440fd5b65772526da03c431adacf900aeb` |
| `public/art/academia/capitular-p.webp` | `631f0eb760fa20c496d532b961fb06c58737bfd119a586bc75784e7a8d4c79d5` |
| `public/art/academia/capitular-t.webp` | `1ffd07fc22bd1022098aaa70d3052e764ed17d1d1b6488f60583a273f3a10100` |
| `public/art/condecoraciones/condecoracion-diez-partidas-bloqueada.webp` | `35b1b23d329808f1037be849e83feb52b120ebeaaabb5b06433a2a3850e08f8e` |
| `public/art/condecoraciones/condecoracion-diez-partidas-conseguida.webp` | `23f67dcd89f59183fa3023712b7f2e0668611f61e3864a947d113fa6c979c8b6` |
| `public/art/condecoraciones/condecoracion-primera-victoria-bloqueada.webp` | `c64f9f0599171b68484bcac246e1f53985edee70e27f419a3d29fbac0dce5a49` |
| `public/art/condecoraciones/condecoracion-primera-victoria-conseguida.webp` | `d6d6d5cc90494b8fbaa69a85b2f6e7d4f5a9033ac1540937d7453332d85c3270` |
| `public/art/condecoraciones/condecoracion-racha-tres-bloqueada.webp` | `3fb1edebdd10edf1fa94da07ba148c4a3d3decdccf85323bb3f1a418a0d2bd17` |
| `public/art/condecoraciones/condecoracion-racha-tres-conseguida.webp` | `c53ae2aa16667f817df30927bcb56752955f71c8a26d1194588b7a42994f2f66` |
| `public/art/condecoraciones/condecoracion-serie-ganada-bloqueada.webp` | `139c25eda3919027c3d005e8b57404b670b33ec87ba13fdfca75bf56aac16c33` |
| `public/art/condecoraciones/condecoracion-serie-ganada-conseguida.webp` | `9e3ac46cd570d775107799f5323eff2f33c68a04a8baae5ebad35e3f3b5aa092` |
| `public/art/condecoraciones/condecoracion-victoria-dificil-bloqueada.webp` | `29b913f8f5686bee160bcc6fd42f9bd034ffbb2065a5899d0fa0169af5a9bb7a` |
| `public/art/condecoraciones/condecoracion-victoria-dificil-conseguida.webp` | `37d5666a1b285f8a0eab76aaecf4f20add934c6e5c2251f61cd48fbb1ceb9a93` |
| `public/art/condecoraciones/condecoracion-victoria-experto-bloqueada.webp` | `9c2bff8eb0155b337fcb4b67878aaf68ec2a42968b33de07962259a2ab3f736e` |
| `public/art/condecoraciones/condecoracion-victoria-experto-conseguida.webp` | `af24d8bbcdecc856ec8e7abf7fa5aa2458acf8efb3f0a27279218576d7fadd6d` |
| `public/art/condecoraciones/condecoracion-victoria-facil-bloqueada.webp` | `b77fa7e9a173e54d4d6ec599710924811bad1f308709e4cb23550a0f97f91bcd` |
| `public/art/condecoraciones/condecoracion-victoria-facil-conseguida.webp` | `ddd605a8166f1a1e0b1349a25bd6b2d81bd61efbc7cb22410634e46465871f6a` |
| `public/art/condecoraciones/condecoracion-victoria-sin-ayudas-bloqueada.webp` | `07260c3e5e63d2c6abf8ee45695c862440ca169dbf7fb2cee2b762a8f2565f53` |
| `public/art/condecoraciones/condecoracion-victoria-sin-ayudas-conseguida.webp` | `a16643502e6156936afead7728a538435a6a1bbbc1c269412e520c104949b5a3` |

SHA-256 del paquete recibido del lote 04:
`docs/art/originals/firenze-arte-lote-04-iconografia.zip` →
`de29f1113d2f1fc9d2b6c1c77d4bc175d8c6ed7a8355e8f1b23daeae80a6bdc0`.

SHA-256 del paquete recibido del lote 05:
`docs/art/originals/firenze-arte-lote-05-ornamentos-y-pie.zip` →
`e7f64c4eb9a1d8cca1743cc136759df74ef86b0ef1816f487f31727e345021f6`.

SHA-256 del paquete recibido del lote 06:
`docs/art/originals/firenze-arte-lote-06-elenco.zip` →
`cb27ec4d12148396580dcb456cf8d9ff994f7397d99eae419e1867fe1e3d690d`.

SHA-256 del paquete recibido del lote 07:
`docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip` →
`7a252b3514c1e1c1dcc32a044f538c084bf9223811b33dedd389bef3dcac09d6`.

SHA-256 del paquete recibido del lote 08:
`docs/art/originals/firenze-arte-lote-08-academia.zip` →
`e0c93d220dc7f512d591b54699a2b1a4a3d6f37ddd6f5931c2cd011c560df1df`.

SHA-256 del paquete recibido del lote 09:
`docs/art/originals/firenze-arte-lote-09-condecoraciones.zip` →
`1acfa994da0631b4eba25905fe0cbec78546c91e79c85efd2fb3b628389d212d`.

SHA-256 del original de colección:
`docs/art/originals/coleccion/leather-original.png` →
`0e154f864b7c60bfc1b8edc596f22f207533ee2be51b631ab1cf845df2a8acd1`.

## 6. Actualización con cada nuevo lote

Procedimiento obligatorio al recibir un lote nuevo:

1. **Conservar originales** en `docs/art/originals/<lote>/` (fuera de
   `public/art/`), sin modificar, con el ZIP recibido junto a ellos y su
   SHA-256 comprobado contra las entradas del paquete.
2. **Optimizar** los recursos definitivos en `public/art/` con vips (u otra
   herramienta documentada), registrando dimensiones, formato, transparencia,
   peso y transformaciones reproducibles.
3. **Actualizar `docs/art-inventory.md`**: cifras de cabecera, familia en §1,
   filas de §2 con la evidencia real de consumo, originales de §3, sin
   consumidor de §4, procedencia de §5 y §8 con los comandos ejecutados.
4. **Actualizar y regenerar el catálogo visual** con
   `node tools/art-catalog/build.mjs` desde la raíz, siguiendo
   `tools/art-catalog/AGENTS.md` (el generador y la fuente LaTeX están
   versionados en `tools/art-catalog/`; la salida —PDF, miniaturas y caché— vive
   en `.explanations/art-catalog/`, ignorada por Git), y verificar que el PDF
   `.explanations/art-catalog/firenze-asset-catalog.pdf` se genera y refleja
   los recursos del inventario. Un clon limpio regenera el catálogo completo con
   ese mismo comando: crea la salida en `.explanations/art-catalog/` desde
   `tools/art-catalog/firenze-asset-catalog.tex`, `public/art/` y
   `docs/art/originals/`.
5. **Actualizar `docs/DESIGN.md`** si el lote cambia el inventario previsto, los
   usos o las decisiones visuales.
6. **No declarar aceptación visual sin revisión en navegador**: la revisión
   visual de Alfredo y la comprobación del render real son requisitos previos.

El lote 05 (ornamentos y pie, «Lote 8 — Ornamentos y pie» de `docs/DESIGN.md` §8)
ya está recibido e integrado, según la solicitud
`docs/art-requests/05-ornamentos-y-pie.md`.

El lote 06 (Elenco, «Lote 4 — Elenco: personalidades y adversarios» de
`docs/DESIGN.md` §8) también está recibido e integrado el 1 de enero de 2027,
según la solicitud `docs/art-requests/06-elenco.md`. Alfredo ha aprobado el
elenco de diez figuras: cinco personalidades (El Estratega, La Ingeniosa, El
Profesor, La Humanista y El Capitán) y cinco adversarios (El Aprendiz, El Rival,
La Mecenas, El Consejero y El Magnífico); los protagonistas de la portada
pertenecen al elenco. El lote 07 (iconos del elenco, «Lote 5 — Iconografía» de
`docs/DESIGN.md` §8) está recibido e integrado el 1 de enero de 2027 según
`docs/art-requests/07-iconos-elenco.md`: 2 iconos servidos en
`public/art/iconos/` y originales en `docs/art/originals/lote-07/`. La textura
de cuero teñido compartida con Connect IV procede del original de colección
`docs/art/originals/coleccion/leather-original.png` y se sirve en
`public/art/materiales/textura-cuero-tenido.webp`. Los lotes 08 (Academia,
«Lote 6 — Academia» de `docs/DESIGN.md` §8) y 09 (Condecoraciones, «Lote 7 —
Condecoraciones» de `docs/DESIGN.md` §8) están recibidos e integrados el 1 de
enero de 2027 según `docs/art-requests/08-academia.md` y
`docs/art-requests/09-condecoraciones.md`: 16 piezas de Academia servidas en
`public/art/academia/` (8 portadas y 8 capitulares con consumo visual en la
portada de Inicio y en la interfaz de la Academia; las capitulares se muestran
como inicial del primer párrafo de cada tratado) y 16 condecoraciones servidas en
`public/art/condecoraciones/` (8 tipos × conseguida y bloqueada, consumidas en
la vitrina de honores compartida y, las conseguidas, también en el diálogo de
desbloqueo). Los originales de ambos lotes se conservan en
`docs/art/originals/lote-08/` y `docs/art/originals/lote-09/` junto a sus ZIP;
Alfredo registró su aceptación visual el 1 de enero de 2027 («ya está todo
revisado y ok»). El lote 10 (cuatro vídeos de la portada, día y noche) está
recibido e integrado el 1 de enero de 2027 sin ZIP de entrega, como copia byte a
byte de los originales de `docs/art/originals/lote-10/`; Alfredo registró su
aceptación visual el 1 de enero de 2027 («revisado visualmente y todo ok»). Al
recibir el siguiente lote,
aplicar este procedimiento.

## 7. Límites y estado

- La **aceptación visual de Alfredo** de los lotes 01 y 02 se registró el
  1 de enero de 2027 tras revisar `.explanations/lote-01-identidad.html`,
  `.explanations/lote-02-escenas.html` y
  `.explanations/art-catalog/firenze-asset-catalog.pdf`.
- La **aceptación visual del lote 03** se registró el 1 de enero de 2027 tras
  revisión de Alfredo de su artefacto visual («lote 03 también ok»).
- La **aceptación visual del artefacto del lote 04** se registró el 1 de enero
  de 2027 tras revisar `.explanations/lote-04-iconografia.html` («revisado y
  ok»).
- La **cabecera y el menú** de la aplicación (identidad, cinco paisajes con su
  velo por tema, botones de sonido y apariencia, rotación del paisaje al pulsar
  la cabecera y geometría igualada a Connect IV y Jade VI) se dieron por
  **válidos** por Alfredo el 1 de enero de 2027 («doy por válida la cabecera y
  menú»). No declara por sí sola la aceptación visual de los lotes de arte;
  la portada tiene además su aceptación propia registrada en esta sección.
- La **revisión visual del artefacto del lote 05**
  (`.explanations/lote-05-ornamentos-y-pie.html`, 4 imágenes incrustadas,
  `check-artifact.py` OK, enlazado en `.explanations/index.html`) y la de los
  lotes 06, 07, 08 y 09 y la portada se **aceptaron por Alfredo** el 1 de enero
  de 2027 («ya está todo revisado y ok»).
- El **lote 06 (Elenco)** y los cambios posteriores de la ficha narrativa se
  revisaron en navegador el 1 de enero de 2027 por el orquestador con Chromium
  (`playwright-cli --browser=chromium`) en temas claro y oscuro: portada con los
  paneles verde inglés y burdeos, la textura de cuero teñido y los iconos de
  grupo; ficha narrativa con el cuero y el color de grupo (revisada y aprobada
  por Alfredo: «correcto»); Configuración; y Jugar con los paneles de jugador
  con cuero y medallones; sin desbordamiento horizontal a 390 y 320 px.
  Capturas en `.explanations/capturas/` (ignoradas por Git). **No se ha jugado
  una partida completa ni probado «Jugar de nuevo» en navegador.** Alfredo
  registró el 1 de enero de 2027 la aceptación visual del lote 06, su artefacto,
  el lote 07 y la portada («ya está todo revisado y ok»).
- Los **lotes 08 (Academia) y 09 (Condecoraciones)** están recibidos e
  integrados el 1 de enero de 2027 con sus originales y ZIP en
  `docs/art/originals/lote-08/` y `docs/art/originals/lote-09/`; las 16 piezas
  de Academia están consumidas en la portada de Inicio y en la interfaz de la
  Academia (ocho portadas y ocho capitulares como inicial del primer párrafo de
  cada tratado); las 16 condecoraciones están consumidas en la vitrina de
  honores compartida y en el diálogo de desbloqueo. Alfredo registró el 1 de
  enero de 2027 la aceptación visual de los lotes 08 y 09 y de la portada («ya
  está todo revisado y ok»), y aceptó visualmente la interfaz de la Academia el
  1 de enero de 2027 («revisado y ok»).
- La **portada animada (lote 10)** con los vídeos diurnos y nocturnos se
  revisó visualmente por Alfredo y se aceptó el 1 de enero de 2027 («revisado
  visualmente y todo ok, ha quedado fantástico, parece otra cosa ahora con esta
  pequeña animación»).
- Los registros de los lotes 03, 04 y 05 corresponden a la revisión de los
  artefactos visuales, no al render de la aplicación: la comprobación del
  **render de la aplicación en navegador** de esos lotes (ambos temas, service
  worker e instalación) sigue figurando como verificación final pendiente y no
  se declara.
- La revisión en navegador del lote 06 no sustituye la revisión visual completa
  de los recursos de los lotes 01–05 ni la aceptación de Alfredo; las pruebas
  automáticas y la compilación tampoco sustituyen la revisión visual. La banda
  del pie se sirve a ancho completo con tope de 1000 px
  (`src/web/estilos/17-footer.css`); la ausencia de desbordamiento en 390 y
  320 px y la lectura en ambos temas quedan cubiertas para el recorrido revisado
  (portada, ficha narrativa, Configuración y Jugar) y siguen pendientes para la
  verificación final de los demás recorridos y lotes.
- Las escenas del lote 02 miden 1672 × 941 px frente a los 1920 × 1080 px
  solicitados; Alfredo indicó conservar la resolución original de 1672 × 941 px.
  Se integran con `background-size: cover` sin deformar, por lo que en pantallas
  de proporción distinta se recorta parte del encuadre.
- La verificación del consumo en este inventario es **estática** (referencias
  en `index.html`, `src/web/app/App.vue`, `src/web/academia/Academia.vue`, `src/web/duelo/Board.vue`,
  `src/web/contenido/academiaArte.ts`, `src/web/duelo/Lesson.vue`,
  `src/web/contenido/escenas.ts`, `src/web/contenido/materiales.ts`, `src/web/contenido/iconos.ts`,
  `src/web/contenido/ornamentos.ts`, `src/web/contenido/elenco.ts`, `src/web/contenido/condecoraciones.ts`,
  `src/web/contenido/fichas.ts`, `src/web/comun/PanelElenco.vue`, `src/web/duelo/PanelDuelo.vue`,
  `src/web/comun/FichaPersonaje.vue`, `src/web/progreso/DialogoDesbloqueo.vue`,
  `src/web/comun/SeparadorOrnamental.vue`, `src/web/comun/EsquinasPanel.vue`,
  `src/web/comun/FiligranaCentral.vue`, `src/web/app/PieFirenze.vue`,
  `src/web/comun/apariencia.ts`, `src/web/tema.css` y `src/web/styles.css`); no mide
  la descarga real en ejecución ni las peticiones de red.
- **Aceptación visual de la portada animada (lote 10)**: registrada por Alfredo
  el 1 de enero de 2027 («revisado visualmente y todo ok»). Las pruebas
  automáticas, el typecheck y el build no sustituyen esa revisión.
- **Precache PWA**: el service worker precachea los 124 recursos de imagen
  servidos desde `public/art/` (incluidos los 33 iconos, los 3 ornamentos, la
  banda del pie, el cuero teñido, las 30 piezas del elenco, las 16 piezas de
  Academia y las 16 condecoraciones) y los assets del build (descubiertos del
  `index.html` construido y de las importaciones de sus chunks); el array `ARTE`
  de `public/sw.js` tiene 124 entradas y `src/web/pwa.test.ts` exige que
  coincida con los 124 recursos de imagen de `public/art/`, por lo que un
  recurso nuevo o retirado obliga a actualizarlo. Además precachea los dos WebM
  de la portada mediante `VIDEO` (`const VIDEO =
  ["art/escenas/portada-dia-v1.webm", "art/escenas/portada-noche-v2.webm"]`);
  los MP4 no se precargan y se sirven desde la caché bajo demanda. El nombre de
  la caché se deriva de `ARTE` y `VIDEO`. También precachea las fuentes locales (`fonts/fuentes.css`,
  `fonts/alegreya-latin.woff2`, `fonts/cinzel-latin.woff2` y
  `fonts/inconsolata-var.woff2`). La comprobación de carga offline en navegador
  sigue pendiente de revisión.
- **Comprobaciones pendientes para la verificación final**:
  - (a) invalidación de la caché del service worker cuando cambia el código de
    la aplicación sin cambiar los recursos artísticos (el nombre de caché solo
    depende de `ARTE`, y la prueba cubre el cambio de la lista, no un build
    nuevo con los mismos recursos);
  - (b) cobertura offline de las fuentes tipográficas (resuelta: Alegreya,
    Cinzel e Inconsolata con `fonts/fuentes.css`, en el precache del service
    worker y con prueba) y de los futuros recursos sonoros, que hoy no existen;
  - (c) instalación y funcionamiento reales de la PWA en navegador;
  - (d) aceptación visual de la interfaz de la Academia (la revisión en
    navegador está registrada en `fz-16`, en el tablero local).
- El catálogo visual `.explanations/art-catalog/firenze-asset-catalog.pdf` se
  regenera con `node tools/art-catalog/build.mjs` y debe reflejar este
  inventario: los 128 recursos servidos, los 128 en uso, los 0 reservados, los
  131 originales conservados y los 3 recursos sin consumidor (la cartela y los dos
  iconos retirados). Las instrucciones de actualización están en
  `tools/art-catalog/AGENTS.md` (versionado, junto con el generador y la fuente
  LaTeX) y el procedimiento en §6; `.explanations/art-catalog/` es salida local
  ignorada por Git, reproducible desde un clon limpio. Con el lote 07,
  el cuero teñido y los cambios de la ficha narrativa se regeneró el 1 de enero
  de 2027; tras la integración de la progresión se regeneró de nuevo el 1 de
  enero de 2027 con el mismo lote (94 recursos servidos, 95 originales, 25
  páginas y 95 miniaturas): 7 390 258 bytes, `Overfull: 0` (`Underfull: 17`) y
  `.tex` idempotente
  (`83f33c9287f245bcfad80b6ebd1db151b67cd8fcd2d7304d295b185cd5f2344d`). Con los
  lotes 08 y 09 se regeneró de nuevo el 1 de enero de 2027: 126 recursos
  servidos, 127 originales, 33 páginas y 127 miniaturas, 9 650 392 bytes,
  `Overfull: 0` (`Underfull: 45`) y `.tex` idempotente
  (`ad319bd12bdca1b1a338676020426ac7317a607f78ac0a5c1826794d8242ba98`); incluye
  las secciones Academia (16 recursos reservados) y Condecoraciones (16 recursos
  en uso), las 32 filas nuevas de originales de los lotes 08 y 09, la cartela
  sin consumidor y los recuentos actualizados (126 servidos, 95 en uso, 31
  reservados, 127 originales y 1 sin consumidor). La aceptación visual de Alfredo de los lotes 05, 06, 07, 08 y 09 y de la
  portada se registró el 1 de enero de 2027 («ya está todo revisado y ok»);
  queda pendiente la del render en navegador fuera del alcance revisado. Tras la corrección de la cabecera (sonido, apariencia y
  rotación del paisaje) se regeneró de nuevo el 1 de enero de 2027 con los
  mismos 126 recursos servidos y 127 originales: 33 páginas y 127 miniaturas,
  9 650 878 bytes, `Overfull: 0` (`Underfull: 37`) y `.tex` idempotente
  (`43428018b24c6b075ed4c364b690100859bcbc86c485455365d66fcf9093cbd7`);
  recuentos actualizados (126 servidos, 97 en uso, 29 reservados, 127 originales
  y 1 sin consumidor). Con la portada nueva (modalidades, Academia y vitrina de
  honores compartida y el icono de continuar partida) se regeneró de nuevo el
  1 de enero de 2027: 126 recursos servidos, 110 en uso, 16 reservados, 127
  originales, 33 páginas y 127 miniaturas, 9 653 297 bytes, `Overfull: 0`
  (`Underfull: 53`) y `.tex` idempotente
  (`f4582e7a8b333f14522447c141ac12b3bdbccd856bcf1b7a5dd3c04c05c91a39`).
  Tras retirar de `public/art/` los dos iconos sin consumidor
  (`icono-estado-bloqueado.webp` e `icono-candado.webp`) se regeneró de nuevo el
  1 de enero de 2027: 124 recursos servidos, 124 en uso, 0 reservados, 127
  originales conservados y 3 recursos sin consumidor (la cartela y los dos
  iconos retirados, conservados solo como originales); el catálogo mantiene las
  125 miniaturas (124 recursos y la cartela) y el `.tex` es idempotente.
  Con el lote 10 (cuatro vídeos de la portada, día y noche) se regeneró de nuevo
  el 1 de enero de 2027: 128 recursos servidos (124 imágenes y 4 vídeos), 128 en
  uso, 0 reservados, 131 originales y 3 recursos sin consumidor; 36 páginas,
  9 850 340 bytes, `Overfull: 0` (`Underfull: 73`) y `.tex` idempotente
  (`065b77e2332ebf745341571dbc4898373734198c530f8bd5d8689c44e2513aa2`); el
  catálogo tiene 129 miniaturas (124 recursos de imagen, 4 vídeos con miniatura
  derivada de su póster y la cartela). Recuento vigente del inventario: 128 recursos
  servidos, 128 en uso visual, 0 reservados, 131 originales y 3 recursos sin
  consumidor; la interfaz de la Academia consume las ocho portadas y
  las ocho capitulares y los iconos `reiniciar`, `comprobar` y `ver-solucion`.
  La revisión en navegador de la interfaz de Academia está registrada en `fz-16`
  (tablero local); Alfredo revisó y aceptó visualmente la interfaz el 1 de
  enero de 2027 («revisado y ok»). La aceptación visual de la portada animada
  (lote 10) la registró Alfredo el 1 de enero de 2027 («revisado visualmente y
  todo ok»).

## 8. Comandos de comprobación ejecutados

Los comandos de esta sección son el registro de cada comprobación en su fecha. Los
ejecutados antes del 1 de enero de 2027 invocaron `node .explanations/art-catalog/build.mjs`
porque el generador vivía allí; desde su versionado en `tools/art-catalog/` el comando
equivalente es `node tools/art-catalog/build.mjs` y la salida sigue en
`.explanations/art-catalog/`.

- `for f in public/art/*.webp public/art/*.png; do vipsheader "$f"; done` →
  1280 × 640 RGBA (`emblema-firenze.webp`), 512 × 512 RGBA
  (`favicon-firenze.png`) y cinco cabeceras de 1920 × 640 RGB.
- `vipsheader docs/art/originals/lote-01/*.png` → 1774 × 887 RGBA
  (`logo-firenze.png` y `cartela-firenze.png`), 1254 × 1254 RGBA
  (`favicon-firenze.png`) y cinco cabeceras de 2172 × 724 RGB.
- `sha256sum docs/art/originals/lote-01/*.png` → hashes de §3.
- Comparación por SHA-256 de los 8 PNG con las entradas del ZIP
  (`unzip -p ... | sha256sum`) → los 8 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-01-identidad.zip` →
  `1b0c947ee79979057db4fb27dc3a277b480207bc5f22344fbfd67c5879f2072c`.
- `unzip -l docs/art/originals/firenze-arte-lote-01-identidad.zip` → 8
  ficheros, 24 153 835 bytes.
- `du -cb docs/art/originals/lote-01/*.png | tail -1` → 24 153 835 bytes.
- `du -cb docs/art/originals/lote-02/*.png | tail -1` → 21 919 399 bytes.
- `du -cb docs/art/originals/lote-03/*.png | tail -1` → 19 138 539 bytes.
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png docs/art/originals/lote-03/*.png | tail -1`
  → 65 211 773 bytes.
- `du -cb public/art/escenas/*.webp | tail -1` → 2 436 696 bytes.
- `du -cb public/art/tablero/*.webp public/art/materiales/*.webp | tail -1` → 756 532 bytes.
- `du -cb public/art/* | tail -1` → 5 727 094 bytes.
- `stat -c '%n %s'` sobre `public/art/*`, `public/art/escenas/*.webp` y los
  originales → pesos de §2 y §3.
- `vipsheader public/art/escenas/*.webp` → ocho escenas de 1672 × 941 px RGB
  (3 bandas), WebP sin alfa.
- `vipsheader docs/art/originals/lote-02/*.png` → ocho PNG RGB (3 bandas) de
  1672 × 941 px.
- `sha256sum docs/art/originals/lote-02/*.png` → hashes de §3.
- Comparación por SHA-256 de los 8 PNG del lote 02 con las entradas del ZIP
  (`unzip -p ... | sha256sum`) → los 8 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-02-escenas.zip` →
  `f3015322550a5f312b678cf963e057d7e611622baf43a78654eb6ccc431358b0`.
- `unzip -l docs/art/originals/firenze-arte-lote-02-escenas.zip` → 8 ficheros,
  21 919 399 bytes.
- `vipsheader docs/art/originals/lote-03/*.png` → 1254 × 1254 RGBA para marco,
  fichas y textura de cuero; 1254 × 1254 RGB para nogal y mármol; 2172 × 724
  RGBA para las dos barras; 1086 × 1448 RGB para el manuscrito.
- `vipsheader public/art/tablero/*.webp public/art/materiales/*.webp` →
  800 × 800 RGBA (marco), 256 × 256 RGBA (fichas), 1200 × 207 y 1200 × 209
  RGBA (barras), 1024 × 1024 RGB (nogal y mármol), 512 × 512 RGBA (cuero) y
  1086 × 1448 RGB (manuscrito).
- `sha256sum docs/art/originals/lote-03/*.png` → hashes de §3.
- Comparación por SHA-256 de los 9 PNG del lote 03 con las entradas del ZIP
  (`unzip -p ... | sha256sum`) → los 9 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-03-tablero-materiales.zip` →
  `e9dbc5469da3fa32edf122686d4d8d89a96217b059b7ec995c6bbca1caea4e1b`.
- `unzip -l docs/art/originals/firenze-arte-lote-03-tablero-materiales.zip` → 9
  ficheros, 19 138 539 bytes.
- `sha256sum public/art/escenas/*.webp` → hashes de §5.
- `sha256sum public/art/tablero/*.webp public/art/materiales/*.webp` → hashes
  de §5.
- `ls dist/art/escenas | wc -l` → 8.
- `ls dist/art/tablero dist/art/materiales` → 5 y 4 ficheros (9 en total).
- `npm test` → 112 tests, 112 pass, 0 fail (incluye 3 pruebas en
  `src/web/materiales.test.ts`).
- `npm run typecheck` → salida 0.
- `npm run build` → salida 0 (sitio estático generado en `dist/`).
- `node .explanations/art-catalog/build.mjs` → 2 pasadas de `pdflatex` OK,
  `Overfull: 0; Underfull: 0`, PDF regenerado (salida 0).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → título
  «Catálogo de arte servido de Firenze», 12 páginas, 2 115 863 bytes, PDF 1.7.
- `pdftotext ... | grep -c -E 'portada-(dia|noche)|duelo-(dia|noche)|academia-(dia|noche)|honores-(dia|noche)'`
  → 32 coincidencias en el PDF.
- `pdftotext ... | grep -c -E 'marco-tablero|ficha-clara|ficha-oscura|barra-turno|barra-marcador|textura-nogal|textura-marmol|textura-cuero|manuscrito-base'`
  → 36 coincidencias en el PDF.
- `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex` antes y
  después de reejecutar `build.mjs` →
  `fb18aa5925b5ac7dfdf579818584e0b039398b418ff9cc17e7a8ba2969e03214`
  (idempotente).
- `python3 /home/alfredo/PROJECTS/SKILLS-AGP/src/explain-html/scripts/check-artifact.py
  .explanations/lote-01-identidad.html` → OK, artefacto autocontenido, bien
  formado, con título y procedencia completa (aviso esperado por tamaño).

Comprobaciones del lote 04 (iconografía, ejecutadas el 1 de enero de 2027):

- `vipsheader public/art/iconos/*.webp` → 33 WebP de 256 × 256 px RGBA
  (4 bandas), `webpload`.
- `vipsheader docs/art/originals/lote-04/*.png` → 33 PNG de 256 × 256 px RGBA
  (4 bandas), `pngload`.
- `sha256sum docs/art/originals/lote-04/*.png` → hashes de §3.
- Comparación por SHA-256 de los 33 PNG del lote 04 con las entradas del ZIP
  (`unzip -p ... | sha256sum`) → los 33 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-04-iconografia.zip` →
  `de29f1113d2f1fc9d2b6c1c77d4bc175d8c6ed7a8355e8f1b23daeae80a6bdc0`.
- `stat -c '%s %n' docs/art/originals/firenze-arte-lote-04-iconografia.zip` →
  2 354 467 bytes.
- `unzip -l docs/art/originals/firenze-arte-lote-04-iconografia.zip` → 33
  ficheros, 2 350 525 bytes.
- `du -cb docs/art/originals/lote-04/*.png | tail -1` → 2 350 525 bytes.
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png docs/art/originals/lote-03/*.png docs/art/originals/lote-04/*.png | tail -1`
  → 67 562 298 bytes.
- `du -cb public/art/iconos/*.webp | tail -1` → 617 032 bytes.
- `du -cb public/art/* public/art/escenas/* public/art/tablero/* public/art/materiales/* public/art/iconos/* | tail -1`
  → 6 344 126 bytes.
- `find public/art -type f | wc -l` → 57.
- `sha256sum public/art/iconos/*.webp` → hashes de §5.
- `grep -c '"art/' public/sw.js` → 57 entradas en `ARTE`;
  `grep -c 'art/iconos/' public/sw.js` → 33.
- `npm test` → 128 tests, 128 pass, 0 fail (incluye 3 pruebas en
  `src/web/iconos.test.ts` y en `src/web/pwa.test.ts` la comprobación de que
  `ARTE` coincide con los 57 recursos de `public/art/`).
- `npm run typecheck` → salida 0.
- `npm run build` → salida 0 (sitio estático generado en `dist/`).
- `ls dist/art/iconos | wc -l` → 33.

Comprobaciones del lote 05 (ornamentos y pie, ejecutadas el 1 de enero de 2027):

- `vipsheader public/art/ornamentos/*.webp public/art/pie/*.webp` → 4 WebP RGBA
  (4 bandas): separador 1200 × 120, esquina 240 × 240, filigrana 640 × 72 y
  banda 1920 × 640, `webpload`.
- `vipsheader docs/art/originals/lote-05/*.png` → 4 PNG RGBA (4 bandas):
  separador 1200 × 120, esquina 240 × 240, filigrana 640 × 72 y banda
  1920 × 640, `pngload`.
- `stat -c '%s %n' docs/art/originals/lote-05/*.png` → 95 043
  (`separador-ornamental.png`), 21 698 (`esquina-ornamental.png`), 46 732
  (`filigrana-central.png`) y 1 421 120 (`banda-pie.png`).
- `stat -c '%s %n' public/art/ornamentos/*.webp public/art/pie/*.webp` → 32 088
  (`separador-ornamental.webp`), 7 922 (`esquina-ornamental.webp`), 18 448
  (`filigrana-central.webp`) y 417 970 (`banda-pie.webp`).
- `du -cb docs/art/originals/lote-05/*.png | tail -1` → 1 584 593 bytes.
- `du -cb public/art/ornamentos/*.webp public/art/pie/*.webp | tail -1` →
  476 428 bytes.
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png docs/art/originals/lote-03/*.png docs/art/originals/lote-04/*.png docs/art/originals/lote-05/*.png | tail -1`
  → 69 146 891 bytes (62 originales conservados).
- `du -cb public/art/* public/art/escenas/* public/art/tablero/* public/art/materiales/* public/art/iconos/* public/art/ornamentos/* public/art/pie/* | tail -1`
  → 6 820 554 bytes.
- `find public/art -type f | wc -l` → 61.
- `unzip -l docs/art/originals/firenze-arte-lote-05-ornamentos-y-pie.zip` → 4
  ficheros, 1 584 593 bytes.
- `sha256sum docs/art/originals/lote-05/*.png` → hashes de §3.
- Comparación por SHA-256 de los 4 PNG del lote 05 con las entradas del ZIP
  (`unzip -p ... | sha256sum`) → los 4 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-05-ornamentos-y-pie.zip` →
  `e7f64c4eb9a1d8cca1743cc136759df74ef86b0ef1816f487f31727e345021f6`.
- `stat -c '%s %n' docs/art/originals/firenze-arte-lote-05-ornamentos-y-pie.zip`
  → 1 585 079 bytes.
- `sha256sum public/art/ornamentos/*.webp public/art/pie/*.webp` → hashes de §5.
- `grep -c '"art/' public/sw.js` → 61 entradas en `ARTE`;
  `grep -c 'art/ornamentos/' public/sw.js` → 3 y `grep -c 'art/pie/' public/sw.js`
  → 1; `src/web/pwa.test.ts` comprueba `arte.length === 61`.
- `npm test` → 132 tests, 132 pass, 0 fail (incluye 4 pruebas en
  `src/web/ornamentos.test.ts` y la comprobación de que `ARTE` coincide con los
  61 recursos de `public/art/`).
- `npm run typecheck` → salida 0.
- `npm run build` → salida 0 (sitio estático generado en `dist/`).
- `ls dist/art/ornamentos dist/art/pie` → 3 ficheros (esquina, filigrana,
  separador) y 1 fichero (`banda-pie.webp`).
- `node .explanations/art-catalog/build.mjs` → PDF regenerado con el lote 05
  (salida 0).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → 19 páginas,
  4 179 100 bytes.
- `ls .explanations/art-catalog/thumbs | wc -l` → 62 miniaturas.
- `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex` →
  `28604638d23cd7d36e55fd992a523ffab3d1b9f1553d294e7d65dffb87d8d13b`
  (idempotente); compilación con `Overfull: 0` y `Underfull: 3`.
- `python3 /home/alfredo/PROJECTS/SKILLS-AGP/src/explain-html/scripts/check-artifact.py
  .explanations/lote-05-ornamentos-y-pie.html` → OK (4 imágenes incrustadas);
  enlazado en `.explanations/index.html` (recuento 5).

Comprobaciones del lote 06 (elenco, ejecutadas el 1 de enero de 2027):

- `unzip -q docs/art/originals/firenze-arte-lote-06-elenco.zip -d /tmp/opencode/lote06-check`
  → 30 PNG extraídos sin modificar; los 30 coinciden byte a byte y por SHA-256
  con `docs/art/originals/lote-06/`.
- Comparación por SHA-256 de los 30 PNG del lote 06 con las entradas del ZIP
  (`sha256sum` frente a las entradas del ZIP) → los 30 coinciden.
- `sha256sum docs/art/originals/firenze-arte-lote-06-elenco.zip` →
  `cb27ec4d12148396580dcb456cf8d9ff994f7397d99eae419e1867fe1e3d690d`.
- `stat -c '%s %n' docs/art/originals/firenze-arte-lote-06-elenco.zip` →
  22 676 608 bytes (22 145,1 KiB).
- `unzip -l docs/art/originals/firenze-arte-lote-06-elenco.zip` → 30 ficheros,
  22 742 586 bytes.
- `unzip -q` con la extracción del paquete → 30 ficheros en
  `docs/art/originals/lote-06/`; 30/30 hashes SHA-256 coincidentes con el ZIP.
- `vips copy docs/art/originals/lote-06/<nombre>.png 'public/art/elenco/<nombre>.webp[Q=82]'`
  → 30 WebP sin reescalar en `public/art/elenco/`; `vips copy` de
  `retrato-estratega.png` reproduce exactamente
  `19a87572ba347066cebbc9806a3354acfa9343ef20fb51154899b100dc8ceb0b`.
- `vipsheader public/art/elenco/*.webp` → 10 WebP de 512 × 512 px RGB
  (3 bandas, retratos), 10 de 512 × 512 px RGBA (4 bandas, medallones) y 10 de
  1024 × 1536 px RGBA (4 bandas, cuerpos enteros), `webpload`.
- `vipsheader docs/art/originals/lote-06/*.png` → 10 PNG RGB de 512 × 512 px
  (3 bandas, retratos), 10 PNG RGBA de 512 × 512 px (medallones) y 10 PNG RGBA
  de 1024 × 1536 px (cuerpos enteros), `pngload`.
- `sha256sum docs/art/originals/lote-06/*.png` → hashes de §3.
- `sha256sum public/art/elenco/*.webp` → hashes de §5.
- `stat -c '%s %n' public/art/elenco/*.webp` → pesos de §2.8; suma
  3 577 494 bytes.
- `stat -c '%s %n' docs/art/originals/lote-06/*.png` → pesos de §3; suma
  22 742 586 bytes.
- `vipsheader docs/art/originals/firenze-lote-06-elenco-hoja.png` →
  1260 × 1752 px RGB (3 bandas), `pngload`; 2 037 033 bytes, material de
  revisión no servible.
- `du -cb docs/art/originals/lote-06/*.png | tail -1` → 22 742 586 bytes.
- `du -cb public/art/elenco/*.webp | tail -1` → 3 577 494 bytes.
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png docs/art/originals/lote-03/*.png docs/art/originals/lote-04/*.png docs/art/originals/lote-05/*.png docs/art/originals/lote-06/*.png | tail -1`
  → 91 889 477 bytes (92 originales conservados hasta el lote 06).
- `du -cb public/art/* public/art/escenas/* public/art/tablero/* public/art/materiales/* public/art/iconos/* public/art/ornamentos/* public/art/pie/* public/art/elenco/* | tail -1`
  → 10 398 048 bytes.
- `find public/art -type f | wc -l` → 91.
- `grep -c '"art/' public/sw.js` → 91 entradas en `ARTE` (lote 06);
  `grep -c 'art/elenco/' public/sw.js` → 30;
  `src/web/pwa.test.ts` exigía `arte.length === 91` en el lote 06.
- `grep -rn "iconos\." src/web/*.vue` → `cerrar` en `src/web/comun/FichaPersonaje.vue` y
  `confirmar` en `src/web/comun/PanelElenco.vue` y `src/web/comun/FichaPersonaje.vue`; ningún otro
  icono reservado cambia de estado.
- `node .explanations/art-catalog/build.mjs` → salida 0, dos pasadas de
  `pdflatex`, `Overfull: 0; Underfull: 19`, PDF regenerado con el lote 06.
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf | grep -E "^(Pages|File size)"`
  → `Pages: 25`, `File size: 7190821 bytes`.
- `ls .explanations/art-catalog/thumbs | wc -l` → 92 miniaturas (lote 06).
- `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex` antes y
  después de reejecutar `build.mjs` →
  `602f684d79c21be43d54bd8f89ac71f478011eb5d011ce0c4e324a1bacc9f52f`
  (idempotente).
- `ls .explanations/art-catalog/*.aux 2>/dev/null | wc -l` → 0 auxiliares de
  LaTeX.

Comprobaciones del lote 07, del cuero teñido y de los cambios de grupo (ejecutadas el 1 de enero de 2027):

- `unzip -l docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip` → 2
  ficheros, 144 800 bytes.
- `unzip -q docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip -d /tmp/opencode/lote07-check`
  → 2 PNG extraídos; 2/2 hashes SHA-256 coincidentes con
  `docs/art/originals/lote-07/`.
- `sha256sum docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip` →
  `7a252b3514c1e1c1dcc32a044f538c084bf9223811b33dedd389bef3dcac09d6`.
- `stat -c '%s %n' docs/art/originals/firenze-arte-lote-07-iconos-elenco.zip`
  → 144 779 bytes (141,4 KiB).
- `sha256sum docs/art/originals/lote-07/*.png` →
  `b1a6a4f9747bb9c1cd10dcaffb8e129914b64b53dd8e1804ed39317c4ac99070`
  (`icono-personaje.png`) y
  `7ee69236094508c18ea3324b8f6f9aa2b91a0d8541e386118d2a61a06ef0d601`
  (`icono-adversario.png`).
- `vipsheader public/art/materiales/textura-cuero-tenido.webp public/art/iconos/icono-personaje.webp public/art/iconos/icono-adversario.webp`
  → 300 × 300 px RGBA (4 bandas) y dos de 256 × 256 px RGBA (4 bandas),
  `webpload`.
- `vipsheader docs/art/originals/lote-07/*.png docs/art/originals/coleccion/leather-original.png`
  → dos PNG de 256 × 256 px RGBA (4 bandas) y un PNG de 300 × 300 px RGBA
  (4 bandas), `pngload`.
- `stat -c '%s %n' public/art/materiales/textura-cuero-tenido.webp public/art/iconos/icono-personaje.webp public/art/iconos/icono-adversario.webp`
  → 57 690, 14 642 y 15 470 bytes.
- `stat -c '%s %n' docs/art/originals/lote-07/*.png docs/art/originals/coleccion/leather-original.png`
  → 74 978 (`icono-personaje.png`), 69 822 (`icono-adversario.png`) y 77 278
  (`leather-original.png`).
- `sha256sum docs/art/originals/coleccion/leather-original.png` →
  `0e154f864b7c60bfc1b8edc596f22f207533ee2be51b631ab1cf845df2a8acd1`.
- `sha256sum public/art/materiales/textura-cuero-tenido.webp public/art/iconos/icono-personaje.webp public/art/iconos/icono-adversario.webp`
  → `fb25e8e1a5502c883c046d6d1be8e8073ce34602a76e55d5b11b54a1c3caff47`,
  `0d7fab756f9dfafd3279e03d021adebf996c947992032cbc337472a3d3bb5648` y
  `9a32e96e68feeb71c1b232ada286c18ffe24c21627485c7dbaf396226bfc6f27`.
- `vips webpsave docs/art/originals/coleccion/leather-original.png public/art/materiales/textura-cuero-tenido.webp --Q=82 --alpha-q=80 --effort=6`
  → 57 690 bytes, dimensiones y alfa conservados.
- `vips copy docs/art/originals/lote-07/icono-personaje.png 'public/art/iconos/icono-personaje.webp[Q=82]'`
  (e igual para `icono-adversario`) → 2 WebP con alfa de 256 × 256 px.
- `du -cb docs/art/originals/lote-07/*.png docs/art/originals/coleccion/*.png | tail -1`
  → 222 078 bytes.
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png docs/art/originals/lote-03/*.png docs/art/originals/lote-04/*.png docs/art/originals/lote-05/*.png docs/art/originals/lote-06/*.png docs/art/originals/lote-07/*.png docs/art/originals/coleccion/*.png | tail -1`
  → 92 111 555 bytes (95 originales conservados).
- `du -cb public/art/* public/art/escenas/* public/art/tablero/* public/art/materiales/* public/art/iconos/* public/art/ornamentos/* public/art/pie/* public/art/elenco/* | tail -1`
  → 10 485 850 bytes.
- `find public/art -type f | wc -l` → 94.
- `grep -c '"art/' public/sw.js` → 94 entradas en `ARTE`;
  `grep -c 'art/elenco/' public/sw.js` → 30, `grep -c 'art/iconos/' public/sw.js`
  → 35 y `grep -c 'art/materiales/' public/sw.js` → 5;
  `src/web/pwa.test.ts` exige `arte.length === 94`.
- `node .explanations/art-catalog/build.mjs` → salida 0, dos pasadas de
  `pdflatex`, `Overfull: 0; Underfull: 17`, PDF regenerado con el lote 07, el
  cuero teñido y las nuevas citas.
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf | grep -E "^(Pages|File size)"`
  → `Pages: 25`, `File size: 7390216 bytes`.
- `ls .explanations/art-catalog/thumbs | wc -l` → 95 miniaturas.
- `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex` antes y
  después de reejecutar `build.mjs` →
  `7ee11cfd8ada091cdcd912b57a7313fd4cdeec826082af18bafd94531ac48b4e`
  (idempotente).
- `ls .explanations/art-catalog/*.aux 2>/dev/null | wc -l` → 0 auxiliares de
  LaTeX.

Comprobaciones tras la integración de la progresión (1 de enero de 2027):

- Citas `path:línea` de `src/web/app/App.vue` y `src/web/styles.css` en
  `docs/art-inventory.md` y `tools/art-catalog/build.mjs` actualizadas → 170
  citas actualizadas (más 11 referencias internas «en N»); validador propio en
  Python → 661 tramos `path:línea` comprobados, 0 fallos; sin cambio de lote
  (94 recursos servidos, 95 originales, 25 páginas, 95 miniaturas).
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 17`, PDF regenerado (0 miniaturas regeneradas, 95
  reutilizadas).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf | grep -E "^(Pages|File size)"`
  → `Pages: 25`, `File size: 7390258 bytes`.
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` →
  `83f33c9287f245bcfad80b6ebd1db151b67cd8fcd2d7304d295b185cd5f2344d`.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 94 recursos, 0 miniaturas regeneradas, 95 reutilizadas; PDF al día.`
  y mismo SHA-256 del `.tex`.
- `ls .explanations/art-catalog/thumbs | wc -l` → 95 miniaturas;
  `ls .explanations/art-catalog/*.aux 2>/dev/null | wc -l` → 0 auxiliares de
  LaTeX.


Comprobaciones de los lotes 08 y 09 (ejecutadas el 1 de enero de 2027):

- `sha256sum docs/art/originals/firenze-arte-lote-08-academia.zip` →
  `e0c93d220dc7f512d591b54699a2b1a4a3d6f37ddd6f5931c2cd011c560df1df`.
- `sha256sum docs/art/originals/firenze-arte-lote-09-condecoraciones.zip` →
  `1acfa994da0631b4eba25905fe0cbec78546c91e79c85efd2fb3b628389d212d`.
- `stat -c '%s %n' docs/art/originals/firenze-arte-lote-08-academia.zip
  docs/art/originals/firenze-arte-lote-09-condecoraciones.zip` → 27 129 124 bytes
  (`lote-08`) y 13 138 548 bytes (`lote-09`).
- `unzip -l docs/art/originals/firenze-arte-lote-08-academia.zip` → 16
  ficheros, 27 134 890 bytes; `unzip -l
  docs/art/originals/firenze-arte-lote-09-condecoraciones.zip` → 16 ficheros,
  13 202 993 bytes.
- Comparación por SHA-256 de los 16 PNG del lote 08 y de los 16 PNG del lote 09
  con las entradas de sus ZIP → 16/16 y 16/16 coinciden.
- `vipsheader public/art/academia/*.webp` → 8 WebP de 1200 × 1600 px RGBA
  (4 bandas) y 8 WebP de 512 × 512 px RGBA (4 bandas), `webpload`.
- `vipsheader public/art/condecoraciones/*.webp` → 16 WebP de 800 × 960 px
  RGBA (4 bandas), `webpload`.
- `vipsheader docs/art/originals/lote-08/*.png` → 8 PNG RGBA de 1200 × 1600 px
  y 8 PNG RGBA de 512 × 512 px; `vipsheader docs/art/originals/lote-09/*.png`
  → 16 PNG RGBA de 800 × 960 px.
- `vips copy docs/art/originals/lote-08/academia-01-encerrar-y-voltear-fichas.png
  '/tmp/opencode/academia-01.webp[Q=82]'` reproduce exactamente
  `7fef5adf9ed6c5604be9d659bf5f56df6d11a5f53124e2f323992f44ee40ee22`; `vips copy
  docs/art/originals/lote-09/condecoracion-primera-victoria-conseguida.png
  '/tmp/opencode/cond-01.webp[Q=82]'` reproduce exactamente
  `d6d6d5cc90494b8fbaa69a85b2f6e7d4f5a9033ac1540937d7453332d85c3270`.
- `du -cb docs/art/originals/lote-08/*.png | tail -1` → 27 134 890 bytes;
  `du -cb docs/art/originals/lote-09/*.png | tail -1` → 13 202 993 bytes;
  `du -cb docs/art/originals/lote-0*/*.png
  docs/art/originals/coleccion/*.png | tail -1` → 132 449 438 bytes (127
  originales).
- `du -cb public/art/academia/*.webp | tail -1` → 3 369 846 bytes;
  `du -cb public/art/condecoraciones/*.webp | tail -1` → 2 209 994 bytes;
  `du -cb public/art/*.webp public/art/*.png public/art/*/*.webp
  public/art/*/*.png | tail -1` → 16 065 690 bytes.
- `find public/art -type f | wc -l` → 126.
- `grep -c '"art/' public/sw.js` → 126; `grep -c 'art/academia/' public/sw.js`
  → 16 y `grep -c 'art/condecoraciones/' public/sw.js` → 16;
  `src/web/pwa.test.ts` exige `arte.length === 126`.
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 45`, 32 miniaturas regeneradas y 95 reutilizadas;
  PDF regenerado con las 32 filas nuevas.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 126 recursos, 0 miniaturas regeneradas, 127 reutilizadas; PDF al
  día.` y mismo SHA-256 del `.tex`.
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf | grep -E
  "^(Pages|File size)"` → `Pages: 33`, `File size: 9650392 bytes`.
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` →
  `ad319bd12bdca1b1a338676020426ac7317a607f78ac0a5c1826794d8242ba98`.
- `ls .explanations/art-catalog/thumbs | wc -l` → 127 miniaturas;
  `ls .explanations/art-catalog/*.aux 2>/dev/null | wc -l` → 0 auxiliares.
- `npm test` → 176 tests, 176 pass, 0 fail.
- Validador propio en Python de citas `path:línea` de
  `docs/art-inventory.md` y `tools/art-catalog/build.mjs` → 570 citas
  comprobadas, 0 fallos; cifras del inventario contrastadas con disco y PDF.

Comprobaciones tras la corrección de la cabecera (sonido, apariencia y rotación del paisaje; ejecutadas el 1 de enero de 2027):

- Citas `path:línea` de `docs/art-inventory.md` y `tools/art-catalog/build.mjs`
  actualizadas para `src/web/app/App.vue`, `src/web/styles.css` y
  `src/web/comun/apariencia.ts`; validador propio en Python → 991 tramos comprobados,
  0 fallos; muestreo de anclas correcto (cabecera, sonido, apariencia, rotación,
  escenas, tablero, iconos, elenco, condecoraciones y ornamentos).
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 37`, 0 miniaturas regeneradas y 127 reutilizadas;
  PDF regenerado con los dos iconos de sonido en uso y las nuevas evidencias.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 126 recursos, 0 miniaturas regeneradas, 127 reutilizadas; PDF al
  día.` y mismo SHA-256 del `.tex`.
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf | grep -E
  "^(Pages|File size)"` → `Pages: 33`, `File size: 9650878 bytes`.
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` →
  `43428018b24c6b075ed4c364b690100859bcbc86c485455365d66fcf9093cbd7`
  (idempotente).
- `ls .explanations/art-catalog/thumbs | wc -l` → 127 miniaturas;
  `ls .explanations/art-catalog/*.aux 2>/dev/null | wc -l` → 0 auxiliares.
- `npm test` → 181 tests, 181 pass, 0 fail.
- `python3 /home/alfredo/PROJECTS/SKILLS-AGP/src/explain-html/scripts/check-artifact.py
  .explanations/lote-04-iconografia.html` → OK, artefacto autocontenido, bien
  formado, con título y procedencia completa (aviso esperado por tamaño de
  1 003 192 bytes).

Comprobaciones de la portada y los tokens nuevos (ejecutadas el 1 de enero de 2027):

- Citas `path:línea` de `docs/art-inventory.md` y `tools/art-catalog/build.mjs`
  actualizadas para `src/web/app/App.vue`, `src/web/styles.css`, `src/web/tema.css`,
  `src/web/contenido/academiaArte.ts` y `src/web/progreso/VitrinaHonores.vue`; validador propio en
  Python → 166 especificaciones de cita en el inventario y 139 en `build.mjs`
  dentro de rango, 0 fallos; sin rutas ni citas de `src/web/app/App.vue` anteriores a la
  portada nueva.
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 53`, 0 miniaturas regeneradas y 127 reutilizadas;
  PDF regenerado con las 13 fichas nuevas en uso (4 iconos de modalidad,
  8 portadas de Academia y el icono de continuar partida), las 8 capitulares y
  el candado reservados y las evidencias actualizadas.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 126 recursos, 0 miniaturas regeneradas, 127 reutilizadas; PDF al
  día.` y mismo SHA-256 del `.tex`.
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → título
  «Catálogo de arte servido de Firenze», 33 páginas, 9 653 297 bytes, PDF 1.7.
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` en las dos
  ejecuciones → `f4582e7a8b333f14522447c141ac12b3bdbccd856bcf1b7a5dd3c04c05c91a39`
  (idempotente).
- `pdftotext .explanations/art-catalog/firenze-asset-catalog.pdf -` → fichas
  localizadas en las páginas 10-12 (iconos de modalidad y candado reservado),
  17-19 (ocho portadas y ocho capitulares de Academia), 20-22 (condecoraciones
  con la vitrina compartida) y 33 (conclusión); renderizadas con `pdftoppm -png
  -r 100` a `/tmp/opencode/catalogo-pdf-check/` e inspeccionadas las páginas 1,
  3, 10, 11, 12, 17, 18, 19, 20, 21, 22 y 33: miniaturas correctas sin recortes,
  dimensiones, bytes y KiB coincidentes con el disco, evidencia legible sin
  desbordar la columna y conteos concordantes (126 servidos, 110 en uso, 16
  reservados, 127 originales).
- `npm test` → 185 tests, 185 pass, 0 fail (incluye las 3 pruebas de
  `src/web/academiaArte.test.ts` y la comprobación de tokens de
  `src/web/tema.test.ts`).

Comprobaciones del refinamiento visual del duelo y del inventario (ejecutadas el 1 de enero de 2027):

- Recuentos actualizados a 126 recursos servidos, 113 en uso y 13 reservados
  (5 iconos: reiniciar, comprobar, ver la solución, estado bloqueado y candado;
  8 capitulares); iconografía 30 en uso y 5 reservados. `icono-sugerencia`,
  `icono-deshacer` y `icono-abandonar` pasan a uso en el duelo; `icono-cerrar`
  se usa además en la salida de la cabecera.
- Citas `path:línea` de `docs/art-inventory.md` y `tools/art-catalog/build.mjs`
  recalculadas contra el árbol actual (cambio de contenido y desplazamientos de
  `src/web/app/App.vue`, `src/web/styles.css`, `src/web/duelo/Board.vue`,
  `src/web/duelo/PanelDuelo.vue` y `src/web/duelo/PreparacionPartida.vue`): validador
  propio → 331 citas en el inventario y 394 en `build.mjs` dentro de rango, en
  línea no vacía y sin rangos invertidos, 0 fallos. Las filas de tablero,
  fichas, barras, texturas, escenas e iconografía describen su uso real
  (casillas de mármol y nogal, marco atenuado, coordenadas en medallón, fichas
  al 89 % con volteo, barras como `border-image` de la barra de estado de tres
  zonas, escena de Jugar completa tras la arena).
- `node tools/art-catalog/build.mjs` → CHECKS sin fallos tras actualizar las
  agujas (barras, elenco en la preparación, panel del duelo y escena de Jugar);
  `pdflatex` en dos pasadas, `Overfull: 0; Underfull: 63`, 0 miniaturas
  regeneradas y 127 reutilizadas; PDF regenerado.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 126 recursos, 0 miniaturas regeneradas, 127 reutilizadas; PDF al
  día.` y mismo SHA-256 del `.tex` en las dos ejecuciones:
  `dfb23ce61dde129682d54ced4265dc6c1479e1b96b866d3736b5ed878ba5b3c3`.
- `npm run typecheck` → `vue-tsc --noEmit` sin errores.
- `npm test` → 208 tests, 208 pass, 0 fail.
- `npm run build` → compilación correcta (aviso de Vite por
  `./fonts/fuentes.css`, preexistente y resuelto en ejecución).
- Revisión visual del duelo: no se abrió navegador con sesión visible; la
  estimación de Alfredo del 1 de enero de 2027 da por buena la iteración con
  una vuelta de acabado pendiente.

Comprobaciones del retiro de los dos iconos sin consumidor (ejecutadas el 1 de enero de 2027):

- Se retiraron `public/art/iconos/icono-candado.webp` y
  `public/art/iconos/icono-estado-bloqueado.webp`, sus entradas de
  `public/sw.js` (`ARTE`), `src/web/contenido/iconos.ts` y `src/web/iconos.test.ts`, y sus
  miniaturas `57-icono-estado-bloqueado-webp.png` y
  `58-icono-candado-webp.png`. Se conservan los originales
  `docs/art/originals/lote-04/icono-candado.png` e
  `docs/art/originals/lote-04/icono-estado-bloqueado.png`.
- `find public/art -type f | wc -l` → 124;
  `du -cb public/art/*.webp public/art/*.png public/art/*/*.webp | tail -1`
  → 16 024 500 bytes; `ls .explanations/art-catalog/thumbs | wc -l` → 125
  miniaturas.
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 67`, 0 miniaturas regeneradas y 125 reutilizadas;
  PDF regenerado con 124 recursos y 3 recursos sin consumidor.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 124 recursos, 0 miniaturas regeneradas, 125 reutilizadas; PDF al
  día.` y mismo SHA-256 del `.tex`.
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` →
  `390187705da3228a9641ff7807135184c16fa8da69ee7634edf872aa04b24b34` en las
  dos ejecuciones (idempotente).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → título
  «Catálogo de arte servido de Firenze», 34 páginas, 9 522 725 bytes, PDF 1.7.
- `pdftotext .explanations/art-catalog/firenze-asset-catalog.pdf - | grep -c -E
  'icono-(candado|estado-bloqueado)'` → 6 (solo menciones de los originales
  conservados y de los recursos sin consumidor; ninguna fila de recurso servido).
- Páginas renderizadas con `pdftoppm -png -r 110` e inspeccionadas: 1
  (portada: 124 servidos, 124 en uso, 0 sin consumo, 127 originales, 3 sin
  consumidor), 3-4 (método, resumen por familia con Iconografía 33/33/0 y
  hallazgos), 10-11 (tabla de iconografía sin los dos iconos retirados), 27
  (originales del lote 04 conservados con estado «Sin consumidor; no servido»),
  33 (recursos sin consumidor con la cartela y los dos iconos) y 34 (resultado
  de la verificación y conclusión con 124/124, 127 originales y 3 sin
  consumidor); sin desbordes en columna.
- `npm test` → 225 tests, 225 pass, 0 fail.

Comprobaciones de la portada animada (lote 10, diurnos v1 y nocturnos v2; ejecutadas el 1 de enero de 2027):

- La entrega nocturna v1 se descartó por un defecto; Alfredo entregó el 1 de
  enero de 2027 la nocturna v2 y los dos vídeos diurnos, conservados en
  `docs/art/originals/lote-10/` y servidos en `public/art/escenas/`.
- `sha256sum docs/art/originals/lote-10/* public/art/escenas/portada-*.webm public/art/escenas/portada-*.mp4`
  → diurnos WebM `63ad954f7216d0b8e4b0e89ee7c22f465ac5abef7d75f74ef43cf19f9690079b`
  y MP4 `b91fb5800fe54d54bbfad80b4e879f031d6854781b963a4ad1c963913987301c`
  (original y servido); nocturnos WebM
  `8c49394cb03a96f979bd6c1e6cd7e288a822e996655db0a4ae0ed1918a5d35a9` y MP4
  `c821dca6d75083a03938a78cfe76f225f5e6c3b9d4ee9c9ea6dd6c20940720fc`
  (original y servido).
- `cmp docs/art/originals/lote-10/firenze-portada-dia-v1.webm public/art/escenas/portada-dia-v1.webm`
  y `cmp docs/art/originals/lote-10/firenze-portada-dia-v1.mp4 public/art/escenas/portada-dia-v1.mp4`
  → ambos sin salida (copia byte a byte idéntica); lo mismo para los nocturnos
  v2 con `cmp docs/art/originals/lote-10/firenze-portada-noche-v2.webm public/art/escenas/portada-noche-v2.webm`
  y `cmp docs/art/originals/lote-10/firenze-portada-noche-v2.mp4 public/art/escenas/portada-noche-v2.mp4`.
- `stat -c '%s %n' docs/art/originals/lote-10/* public/art/escenas/portada-*.webm public/art/escenas/portada-*.mp4 public/art/escenas/portada-dia.webp`
  → diurnos WebM 1 149 743 bytes (1 122,8 KiB), MP4 4 607 257 bytes (4 499,3 KiB);
  nocturnos WebM 1 327 516 bytes (1 296,4 KiB), MP4 5 404 102 bytes (5 277,4 KiB);
  póster diurno 282 178 bytes y nocturno 301 900 bytes.
- `/home/alfredo/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux -i public/art/escenas/portada-dia-v1.webm`
  → `matroska,webm`, VP9, `1600x900`, `12.00` s, `24 fps`, 766 kb/s, sin pista
  de audio; el nocturno v2 ya se comprobó con el mismo binario (`1600x900`,
  `12.00` s, `24 fps`, sin audio).
- Parser propio de cajas ISO BMFF sobre `docs/art/originals/lote-10/firenze-portada-dia-v1.mp4`
  → `tkhd` 1600 × 900; `mdhd` timescale 12288 y duración 147456 (12 s); `hdlr`
  `vide` (sin audio); `stsd` `avc1`; `stts` 288 muestras de 512 (24 fps); el
  nocturno v2 ya se comprobó con el mismo parser.
- `find public/art -type f | wc -l` → 128;
  `grep -c 'art/escenas/portada-dia-v1.webm' public/sw.js` → 1,
  `grep -c 'art/escenas/portada-noche-v2.webm' public/sw.js` → 1 y
  `grep -c 'art/escenas/portada-noche-v2.mp4' public/sw.js` → 0;
  `src/web/pwa.test.ts` exige `VIDEO` con los dos WebM y que los MP4 no estén en
  el precache.
- `node tools/art-catalog/build.mjs` → salida 0, dos pasadas de `pdflatex`,
  `Overfull: 0; Underfull: 73`, 2 miniaturas nuevas regeneradas (130 y 131) y
  127 reutilizadas; PDF regenerado con 128 recursos (124 imágenes y 4 vídeos) y
  131 originales.
- `node tools/art-catalog/build.mjs` (reejecución) → `Sin cambios en el
  catálogo: 128 recursos, 0 miniaturas regeneradas, 129 reutilizadas; PDF al
  día.`
- `sha256sum tools/art-catalog/firenze-asset-catalog.tex` en las dos
  ejecuciones → `065b77e2332ebf745341571dbc4898373734198c530f8bd5d8689c44e2513aa2`
  (idempotente).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → título
  «Catálogo de arte servido de Firenze», 36 páginas, 9 850 340 bytes, A4, PDF 1.7.
- `ls .explanations/art-catalog/thumbs | wc -l` → 129 miniaturas;
  `pdftotext .explanations/art-catalog/firenze-asset-catalog.pdf - | grep -c portada-dia-v1`
  → 8 coincidencias y `grep -c portada-noche-v2` → 7.
- Páginas renderizadas con `pdftoppm -png -r 110` a
  `/tmp/opencode/catalogo-pdf-check/` e inspeccionadas: 1 (portada: 128
  servidos, 128 en uso, 0 sin consumo, 131 originales, 3 sin consumidor), 3
  (método con metadatos audiovisuales y resumen por familia con Recursos
  audiovisuales 4/4/0 y total 128/128/0), 4-5 (hallazgos principales con los
  cuatro vídeos y la aceptación de la portada animada), 23-24 (2.11
  Recursos audiovisuales con las cuatro filas y miniaturas derivadas de los
  pósteres), 33-34 (originales diurnos y nocturnos del lote 10 en la tabla y
  nota sin ZIP) y 36 (resultado de la verificación y conclusión con 128/128,
  131 originales, vídeos día/noche, pósteres/PWA y aceptación registrada); sin
  desbordes en columna.
- `npm test` → 236 tests, 236 pass, 0 fail.
