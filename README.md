# Firenze

Firenze es un juego de Reversi ambientado en el Renacimiento italiano. Es el primer piloto de [El arte de la estrategia](https://github.com/fred66sp/art-strategy-framework).

- [Reglas de la PoC](docs/rules.md): posición inicial, turnos y casos reproducibles.
- [Estándar de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/game-standard.md): consulta vigente.
- [Tablero local](.tasks-ai/AGENTS.md): la tarea `fz-1` sigue la revisión de las reglas.

El hito `asf-1` del framework es la fuente del alcance y de la aceptación de la PoC. Las tareas y las evidencias del juego se mantienen en Firenze.

## Duelo web (PoC provisional)

Duelo de Reversi 8×8 local, sin cuenta ni servidor de juego. La persona juega negras contra el rival existente; una jugada humana resuelve la respuesta del rival al instante. El motor es la única fuente de legalidad, transición y resultado.

Alcance real: pantalla funcional de PoC con una modalidad y un nivel fijos. Incluye tablero 8×8, marcador, estado, avisos de pase y resultado final, así como «Jugar de nuevo» sin historial. Fuera de alcance: guardado, reanudación, historial persistente, lección y revisión artística en claro y oscuro.

Comandos mínimos:

```bash
npm ci
npm run dev
npm test
npm run typecheck
npm run build
npm run preview
```

`npm run build` genera el sitio estático en `dist/` con rutas relativas, utilizable desde una subruta. `npm test` ejecuta las suites del motor, del rival y de la coordinación del duelo con `node --test`.
