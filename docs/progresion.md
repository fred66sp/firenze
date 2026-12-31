# Progresión, estadísticas y condecoraciones de Firenze

La capa `src/progresion/` deriva toda la progresión del historial real de
partidas terminadas. Es pura: no depende de Vue, del DOM, de la red ni del reloj
salvo por los parámetros inyectados. Reutiliza el dominio
(`src/dominio/partida.ts` y `src/dominio/serie.ts`), el catálogo de niveles
(`src/ia/niveles.ts`) y la persistencia versionada
(`src/persistencia/registro.ts`).

## Claves y persistencia

- `CLAVES.historial` (`firenze.historial`): lista de `RegistroPartida` bajo el
  envoltorio versionado `{ version: 1, datos: [...] }`.
- `CLAVES.logros` (`firenze.logros`): mapa `LogrosPersonaje` bajo el mismo
  envoltorio versionado.

Se usan `cargarRegistro` y `guardarRegistro`, por lo que:

- Un registro ausente devuelve el valor vacío correspondiente (`[]` o `{}`).
- Un JSON o una forma inválidos descartan solo esa clave, sin tocar las demás.
- Una versión no admitida se conserva sin sobrescribir y se ignora al leer.
- Un almacén que falla no lanza: la carga devuelve el valor vacío y la escritura
  devuelve `false`.
- La carga nunca escribe datos nuevos.

## Historial

`src/progresion/historial.ts` exporta:

- `RegistroPartida`: `id`, `fecha` (ISO UTC), `modo`, `nivel`, `resultado`
  (`victoria`, `derrota` o `empate`), `personaje`, `movimientos`, `ayudas`
  (`sugerencias`, `avisos`, `deshaceres`), `duracionMs`, `fichasNegras`,
  `fichasBlancas` y `resultadoSerie` opcional (`ganada`, `perdida` o `empate`).
- `OpcionesRegistro`: `ahora?: () => Date`, `duracionMs?: number` y
  `resultadoSerie?: ResultadoSerie`.
- `ResultadoRegistroPartida`: variantes `registrada`, `duplicada`,
  `no-terminada` y `no-guardada`.
- `crearRegistro(partida, opciones?)`: devuelve `null` si la partida no ha
  terminado. Si ha terminado deriva resultado, movimientos, ayudas y marcador
  del dominio y del motor; por defecto la fecha es `new Date()` y la duración
  `0`.
- `esRegistroPartida(valor)`: valida forma, tipos, fecha ISO UTC y vocabularios.
- `cargarHistorial(almacen)`: devuelve la lista guardada o una lista vacía.
- `guardarHistorial(almacen, registros)`: valida forma e identificadores únicos y
  escribe; devuelve `false` si no es válido o no se pudo guardar.
- `registrarPartida(almacen, partida, opciones?)`: es idempotente por `id`. Si la
  partida ya está en el historial no añade ni duplica entrada y devuelve
  `duplicada` con la entrada existente. Si no ha terminado devuelve
  `no-terminada`. Si no se puede guardar devuelve `no-guardada`. En otro caso
  añade la entrada al final y devuelve `registrada`.
- `historialDePersonaje(registros, personaje)`: filtra por personalidad sin
  mutar la lista original.

## Estadísticas

`src/progresion/estadisticas.ts` exporta `calcularEstadisticas(registros, hoy?)`,
que no muta la entrada y devuelve un objeto congelado:

- `totales`, `victorias`, `derrotas` y `empates`.
- `porcentajeVictorias`: valor entre 0 y 100, o `null` si no hay partidas (nunca
  un cero engañoso).
- `rachaActual`: victorias consecutivas al final del historial ordenado por
  fecha; una derrota o un empate la corta.
- `mejorRacha`: mayor número de victorias consecutivas del historial.
- `duracionMediaMs` y `partidasConDuracion`: solo cuentan las partidas con
  `duracionMs > 0`; sin ninguna, la media es `null`.
- `partidasConAyudas`: partidas con alguna sugerencia, aviso o deshacer.
- `porNivel` y `porModo`: grupos con `total`, `victorias`, `derrotas` y
  `empates`, solo para las combinaciones presentes en el historial.
- `actividad`: exactamente 14 entradas `{ fecha, total, victorias, derrotas,
  empates }` en formato `YYYY-MM-DD` UTC, ordenadas de la más antigua a la más
  reciente y terminando en el día UTC de `hoy`.

Las rachas y la actividad se calculan en orden cronológico por `fecha`; la
actividad incluye solo fechas dentro de la ventana de 14 días UTC.

## Condecoraciones

`src/progresion/logros.ts` exporta:

- `IdLogro` y `LogroDefinicion` (`id`, `nombre`, `descripcion`, `criterio`).
- `LOGROS`: catálogo congelado de exactamente ocho tipos compartidos por las
  cinco personalidades. Son cuarenta evaluaciones posibles (8 × 5) con ocho
  tipos de arte reutilizados; no se generan cuarenta recursos gráficos.
- `LogrosPersonaje`: mapa `personaje → lista de ids`.
- `evaluarLogros(personaje, registros)`: evalúa los ocho tipos solo contra las
  partidas reales de esa personalidad.
- `cargarLogros(almacen)` y `guardarLogros(almacen, logros)`: leen y escriben
  `CLAVES.logros` validando ids del catálogo, personajes no vacíos y ausencia de
  duplicados.
- `evaluarYGuardarLogros(almacen, personaje, registros)`: evalúa, une sin
  duplicar con lo guardado, persiste solo si cambia y devuelve `{ logros,
  desbloqueados }`. `desbloqueados` son los ids nuevos de esa evaluación;
  repetirla es idempotente.
- `vistaLogros(logros, personaje)`: devuelve las ocho entradas del catálogo con
  `id`, `nombre`, `descripcion` y `conseguido`.

### Propuesta de los ocho tipos (pendiente de validación del PO)

Los nombres, descripciones y criterios siguientes son una propuesta técnica
provisional. Quedan explícitamente pendientes de concretar y validar con el PO,
igualmente que los nombres de las personalidades y los recursos gráficos.

| Id | Nombre propuesto | Criterio objetivo |
| --- | --- | --- |
| `primera_victoria` | Primera victoria | Al menos una victoria en el historial de la personalidad |
| `racha_tres` | Racha de tres | Tres victorias consecutivas ordenadas por fecha |
| `victoria_facil` | Victoria fácil | Victoria en nivel fácil, normal, difícil o experto |
| `victoria_dificil` | Victoria difícil | Victoria en nivel difícil o experto |
| `victoria_experto` | Victoria experta | Victoria en nivel experto |
| `victoria_sin_ayudas` | Sin ayudas | Victoria con sugerencias, avisos y deshaceres a cero |
| `diez_partidas` | Diez partidas | Diez partidas terminadas en el historial de la personalidad |
| `serie_ganada` | Serie ganada | Alguna partida con `resultadoSerie: 'ganada'` |

## Pruebas

Las pruebas viven en `src/progresion/progresion.test.ts` y usan `node:test` y
`node:assert/strict`, sin navegador. Cubren creación de registros solo con
partidas terminadas, validación de forma, idempotencia de `registrarPartida`,
estadísticas vacías y con datos (porcentajes `null`, rachas, duración media solo
positiva, grupos presentes y actividad de 14 días UTC), los ocho logros con
casos positivos y negativos, aislamiento por personalidad, persistencia,
idempotencia, descarte aislado de datos corruptos y conservación de versiones no
admitidas.

Desde la raíz del proyecto:

```sh
npm test
npm run typecheck
npm run build
```

`npm test` incluye la cadena `src/progresion/*.test.ts`.
