# Verificación de Firenze

Estado de verificación honesto de Firenze. Fecha de este estado: 2 de enero de 2027.
Entorno: Linux WSL2, Node v26.13.1, npm 11.20.0 y Chromium headless con `playwright-cli` 0.1.23.

Este documento es la fuente del estado de verificación: separa lo ejecutado de lo no verificado
y registra los comandos con sus resultados observados. La aceptación de producto está en
[`aceptacion.md`](aceptacion.md).

## 1. Estado general

- Motor, rival, dominio, persistencia, progresión, Academia, componentes de interfaz, PWA y arte
  están implementados y descritos en [`PRD.md`](PRD.md), [`DESIGN.md`](DESIGN.md),
  [`rules.md`](rules.md), [`motor.md`](motor.md), [`ia.md`](ia.md), [`dominio.md`](dominio.md),
  [`persistencia.md`](persistencia.md), [`progresion.md`](progresion.md),
  [`academia.md`](academia.md), [`condecoraciones.md`](condecoraciones.md) y
  [`art-inventory.md`](art-inventory.md).
- Los resultados históricos de la puerta previa a `fz-40` (sección 2) registran
  `npm test` (236 pruebas), `npm run typecheck` y `npm run build` en verde.
- Una sesión real de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` verificó la
  carga con service worker, la recarga sin red, un duelo sin red con respuesta de la IA y la
  ausencia de peticiones externas o errores de consola (sección 3).
- La portada animada con los vídeos diurno v1 y nocturno v2 (`fz-38`) se verificó en Chromium
  headless: reproducción y bucle, cambio entre temas, preferencia desactivada, movimiento
  reducido, navegación fuera de Inicio, pestaña oculta, escritorio, móvil y offline con ambos
  WebM cacheados (sección 11). Alfredo registró su aceptación visual el 1 de enero de 2027
  («revisado visualmente y todo ok»).
- La comprobación de accesibilidad y adaptación de `fz-18` se ejecutó en Chromium headless;
  la medición de contraste AA es parcial (sección 4).
- La edición de escritorio portable para Windows (`fz-39`) está implementada y compilada desde
  WSL: `bash desktop/build.sh` generó `desktop/bin/Firenze.exe` (PE32+ AMD64 de subsistema GUI)
  y pasaron `go vet` para Windows, las pruebas de perfil y tamaño inicial y `go mod verify`
  (sección 12). El binario no se ha ejecutado desde Linux; Alfredo comunicó el 1 de enero de
  2027 que lo ejecutó y comprobó visualmente con resultado correcto. Detalle en
  [`desktop.md`](desktop.md).
- El estado vigente incorpora Biome 2.6.11: `npm run lint` ejecuta `biome check .` y el
  workflow de GitHub Pages lo ejecuta tras `npm ci`. Las reglas de capas están en
  [`architecture.md`](architecture.md). Los resultados de la sección 2 y de la sección 12
  son históricos, anteriores al refactor `fz-40`.
- La puerta integrada del refactor pasa lint, tipos, pruebas y compilaciones web y de
  escritorio. El contraste independiente y el humo mínimo de navegador están descritos en
  la sección 13; no sustituyen una aceptación global de producto.
- La aceptación de producto de Alfredo se registró el 1 de enero de 2027 (tarea `fz-19`).

## 2. Puerta de verificación

Resultados históricos ejecutados desde la raíz del proyecto el 1 de enero de 2027, antes
del refactor `fz-40`:

| Comando | Resultado observado |
|---|---|
| `npm test` | 236 pruebas, 236 pass, 0 fail; salida 0 |
| `npm run typecheck` | `vue-tsc --noEmit` sin errores; salida 0 |
| `npm run build` | compilación correcta con `vue-tsc --noEmit && vite build`; salida 0; genera `dist/` con rutas relativas |

La puerta cubre con `node --test` las suites de motor, rival, duelo, lección, dominio,
persistencia, progresión, interfaz web y Academia. No sustituye la verificación visual, la
medición de contraste sobre el render ni la verificación en otros navegadores.

## 3. Verificación de la PWA en Chromium headless

Sesión ejecutada el 1 de enero de 2027 sobre la compilación estática de `dist/`, con origen
localhost y Chromium headless mediante `playwright-cli` 0.1.23. Resultados observados:

- Primera carga online: service worker en estado `activated` y `controller` verdadero.
- Caché `firenze-*` con 136 entradas: 124 imágenes de arte, los vídeos
  `art/escenas/portada-dia-v1.webm` y `art/escenas/portada-noche-v2.webm`, el manifiesto, `/` e
  `index.html`, 4 ficheros de fuentes (`fonts/fuentes.css`, `alegreya-latin.woff2`,
  `cinzel-latin.woff2` e `inconsolata-var.woff2`) y los assets hasheados del build (`index-*.js`,
  `index-*.css` e `ia.worker-*.js`). Los MP4 de la portada no se precargan.
- Recarga sin red: la aplicación carga desde la caché.
- Duelo sin red: jugada legal humana `d3` y respuesta legal de la máquina `c5`; el estado
  muestra `MOVIMIENTOS 2` y `TU TURNO`.
- 118 peticiones offline, todas con respuesta 200 desde el origen localhost; 0 respuestas 404
  y 0 errores de consola.
- Manifiesto `./manifest.webmanifest` con respuesta 200 y JSON válido.
- 0 peticiones externas.

La primera carga requiere red para instalar el service worker y completar la precarga. El
detalle de los defectos corregidos para conseguir este resultado está en la sección 7.

## 4. Accesibilidad y adaptación (`fz-18`)

Registro de `fz-18` en Chromium headless el 1 de enero de 2027:

- 80 combinaciones de ancho (1440, 1024, 768, 390 y 320 px), tema (claro y oscuro) y vista
  (Inicio, Configuración, Jugar, Academia, tratado, práctica, Progreso y lección) sin
  desbordamiento horizontal.
- Recorridos principales operables con teclado y foco visible; los diálogos fijan el foco
  inicial, atrapan el foco, cierran con `Escape` y lo devuelven al origen.
- Con `prefers-reduced-motion` no hay animaciones ni transiciones y todo el contenido queda
  visible.
- Las parejas de escenas día/noche conservan la misma composición, sin cambios de elementos
  ni de posiciones.
- Anillo de foco de casilla del tablero: oro `#b08a45` con contorno exterior de nogal profundo
  `#3a2416`; contraste de 4,55:1 entre oro y contorno y de 10,35:1 entre contorno y casilla
  clara.
- Medición de contraste AA declarada **parcial**: solo se completó a 1440 px en claro y oscuro,
  con resultados no concluyentes en textos sobre escenas y en SVG y candidatos como los
  indicadores de portada, el título del duelo, la vitrina de honores y el texto de los paneles
  de Progreso. La medición queda pendiente para el resto de anchos y estados.

No se declara conformidad WCAG 2.2 AA completa ni se sustituye la revisión con lector de
pantalla o dispositivo físico.

## 5. Ausencia de recursos externos en ejecución

- Las fuentes se sirven localmente desde `public/fonts/` (Alegreya, Cinzel e Inconsolata) con
  sus licencias OFL junto a los ficheros; `public/fonts/fuentes.css` usa rutas relativas.
- El grano de la interfaz es un SVG en `data:` URI (`--ui-grano` en `src/web/styles.css`); no
  se descarga ningún recurso para generarlo.
- `public/sw.js` no contiene URL externas y su manejador de `fetch` ignora peticiones `GET` de
  otro origen; `src/web/pwa.test.ts` comprueba la ausencia de URL externas en el service
  worker y la precarga de las fuentes locales.
- La sesión de navegador de la sección 3 observó 0 peticiones externas.

## 6. Inventario de arte y catálogo visual

El inventario canónico es [`art-inventory.md`](art-inventory.md). Cifras vigentes a la fecha
de este estado:

- 127 recursos servidos en `public/art/` (123 imágenes y 4 vídeos), 127 en uso visual y 0
  reservados.
- 131 originales conservados fuera del directorio servido en `docs/art/originals/` (127 PNG
  de los lotes 01–09 y la colección, y los 4 vídeos del lote 10: dos diurnos y dos nocturnos).
- 4 recursos sin consumidor: la cartela `cartela-firenze.png` y los iconos retirados
  `icono-como-jugar.png`, `icono-candado.png` e `icono-estado-bloqueado.png`, conservados solo
  como originales.
- El array `ARTE` de `public/sw.js` contiene las 123 imágenes servidas y `VIDEO` contiene
  `art/escenas/portada-dia-v1.webm` y `art/escenas/portada-noche-v2.webm`;
  `src/web/pwa.test.ts` exige que coincidan con `public/art/` y que los MP4 no se precarguen.
- El catálogo PDF se regeneró con `node tools/art-catalog/build.mjs`: 40 páginas, 9 776 032
  bytes, `Overfull: 0` (`Underfull: 35`), `.tex` idempotente con SHA-256
  `b4e9f50928ca8cd3677601b7df79ed4a5d4c5b0fd4af8ce3eec778fcbaab6687`; reejecución:
  «Sin cambios en el catálogo: 127 recursos, 0 miniaturas regeneradas, 128 reutilizadas; PDF al día.»

`docs/art-inventory.md` registra el procedimiento, los originales por lote y los comandos de
comprobación del arte. El catálogo PDF vive en `.explanations/art-catalog/`, que está ignorado
por Git y es reproducible desde la fuente versionada de `tools/art-catalog/`.

## 7. Defectos detectados y corregidos durante la verificación

| Tarea | Defecto observado | Corrección | Resultado observado |
|---|---|---|---|
| `fz-29` | Las URL relativas de arte guardadas en propiedades CSS personalizadas se resolvían contra `/assets/` y devolvían 404 en `/assets/art/` con base relativa | Se resuelven a URL absolutas con `cssUrl` y `baseDocumento` en `src/web/contenido/materiales.ts` | Sin respuestas 404 en carga online ni offline; el arte se ve sin red |
| `fz-30` | El chunk del Worker de IA no se precacheaba; sin red la IA quedaba en «Pensando…» y el gestor no trataba el error del Worker | `public/sw.js` descubre también `new URL("<archivo>.js", import.meta.url)`; `src/ia/gestor.ts` trata el error del Worker con respaldo síncrono | El worker de IA está en la caché `firenze-*`; sin red la máquina responde `c5` |
| `fz-38` | Al cambiar de tema con vídeo diurno y nocturno, el mismo `<video>` conservaba el `<source>` del tema anterior aunque cambiaba el póster | `:key="videoPortada.webm"` en `src/web/app/VistaInicio.vue` remonta `FondoAnimado`, detiene el vídeo anterior y carga el del tema nuevo | Claro muestra `portada-dia-v1.webm` con póster `portada-dia.webp` y oscuro `portada-noche-v2.webm` con `portada-noche.webp` |

## 8. Comandos ejecutados y resultados observados

| Comando o comprobación | Resultado observado |
|---|---|
| `npm test` | 236 pruebas, 236 pass, 0 fail; salida 0 |
| `npm run typecheck` | sin errores; salida 0 |
| `npm run build` | correcto; salida 0 |
| `bash desktop/build.sh` (escritorio, `fz-39`) | «Validación OK: 141 ficheros, 3 assets, 137 públicos; entrada=index-CgXBJ3hZ.js, css=assets/index-C0HWObiX.css,fonts/fuentes.css, worker=ia.worker-HJVB6nqd.js, fuentes=3»; icono 144 168 bytes con tamaños [16,24,32,48,64,128,256]; manifiesto DPI por monitor validado; salida 0; «Generado desktop/bin/Firenze.exe (44721152 bytes)» |
| `file desktop/bin/Firenze.exe` | PE32+ executable for MS Windows 10.00 (GUI), x86-64, 17 sections |
| `(cd desktop && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go vet .)` | sin salida; salida 0 |
| `(cd desktop && go test profile.go profile_test.go sizing.go sizing_test.go)` | `ok command-line-arguments 0.003s` |
| `(cd desktop && go mod verify)` | `all modules verified` |
| `node tools/art-catalog/build.mjs` | salida 0; reejecución: `Sin cambios en el catálogo: 128 recursos, 0 miniaturas regeneradas, 129 reutilizadas; PDF al día`; `Overfull: 0`; PDF de 36 páginas y 9 850 554 bytes |
| `sha256sum tools/art-catalog/firenze-asset-catalog.tex` | `edef7c29c1096a49d282ef5c91805adc85d1d0212b9608c2d7b185ea88e92fc2`, idéntico en dos ejecuciones |
| `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` | 36 páginas, 9 850 554 bytes, PDF 1.7 |
| `find public/art -type f \| wc -l` | 128 |
| Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` con los vídeos diurno v1 y nocturno v2 | tema claro `portada-dia-v1.webm` y oscuro `portada-noche-v2.webm`, bucle continuo en ambos, cambio de tema correcto, pestaña oculta y navegación detienen, preferencia y movimiento reducido sin vídeo, móvil 390 × 220, caché `firenze-*` con 136 entradas y ambos WebM, offline en ambos temas, 0 errores de consola, 0 MP4 solicitados (sección 11) |
| Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` | service worker `activated` y `controller` verdadero; caché `firenze-*` con 134 entradas; recarga offline correcta; duelo sin red `d3` → `c5`; 118 peticiones 200; 0 respuestas 404; 0 errores de consola; manifiesto 200 con JSON válido; 0 peticiones externas |
| Sesión de accesibilidad de `fz-18` en Chromium headless | 80 combinaciones sin desbordamiento; teclado, foco, diálogos, movimiento reducido y parejas día/noche comprobados; contraste de anillo de foco 4,55:1 y 10,35:1; contraste AA parcial solo a 1440 px |
| `npx -y node@22 --test …` y typecheck con Node 22.24.0 | 236 pruebas, 236 pass, 0 fail; typecheck sin errores; salida 0 |
| `npx vite build --base=/firenze/` con Node 22.24.0 | correcto; `dist/index.html` referencia `/firenze/assets/index-9m-_xBC0.js` y `/firenze/assets/index-DbDI_qJX.css` |
| Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` servido en `http://localhost:4200/firenze/` | service worker `activated` con ámbito `/firenze/` y `controller` verdadero; caché `firenze-*` con 134 entradas; 45 peticiones online y 119 offline todas 200 bajo `/firenze/`; 0 respuestas 404; 0 externas; 0 errores de consola; arte con URL absoluta `/firenze/art/…` y visible; duelo sin red `d3` → `c5`; manifiesto 200 con JSON válido |
| `npm run build` tras la verificación de subruta | correcto; `dist/` restaurado con base `./` |
| Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre el sitio publicado en `https://fred66sp.github.io/firenze/` | contexto seguro; service worker `activated` con ámbito `https://fred66sp.github.io/firenze/` y `controller` verdadero; caché `firenze-*` con 134 entradas; 45 peticiones online y 119 offline todas 200 del origen bajo `/firenze/`; 0 respuestas 404; 0 externas; 0 errores de consola; arte con URL absoluta `https://fred66sp.github.io/firenze/art/…` y visible; duelo sin red `d3` → `c5`; manifiesto 200 con JSON válido |

## 9. Lo que no está verificado

- Instalación real de la PWA en un navegador de escritorio o móvil.
- Otros navegadores distintos de Chromium.
- Dispositivo físico: las comprobaciones de ancho, tema y movimiento son emulación en Chromium
  headless.
- Perfiles persistentes: no se verificó la persistencia entre sesiones del navegador con un
  perfil real.
- Servidor con cabeceras distintas de las de GitHub Pages: Netlify y otros hosts no se han
  verificado en navegador.
- Invalidación de la caché en navegador ante un build nuevo sin cambio de arte: el nombre de
  la caché se deriva de la lista de arte, y esta situación no se comprobó en navegador.
- Medición de contraste AA completa: queda pendiente en el resto de anchos y estados, más allá
  de la medición parcial a 1440 px en claro y oscuro.
- Lectores de pantalla y auditoría de accesibilidad global con tecnologías de apoyo.
- Render en navegador de los lotes de arte fuera del alcance revisado según
  [`art-inventory.md`](art-inventory.md) §7.
- Publicación real en Netlify: `netlify.toml` está preparado, pero el sitio
  `https://firenze-reverse.netlify.app/` no está creado o conectado todavía y no se ha
  publicado ni verificado allí. GitHub Pages sí está publicado y verificado (sección 10).
- Edición de escritorio (`fz-39`): el `.exe` no se ha ejecutado desde Linux; la comprobación
  planificada en Chromium headless de `desktop/dist` servido en la raíz no se ejecutó; no se
  registraron versión de Windows 11, versión de WebView2, resolución ni DPI de la comprobación
  manual del PO.

## 10. Despliegue

Firenze queda preparada para publicarse como sitio estático en dos destinos independientes, como Connect IV:

- **Netlify** (`https://firenze-reverse.netlify.app/`): `netlify.toml` construye con `npm run build` (base `./`, Node 22) y publica `dist`, con redirección SPA y cabeceras de caché (assets y fuentes inmutables un año; `index.html`, `sw.js` y `manifest.webmanifest` se revalidan en cada carga).
- **GitHub Pages** (`https://fred66sp.github.io/firenze/`): `.github/workflows/pages.yml` construye con Node 22, `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` y `npx vite build --base=/firenze/`, añade `dist/.nojekyll`, sube `dist` como artefacto de Pages y lo publica con `actions/deploy-pages`. Se dispara con un `push` a `main`, con `pull_request` (que solo comprueba sin desplegar) y con `workflow_dispatch`.

Verificado localmente: ambos builds y la compilación con base `/firenze/` servida en localhost con el service worker dentro de su ámbito, el arte y las fuentes sin 404, el manifiesto válido y el duelo completo sin red tras la primera carga (sección 8).

Publicado y verificado en GitHub Pages: el 1 de enero de 2027, tras autorización expresa de Alfredo, el `push` a `main` ejecutó el workflow en verde (typecheck, 225 pruebas, build con base `/firenze/`, artefacto y despliegue) y la sesión de Chromium headless sobre `https://fred66sp.github.io/firenze/` confirmó el service worker con ámbito `/firenze/`, la caché de 134 entradas, 45 peticiones online y 119 offline todas 200 del origen, 0 respuestas 404, 0 peticiones externas, el arte con URL absoluta y visible, el duelo sin red `d3` → `c5` y el manifiesto 200 (sección 8). Netlify sigue pendiente de crear y conectar el sitio. Publicar exige autorización expresa del PO.

## 11. Portada animada con vídeos diurno y nocturno (`fz-38`)

Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` servido en
`http://localhost:4180/`, el 1 de enero de 2027. Recursos servidos: diurnos
`portada-dia-v1.webm` y `.mp4` (póster y respaldo `portada-dia.webp`) y nocturnos
`portada-noche-v2.webm` y `.mp4` (póster y respaldo `portada-noche.webp`), copia byte a byte
de los originales de `docs/art/originals/lote-10/`; la entrega nocturna v1 se descartó por un
defecto. Metadatos comprobados: 1600 × 900 px, 12 s, 24 fps, sin audio, en los cuatro
vídeos; WebM VP9 y MP4 H.264 (`avc1`, 288 muestras de 512 ticks a 24 fps).

- **Tema oscuro**: el elemento `<video>` existe con `autoplay`, `muted`, `loop`, `playsinline`,
  `preload="none"`, sin `controls`, póster `./art/escenas/portada-noche.webp` y `<source>` WebM
  antes que MP4. Reproduce sin interacción (`paused: false`, `currentTime` avanza), con
  `videoWidth` 1600 y `videoHeight` 900, `duration` 12, `readyState` 4 y sin error; fuente
  `portada-noche-v2.webm`.
- **Tema claro**: muestra `portada-dia-v1.webm` con póster `./art/escenas/portada-dia.webp`,
  también con `autoplay`, `muted`, `loop`, `playsinline`, `preload="none"` y sin controles;
  reproduce, 1600 × 900, 12 s y sin error. Solo se solicitó el WebM del tema activo.
- **Cambio de tema**: alternar claro, oscuro y claro cambia el `<video>` y su póster entre
  `portada-dia-v1.webm`/`portada-dia.webp` y `portada-noche-v2.webm`/`portada-noche.webp`, y
  reproduce en ambos. La verificación detectó y corrigió un fallo previo: sin remontar el
  componente, el `<source>` no se recargaba al cambiar de tema (sección 7).
- **Encuadre y capas**: el rectángulo del vídeo coincide exactamente con `.escena-inicio`
  (1440 × 748,8 px a 1440 px de ancho), `object-fit: cover`, `object-position: 50% 32%`,
  máscara al 76 %, `z-index: -1`, `pointer-events: none` y opacidad 1 tras `playing`. El velo
  `::after` y la cabecera y navegación permanecen intactos.
- **Bucle continuo**: con `currentTime = duration - 0,3` el tiempo vuelve a 0,89 s tras
  900 ms en diurno y nocturno, sin `ended` y sin pausa.
- **`prefers-reduced-motion: reduce`**: no se monta el elemento `<video>` y queda la
  ilustración estática del tema; al retirar la preferencia vuelve a reproducir.
- **Preferencia de Configuración**: el interruptor «Animación de la portada» (`role="switch"`,
  `name="animacion-fondo"`) responde al clic en la etiqueta y a la barra espaciadora, persiste
  en `firenze.preferencias` (`animacionFondo: false`) y tras recargar mantiene el fondo
  estático; al reactivarlo vuelve el vídeo.
- **Navegación y pestaña oculta**: al abandonar Inicio el elemento `<video>` desaparece y al
  volver se monta y reproduce. Con `visibilitychange` y `document.hidden` simulado el vídeo se
  pausa y deja de avanzar; al volver a visible se reanuda.
- **Escritorio y móvil**: capturas de escritorio en claro y oscuro y de móvil (390 × 844) en
  oscuro, inspeccionadas visualmente; composición, textos y botones conservados. En móvil el
  vídeo ocupa 390 × 220 px (`height: clamp(220px, 46vw, 380px)`), `object-position: 50% 28%`,
  máscara al 64 %, reproduce y no hay desbordamiento horizontal (`scrollWidth` 390).
- **PWA y offline**: el service worker está `activated` y controla la página; la caché
  `firenze-*` tiene 136 entradas con `art/escenas/portada-dia-v1.webm` y
  `art/escenas/portada-noche-v2.webm` y sin MP4. Tras recargar sin red, en tema claro se
  reproduce `portada-dia-v1.webm` y en oscuro `portada-noche-v2.webm`, ambos desde la caché
  (`currentTime` avanzando, `readyState` 4, sin error). En la carga inicial el WebM empieza a
  pedirse después de `load` (`domContentLoaded` 106 ms, `load` 196 ms, inicio del WebM 203 ms),
  sin bloquear el inicio.
- **Subruta**: `npx vite build --base=/firenze/` compila correctamente y sobre
  `http://localhost:4181/firenze/` el vídeo nocturno se sirve en
  `/firenze/art/escenas/portada-noche-v2.webm` con el service worker en `/firenze/sw.js`.
- **Pruebas y consola**: 236 pruebas en Node 26 y en Node 22.24.0; 0 errores y 0 avisos de
  consola. Sin MP4 en las peticiones de Chromium.
- **Aceptación**: Alfredo revisó visualmente la portada animada diurna y nocturna y la aceptó
  el 1 de enero de 2027 («revisado visualmente y todo ok»).
- **No verificado**: reproducción de los MP4 alternativos en un navegador sin WebM
  (Safari/iOS); instalación real de la PWA y dispositivo físico.

## 12. Edición de escritorio para Windows (`fz-39`)

Compilación cruzada desde la raíz en WSL el 1 de enero de 2027 con Node v26.13.1, npm 11.20.0,
Go 1.27.3 y Python 3.14.4. No se ha ejecutado el binario desde Linux.

- **Puerta web.** `npm run typecheck` correcto; `npm test` 236 pruebas y 0 fallos;
  `npx --no-install vite build --base=/firenze/` correcto (built in 2.02s); `npm run build`
  correcto (built in 1.82s).
- **Compilación de escritorio.** `bash desktop/build.sh` validó el build de escritorio («Validación
  OK: 141 ficheros, 3 assets, 137 públicos; entrada=index-CgXBJ3hZ.js,
  css=assets/index-C0HWObiX.css,fonts/fuentes.css, worker=ia.worker-HJVB6nqd.js, fuentes=3»),
  el icono (144 168 bytes, tamaños 16, 24, 32, 48, 64, 128 y 256) y el manifiesto de DPI por
  monitor, y generó `desktop/bin/Firenze.exe` (44 721 152 bytes).
  `file desktop/bin/Firenze.exe` informa de PE32+ executable for MS Windows 10.00 (GUI), x86-64,
  17 sections.
- **Pruebas y estática de Go.** `(cd desktop && GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go vet
  .)` sin salida; `(cd desktop && go test profile.go profile_test.go sizing.go sizing_test.go)`
  `ok command-line-arguments 0.003s`; `(cd desktop && go mod verify)` `all modules verified`.
- **Ignorados por Git.** `desktop/dist/index.html` (`dist/` ya existente), `desktop/bin/Firenze.exe`
  (`/desktop/bin/`), `desktop/*.syso` y `desktop/assets/windows/firenze.ico`.
- **Componentes del contenedor.** `desktop/main.go` con `appName` Firenze, ventana «Firenze · El
  arte de la estrategia», color de fondo oscuro `0x16,0x11,0x0e`, ventana maximizada centrada,
  diálogo de error y registro; `desktop/profile.go` y `desktop/sizing.go` con sus pruebas;
  `desktop/make-icon.py` (deriva el ICO del PNG con libcairo); `desktop/verify-dist.mjs` (valida
  título, punto de montaje, referencias `./` y `/`, entrada `index-*.js` y CSS, Worker
  `ia.worker-*.js`, fuentes locales, copia exacta de `public` sin service worker en los JS de
  assets); `desktop/assets/windows/winres.json` y `wails.exe.manifest`; `desktop/build.sh` y el
  script npm `build:desktop` en `package.json`. El detalle está en [`desktop.md`](desktop.md).
- **Aceptación del PO.** Alfredo comunicó el 1 de enero de 2027 que ejecutó y comprobó
  visualmente el escritorio con resultado correcto («ya lo he ejecutado y comprobado
  visualmente, todo correcto»). Es comprobación manual del PO, sin detalles de versión de
  Windows, WebView2, resolución ni DPI.
- **No verificado.** El `.exe` no se ha ejecutado desde Linux; la comprobación planificada en
  Chromium headless de `desktop/dist` servido en raíz no se ejecutó; no se registraron versión de
  Windows 11 ni de WebView2.

## 13. Refactor de límites internos (`fz-40`)

El refactor reagrupa `src/web/` en `app/`, `duelo/`, `academia/`, `progreso/`, `comun/` y
`contenido/`, separa la sesión de duelo, los desbloqueos y la preparación de partida, y añade
el control estático con Biome. Su contrato de capas está en [`architecture.md`](architecture.md).

Comprobaciones ejecutadas por el orquestador desde la raíz:

| Comprobación | Resultado observado |
|---|---|
| `npm run lint` | Salida 0, sin errores; avisos e informaciones no bloqueantes registrados en `fz-40`. |
| `npm run typecheck` | Salida 0, sin errores. |
| `npm test` | Salida 0, sin fallos; incluye cancelación al deshacer, sugerencia tardía, fallo de guardado y rival sin respuesta. |
| `npm run build` | Salida 0; build estático con base relativa. |
| `npm run build:desktop` | Salida 0. |
| `node desktop/verify-dist.mjs desktop/dist public` | Salida 0; entrada, CSS, Worker, fuentes y copia de recursos válidos. |

El verificador independiente contrasta la sesión y los desbloqueos con la implementación
anterior: no encuentra regresiones de lógica, orden relativo de watchers, cancelación,
persistencia ni cierre idempotente. Las pruebas adicionales cubren los huecos críticos
detectados. El desmontaje de `App.vue` se contrasta estáticamente, no mediante una prueba
automatizada de montaje y desmontaje.

La comparación SSR de la preparación conserva estructura, atributos y textos para las
combinaciones ensayadas, normalizando comentarios, atributos de scope y espacios de formato
en párrafos. Las reglas CSS compiladas conservan selectores y declaraciones, normalizando
espacios sintácticos. El formato de Biome cambia delimitadores y saltos, no las reglas de
Reversi; los módulos originales de motor e IA coinciden con la línea base formateada.

Humo autorizado de Chromium headless sobre el servidor de desarrollo local: Configuración
en 1280 px claro y 390 px oscuro, sin imágenes rotas ni desbordamiento horizontal; el tema
oscuro queda guardado. El foco del tablero comienza en `a1` y `ArrowRight` lo lleva a `b1`;
`d3` recibe respuesta `c5` y vuelve «Tu turno». El snapshot posterior a la jugada acredita
esa respuesta; una espera adicional falla por omitir «ficha» en su selector ARIA, no por
falta de respuesta. La consola no registra errores. Las capturas
`.playwright-cli/fz40-config-desktop.png` y `.playwright-cli/fz40-config-mobile-dark.png`
se inspeccionan como imágenes; los artefactos son locales e ignorados.

La comprobación es un humo, no un recorrido completo: no repite offline ni instalación PWA,
otros navegadores, lector de pantalla o auditoría de accesibilidad y contraste. El build de
escritorio se valida estáticamente; no se regenera ni ejecuta el portable Windows en esta
comprobación. La incorporación del paso lint se comprueba en el workflow local, sin ejecutar
un despliegue remoto.

### Corrección de avisos (`fz-41`)

El criterio de lint exige cero errores y cero avisos sin desactivar reglas, añadir
supresiones ni excluir archivos. La ejecución de `npm run lint` y el informe JSON de
`biome check . --reporter=json` cumplen ese criterio. Las cuatro informaciones iniciales
(la concatenación en `public/sw.js` y los nombres de componente inferidos de
`AcademiaContenido.vue`, `TableroDuelo.vue` y `LeccionDuelo.vue`) se resolvieron después:
la concatenación pasó a template literal y los componentes se renombraron; además se
retiró la lección del duelo y su botón (`fz-43`).

El agente implementador ejecuta también `npm run typecheck`, `npm test`,
`npm run build` y `npm run build:desktop`, con salida 0. La corrección elimina código
sin uso y ajusta la cascada CSS, incluidos los selectores de movimiento reducido.
El verificador independiente contrasta los consumidores, la especificidad y el orden
de carga de los estilos, y no detecta regresiones. El contraste de movimiento reducido
es estático: cubre los estilos globales y los bloques scoped de los componentes.
Estas ejecuciones no incluyen una comprobación nueva en navegador ni Windows real.

## 14. Auditoría integral y retirada de la lección del duelo (`fz-42`, `fz-43`)

Comprobaciones ejecutadas el 2 de enero de 2027 desde la raíz con Node v26.13.1 y npm 11.20.0
tras corregir los hallazgos de la auditoría integral y retirar del duelo el botón «Encerrar y
voltear fichas» y la vista de lección:

- `npm run lint` → `Checked 152 files in 111ms. No fixes applied.`; salida 0, sin errores ni
  informaciones.
- `npm run typecheck` → `vue-tsc --noEmit` sin salida ni errores; salida 0.
- `npm test` → 255 pruebas, 255 pass, 0 fail; salida 0.
- `npm run build` → salida 0; `dist/index.html` 0.96 kB, `dist/assets/ia.worker-CW2RgdQ7.js`
  6.99 kB, `dist/assets/index-Dk5tnj1u.css` 196.92 kB, `dist/assets/index-drNYHdTl.js` 260.36 kB.
- `npm run build:desktop` → salida 0; `desktop/dist/index.html`, CSS y JS equivalentes con
  `index-DidFLmnL.js` 260.22 kB.
- `node desktop/verify-dist.mjs desktop/dist public` → `Validación OK: 140 ficheros, 3 assets,
  136 públicos; entrada=index-DidFLmnL.js, css=assets/index-Dk5tnj1u.css,fonts/fuentes.css,
  worker=ia.worker-CW2RgdQ7.js, fuentes=3`; salida 0.
- `bash desktop/build.sh` → `Validación OK: 140 ficheros, 3 assets, 136 públicos`; `Recursos
  nativos validados: icono 144168 bytes ([16, 24, 32, 48, 64, 128, 256]), manifiesto DPI por
  monitor`; `Generado /home/alfredo/PROJECTS/art-strategy/firenze/desktop/bin/Firenze.exe
  (44700672 bytes)`; salida 0.
- `npm run ia:benchmark` → salida 0; las 20 combinaciones de posición y nivel devuelven jugada
  legal dentro de presupuesto (máximo observado 236,3 ms en `medio`/`experto`).
- `node tools/art-catalog/build.mjs` → salida 0; `Overfull: 0; Underfull: 35`; `Catálogo PDF
  regenerado (0 miniaturas regeneradas, 128 reutilizadas).` Reejecución: `Sin cambios en el
  catálogo: 127 recursos, 0 miniaturas regeneradas, 128 reutilizadas; PDF al día.`

Cambios verificados: `useSesionDuelo.ts` (serie abierta entre rondas, persistencia inmediata de
ayudas, bloqueo de guardado entre pestañas); `trampaFoco.ts` y `sincronizacionPestanas.ts`
(extraídos de los cuatro diálogos); `public/sw.js` (poda en `install`, rangos 206 y template
literal); retirada de código muerto (`duel.ts`, `rival.ts`, `saveDuel`, `browserStorage`,
`borrarInstantanea`, `cargarApariencia`, `guardarApariencia`) y de `esObjeto` duplicado;
renombrado de componentes multipalabra (`AcademiaContenido.vue`, `TableroDuelo.vue`); retirada
de `LeccionDuelo.vue`, del botón del duelo, de sus estilos de lección y del icono sin consumidor
`icono-como-jugar.webp`; actualización de las pruebas y del inventario de arte.

No verificado en esta sección: ejecución real en navegador/WebView2, sincronización entre dos
pestañas reales ni reproducción de los WebM en navegador real.

## 15. Fuentes y referencias

- Producto y requisitos: [`PRD.md`](PRD.md).
- Arquitectura interna: [`architecture.md`](architecture.md).
- Evidencia de aceptación: [`aceptacion.md`](aceptacion.md).
- Reglas: [`rules.md`](rules.md) y aceptación de la PoC: [`poc-acceptance.md`](poc-acceptance.md).
- Diseño visual: [`DESIGN.md`](DESIGN.md).
- Inventario de arte y catálogo: [`art-inventory.md`](art-inventory.md) y
  `tools/art-catalog/AGENTS.md`.
