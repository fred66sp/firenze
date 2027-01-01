# Inventario de arte de FIRENZE

Estado a 1 de enero de 2027. Este es el inventario canónico del arte de
FIRENZE: los recursos servidos desde `public/art/`, los originales conservados
fuera del directorio servido en `docs/art/originals/`, su procedencia,
transformaciones y el circuito de actualización con cada lote nuevo. El catálogo
visual hermano se publica en `.explanations/art-catalog/firenze-asset-catalog.pdf`
y se regenera con `node .explanations/art-catalog/build.mjs`, siguiendo
`.explanations/art-catalog/AGENTS.md`.

Cifras vigentes: **15 recursos servidos**, **15 en uso visual**, **0 servidos
sin uso visual**, **16 originales conservados** (8 del lote 01 y 8 del lote 02,
no servidos) y **1 recurso sin consumidor** (`cartela-firenze.png`, original
conservado y no servido).

Referencias permanentes de estructura, metodología y presentación: **Jade VI**
(`../jade-vi/.explanations/art-catalog/`, `../jade-vi/docs/art-inventory.md`) y
**Connect IV** (`../connect-iv/.explanations/art-catalog/`,
`../connect-iv/docs/art-inventory.md`).

## 1. Clasificación por familias

| Familia | Recursos servidos | En uso | Sin uso | Formatos |
|---|---:|---:|---:|---|
| Identidad y favicon | 2 | 2 | 0 | WebP con alfa, PNG con alfa |
| Cabeceras exteriores | 5 | 5 | 0 | WebP sin alfa |
| Escenas ambientales día/noche | 8 | 8 | 0 | WebP sin alfa |
| **Total** | **15** | **15** | **0** | |

## 2. Arte servido por función

Los ficheros se sirven desde `public/art/` y `public/art/escenas/`. El peso es
el tamaño real en disco en bytes y kibibytes (1 KiB = 1024 bytes); el total
servido es 4 970 562 bytes (4 854,1 KiB).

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

### 2.3 Escenas ambientales día/noche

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

Se conservan dos paquetes, con 16 PNG en total (8 del lote 01 y 8 del lote 02),
todos fuera del directorio servido en `docs/art/originals/`.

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
- **Servidos sin uso visual**: 0. Los 15 recursos servidos en `public/art/` y
  `public/art/escenas/` tienen consumo visual comprobado en el código.

## 5. Procedencia y transformaciones reproducibles

Los recursos servidos se obtuvieron de los originales de los lotes 01 y 02
(`docs/art/originals/lote-01/` y `docs/art/originals/lote-02/`) con vips 8.18.0,
ejecutando desde la raíz del proyecto:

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

La solicitud del siguiente lote previsto está en
`docs/art-requests/03-tablero-fichas-y-materiales.md` (9 imágenes: marco del
tablero, fichas clara y oscura, barras de turno y marcador, texturas de nogal,
mármol y cuero, y manuscrito base). Los protagonistas de la portada serán
recursos independientes posteriores. Al recibirlo, aplicar este procedimiento.

## 7. Límites y estado

- La **aceptación visual de Alfredo** de los lotes 01 y 02 queda pendiente
  hasta revisar en navegador.
- No se ha comprobado el **render real en navegador** de cabecera, emblema,
  favicon ni escenas ambientales; las pruebas automáticas y la compilación no
  sustituyen la revisión visual.
- Las escenas del lote 02 miden 1672 × 941 px frente a los 1920 × 1080 px
  solicitados; Alfredo indicó conservar la resolución original de 1672 × 941 px.
  Se integran con `background-size: cover` sin deformar, por lo que en pantallas
  de proporción distinta se recorta parte del encuadre.
- La verificación del consumo en este inventario es **estática** (referencias
  en `index.html`, `src/web/App.vue`, `src/web/escenas.ts`,
  `src/web/apariencia.ts` y `src/web/styles.css`); no mide la descarga real en
  ejecución ni las peticiones de red.
- **No existe precache PWA**: los recursos se sirven desde `public/art/` sin
  service worker ni caché offline, por lo que la comprobación de carga local en
  ejecución queda pendiente de revisión en navegador.
- El catálogo visual `.explanations/art-catalog/firenze-asset-catalog.pdf` se
  regenera con `node .explanations/art-catalog/build.mjs` y refleja este
  inventario: los 15 recursos servidos, los 16 originales conservados y la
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
- `du -cb docs/art/originals/lote-01/*.png docs/art/originals/lote-02/*.png | tail -1`
  → 46 073 234 bytes.
- `du -cb public/art/escenas/*.webp | tail -1` → 2 436 696 bytes.
- `du -cb public/art/* | tail -1` → 4 970 562 bytes.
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
- `sha256sum public/art/escenas/*.webp` → hashes de §5.
- `ls dist/art/escenas | wc -l` → 8.
- `npm test` → 109 tests, 109 pass, 0 fail.
- `npm run typecheck` → salida 0.
- `npm run build` → salida 0 (sitio estático generado en `dist/`).
- `node .explanations/art-catalog/build.mjs` → 2 pasadas de `pdflatex` OK,
  `Overfull: 0; Underfull: 0`, PDF regenerado (salida 0).
- `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` → título
  «Catálogo de arte servido de Firenze», 9 páginas, 1 474 071 bytes, PDF 1.7.
- `pdftotext ... | grep -c -E 'portada-(dia|noche)|duelo-(dia|noche)|academia-(dia|noche)|honores-(dia|noche)'`
  → 32 coincidencias en el PDF.
- `sha256sum .explanations/art-catalog/firenze-asset-catalog.tex` antes y
  después de reejecutar `build.mjs` →
  `370b4c40919066d7dfb2398fcd19f49b4288a77ebaf1ee1e31193668ef7ef6e8`
  (idempotente).
- `python3 /home/alfredo/PROJECTS/SKILLS-AGP/src/explain-html/scripts/check-artifact.py
  .explanations/lote-01-identidad.html` → OK, artefacto autocontenido, bien
  formado, con título y procedencia completa (aviso esperado por tamaño).
