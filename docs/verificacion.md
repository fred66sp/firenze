# Verificación de Firenze

Estado de verificación honesto de Firenze. Fecha de este estado: 1 de enero de 2027.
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
- La puerta vigente está en verde: `npm test` (225 pruebas), `npm run typecheck` y
  `npm run build`.
- Una sesión real de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` verificó la
  carga con service worker, la recarga sin red, un duelo sin red con respuesta de la IA y la
  ausencia de peticiones externas o errores de consola (sección 3).
- La comprobación de accesibilidad y adaptación de `fz-18` se ejecutó en Chromium headless;
  la medición de contraste AA es parcial (sección 4).
- No hay linter configurado: `package.json` no define `npm run lint`. El análisis estático
  aplicable es `npm run typecheck` (`vue-tsc --noEmit`).
- La aceptación de producto de Alfredo se registró el 1 de enero de 2027 (tarea `fz-19`).

## 2. Puerta de verificación

Ejecutada desde la raíz del proyecto el 1 de enero de 2027. Resultados observados:

| Comando | Resultado observado |
|---|---|
| `npm test` | 225 pruebas, 225 pass, 0 fail; salida 0 |
| `npm run typecheck` | `vue-tsc --noEmit` sin errores; salida 0 |
| `npm run build` | compilación correcta con `vue-tsc --noEmit && vite build`; salida 0; genera `dist/` con rutas relativas |

La puerta cubre con `node --test` las suites de motor, rival, duelo, lección, dominio,
persistencia, progresión, interfaz web y Academia. No sustituye la verificación visual, la
medición de contraste sobre el render ni la verificación en otros navegadores.

## 3. Verificación de la PWA en Chromium headless

Sesión ejecutada el 1 de enero de 2027 sobre la compilación estática de `dist/`, con origen
localhost y Chromium headless mediante `playwright-cli` 0.1.23. Resultados observados:

- Primera carga online: service worker en estado `activated` y `controller` verdadero.
- Caché `firenze-*` con 134 entradas: 124 recursos de arte, el manifiesto, `/` e `index.html`,
  4 ficheros de fuentes (`fonts/fuentes.css`, `alegreya-latin.woff2`, `cinzel-latin.woff2` e
  `inconsolata-var.woff2`) y los assets hasheados del build (`index-*.js`, `index-*.css` e
  `ia.worker-*.js`).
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

- 124 recursos servidos en `public/art/`, 124 en uso visual y 0 reservados.
- 127 originales conservados fuera del directorio servido en `docs/art/originals/`.
- 3 recursos sin consumidor: la cartela `cartela-firenze.png` y los iconos retirados
  `icono-candado.png` e `icono-estado-bloqueado.png`, conservados solo como originales.
- El array `ARTE` de `public/sw.js` contiene los 124 recursos servidos y `src/web/pwa.test.ts`
  exige que coincida con `public/art/`.
- El catálogo PDF se regeneró con `node tools/art-catalog/build.mjs`: 34 páginas, 9 522 725
  bytes, `Overfull: 0`, `.tex` idempotente con SHA-256
  `390187705da3228a9641ff7807135184c16fa8da69ee7634edf872aa04b24b34` y páginas 1, 3, 4, 10,
  11, 27, 33 y 34 inspeccionadas.

`docs/art-inventory.md` registra el procedimiento, los originales por lote y los comandos de
comprobación del arte. El catálogo PDF vive en `.explanations/art-catalog/`, que está ignorado
por Git y es reproducible desde la fuente versionada de `tools/art-catalog/`.

## 7. Defectos detectados y corregidos durante la verificación

| Tarea | Defecto observado | Corrección | Resultado observado |
|---|---|---|---|
| `fz-29` | Las URL relativas de arte guardadas en propiedades CSS personalizadas se resolvían contra `/assets/` y devolvían 404 en `/assets/art/` con base relativa | Se resuelven a URL absolutas con `cssUrl` y `baseDocumento` en `src/web/materiales.ts` | Sin respuestas 404 en carga online ni offline; el arte se ve sin red |
| `fz-30` | El chunk del Worker de IA no se precacheaba; sin red la IA quedaba en «Pensando…» y el gestor no trataba el error del Worker | `public/sw.js` descubre también `new URL("<archivo>.js", import.meta.url)`; `src/ia/gestor.ts` trata el error del Worker con respaldo síncrono | El worker de IA está en la caché `firenze-*`; sin red la máquina responde `c5` |

## 8. Comandos ejecutados y resultados observados

| Comando o comprobación | Resultado observado |
|---|---|
| `npm test` | 225 pruebas, 225 pass, 0 fail; salida 0 |
| `npm run typecheck` | sin errores; salida 0 |
| `npm run build` | correcto; salida 0 |
| `node tools/art-catalog/build.mjs` | salida 0; dos pasadas de `pdflatex`; `Overfull: 0`; PDF de 34 páginas y 9 522 725 bytes |
| `sha256sum tools/art-catalog/firenze-asset-catalog.tex` | `390187705da3228a9641ff7807135184c16fa8da69ee7634edf872aa04b24b34`, idéntico en dos ejecuciones |
| `pdfinfo .explanations/art-catalog/firenze-asset-catalog.pdf` | 34 páginas, 9 522 725 bytes, PDF 1.7 |
| `find public/art -type f \| wc -l` | 124 |
| Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` | service worker `activated` y `controller` verdadero; caché `firenze-*` con 134 entradas; recarga offline correcta; duelo sin red `d3` → `c5`; 118 peticiones 200; 0 respuestas 404; 0 errores de consola; manifiesto 200 con JSON válido; 0 peticiones externas |
| Sesión de accesibilidad de `fz-18` en Chromium headless | 80 combinaciones sin desbordamiento; teclado, foco, diálogos, movimiento reducido y parejas día/noche comprobados; contraste de anillo de foco 4,55:1 y 10,35:1; contraste AA parcial solo a 1440 px |
| `npx -y node@22 --test …` y typecheck con Node 22.24.0 | 225 pruebas, 225 pass, 0 fail; typecheck sin errores; salida 0 |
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

## 10. Despliegue

Firenze queda preparada para publicarse como sitio estático en dos destinos independientes, como Connect IV:

- **Netlify** (`https://firenze-reverse.netlify.app/`): `netlify.toml` construye con `npm run build` (base `./`, Node 22) y publica `dist`, con redirección SPA y cabeceras de caché (assets y fuentes inmutables un año; `index.html`, `sw.js` y `manifest.webmanifest` se revalidan en cada carga).
- **GitHub Pages** (`https://fred66sp.github.io/firenze/`): `.github/workflows/pages.yml` construye con Node 22, `npm ci`, `npm run typecheck`, `npm test` y `npx vite build --base=/firenze/`, añade `dist/.nojekyll`, sube `dist` como artefacto de Pages y lo publica con `actions/deploy-pages`. Se dispara con un `push` a `main`, con `pull_request` (que solo comprueba sin desplegar) y con `workflow_dispatch`.

Verificado localmente: ambos builds y la compilación con base `/firenze/` servida en localhost con el service worker dentro de su ámbito, el arte y las fuentes sin 404, el manifiesto válido y el duelo completo sin red tras la primera carga (sección 8).

Publicado y verificado en GitHub Pages: el 1 de enero de 2027, tras autorización expresa de Alfredo, el `push` a `main` ejecutó el workflow en verde (typecheck, 225 pruebas, build con base `/firenze/`, artefacto y despliegue) y la sesión de Chromium headless sobre `https://fred66sp.github.io/firenze/` confirmó el service worker con ámbito `/firenze/`, la caché de 134 entradas, 45 peticiones online y 119 offline todas 200 del origen, 0 respuestas 404, 0 peticiones externas, el arte con URL absoluta y visible, el duelo sin red `d3` → `c5` y el manifiesto 200 (sección 8). Netlify sigue pendiente de crear y conectar el sitio. Publicar exige autorización expresa del PO.

## 11. Fuentes y referencias

- Producto y requisitos: [`PRD.md`](PRD.md).
- Evidencia de aceptación: [`aceptacion.md`](aceptacion.md).
- Reglas: [`rules.md`](rules.md) y aceptación de la PoC: [`poc-acceptance.md`](poc-acceptance.md).
- Diseño visual: [`DESIGN.md`](DESIGN.md).
- Inventario de arte y catálogo: [`art-inventory.md`](art-inventory.md) y
  `tools/art-catalog/AGENTS.md`.
