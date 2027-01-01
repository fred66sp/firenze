# Firenze

Firenze es un juego de Reversi ambientado en el Renacimiento italiano. Es el primer piloto de [El arte de la estrategia](https://github.com/fred66sp/art-strategy-framework).

- [Producto y requisitos](docs/PRD.md): alcance, requisitos y criterios de aceptación.
- [Diseño visual](docs/DESIGN.md): sistema visual, componentes y arte.
- [Inventario de arte](docs/art-inventory.md): recursos servidos, originales y catálogo PDF.
- [Guía de verificación](docs/verificacion.md): estado honesto, comandos ejecutados y límites.
- [Evidencia de aceptación del producto](docs/aceptacion.md): criterios comprobados y límites de las comprobaciones.
- [Reglas de la PoC](docs/rules.md): posición inicial, turnos y casos reproducibles.
- [Evidencia de aceptación de la PoC](docs/poc-acceptance.md): criterios comprobados y límites de las comprobaciones.
- [Estándar de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/game-standard.md): consulta vigente.
- [Tablero local](.tasks-ai/AGENTS.md): la tarea `fz-1` sigue la revisión de las reglas.
- [Catálogo enlazable para agentes](llms.txt).

El hito `asf-1` del framework es la fuente del alcance y de la aceptación de la PoC. Las tareas y las evidencias del juego se mantienen en Firenze.

## Duelo web local

Duelo de Reversi 8×8 local, sin cuentas ni servidor de juego. En Configuración se prepara la partida: modalidad, color (negras, blancas o aleatorio; no cambia las reglas ni la dificultad), personalidad humana, rival y nivel, ayudas (sugerencias y avisos), sonido y apariencia (automático, claro u oscuro), con un resumen del duelo y el botón «Comenzar el duelo». La persona juega contra el rival asociado al nivel; el motor es la única fuente de legalidad, transición y resultado. Mientras el rival calcula su respuesta se muestra «Pensando…».

Modalidades: **Clásica** (partida única con las reglas de Reversi y el nivel elegido), **Rápida** (partida única pensada para una sesión breve; las reglas no cambian y no añade reglas propias), **Mejor de tres** (serie de hasta tres rondas; dos victorias o dos derrotas la cierran antes del límite; el empate cuenta como ronda jugada y no suma victoria; el resultado puede ser serie ganada, perdida o empatada) y **Entrenamiento** (permite deshacer la última jugada humana y todo lo posterior, incluida la respuesta de la máquina, y contabiliza cada deshacer).

Durante el duelo, la sugerencia propone una jugada legal cuando se pide y el aviso informa de la posición (pase del rival, remontada, final próximo y jugadas legales), según las preferencias. Los avisos de pase, errores y guardado se anuncian en una región viva. La partida terminada muestra su resultado en un diálogo con marcador final, motivo y resultado de serie, y ofrece «Siguiente ronda» o «Jugar de nuevo»; las partidas terminadas alimentan el historial local, las estadísticas de Progreso y las condecoraciones de la personalidad elegida.

El guardado local usa `localStorage` con registros versionados `{"version":1,"datos":...}`: `firenze.instantanea` para la partida y su serie, `firenze.preferencias` para la configuración, `firenze.historial` para las partidas terminadas y `firenze.logros` para las condecoraciones. La instantánea guarda configuración, historial de casillas jugadas, contadores de ayudas, la serie cuando la hay y la posición base solo si no es la inicial; el tablero y el turno se reconstruyen con el motor al cargar. La ronda de una serie se codifica en el id con el sufijo `-rN`; cerrar dos veces la misma partida no duplica el resultado ni avanza la serie dos veces, y una serie abierta entre rondas continúa al recargar. El guardado antiguo `firenze:duel` se migra de forma no destructiva a `firenze.instantanea` sin sobrescribir una partida nueva existente. Datos corruptos o de una versión no admitida se ignoran sin impedir jugar; una versión no admitida se conserva sin sobrescribir. Si el navegador niega o agota `localStorage`, se muestra un aviso breve y el duelo sigue jugable sin guardarse.

La **Academia de Estrategia** reúne ocho tratados en orden fijo; las portadas de los tratados en la portada de Inicio abren el tratado correspondiente y la vista Academia muestra su índice y permite practicar en una partida local. Cada tratado incluye ficha didáctica con capitular ilustrada, principio estratégico, demostración guiada paso a paso y ejercicio interactivo con tablero, pista, comprobar, ver solución y reinicio, además de navegación al tratado anterior y siguiente. El estado de la Academia es efímero y no escribe en las claves del duelo (`firenze.instantanea`, `firenze.preferencias`, `firenze.historial` ni `firenze.logros`). La evaluación del ejercicio solo acepta la solución canónica fijada para cada tratado; los intentos ilegales o insuficientes no alteran la posición del ejercicio. La lección breve «Encerrar y voltear fichas» sigue abriéndose desde el duelo con una demostración desde la posición inicial (negras juega `d3` y voltea `d4`) y un ejercicio tras la secuencia legal `d3`, `c5`, `c6` en el que las blancas deben voltear en dos direcciones.

## Funcionamiento sin red

El sitio estático de `dist/` es una PWA con manifiesto (`public/manifest.webmanifest`) y service worker (`public/sw.js`). Tras la primera carga con red, el service worker se activa y precarga en una caché `firenze-*` el documento, el manifiesto, las fuentes locales con sus licencias OFL, el arte servido y los assets hasheados del build, incluido el Worker de la IA. A partir de esa precarga, la recarga y el duelo completo funcionan sin red; si el Worker de la IA falla, el gestor usa el respaldo síncrono. La **primera carga requiere red**: sin conexión antes de completar la precarga no hay aplicación que servir. Las navegaciones se piden primero a la red y caen al índice cacheado sin red; los assets con hash se sirven desde la caché.

Límites reales: una única partida en curso guardada por navegador (sin partidas simultáneas ni perfiles separados), datos solo en el `localStorage` de ese navegador, sin servidor de juego, cuentas, sincronización remota ni clasificación en línea, evaluación de ejercicios circunscrita a la solución canónica fijada para cada tratado y estado de la Academia sin persistencia, deshacer solo en entrenamiento y modalidad Rápida sin reglas propias. El uso sin red exige una primera carga con red. La interfaz respeta la apariencia elegida (automático, claro u oscuro) y ambos temas mantienen la misma composición. La verificación en navegador de la Academia está registrada en la tarea `fz-16` del tablero local y la interfaz fue revisada y aceptada visualmente por Alfredo el 1 de enero de 2027 («revisado y ok»). La aceptación de producto de Alfredo (tarea `fz-19`) se registró el 1 de enero de 2027. La comprobación en navegador headless no sustituye la revisión visual ni una auditoría de accesibilidad global; la medición de contraste AA es parcial (solo 1440 px en claro y oscuro) y quedan sin verificar la instalación real de la PWA, otros navegadores, dispositivo físico, perfiles persistentes, servidor con cabeceras distintas y la invalidación de la caché ante un build nuevo sin cambio de arte. No hay linter configurado: el análisis estático aplicable es `npm run typecheck` (`vue-tsc --noEmit`). El detalle está en [docs/verificacion.md](docs/verificacion.md) y [docs/aceptacion.md](docs/aceptacion.md).

Comandos mínimos:

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run preview
```

`npm run build` genera el sitio estático en `dist/` con rutas relativas, utilizable desde una subruta. `npm test` ejecuta las suites del motor, del rival, del dominio, de la persistencia, de la progresión, de la coordinación del duelo, de las ayudas, de la interfaz web y la PWA, de la Academia y de la lección con `node --test`.
