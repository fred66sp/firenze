# Firenze

Firenze es un juego de Reversi ambientado en el Renacimiento italiano. Es el primer piloto de [El arte de la estrategia](https://github.com/fred66sp/art-strategy-framework).

- [Reglas de la PoC](docs/rules.md): posición inicial, turnos y casos reproducibles.
- [Evidencia de aceptación de la PoC](docs/poc-acceptance.md): criterios comprobados y límites de las comprobaciones.
- [Estándar de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/game-standard.md): consulta vigente.
- [Tablero local](.tasks-ai/AGENTS.md): la tarea `fz-1` sigue la revisión de las reglas.
- [Catálogo enlazable para agentes](llms.txt).

El hito `asf-1` del framework es la fuente del alcance y de la aceptación de la PoC. Las tareas y las evidencias del juego se mantienen en Firenze.

## Duelo web (PoC provisional)

Duelo de Reversi 8×8 local, sin cuenta ni servidor de juego. La persona juega negras contra el rival existente; una jugada humana resuelve la respuesta del rival al instante. El motor es la única fuente de legalidad, transición y resultado.

Alcance real: pantalla funcional de PoC con una modalidad y un nivel fijos. Incluye tablero 8×8, marcador, estado, avisos de pase, resultado final, «Jugar de nuevo» y guardado local de una sola partida. Al recargar se recuperan el tablero y el turno para continuar; una partida terminada se puede reabrir sin duplicar su resultado. El formato del único slot es `firenze:duel` en `localStorage`, con JSON versionado `{"version":1,"board":[...],"turn":"black"|"white"}`; el final y el resultado siempre los deriva el motor y no se guarda historial. Solo se escribe tras una jugada humana estable o al pulsar «Jugar de nuevo», nunca al cargar, ante una jugada ilegal ni al reabrir una partida terminada. Datos corruptos o de una versión no admitida se ignoran sin impedir jugar ni tocar otras claves; una versión no admitida no se sobrescribe. Si el navegador niega o agota `localStorage`, se muestra un aviso breve y el duelo sigue jugable sin guardarse.

La lección «Encerrar y voltear fichas» se abre desde el duelo con estado efímero y sin tocar su guardado. Incluye una demostración desde la posición inicial (negras juega `d3` y voltea `d4`) y un ejercicio tras la secuencia legal `d3`, `c5`, `c6` en el que las blancas deben voltear en dos direcciones; los intentos ilegales o insuficientes no alteran la posición del ejercicio. Límites: una única partida local por navegador, sin sincronización remota, historial, clasificación, lecciones adicionales ni revisión artística en claro y oscuro.

La interfaz provisional sigue la preferencia de color del sistema. En claro y en oscuro conserva la misma composición; el acabado artístico definitivo queda fuera de esta prueba.

Comandos mínimos:

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run preview
```

`npm run build` genera el sitio estático en `dist/` con rutas relativas, utilizable desde una subruta. `npm test` ejecuta las suites del motor, del rival, de la coordinación del duelo y de la lección con `node --test`.
