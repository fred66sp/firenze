# Inventario de arte de FIRENZE

Estado a 1 de enero de 2027. Este es el inventario canónico del arte de
FIRENZE: los recursos servidos desde `public/art/`, los originales conservados
fuera del directorio servido en `docs/art/originals/`, su procedencia,
transformaciones y el circuito de actualización con cada lote nuevo. El catálogo
visual hermano se publica en `.explanations/art-catalog/firenze-asset-catalog.pdf`
y se regenera con `node .explanations/art-catalog/build.mjs`, siguiendo
`.explanations/art-catalog/AGENTS.md`.

Cifras vigentes: **24 recursos servidos**, **24 en uso visual**, **0 servidos
sin uso visual**, **25 originales conservados** (8 del lote 01, 8 del lote 02 y
9 del lote 03, no servidos) y **1 recurso sin consumidor** (`cartela-firenze.png`,
original conservado y no servido).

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
| Materiales y manuscrito | 4 | 4 | 0 | WebP con alfa, WebP sin alfa |
| Escenas ambientales día/noche | 8 | 8 | 0 | WebP sin alfa |
| **Total** | **24** | **24** | **0** | |

## 2. Arte servido por función

Los ficheros se sirven desde `public/art/`, `public/art/escenas/`,
`public/art/tablero/` y `public/art/materiales/`. El peso es el tamaño real en
disco en bytes y kibibytes (1 KiB = 1024 bytes); el total servido es
5 727 094 bytes (5 592,9 KiB).

### 2.1 Identidad y favicon

Dos recursos: el emblema principal con transparencia y el favicon / icono de
aplicación.

_2 recursos; 2 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/emblema-firenze.webp` | Emblema principal FIRENZE con lirio y «El arte de la estrategia»; se superpone centrado sobre el paisaje de cabecera. | 1280 × 640 px | WebP con alfa (4 bandas) | 362 960 | 354,5 | `docs/art/originals/lote-01/logo-firenze.png` | Sí | `src/web/App.vue:40` (`emblemaUrl = rutaArte('emblema-firenze.webp')`) y `src/web/App.vue:173-180` (`<img class="header-emblema" :src="emblemaUrl">`) dentro de `.header-art` (`src/web/styles.css:46-77`) |
| `art/favicon-firenze.png` | Favicon de la pestaña e icono de aplicación (`icon` y `apple-touch-icon`). | 512 × 512 px | PNG con alfa (4 bandas) | 140 552 | 137,3 | `docs/art/originals/lote-01/favicon-firenze.png` | Sí | `index.html:10-11` (`<link rel="icon" type="image/png" ...>` y `<link rel="apple-touch-icon" ...>` hacia `./art/favicon-firenze.png`) |

### 2.2 Cabeceras exteriores

Cinco paisajes exteriores de Florencia y la Toscana, opacos, de 1920 × 640 px
(proporción 3:1). La aplicación elige uno al azar en cada carga y lo muestra
recortado con `object-fit: cover` bajo el emblema.

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `art/cabecera-01-arno.webp` | Cabecera rotativa: Florencia vista desde el Arno al amanecer, con Ponte Vecchio y la cúpula al fondo. | 1920 × 640 px | WebP sin alfa (3 bandas) | 412 546 | 402,9 | `docs/art/originals/lote-01/cabecera-01-arno.png` | Sí | `src/web/App.vue:20-26` (`CABECERAS`), `src/web/App.vue:37-39` (selección aleatoria) y `src/web/App.vue:173-180` (`<img class="header-paisaje" :src="cabeceraUrl">`); composición en `src/web/styles.css:46-77` |
| `art/cabecera-02-duomo.webp` | Cabecera rotativa: la cúpula de Santa María del Fiore y los tejados de terracota a mediodía. | 1920 × 640 px | WebP sin alfa (3 bandas) | 403 880 | 394,4 | `docs/art/originals/lote-01/cabecera-02-duomo.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-03-palazzo.webp` | Cabecera rotativa: Palazzo della Signoria y la plaza florentina al atardecer. | 1920 × 640 px | WebP sin alfa (3 bandas) | 386 098 | 377,0 | `docs/art/originals/lote-01/cabecera-03-palazzo.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-04-jardin.webp` | Cabecera rotativa: jardines y villa toscana entre cipreses y olivos, con luz dorada. | 1920 × 640 px | WebP sin alfa (3 bandas) | 463 006 | 452,2 | `docs/art/originals/lote-01/cabecera-04-jardin.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |
| `art/cabecera-05-colinas.webp` | Cabecera rotativa: vista panorámica de Florencia desde las colinas de Fiesole, con luz de mañana. | 1920 × 640 px | WebP sin alfa (3 bandas) | 364 824 | 356,3 | `docs/art/originals/lote-01/cabecera-05-colinas.png` | Sí | Igual que la cabecera 01 (`CABECERAS`, `cabeceraUrl`, `.header-paisaje`) |

La composición de cabecera está definida en `src/web/styles.css:46-77`:
`.header`, `.header-art` (`aspect-ratio: 3 / 1`, `overflow: hidden`),
`.header-paisaje` (`object-fit: cover`) y `.header-emblema` (superpuesto y
centrado).

### 2.3 Tablero, fichas y barras

Cinco recursos del lote 03 para el tablero de Reversi 8×8 y las barras
ornamentales de Jugar. El marco de 800 × 800 px con alfa deja un hueco interior
transparente de 620 × 620 px (margen del 11,25 % y hueco del 77,5 %) donde se
dibuja la cuadrícula; las fichas clara y oscura miden 256 × 256 px con alfa; y
las barras de turno (1200 × 207 px, burdeos) y marcador (1200 × 209 px, azul
ultramar) se recortan de los márgenes transparentes de sus originales. El
módulo `src/web/materiales.ts` define las nueve rutas de materiales y la
geometría del hueco (11,25 % + 77,5 % + 11,25 % = 100 %), y el componente
`Board` se reutiliza en Jugar y en Academia (`src/web/Lesson.vue`).

_5 recursos; 5 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `tablero/marco-tablero.webp` | Marco o mesa del tablero 8×8; hueco interior transparente de 620 × 620 px donde se dibuja la cuadrícula. | 800 × 800 px | WebP con alfa (4 bandas) | 107 474 | 105,0 | `docs/art/originals/lote-03/marco-tablero.png` | Sí | `src/web/Board.vue:28,153` (`--marco-tablero` en `estiloTablero` y `.board-marco`), `src/web/styles.css:327-337` (`.board-marco` y `.board` con el hueco) y `src/web/materiales.ts:2` (`MATERIALES.marcoTablero`) |
| `tablero/ficha-clara.webp` | Ficha clara de marfil con aro interior grabado; piezas blancas. | 256 × 256 px | WebP con alfa (4 bandas) | 18 056 | 17,6 | `docs/art/originals/lote-03/ficha-clara.png` | Sí | `src/web/Board.vue:29` (`--ficha-clara`) y `src/web/styles.css:408-423` (`.piece` y `.piece--white`) |
| `tablero/ficha-oscura.webp` | Ficha oscura de nogal con lirio estilizado; piezas negras. | 256 × 256 px | WebP con alfa (4 bandas) | 16 136 | 15,8 | `docs/art/originals/lote-03/ficha-oscura.png` | Sí | `src/web/Board.vue:30` (`--ficha-oscura`) y `src/web/styles.css:417-419` (`.piece--black`) |
| `tablero/barra-turno.webp` | Barra burdeos ornamental del turno en Jugar, con texto HTML superpuesto. | 1200 × 207 px | WebP con alfa (4 bandas) | 61 792 | 60,3 | `docs/art/originals/lote-03/barra-turno.png` | Sí | `src/web/App.vue:44,265` (`--art-barra-turno` y `.barra--turno`) y `src/web/styles.css:151-162` |
| `tablero/barra-marcador.webp` | Barra azul ultramar ornamental del marcador en Jugar, con texto HTML superpuesto. | 1200 × 209 px | WebP con alfa (4 bandas) | 56 312 | 55,0 | `docs/art/originals/lote-03/barra-marcador.png` | Sí | `src/web/App.vue:45,257` (`--art-barra-marcador` y `.barra--marcador`) y `src/web/styles.css:155-166` |

Suma de los 5 recursos: 259 770 bytes (253,7 KiB). `src/web/materiales.test.ts`
(3 pruebas) verifica las nueve claves de `MATERIALES`, la existencia de los
nueve ficheros en `public/art/` y la geometría 11,25 + 77,5 + 11,25 = 100.

### 2.4 Materiales y manuscrito

Cuatro recursos del lote 03 para los paneles de lectura: tres texturas
aplicadas bajo un velo de color de superficie y el fondo editorial de
Academia. Las texturas de nogal (1024 × 1024 px, sin alfa) y mármol
(1024 × 1024 px, sin alfa) cubren el panel con `background-size: cover` bajo un
velo del 92 % en Jugar y del 94 % en Progreso; la textura de cuero
(512 × 512 px, con alfa) cubre Configuración bajo un velo del 92 %. El
manuscrito base (1086 × 1448 px, sin alfa) es el fondo editorial del panel de
Academia, con el contenido en HTML y un velo del 88 % (82 % en tema oscuro).

_4 recursos; 4 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---|---|---|---|---|---|
| `materiales/textura-nogal.webp` | Textura de nogal bajo velo del 92 % en el panel de cabecera de Jugar. | 1024 × 1024 px | WebP sin alfa (3 bandas) | 169 114 | 165,2 | `docs/art/originals/lote-03/textura-nogal.png` | Sí | `src/web/App.vue:46` (`--art-textura-nogal`) y `src/web/styles.css:532-539` (`.vista--jugar .vista-cabecera`) |
| `materiales/textura-marmol.webp` | Textura de mármol bajo velo del 94 % en el panel de Progreso. | 1024 × 1024 px | WebP sin alfa (3 bandas) | 28 876 | 28,2 | `docs/art/originals/lote-03/textura-marmol.png` | Sí | `src/web/App.vue:47` (`--art-textura-marmol`) y `src/web/styles.css:544-551` (`.vista--progreso .vista-panel`) |
| `materiales/textura-cuero.webp` | Textura de cuero bajo velo del 92 % en el panel de Configuración. | 512 × 512 px | WebP con alfa (4 bandas) | 71 928 | 70,2 | `docs/art/originals/lote-03/textura-cuero.png` | Sí | `src/web/App.vue:48` (`--art-textura-cuero`) y `src/web/styles.css:556-563` (`.vista--configuracion .vista-panel`) |
| `materiales/manuscrito-base.webp` | Fondo editorial del panel de Academia, con el contenido en HTML. | 1086 × 1448 px | WebP sin alfa (3 bandas) | 226 844 | 221,5 | `docs/art/originals/lote-03/manuscrito-base.png` | Sí | `src/web/App.vue:49` (`--art-manuscrito`) y `src/web/styles.css:568-603` (`.vista--academia .vista-panel`, con variante oscura) |

Suma de los 4 recursos: 496 762 bytes (485,1 KiB). La suma del lote 03
completo servido es 756 532 bytes (738,8 KiB).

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
(`src/web/apariencia.ts:10-37`, `src/web/App.vue:59-65`, `src/web/styles.css:16-35,462-470`);
el modo automático no fija atributo y sigue `prefers-color-scheme`.

_8 recursos; 8 en uso, 0 sin uso visual._

| Fichero | Función | Dimensiones | Formato | Peso (bytes) | Peso (KiB) | Origen | Uso visual | Evidencia de consumo visual |
|---|---|---|---:|---:|---:|---|---|---|
| `escenas/portada-dia.webp` | Escena de portada (día): loggia o balcón florentino con la cúpula al fondo y mesa con tablero de Reversi; hero de Inicio. | 1672 × 941 px | WebP sin alfa (3 bandas) | 282 178 | 275,6 | `docs/art/originals/lote-02/portada-dia.png` | Sí | `src/web/escenas.ts:2` (`ESCENAS.portada.dia`), `src/web/escenas.ts:12` (`VISTA_ESCENA.inicio`), `src/web/App.vue:42-48` (`estiloEscena`) y `src/web/App.vue:204-225` (`:style="estiloEscena('inicio')"` en 208); fondo en `src/web/styles.css:446-470` |
| `escenas/portada-noche.webp` | Escena de portada (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 301 900 | 294,8 | `docs/art/originals/lote-02/portada-noche.png` | Sí | Igual que portada-dia con `ESCENAS.portada.noche` y la variante `--escena-noche` de `src/web/styles.css:462-470` (`@media (prefers-color-scheme: dark)` y `data-apariencia="oscuro"`) |
| `escenas/duelo-dia.webp` | Escena de duelo (día): sala renacentista con mesa de nogal y tablero de Reversi 8×8; fondo de Jugar. | 1672 × 941 px | WebP sin alfa (3 bandas) | 279 326 | 272,8 | `docs/art/originals/lote-02/duelo-dia.png` | Sí | `src/web/escenas.ts:3` (`ESCENAS.duelo.dia`), `src/web/escenas.ts:13` (`VISTA_ESCENA.duelo`), `src/web/App.vue:42-48` (`estiloEscena`) y `src/web/App.vue:227-276` (`:style="estiloEscena('jugar')"` en 231); fondo en `src/web/styles.css:446-470` |
| `escenas/duelo-noche.webp` | Escena de duelo (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 243 276 | 237,6 | `docs/art/originals/lote-02/duelo-noche.png` | Sí | Igual que duelo-dia con `ESCENAS.duelo.noche` y la variante `--escena-noche` de `src/web/styles.css:462-470` |
| `escenas/academia-dia.webp` | Escena de Academia (día): sala de manuscritos iluminados y atriles; fondo de Academia. | 1672 × 941 px | WebP sin alfa (3 bandas) | 342 184 | 334,2 | `docs/art/originals/lote-02/academia-dia.png` | Sí | `src/web/escenas.ts:4` (`ESCENAS.academia.dia`), `src/web/escenas.ts:14` (`VISTA_ESCENA.academia`), `src/web/App.vue:42-48` (`estiloEscena`) y `src/web/App.vue:278-303` (`:style="estiloEscena('academia')"` en 282); fondo en `src/web/styles.css:446-470` |
| `escenas/academia-noche.webp` | Escena de Academia (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 301 264 | 294,2 | `docs/art/originals/lote-02/academia-noche.png` | Sí | Igual que academia-dia con `ESCENAS.academia.noche` y la variante `--escena-noche` de `src/web/styles.css:462-470` |
| `escenas/honores-dia.webp` | Escena de honores (día): galería de palazzo con medallones heráldicos; fondo de Progreso y de Configuración (secciones independientes). | 1672 × 941 px | WebP sin alfa (3 bandas) | 332 062 | 324,3 | `docs/art/originals/lote-02/honores-dia.png` | Sí | `src/web/escenas.ts:5` (`ESCENAS.honores.dia`), `src/web/escenas.ts:15-16` (`VISTA_ESCENA.progreso` y `VISTA_ESCENA.configuracion`), `src/web/App.vue:42-48` (`estiloEscena`), `src/web/App.vue:305-324` (`:style="estiloEscena('progreso')"` en 309) y `src/web/App.vue:326-352` (`:style="estiloEscena('configuracion')"` en 330); fondo en `src/web/styles.css:446-470` |
| `escenas/honores-noche.webp` | Escena de honores (noche): misma composición con luz nocturna. | 1672 × 941 px | WebP sin alfa (3 bandas) | 354 506 | 346,2 | `docs/art/originals/lote-02/honores-noche.png` | Sí | Igual que honores-dia con `ESCENAS.honores.noche` y la variante `--escena-noche` de `src/web/styles.css:462-470` |

Suma de las 8 escenas: 2 436 696 bytes (2 379,6 KiB). Las reglas de las cuatro
parejas, las ocho rutas únicas y las cuatro asignaciones de vista están cubiertas
por `src/web/escenas.test.ts` (3 pruebas).

## 3. Originales conservados fuera del directorio servido

Se conservan tres paquetes, con 25 PNG en total (8 del lote 01, 8 del lote 02 y
9 del lote 03), todos fuera del directorio servido en `docs/art/originals/`.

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
- La aceptación visual del lote 03 queda pendiente de revisión en navegador y
  no se declara en este inventario.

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
- **Servidos sin uso visual**: 0. Los 24 recursos servidos en `public/art/`,
  `public/art/escenas/`, `public/art/tablero/` y `public/art/materiales/` tienen
  consumo visual comprobado en el código.

## 5. Procedencia y transformaciones reproducibles

Los recursos servidos se obtuvieron de los originales de los lotes 01, 02 y 03
(`docs/art/originals/lote-01/`, `docs/art/originals/lote-02/` y
`docs/art/originals/lote-03/`) con vips 8.18.0, ejecutando desde la raíz del
proyecto:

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
| `public/art/tablero/marco-tablero.webp` | `6c859e8ebc29867136cbb52ce3f1f0e30cddb43fff36440e786d584737bf263e` |
| `public/art/tablero/ficha-clara.webp` | `3d3b35bc230d52aff61312d7b7e458919b25823e27ef7077a8ede49d32c418dc` |
| `public/art/tablero/ficha-oscura.webp` | `f28107e24a3f69bc20da2e095a62f8af7cff5519a4d3a0f6e48008f129ef3575` |
| `public/art/tablero/barra-turno.webp` | `e0ef0634c889fc7f32d4ee045757d6921886f29f7181851104de07b682b25b70` |
| `public/art/tablero/barra-marcador.webp` | `9c47e0544c63b9713ccf0797997c9786d4544f3a11c8e35b23834dbcc6b3bb64` |
| `public/art/materiales/textura-nogal.webp` | `644e8bb4bc1e02f2328fe32d97eaa5b549ba623559d5250fc9fe8c5bdd62699f` |
| `public/art/materiales/textura-marmol.webp` | `145c63ba83a3de281629b9173ae397143d1860f74739d17550d4aaad0ee59c35` |
| `public/art/materiales/textura-cuero.webp` | `791d72f9a0b70f9be3cfb399c9c93b6a60a96969998e58fd535554ee198d614c` |
| `public/art/materiales/manuscrito-base.webp` | `5e585c17317699562725c0e055e251f53f153a41e1932d5baddba3de94daba1a` |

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
4. **Actualizar y regenerar el catálogo visual** en `.explanations/art-catalog/`
   con `node .explanations/art-catalog/build.mjs`, siguiendo
   `.explanations/art-catalog/AGENTS.md`, y verificar que el PDF
   `.explanations/art-catalog/firenze-asset-catalog.pdf` se genera y refleja
   los recursos del inventario.
5. **Actualizar `docs/DESIGN.md`** si el lote cambia el inventario previsto, los
   usos o las decisiones visuales.
6. **No declarar aceptación visual sin revisión en navegador**: la revisión
   visual de Alfredo y la comprobación del render real son requisitos previos.

La solicitud del siguiente lote solicitado está en
`docs/art-requests/04-iconografia.md` (33 iconos de 256 × 256 px con
transparencia para navegación, acciones, ayudas, modalidades y estados). Los
protagonistas de la portada serán recursos independientes posteriores. Al
recibirlo, aplicar este procedimiento.

## 7. Límites y estado

- La **aceptación visual de Alfredo** de los lotes 01 y 02 se registró el
  1 de enero de 2027 tras revisar `.explanations/lote-01-identidad.html`,
  `.explanations/lote-02-escenas.html` y
  `.explanations/art-catalog/firenze-asset-catalog.pdf`.
- La **aceptación visual del lote 03** está pendiente de revisión en navegador
  y no se declara.
- No se ha comprobado el **render real de la aplicación en navegador** de
  cabecera, emblema, favicon, escenas ambientales, tablero, fichas, barras,
  texturas ni manuscrito; las pruebas automáticas y la compilación no sustituyen
  la revisión visual.
- Las escenas del lote 02 miden 1672 × 941 px frente a los 1920 × 1080 px
  solicitados; Alfredo indicó conservar la resolución original de 1672 × 941 px.
  Se integran con `background-size: cover` sin deformar, por lo que en pantallas
  de proporción distinta se recorta parte del encuadre.
- La verificación del consumo en este inventario es **estática** (referencias
  en `index.html`, `src/web/App.vue`, `src/web/Board.vue`, `src/web/Lesson.vue`,
  `src/web/escenas.ts`, `src/web/materiales.ts`, `src/web/apariencia.ts` y
  `src/web/styles.css`); no mide la descarga real en ejecución ni las peticiones
  de red.
- **Precache PWA**: el service worker precachea los 24 recursos servidos desde
  `public/art/` y los assets del build (descubiertos del `index.html`
  construido y de las importaciones de sus chunks); el array `ARTE` de
  `public/sw.js` se contrasta con `public/art/` mediante prueba, por lo que un
  recurso nuevo o retirado obliga a actualizarlo. La comprobación de carga
  offline en navegador sigue pendiente de revisión.
- El catálogo visual `.explanations/art-catalog/firenze-asset-catalog.pdf` se
  regenera con `node .explanations/art-catalog/build.mjs` y refleja este
  inventario: los 24 recursos servidos, los 25 originales conservados y la
  cartela sin consumidor. Las instrucciones de actualización están en
  `.explanations/art-catalog/AGENTS.md` y el procedimiento en §6.

## 8. Comandos de comprobación ejecutados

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
