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

- `IdLogro`, `LogroDefinicion` (`id`, `nombre`, `descripcion`, `criterio`) y
  `AvanceLogro` (`actual`, `meta`, `texto`).
- `LOGROS`: catálogo congelado de exactamente ocho tipos compartidos por las
  cinco personalidades. Son cuarenta evaluaciones posibles (8 × 5) con ocho
  tipos de arte reutilizados; no se generan cuarenta recursos gráficos.
- `LogrosPersonaje`: mapa `personaje → lista de ids`.
- `evaluarLogros(personaje, registros)`: evalúa los ocho tipos solo contra las
  partidas reales de esa personalidad.
- `avanceLogro(id, registros)`: calcula el avance real de un tipo a partir de los
  registros de la personalidad, con `actual`, `meta` y un texto breve en
  castellano (por ejemplo «2 de 3 victorias seguidas», «7 de 10 partidas» o
  «Mejor victoria: normal»). Para las de meta 1 indica el estado real de forma
  clara. No inventa cifras.
- `cargarLogros(almacen)` y `guardarLogros(almacen, logros)`: leen y escriben
  `CLAVES.logros` validando ids del catálogo, personajes no vacíos y ausencia de
  duplicados.
- `evaluarYGuardarLogros(almacen, personaje, registros)`: evalúa, une sin
  duplicar con lo guardado, persiste solo si cambia y devuelve `{ logros,
  desbloqueados }`. `desbloqueados` son los ids nuevos de esa evaluación;
  repetirla es idempotente. Si la escritura falla no declara desbloqueos nuevos
  no persistidos.
- `vistaLogros(logros, personaje)`: devuelve las ocho entradas del catálogo con
  `id`, `nombre`, `descripcion` y `conseguido`.

### Nombres y descripciones aprobados (1 de enero de 2027)

El PO aprobó los nombres y descripciones siguientes manteniendo los
identificadores y criterios de `docs/condecoraciones.md`:

| Id | Nombre | Descripción |
| --- | --- | --- |
| `primera_victoria` | Primer lauro | Gana una partida terminada. |
| `racha_tres` | Tres lauros seguidos | Encadena tres victorias consecutivas. |
| `victoria_facil` | Rival domado | Gana en nivel fácil o superior. |
| `victoria_dificil` | Cabeza fría | Gana en nivel difícil o superior. |
| `victoria_experto` | Corona del Magnífico | Gana en nivel experto. |
| `victoria_sin_ayudas` | A pulso | Gana sin sugerencias, avisos ni deshaceres. |
| `diez_partidas` | Veterano del tablero | Termina diez partidas. |
| `serie_ganada` | Serie ganada | Gana una serie al mejor de tres. |

## Integración con la interfaz (`src/web/progreso/progreso.ts`)

`src/web/progreso/progreso.ts` es pura, sin Vue ni DOM, y se prueba en Node. Expone:

- `registrarFinDePartida(almacen, partida, opciones?)`: llama a
  `registrarPartida` y, solo si la partida se registra por primera vez, a
  `evaluarYGuardarLogros` con el historial resultante. Devuelve `estado`
  (`registrada`, `duplicada`, `no-guardada` o `no-terminada`), `registro` y los
  `desbloqueos` nuevos. Repetir el cierre de la misma partida devuelve
  `duplicada` sin duplicar el historial ni los logros y sin volver a presentar
  desbloqueos.
- `registrarInicioPartida(partida, ahoraMs?)` y
  `duracionPartida(inicio, partida, ahoraMs?)`: guardan el instante de inicio en
  memoria al crear, adoptar o reiniciar una partida y al empezar la primera. Una
  partida reanudada desde una instantánea guardada no tiene inicio en sesión y
  registra `duracionMs: 0` para no inventar datos. Una duración negativa se
  acota a cero y un identificador distinto devuelve cero.
- `estadisticasDePersonaje(registros, personaje, hoy?)`: filtra por personalidad
  y delega en `calcularEstadisticas`.
- `filtrarHistorial(registros, filtro)`: filtra por personalidad y, de forma
  opcional, por resultado, ordenando de más reciente a más antigua.
- `paginarHistorial(registros, pagina?, tamano?)` y
  `historialPaginado(registros, filtro, pagina?, tamano?)`: paginan el historial
  y acotan la página al rango válido; sin registros devuelven una página vacía
  (`total: 0`, `registros: []`) para que la interfaz muestre su estado vacío.
  La página de la vista es de `TAMANO_PAGINA_HISTORIAL` = 8 entradas, como en
  Connect IV.
- `evolucionProgreso(registros, personaje, limite?)`: últimas `limite` (12)
  partidas de la personalidad, de la más antigua a la más reciente, con `puntos`
  (0 a 1: 1 victoria, 0,5 empate, 0 derrota), `resultados` y `fechas` para el
  gráfico de evolución.
- `vitrinaLogros(logros, personaje, registros)`: devuelve las ocho
  condecoraciones con su estado persistido y el avance real de la personalidad.
- `formatearPorcentajeVictorias(valor)` y `formatearDuracionMs(ms)`: formato de
  apoyo para la vista; un porcentaje `null` se presenta como «Sin partidas», no
  como «0 %», y la duración se escribe en minutos y segundos (`m:ss`), como en
  Connect IV.

En `src/web/app/App.vue`:

- Al pasar una partida a resultado no nulo se llama una sola vez por
  identificador a `registrarFinDePartida`, con la duración de sesión calculada
  por `duracionPartida`. Si hay desbloqueos nuevos se encolan y refrescan las
  vistas desde el almacén.
- Los desbloqueos se presentan en cola con `src/web/progreso/DialogoDesbloqueo.vue`,
  diálogo modal accesible con `role="dialog"`, nombre y descripción asociados,
  foco inicial, trampa de foco, cierre con `Escape` y botón, y devolución del
  foco al cerrar. Cerrar no escribe datos ni modifica el almacén.
- La vista Progreso es el port de la de Connect IV adaptado a los datos de
  Firenze: cabecera de sección con icono y descripción, estado vacío con acceso a
  jugar cuando la personalidad activa no tiene partidas, fila de indicadores
  (partidas, victorias, porcentaje, mejor racha, racha actual, duración media y
  partidas con ayudas) y rejilla de paneles con Resultados
  (`src/web/progreso/ProgresoDonut.vue`), Evolución (`src/web/progreso/ProgresoLinea.vue`, con los niveles
  Victoria, Empate y Derrota, las fechas de la primera y la última partida y la
  flecha del sentido antiguo → reciente), barras por dificultad y modalidad
  (`src/web/progreso/ProgresoBarras.vue`, con `victorias/total · porcentaje` y escala 0–50–100 %),
  Actividad de 14 días (`src/web/progreso/ProgresoActividad.vue`, con fechas cada tres días),
  Condecoraciones e Historial reciente.
- Las estadísticas y el historial son de la personalidad activa. El selector de
  personalidad de las condecoraciones vive dentro de su panel, con botones
  segmentados, y solo cambia la vitrina que se consulta, como en Connect IV.
- La duración media solo se muestra cuando existen partidas cronometradas y los
  grupos por nivel y modalidad solo incluyen combinaciones presentes.
- El historial es una tabla con columnas de resultado, nivel, modo, fecha,
  duración y movimientos, filtro segmentado por resultado, paginación con estado
  vacío y, en anchos estrechos, filas en flujo con la etiqueta delante de la
  duración y los movimientos.

## Pruebas

Las pruebas viven en `src/progresion/progresion.test.ts` y
`src/web/progreso.test.ts`, y usan `node:test` y `node:assert/strict`, sin
navegador. Las de progresión cubren creación de registros solo con partidas
terminadas, validación de forma, idempotencia de `registrarPartida`,
estadísticas vacías y con datos (porcentajes `null`, rachas, duración media solo
positiva, grupos presentes y actividad de 14 días UTC), los ocho logros con
casos positivos y negativos, aislamiento por personalidad, persistencia,
idempotencia, descarte aislado de datos corruptos y conservación de versiones no
admitidas.

Las de `src/web/progreso.test.ts` cubren el registro único de una partida
terminada, la repetición sin duplicar ni re-desbloquear, el aislamiento entre
personalidades, el desbloqueo nuevo solo la primera vez, la duración cronometrada
frente a la partida reanudada, el almacén que rechaza escrituras, las
estadísticas vacías y con datos, el filtro y la paginación con estado vacío, la
vitrina con estado y avance reales y los nombres aprobados de `LOGROS`.

Desde la raíz del proyecto:

```sh
npm test
npm run typecheck
npm run build
```

`npm test` incluye las cadenas `src/progresion/*.test.ts` y `src/web/*.test.ts`.
