# Evidencia de aceptación de Firenze

Evidencia de aceptación de producto de Firenze a 1 de enero de 2027. Contrasta los criterios
del [Estándar de los juegos de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/game-standard.md)
y de [`PRD.md`](PRD.md) §19, más el funcionamiento sin red de la PWA, con el resultado
observado y la tarea del tablero local que lo respalda. El detalle de comandos y resultados
está en [`verificacion.md`](verificacion.md).

## 1. Aceptación de producto

**Registrada el 1 de enero de 2027.** Alfredo aceptó la entrega de producto de Firenze
(`fz-19`) con los resultados y límites expuestos en este documento y en
[`verificacion.md`](verificacion.md). Las aceptaciones visuales de los lotes de arte, la
portada, la Academia, Progreso y Configuración registradas el 1 de enero de 2027 constan en
[`art-inventory.md`](art-inventory.md) §7 y en el tablero; no sustituyen la aceptación de
producto.

## 2. Evidencia por criterio

| Criterio | Resultado observado | Tarea del tablero y fuente | Límites |
|---|---|---|---|
| **Autonomía** (PRD §19.1) | El duelo se completa en la compilación estática sin cuenta, servidor de juego, portal ni otro título; tras la primera carga con red funciona sin red, sin peticiones externas | `fz-19`, `fz-22`, `fz-29`, `fz-30`; [`verificacion.md`](verificacion.md) §3 y §5 | Instalación real de la PWA y otros navegadores sin verificar |
| **Reglas y determinismo** (PRD §19.2) | El motor puro aplica los casos de [`rules.md`](rules.md) fuera del navegador; con las mismas entradas el resultado es determinista; las modalidades respetan las reglas de Reversi | `fz-2`, `fz-10`, `fz-12`; suites de motor, duelo, dominio y Academia en `npm test` (225/225) | Lección y Academia validadas con el motor; no se declara conformidad de estrategia ni equilibrio de niveles |
| **Rival artificial** (PRD §19.3) | Todas las jugadas del rival son legales en las posiciones probadas; la respuesta pendiente de una partida sustituida o cancelada se descarta; sin red la máquina respondió `c5` a `d3` | `fz-11`, `fz-22`, `fz-30`; [`ia.md`](ia.md), [`verificacion.md`](verificacion.md) §3 y §7 | El piloto y los perfiles no demuestran superioridad entre niveles; otros navegadores sin verificar |
| **Persistencia** (PRD §19.4) | Claves propias `firenze.*` versionadas; reanudar conserva estado y turno; un dato inválido se descarta de forma aislada; una versión no admitida se conserva; la migración de `firenze:duel` es no destructiva, validada e idempotente; cerrar dos veces una partida no duplica historial ni logros | `fz-5`, `fz-12`, `fz-22`, `fz-24`; [`persistencia.md`](persistencia.md), [`progresion.md`](progresion.md) | Una única partida en curso por navegador; datos solo en el `localStorage` de ese navegador; perfil persistente real sin verificar |
| **Aprendizaje** (PRD §19.5) | Cada demostración y solución de los ocho tratados se valida con el motor de forma reproducible; los intentos ilegales o insuficientes no alteran el ejercicio; el estado de la Academia es efímero y no escribe en las claves del duelo | `fz-16`, `fz-25`; [`academia.md`](academia.md) | Evaluación circunscrita a la solución canónica de cada tratado; progreso académico no persistido; estado de la Academia sin persistencia |
| **Accesibilidad** (PRD §19.6) | 80 combinaciones de ancho, tema y vista sin desbordamiento; recorridos con teclado y foco visible; diálogos con foco atrapado y devuelto; `prefers-reduced-motion` sin animaciones; parejas día/noche con igual composición; anillo de foco de casilla con contraste 4,55:1 y 10,35:1 | `fz-18`; [`verificacion.md`](verificacion.md) §4 | La medición de contraste AA es parcial: solo 1440 px en claro y oscuro; queda pendiente en el resto de anchos y estados. Sin lector de pantalla ni dispositivo físico; no se declara conformidad WCAG 2.2 AA completa |
| **Identidad y arte** (PRD §19.7) | Identidad FIRENZE propia; parejas día/noche de igual composición; inventario con origen, uso y características; 128 recursos servidos (124 imágenes y 4 vídeos de la portada, día y noche), 128 en uso visual, 0 reservados, 131 originales conservados y 3 recursos sin consumidor; catálogo PDF regenerado; aceptación visual de Alfredo registrada para los lotes 01–09, la portada y la portada animada diurna y nocturna (lote 10) | `fz-13`, `fz-18`, `fz-20`, `fz-27`, `fz-28`, `fz-38`; [`art-inventory.md`](art-inventory.md) | Render en navegador de los lotes fuera del alcance revisado según [`art-inventory.md`](art-inventory.md) §7; catálogo PDF es salida local ignorada por Git |
| **Entrega y verificación** (PRD §19.8) | Pruebas y comandos de verificación registrados en la aceptación: `npm test` 236/236, `npm run typecheck` salida 0 y `npm run build` salida 0; alcance de la sesión en navegador y lo no comprobado registrados | `fz-19`, `fz-29`, `fz-30`, `fz-38`; [`verificacion.md`](verificacion.md) §2 y §8 | En la aceptación histórica no había linter configurado; el estado vigente incorpora Biome 2.6.11 con `npm run lint` (`biome check .`), ejecutado en CI tras `npm ci`, y las reglas de capas de [`architecture.md`](architecture.md). Los resultados de esta tabla se conservan como históricos; comprobaciones no ejecutadas declaradas en [`verificacion.md`](verificacion.md) §9 |
| **PWA offline** (PRD §19.9) | Primera carga con red: service worker `activated`, `controller` verdadero y caché `firenze-*` con 136 entradas (124 imágenes de arte y los WebM `art/escenas/portada-dia-v1.webm` y `art/escenas/portada-noche-v2.webm`); recarga sin red correcta; duelo sin red con `d3` y respuesta `c5` (`MOVIMIENTOS 2`, `TU TURNO`); 118 peticiones 200 del origen localhost; 0 respuestas 404; 0 errores de consola; manifiesto `./manifest.webmanifest` 200 con JSON válido; 0 peticiones externas | `fz-19`, `fz-29`, `fz-30`, `fz-38`; [`verificacion.md`](verificacion.md) §3 | La primera carga requiere red; instalación real de la PWA, otros navegadores, dispositivo físico, perfiles persistentes, servidor con cabeceras distintas e invalidación de caché ante un build nuevo sin cambio de arte sin verificar |

## 3. Alcance de las comprobaciones

- Pruebas en Node con `node --test` de motor, rival, duelo, lección, dominio, persistencia,
  progresión, interfaz web y Academia, más `vue-tsc --noEmit` y la compilación de Vite.
- Sesión de Chromium headless con `playwright-cli` 0.1.23 sobre `dist/` para la PWA: carga
  online, caché, recarga offline, duelo sin red, peticiones, consola y manifiesto.
- Sesión de accesibilidad y adaptación de `fz-18` en Chromium headless: anchos, temas, vistas,
  teclado, foco, diálogos, movimiento reducido, parejas día/noche y anillo de foco.
- Sesión funcional de `fz-22` en Chromium sobre servidor local para persistencia, final de
  partida, reinicio y descarte de respuesta obsoleta de la IA.
- Regeneración e inspección del catálogo PDF de arte y comprobación estática del consumo de los
  recursos.

## 4. Límites y comprobaciones no ejecutadas

- La aceptación de producto de Alfredo se registró el 1 de enero de 2027 con estos límites
  vigentes.
- El contraste AA se midió solo parcialmente a 1440 px en claro y oscuro; queda pendiente para
  el resto de anchos y estados, y no se declara conformidad WCAG 2.2 AA completa.
- No se verificaron la instalación real de la PWA en navegador de escritorio o móvil, otros
  navegadores, dispositivo físico, perfiles persistentes, servidor con cabeceras distintas ni
  la invalidación de caché en navegador ante un build nuevo sin cambio de arte.
- No se ejecutó auditoría con lector de pantalla. Las comprobaciones de anchos y tema son
  emulación en Chromium headless.
- El render en navegador de los lotes de arte fuera del alcance revisado sigue pendiente según
  [`art-inventory.md`](art-inventory.md) §7.
- La portada animada diurna y nocturna (lote 10) fue revisada y aceptada visualmente por
  Alfredo el 1 de enero de 2027 («revisado visualmente y todo ok»).
- La edición de escritorio portable para Windows (`fz-39`) fue ejecutada y comprobada
  visualmente por Alfredo el 1 de enero de 2027 con resultado correcto («ya lo he ejecutado y
  comprobado visualmente, todo correcto»), sin detalles registrados de versión de Windows 11,
  WebView2, resolución ni DPI.
- En la aceptación histórica no había linter configurado; el estado vigente usa `npm run lint`
  con Biome 2.6.11 y CI tras `npm ci`. Los resultados de pruebas y compilación de este
  documento se conservan como históricos; el estado vigente está en
  [`verificacion.md`](verificacion.md).
