# Academia de Estrategia

Ocho tratados en orden fijo, aprobados por Alfredo (PO) el 1 de enero de 2027.
Los textos editoriales de cada tratado —resumen, conceptos, explicación,
principio, pasos de demostración, enunciado, pista, acierto y conclusión— están
en [`src/academia/contenidos.ts`](../src/academia/contenidos.ts). El estado de la
Academia —tratado abierto, fase, paso de demostración e intentos del
ejercicio— es local y efímero: no se persiste. Cada demostración y cada
ejercicio se validan con el motor según [`rules.md`](rules.md); los intentos
ilegales o insuficientes no alteran la posición del ejercicio.

## Índice de tratados

| Número | Título | Inicial | Foco |
|---|---|---|---|
| I | Encerrar y voltear fichas | E | La regla fundamental: rodear fichas rivales en línea para voltearlas |
| II | Las esquinas y las fichas estables | L | Por qué las esquinas no se voltean y qué fichas son permanentes |
| III | Casillas envenenadas: la X y la C | C | Evitar las casillas que entregan esquinas al rival |
| IV | Movilidad: las opciones del rival | M | Jugar para reducir las jugadas legales del rival y conservar las propias |
| V | La frontera: no exponer fichas | F | Reducir las fichas propias en contacto con casillas vacías |
| VI | Paridad y final de partida | P | Contar casillas vacías y controlar la última jugada de cada región |
| VII | Tempo y pases | T | Forzar el pase del rival y administrar el orden de turno |
| VIII | Apertura y plan de partida | A | Encadenar movilidad, frontera y paridad en un plan |

## Tratado I — Encerrar y voltear fichas

**Inicial**: E

**Contexto**: una jugada legal coloca una ficha propia y encierra en línea una
o más fichas rivales entre la ficha colocada y otra ficha propia en alguna de
las ocho direcciones; todas las fichas encerradas se voltean.

**Principio estratégico**: la regla fundamental del Reversi es encerrar fichas
rivales en línea para voltearlas; sin línea cerrada no hay jugada.

**Demostración**: desde la posición inicial, las negras juegan `d3`, que
encierra y voltea `d4` en dirección vertical.

**Ejercicio**: en la posición actual de la lección, con blancas al turno, las
blancas juegan `e3` y voltean `d4` y `e4` en dos direcciones. Los intentos
ilegales o con menos direcciones no alteran la posición.

## Tratado II — Las esquinas y las fichas estables

**Inicial**: L

**Contexto**: una esquina no puede voltearse porque ninguna línea puede
atravesarla con fichas propias a ambos lados; las fichas que ya no pueden
cambiar de color son permanentes.

**Principio estratégico**: ocupar una esquina y las cadenas del borde que de
ella dependen asegura fichas estables para el final de la partida.

**Demostración**: una posición con una esquina ocupada y una cadena estable en
el borde; el motor muestra que ninguna jugada rival voltea esas fichas.

**Ejercicio**: resolver la posición jugando la casilla que asegura una esquina
o una ficha estable, y comprobar que la ficha permanece estable tras la
respuesta rival.

## Tratado III — Casillas envenenadas: la X y la C

**Inicial**: C

**Contexto**: las casillas adyacentes a una esquina —la X en diagonal y la C en
ortogonal— pueden regalar al rival la esquina que abre el borde.

**Principio estratégico**: evitar las casillas X y C mientras la esquina no
esté controlada o la jugada no sea segura.

**Demostración**: una posición con una esquina libre en la que una jugada en X
o en C permite al rival ocupar la esquina y estabilizar el borde.

**Ejercicio**: elegir la jugada legal que no entrega la esquina al rival y
evitar las casillas envenenadas.

## Tratado IV — Movilidad: las opciones del rival

**Inicial**: M

**Contexto**: las jugadas legales de cada bando son sus opciones; quedarse sin
ninguna obliga a pasar o termina la partida, incluso con casillas vacías.

**Principio estratégico**: jugar para reducir las jugadas legales del rival y
conservar las propias.

**Demostración**: una posición en la que la jugada elegida reduce las jugadas
legales del rival respecto de alternativas que las mantienen o aumentan.

**Ejercicio**: resolver la posición con la jugada legal que deja al rival con
menos jugadas legales sin entregar una esquina.

## Tratado V — La frontera: no exponer fichas

**Inicial**: F

**Contexto**: una ficha fronteriza es una ficha propia en contacto con una
casilla vacía; cuantas más fichas propias en la frontera, más líneas abiertas
para el rival.

**Principio estratégico**: reducir las fichas propias en contacto con casillas
vacías y refugiar las fichas en posiciones interiores o estables.

**Demostración**: una posición en la que una jugada disminuye la frontera propia
y otra la aumenta, con el recuento del motor de las fichas en contacto con
casillas vacías.

**Ejercicio**: resolver la posición con la jugada legal que reduce la frontera
propia sin ceder movilidad ni una esquina.

## Tratado VI — Paridad y final de partida

**Inicial**: P

**Contexto**: en el final, las casillas vacías de una región se juegan en orden
y la última jugada de cada región decide cuántas fichas quedan en ella.

**Principio estratégico**: contar las casillas vacías de cada región y
controlar la última jugada para quedarse con la paridad favorable.

**Demostración**: una posición final con una región de casillas vacías en la que
se muestra quién juega la última casilla según la paridad y el orden de turno.

**Ejercicio**: resolver la posición jugando la casilla legal que asegura la
última jugada de la región y la paridad favorable.

## Tratado VII — Tempo y pases

**Inicial**: T

**Contexto**: si un bando no tiene jugada legal y el otro sí, el primero pasa
automáticamente; no se permite pasar cuando existe una jugada legal.

**Principio estratégico**: forzar el pase del rival y administrar el orden de
turno para encadenar jugadas propias.

**Demostración**: una posición en la que la jugada elegida deja al rival sin
jugadas legales y provoca su pase, de modo que el bando que jugó vuelve a
jugar.

**Ejercicio**: resolver la posición con la jugada legal que fuerza el pase del
rival y conserva la jugada siguiente.

## Tratado VIII — Apertura y plan de partida

**Inicial**: A

**Contexto**: la posición inicial solo admite cuatro jugadas legales para las
negras: `d3`, `c4`, `f5` y `e6`; la apertura observa movilidad, frontera y
equilibrio material. En este tratado, la diferencia de fichas en el marcador se
nombra equilibrio material y no se confunde con la paridad de regiones del
tratado VI, que cuenta casillas vacías y última jugada en el final.

**Principio estratégico**: encadenar movilidad, frontera y paridad en un plan
de partida coherente en cada jugada (el criterio de marcador de este tratado
corresponde al equilibrio material).

**Demostración**: una secuencia de apertura legal en la que cada jugada se
justifica por movilidad, frontera y paridad, con el motor comprobando cada paso.

**Ejercicio**: resolver una posición de apertura con la jugada legal que
mantiene un plan conjunto de movilidad, frontera y paridad.

## Validación con el motor

Las posiciones y secuencias de los ocho tratados están fijadas en
[`src/academia/tratados.ts`](../src/academia/tratados.ts) y verificadas en
[`src/academia/tratados.test.ts`](../src/academia/tratados.test.ts) con
`node:test`: cada semilla y cada jugada de demostración o solución se aplica con
el motor de Reversi desde la posición inicial (sin tableros escritos a mano) y
cada objetivo aprobado —volteos y direcciones, esquina estable, casillas X y C,
movilidad rival, frontera propia, paridad y última jugada, pase forzado y plan de
apertura— se comprueba con datos del propio motor. Los intentos ilegales o
insuficientes no alteran la posición del ejercicio. El tratado I reutiliza la
lección existente (`d3` que voltea `d4`; ejercicio `e3` que voltea `d4` y `e4`
en dos direcciones).

## Evaluación de los ejercicios

[`src/academia/ejercicio.ts`](../src/academia/ejercicio.ts) define
`evaluarEjercicio(tratado, jugada)`, que aplica la jugada con el motor sobre la
posición inicial del ejercicio y devuelve `estado` (`ilegal`, `insuficiente` o
`resuelto`), la `posicion` resultante, los `volteos` y la `jugada`. Solo se
considera resuelta la solución canónica fijada en
[`src/academia/tratados.ts`](../src/academia/tratados.ts) para cada tratado; una
jugada legal distinta se rechaza como `insuficiente` aunque el motor la admita.
Los intentos `ilegal` e `insuficiente` devuelven la posición inicial idéntica;
no se promete validar soluciones alternativas arbitrarias.
