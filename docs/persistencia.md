# Persistencia local de Firenze

La capa `src/persistencia/` guarda el estado local del juego en un almacén
síncrono propio del navegador sin depender de Vue, del DOM ni de la red. El
adaptador de `localStorage` se conecta desde la interfaz; esta capa solo conoce
el puerto `Almacen`.

## Puerto `Almacen`

`src/persistencia/almacen.ts` exporta `Almacen` y `crearAlmacenMemoria()`.

- `obtener(clave)`: devuelve el texto guardado o `null` si no existe.
- `poner(clave, valor)`: guarda un texto y devuelve si la operación tuvo éxito.
- `quitar(clave)`: elimina una clave y devuelve si se eliminó.
- `claves()`: devuelve la lista de claves presentes.

`crearAlmacenMemoria()` ofrece una implementación aislada en memoria para
pruebas. La capa no usa `window` ni `localStorage`, no añade dependencias y
trata los fallos del almacén como condiciones recuperables: la partida sigue
siendo jugable aunque no se pueda leer o escribir.

## Claves y registros versionados

`src/persistencia/registro.ts` define:

- `VERSION_ESQUEMA = 1`.
- `CLAVES`:
  - `preferencias`: `firenze.preferencias`.
  - `instantanea`: `firenze.instantanea`.
  - `historial`: `firenze.historial`.
  - `logros`: `firenze.logros`.

Cada registro se serializa como:

```json
{ "version": 1, "datos": {} }
```

`guardarRegistro(almacen, clave, datos, version?)` escribe el envoltorio y
devuelve `true` si la escritura se completó; nunca lanza. `cargarRegistro`
valida el envoltorio y devuelve uno de estos estados:

| Estado | Significado | Efecto sobre la clave |
| --- | --- | --- |
| `valida` | Versión admitida y datos válidos | Ninguno; solo lectura |
| `ausente` | No hay valor en la clave | Ninguno |
| `corrupta` | JSON inválido, envoltorio inválido o datos rechazados por el validador | Se elimina únicamente esa clave |
| `incompatible` | Versión distinta de `VERSION_ESQUEMA` | Se conserva sin sobrescribir |
| `no-disponible` | El almacén lanza al leer | Ninguno |

La carga nunca escribe datos nuevos. Solo descarta la propia clave corrupta,
sin tocar las demás claves del almacén ni datos ajenos a Firenze.

## Preferencias

`src/persistencia/preferencias.ts` define `Preferencias`, `Apariencia`,
`AyudasPreferencias`, `PREFERENCIAS_POR_DEFECTO`, `esPreferencias`,
`cargarPreferencias` y `guardarPreferencias`.

Campos:

- `apariencia`: `''` (automática), `claro` u `oscuro`.
- `sonido`: booleano.
- `nivel`: `NivelIa` del catálogo de `src/ia/niveles.ts`.
- `modo`: `ModoJuego` del dominio.
- `color`: `ColorElegido` del dominio.
- `ayudas`: `{ sugerencias: boolean; avisos: boolean }`.
- `personaje`: texto no vacío.

Valores por defecto: apariencia automática, sonido activo, nivel `normal`,
modo `clasica`, color `negras`, sugerencias y avisos activos y personaje
`PERSONAJE_PREDETERMINADO`.

`esPreferencias` comprueba forma y vocabulario con los guardas del dominio y del
catálogo de niveles. `cargarPreferencias` devuelve las preferencias guardadas o
las de por defecto ante cualquier fallo, sin escribir datos nuevos.
`guardarPreferencias` valida antes de escribir y devuelve `false` si el valor no
es válido o no se pudo guardar.

## Instantánea de partida

`src/persistencia/instantanea.ts` guarda una representación compacta bajo
`firenze.instantanea` con envoltorio de versión 1. `InstantaneaGuardada`
contiene:

- Configuración: `id`, `modo`, `nivel`, `colorElegido`, `colorHumano` y
  `personaje`.
- `historial`: lista de casillas jugadas (`Square`), sin repetir tableros
  intermedios.
- `ayudas`: contadores `sugerencias`, `avisos` y `deshaceres`.
- `posicionBase` (opcional): `{ board, turn }`, presente cuando la partida no
  partió de la posición inicial o cuando procede de la migración de la PoC.
- `origen` (opcional): `'poc'` en partidas migradas desde el guardado antiguo.

El tablero y el turno actuales no se guardan: se reconstruyen de forma
determinista aplicando cada casilla del historial con `applyMove` desde
`posicionBase` o desde `initialPosition()`. La partida de dominio no conserva
si el color se eligió como `aleatorio`, por lo que `colorElegido` se deriva del
color humano ya resuelto.

Exportaciones:

- `crearInstantanea(partida)`: construye el objeto compacto.
- `guardarInstantanea(almacen, partida)`: valida y escribe; `false` si no se
  pudo guardar.
- `cargarInstantanea(almacen)`: devuelve `restaurada` con la `Partida`,
  `ausente`, `invalida`, `incompatible` (con su versión) o `no-disponible`.
- `borrarInstantanea(almacen)`: elimina solo `firenze.instantanea`.

Al cargar se validan forma, configuración, ayudas, coherencia entre
`colorElegido` y `colorHumano`, posición base y cada jugada del historial
mediante el motor. Un historial con una jugada ilegal o con jugadas posteriores
al final se rechaza como `invalida`. Si el registro es inválido o corrupto se
elimina solo esa clave mediante `cargarRegistro`; una versión no admitida se
conserva intacta y una carga correcta no escribe nada. Un almacén no disponible
se informa sin bloquear el juego.

## Migración del guardado de la PoC

`src/persistencia/legado.ts` exporta `migrarLegado(almacen)` con estados
`migrada`, `ya-existe-nueva`, `sin-legado`, `legado-invalido`,
`legado-incompatible` y `no-disponible`.

El guardado antiguo es la clave `firenze:duel` con formato v1
`{ version: 1, board: 64 celdas, turn: 'black' | 'white' }`. La migración
reutiliza la validación de `src/duelo/save.ts`: 64 celdas válidas, casillas de
apertura no vacías en `e4`, `d5`, `d4` y `e5`, turno válido, `createPosition`
y, si la partida no ha terminado, turno negro con al menos una jugada legal.

Protocolo:

1. Si existe cualquier valor en `firenze.instantanea`, no se escribe nada y se
   devuelve `ya-existe-nueva`. Esto incluye una instantánea válida, una
   corrupta o una de versión no admitida: nunca se sobrescribe una partida
   nueva.
2. Si `firenze:duel` no existe, se devuelve `sin-legado`.
3. Si el legado es inválido, se devuelve `legado-invalido` sin escribir ni
   borrar.
4. Si su versión no se admite, se devuelve `legado-incompatible` sin escribir
   ni borrar.
5. Si es válido y no hay instantánea nueva, se escribe `firenze.instantanea`
   con versión 1 y una instantánea de configuración por defecto (`clasica`,
   `normal`, `negras`, `PERSONAJE_PREDETERMINADO`), `historial: []`,
   `posicionBase` igual a la posición del legado, `origen: 'poc'` y ayudas a
   cero. El guardado original `firenze:duel` no se modifica ni se elimina.

La migración es no destructiva, validada e idempotente: repetirla devuelve
`ya-existe-nueva` sin volver a escribir y deja el mismo estado.

## Privacidad

Todos los datos previstos viven en el dispositivo de la persona. No hay
cuentas, red, cookies, telemetría ni modelos de lenguaje. La persistencia solo
almacena las claves `firenze.*` indicadas y el guardado de la PoC se conserva
intacto para no perder información.

## Pruebas

Las pruebas están en `src/persistencia/persistencia.test.ts` y usan `node:test`
y `node:assert/strict`, sin navegador. Cubren registro, preferencias,
instantánea y migración del legado, incluidos datos corruptos, versiones no
admitidas, almacén con errores y aislamiento entre claves.

Desde la raíz del proyecto:

```sh
npm test
npm run typecheck
npm run build
```

Comprobación pendiente: el adaptador real de `localStorage` que conecta la
interfaz con el puerto `Almacen` todavía no existe. Su integración y
verificación en navegador quedan pendientes de la fase de interfaz (`fz-14` y
siguientes); esta capa solo está probada con el almacén en memoria.
