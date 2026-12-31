# Arte — Inventario servido y trazabilidad del lote 01

## 1. Propósito

Este documento identifica las imágenes definitivas de FIRENZE recibidas en el
lote 01 (identidad y cabeceras), conserva la trazabilidad entre originales y
recursos servidos y deja constancia de las decisiones y comprobaciones
realizadas. El inventario previsto de próximos lotes está en
[`DESIGN.md`](DESIGN.md) (§8) y la solicitud del lote siguiente en
[`art-requests/02-escenas-interiores.md`](art-requests/02-escenas-interiores.md).

## 2. Origen y conservación de originales

El paquete recibido es el archivo
`docs/art/originals/firenze-arte-lote-01-identidad.zip` (24 155 207 bytes,
SHA-256 `1b0c947ee79979057db4fb27dc3a277b480207bc5f22344fbfd67c5879f2072c`).
Contiene 8 PNG (24 153 835 bytes sin comprimir), extraídos y conservados en
`docs/art/originals/lote-01/`, fuera del directorio servido. Los originales se
conservan sin modificar.

| Original | Dimensiones | Formato | Peso (bytes) | SHA-256 |
|---|---|---|---:|---|
| `logo-firenze.png` | 1774 × 887 | PNG RGBA (4 bandas, sRGB) | 2 726 812 | `2a7547fa8885ca18bb2170f6de19afa4b17aa85a469abeb8acde9d7e98131554` |
| `favicon-firenze.png` | 1254 × 1254 | PNG RGBA (4 bandas, sRGB) | 2 144 912 | `42a4cbee4b008442ad52b195543da96e1ba23c265cfa2726acc0996fe23bcb18` |
| `cartela-firenze.png` | 1774 × 887 | PNG RGBA (4 bandas, sRGB) | 2 155 882 | `f9dc45f54db1a65443059920b9f3da9e8c26c9dfd13af0ecd54662dd501294b2` |
| `cabecera-01-arno.png` | 2172 × 724 | PNG RGB (3 bandas, sRGB) | 3 455 731 | `e7770393663637c674f02b48cb996ee104399fecd85c81a95064ca7c3359267b` |
| `cabecera-02-duomo.png` | 2172 × 724 | PNG RGB (3 bandas, sRGB) | 3 442 829 | `c17ec9712191be6ea45492ddcb8cded77c9d5b17ba127c8bcd18ab0374706449` |
| `cabecera-03-palazzo.png` | 2172 × 724 | PNG RGB (3 bandas, sRGB) | 3 320 118 | `d01c4b5d86b2459267eb2859632c4bedfec210ed7b1ce684c0bc265626015b8d` |
| `cabecera-04-jardin.png` | 2172 × 724 | PNG RGB (3 bandas, sRGB) | 3 654 609 | `17a1c5891fe9001018308f3a2ac8fc02cee20fce7410c033ffd3133149b4c94f` |
| `cabecera-05-colinas.png` | 2172 × 724 | PNG RGB (3 bandas, sRGB) | 3 252 942 | `eb9539cce1cf29c2e8c498be7ffc2e2763fae2406311108a70666c7316f7f774` |

Notas de correspondencia con la solicitud 01
(`docs/art-requests/01-identidad-y-cabeceras.md`):

- El emblema solicitado como `emblema-firenze.png` se entregó con el nombre
  `logo-firenze.png`. Se conserva el nombre original en el paquete y se sirve
  como `emblema-firenze.webp`.
- La quinta cabecera es `cabecera-05-colinas.png` (vista desde las colinas de
  Fiesole), conforme a lo aprobado; el estudio humanista no forma parte de este
  lote.
- El ZIP incluye además `cartela-firenze.png`, que no se solicitaba en el lote 01.
- Los originales tienen mayor resolución que los objetivos de integración
  (emblema 1774 × 887, favicon 1254 × 1254, cabeceras 2172 × 724 = 3:1 exacto),
  por lo que se conservan íntegros y se optimizan para el directorio servido.

## 3. Recursos servidos

Todos los recursos servidos están en `public/art/` (7 ficheros, 2 533 866 bytes
en total). Las transformaciones se hicieron con vips 8.18.0.

| Servido | Origen | Función | Dimensiones | Formato | Peso (bytes) | SHA-256 | Transformación | Uso en la aplicación |
|---|---|---|---|---|---|---:|---|---|---|
| `emblema-firenze.webp` | `logo-firenze.png` | Emblema principal FIRENZE | 1280 × 640 | WebP RGBA (4 bandas) | 362 960 | `b4cd31684ad631b1264ae2bcd842246775dea8bb6c2ea96ba9124aede16f6aab` | Recorte al contorno del alfa (1, 0, 1772, 886) → 1772 × 886 (2:1) y reescalado sin deformar a 1280 × 640 | Emblema superpuesto a la cabecera en `src/web/App.vue` |
| `favicon-firenze.png` | `favicon-firenze.png` | Favicon e icono de aplicación | 512 × 512 | PNG RGBA (4 bandas) | 140 552 | `8c8d8afc069b1bb9b493cb42211ddc3262ab6ead4544e0ee82b7b8ae9bd080b7` | Recorte (111, 42, 1028, 1181), reescalado a 446 × 512 sin deformar y centrado en lienzo transparente de 512 × 512 | `<link rel="icon">` y `apple-touch-icon` en `index.html` |
| `cabecera-01-arno.webp` | `cabecera-01-arno.png` | Cabecera: Florencia desde el Arno al amanecer | 1920 × 640 | WebP RGB (3 bandas) | 412 546 | `a1d3fd62b98b3fc461d5f8457f85560e28e983add26e9d601b21d1e9c8739150` | Reescalado exacto de 2172 × 724 (3:1) a 1920 × 640, sin deformar | Una de las cinco cabeceras que `src/web/App.vue` elige al azar y muestra bajo el emblema |
| `cabecera-02-duomo.webp` | `cabecera-02-duomo.png` | Cabecera: cúpula y tejados a mediodía | 1920 × 640 | WebP RGB (3 bandas) | 403 880 | `61841ae057c1fa8e5a6138e5405a0ffc73d6845d4f7c607e66166c4e2c3ec1b2` | Reescalado exacto de 2172 × 724 (3:1) a 1920 × 640, sin deformar | Igual que la anterior |
| `cabecera-03-palazzo.webp` | `cabecera-03-palazzo.png` | Cabecera: Palazzo della Signoria al atardecer | 1920 × 640 | WebP RGB (3 bandas) | 386 098 | `cb92b2cc6d8f651235f36fb26ed8f009b4c232490400458269c8c1cfab7b3600` | Reescalado exacto de 2172 × 724 (3:1) a 1920 × 640, sin deformar | Igual que la anterior |
| `cabecera-04-jardin.webp` | `cabecera-04-jardin.png` | Cabecera: jardines y villa toscana | 1920 × 640 | WebP RGB (3 bandas) | 463 006 | `e6302249a388f2ba5fca387e9e1550685a8d2a823d6a6bc5b31457beaf000786` | Reescalado exacto de 2172 × 724 (3:1) a 1920 × 640, sin deformar | Igual que la anterior |
| `cabecera-05-colinas.webp` | `cabecera-05-colinas.png` | Cabecera: Florencia desde las colinas de Fiesole | 1920 × 640 | WebP RGB (3 bandas) | 364 824 | `1f36bcfaf981c354c9664968974675e6559e9d1c6c1277e3015627bcdb138fc5` | Reescalado exacto de 2172 × 724 (3:1) a 1920 × 640, sin deformar | Igual que la anterior |

## 4. Cartela independiente

El original `cartela-firenze.png` (1774 × 887, RGBA) se conserva en
`docs/art/originals/lote-01/`. Se preparó una versión optimizada de prueba en
`/tmp/opencode/cartela-firenze.webp` (1723 × 727, RGBA, 375 060 bytes, recorte
(24, 53, 1723, 727), SHA-256
`3953787d3837896bdc8a973da83e29c05579f88a5e239ecaf4a6c113ca967acc`), que **no**
se sirve en `public/art/`.

Decisión: la cartela no tenía encargo en el lote 01 y actualmente no tiene un
consumidor real ni una función visual diferenciada; el emblema principal asume
su función. Se conserva el original y la versión optimizada queda como muestra
de revisión. Solo se integrará si una vista futura la necesita y Alfredo lo
aprueba.

## 5. Estado y pendientes

- Lote 01 recibido, originales conservados y siete recursos optimizados
  integrados en `public/art/`. La cartela no se sirve.
- **Pendiente**: aceptación visual de Alfredo sobre las piezas definitivas.
- **Pendiente**: comprobación en navegador del render real de cabecera, emblema
  y favicon (no realizada; las pruebas automáticas y la compilación no
  sustituyen la revisión visual).
- **Pendiente**: decisión sobre el uso futuro de la cartela independiente.
- Lote 2 (escenas ambientales interiores de portada, duelo, academia y honores
  en parejas día/noche) solicitado en
  `docs/art-requests/02-escenas-interiores.md`.
- El estudio humanista queda reservado para una futura escena interior y no se
  incluye en el lote 2.

## 6. Transformaciones reproducibles

Comandos exactos ejecutados con vips 8.18.0 desde la raíz del proyecto:

```sh
# Emblema (WebP con alfa, 1280 × 640)
vips crop docs/art/originals/lote-01/logo-firenze.png /tmp/emblema-trim.png 1 0 1772 886
vips resize /tmp/emblema-trim.png /tmp/emblema-1280.png 0.7223476297968397 --kernel lanczos3
vips webpsave /tmp/emblema-1280.png public/art/emblema-firenze.webp --Q 90 --alpha-q 100 --effort 6 --smart-subsample --preset text --keep none

# Favicon (PNG RGBA cuantizado a paleta, 512 × 512)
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
```

## 7. Comandos de comprobación ejecutados

- `vipsheader docs/art/originals/lote-01/*.png` →
  dimensiones y bandas de la tabla §2.
- Comparación byte a byte de los 8 PNG extraídos con las entradas del ZIP
  (`sha256sum` frente a `unzip -p`) → los 8 coinciden.
- `sha256sum docs/art/originals/lote-01/*.png` → hashes de la tabla §2.
- `unzip -l docs/art/originals/firenze-arte-lote-01-identidad.zip` → 8 ficheros,
  24 153 835 bytes.
- `vipsheader public/art/*` → dimensiones y bandas de la
  tabla §3 (1280 × 640 RGBA; 512 × 512 RGBA; cinco de 1920 × 640 RGB).
- `vipsheader /tmp/opencode/cartela-firenze.webp` → 1723 × 727, RGBA.
- `du -cb docs/art/originals/lote-01/*.png | tail -1` → 24 153 835 bytes.
- `du -cb public/art/* | tail -1` → 2 533 866 bytes.
- `npm test` → 102 tests, 102 pass, 0 fail.
- `npm run typecheck` → salida 0.
- `npm run build` → salida 0.
