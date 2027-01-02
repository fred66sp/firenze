# PRD — FIRENZE — El arte de la estrategia

Documento de producto de Firenze, juego de Reversi 8×8 ambientado en la
Florencia del siglo XV y en el Renacimiento italiano. Distingue lo acordado
con Alfredo el 31 de diciembre de 2026, lo heredado de la prueba de concepto
(PoC) y lo que queda pendiente de concretar con el propietario de producto
(PO) antes de implementar o solicitar arte.

## 1. Metadatos

| Campo | Valor |
|---|---|
| Nombre | FIRENZE — El arte de la estrategia |
| Descripción | Reversi 8×8 local contra la máquina en la Florencia renacentista, sin cuentas, servidor de juego ni recursos externos en ejecución |
| Colección | El arte de la estrategia |
| Lema | El arte de cambiar el destino |
| Versión del documento | 0.2 |
| Estado | Documento de definición de producto; recoge acuerdos y señala de forma explícita lo pendiente de concretar con el PO |
| Fecha | 1 de enero de 2027 |
| Idioma | Español (castellano), idioma único de la interfaz |
| Fuentes normativas | [`rules.md`](rules.md) para las reglas; [`poc-acceptance.md`](poc-acceptance.md) para la aceptación de la PoC; Estándar de los juegos de la colección para las garantías y evidencias |
| Dirección visual | [`DESIGN.md`](DESIGN.md) y el boceto aprobado `docs/Firenze_ Reversi en la Florencia renacentista.png` |

## 2. Visión, problema y propuesta de valor

**Visión.** Un Reversi de un solo jugador contra la máquina, jugable en el
navegador sin registro, sin servidor de juego y sin dependencias externas, con
reglas claras, un rival de cinco niveles, progreso guardado solo en el propio
dispositivo y una identidad propia inspirada en la pintura y los materiales del
Renacimiento italiano.

**Problema.** Las versiones web de Reversi suelen mezclar publicidad, cuentas,
servidores y rivales opacos, o carecen de niveles diferenciados, de ayudas para
aprender y de un registro fiable de lo jugado. Quien quiere una partida breve o
practicar táctica no dispone de una experiencia local, predecible y privada, y
tampoco de una forma amena de entender por qué una jugada es buena.

**Propuesta de valor.**

- Reversi 8×8 completo con las reglas publicadas en [`rules.md`](rules.md),
  aplicadas por un motor puro, probado fuera del navegador y única fuente de
  legalidad, transición y resultado.
- Cuatro modalidades: clásica, rápida, mejor de tres y entrenamiento con
  deshacer.
- Cinco niveles de rival artificial local, con comportamiento observable
  distinto y coste acotado por tiempo y nodos; el nivel máximo no se declara
  invencible.
- Ayudas de sugerencia, aviso y deshacer que informan sin alterar la posición
  cuando solo se consultan, con contadores reales.
- Progreso derivado exclusivamente de partidas reales terminadas: historial,
  estadísticas, rachas y condecoraciones.
- Academia de Estrategia con ocho tratados breves, demostración guiada y
  ejercicio interactivo validado por el motor.
- Cinco personalidades humanas y cinco adversarios cuya identidad acompaña al
  juego sin alterar reglas ni dificultad.
- Privacidad por diseño: sin cuentas, sin red, sin cookies, sin telemetría y
  sin modelos de lenguaje; todo lo persistido vive en el almacén local del
  dispositivo.
- Identidad FIRENZE con dos temas equivalentes —claro y oscuro—, arte local
  propio y tipografía servida localmente.

## 3. Alcance y no-objetivos

### 3.1 En alcance

- Motor de Reversi 8×8 y contrato de reglas documentado en [`rules.md`](rules.md).
- Rival artificial de cinco niveles, local y acotado.
- Dominio de partida, cuatro modalidades, ayudas y serie al mejor de tres.
- Persistencia local versionada de preferencias, instantánea, historial y
  logros, con migración no destructiva desde el guardado de la PoC.
- Progresión, estadísticas y condecoraciones derivadas del historial real.
- Academia de Estrategia de ocho tratados.
- Catálogo de cinco personalidades humanas y cinco adversarios, con ficha
  narrativa accesible.
- Vistas Inicio, Jugar, Academia, Progreso y Configuración como secciones independientes.
- Sistema de diseño y arte local, con inventario en [`DESIGN.md`](DESIGN.md).
- Accesibilidad WCAG 2.2 AA, idioma castellano único y sonido sintetizado
  opcional.
- PWA instalable con funcionamiento sin red tras la primera carga con red.

### 3.2 No-objetivos

- Juego en línea, multijugador remoto, salas, emparejamiento o cuentas.
- Backend, base de datos remota, sincronización entre dispositivos o portal.
- IA basada en modelos de lenguaje o servicios externos; la IA es búsqueda
  local sobre el motor.
- Telemetría, analítica, publicidad o cookies.
- Descarga de recursos externos en ejecución: tipografías, sonidos e imágenes
  se sirven localmente.
- Clasificación pública, torneos, misiones con puntos o experiencia.
- Progreso académico persistido mientras no se decida lo contrario con el PO.
- Otras variantes de Reversi distintas de las reglas de [`rules.md`](rules.md).

## 4. Estado de partida

La prueba de concepto de Firenze fue aceptada por Alfredo el 30 de diciembre
de 2026. Su alcance y sus límites están en [`poc-acceptance.md`](poc-acceptance.md);
las reglas que aplica están en [`rules.md`](rules.md).

- La PoC demuestra un duelo 8×8 contra la máquina con una modalidad y un nivel
  fijos, guardado local de una sola partida, reanudación sin duplicar el
  resultado y una lección de encierro y volteo comprobada por el motor.
- La aceptación cubrió también que la escena provisional conserva la
  composición en claro y oscuro. No aprueba la gráfica definitiva ni el alcance
  del estreno.
- El motor de reglas, el rival y la lección ya verificados son el punto de
  partida; no se reconstruyen desde cero. Las ampliaciones de este documento se
  apoyan en ellos y en el estándar de la colección.
- Límites declarados de la PoC: una única partida local, sin historial,
  clasificación, lecciones adicionales ni revisión artística definitiva; las
  comprobaciones de interfaz se hicieron en Chromium sin ventana con emulación
  de ancho y preferencia de color, sin otros navegadores, lectores de pantalla,
  móviles físicos ni uso simultáneo de varias pestañas.

## 5. Reglas de Reversi vigentes

La fuente normativa es [`rules.md`](rules.md). Este resumen no la sustituye ni
amplía: si hay discrepancia, prevalece el documento de reglas. Los casos
reproducibles viven allí y el motor es la única fuente de legalidad, transición
y resultado.

| Aspecto | Regla |
|---|---|
| Tablero | 8×8; columnas `a`–`h` de izquierda a derecha y filas `1`–`8` de arriba abajo |
| Posición inicial | Negras en `e4` y `d5`; blancas en `d4` y `e5`; el resto vacías; empiezan negras |
| Colocación | Se coloca una ficha propia en una casilla vacía. Es legal si en alguna de las ocho direcciones hay una o más fichas rivales contiguas seguidas de una propia |
| Volteo | Se voltean todas las fichas encerradas en todas las direcciones válidas, calculadas sobre la posición anterior al volteo. Una jugada ilegal no altera tablero ni turno |
| Pase | Si el rival no tiene jugadas legales y quien jugó sí las tiene, el rival pasa automáticamente. No se permite pasar teniendo jugada legal |
| Final | Termina cuando ninguno de los dos bandos tiene jugada legal, aunque queden casillas vacías. No se admiten más jugadas tras el final |
| Puntuación | Una ficha por casilla ocupada de cada color; gana quien tiene más. Las casillas vacías no puntúan |
| Empate | A igualdad de fichas al finalizar; por ejemplo, tablero lleno en damero con 32–32 |

## 6. Modalidades de juego

Reglas de Reversi iguales en las cuatro modalidades; solo cambia el
encuadre de la partida o las ayudas permitidas.

| Modalidad | Comportamiento definido |
|---|---|
| Clásica | Partida única con las reglas de [`rules.md`](rules.md), el nivel de rival y la configuración elegidos |
| Rápida | Partida única pensada para una sesión breve; las reglas no cambian y no añade reglas propias; en la implementación no tiene diferencia mecánica respecto de la clásica. Cualquier diferencia futura queda por concretar con el PO |
| Mejor de tres | Serie de hasta tres rondas; dos victorias o dos derrotas cierran la serie antes del límite. El empate cuenta como ronda jugada y no suma victoria |
| Entrenamiento | Permite deshacer la última jugada humana y todo lo posterior, incluida la respuesta de la máquina si ya se produjo; devuelve el turno a la persona y contabiliza cada deshacer |

En la serie al mejor de tres, el resultado final se deriva del número de
victorias y derrotas de las rondas jugadas; si no se alcanza mayoría al agotar
las rondas, el resultado es empate. Las reglas de cada ronda siguen siendo las
de [`rules.md`](rules.md).

## 7. Niveles del rival artificial

Cinco niveles: **principiante, fácil, normal, difícil y experto**. El rival es
local y solo propone jugadas legales según el motor; una respuesta ilegal es
siempre un defecto.

| Nivel | Perfil observable |
|---|---|
| Principiante | Juega de forma suelta y comete errores deliberados; sirve para aprender sin presión |
| Fácil | Aprovecha oportunidades claras y comete errores con frecuencia |
| Normal | Piensa unas jugadas, no regala tácticas evidentes y ofrece un duelo equilibrado |
| Difícil | Calcula más jugadas y castiga descuidos |
| Experto | Búsqueda más profunda y presupuesto mayor; no se declara invencible |

Garantías del rival:

- La búsqueda está acotada por tiempo y por número de nodos, de modo que el
  coste esté limitado aunque la posición sea compleja.
- El comportamiento es determinista con las mismas entradas; el azar se inyecta
  mediante semilla y queda registrado en la configuración de la partida.
- La búsqueda puede cancelarse. Una respuesta de una partida sustituida o
  cancelada se descarta y no altera la partida actual.
- La ejecución prevista es en Web Worker; si el entorno no lo permite, existe
  un respaldo documentado que conserva legalidad, determinismo y descarte de
  respuestas obsoletas.
- Los parámetros concretos de cada nivel (profundidad, presupuesto de tiempo y
  nodos y semilla por defecto) se fijarán en el diseño técnico y deberán ser
  coherentes con lo observado en las pruebas.

## 8. Configuración y ayudas

### 8.1 Configuración y elección de color

La preparación de partida permite elegir modalidad, nivel de rival,
personalidad humana y color. El color se elige entre **negras**, **blancas** y
**aleatorio**; las negras mueven primero, por lo que si la persona elige
blancas abre la máquina. La elección de color no cambia las reglas ni la
dificultad. La configuración habitual se conserva en las preferencias locales.

### 8.2 Ayudas

- **Sugerencia de jugada**: propone una jugada legal; consultarla no modifica
  la posición ni el turno.
- **Aviso**: informa de situaciones relevantes (por ejemplo, jugadas legales,
  pase o final próximo) sin alterar la posición.
- **Deshacer**: solo está disponible en la modalidad de entrenamiento; revierte
  la última jugada humana y todo lo posterior, devuelve el turno a la persona y
  suma un deshacer.

Los contadores de sugerencias, avisos y deshaceres que muestre la interfaz son
reales: reflejan los usos de la partida y se guardan con su registro. Las
ayudas no alteran las reglas de Reversi ni el resultado derivado por el motor.

## 9. Progresión, estadísticas y condecoraciones

Toda la progresión se deriva del historial real de partidas terminadas; no se
inventan cifras ni se premia actividad que no consta.

- **Historial**: una entrada por partida terminada con fecha, modalidad, nivel,
  personalidad, resultado, duración, jugadas y ayudas usadas; las partidas en
  curso no generan entrada. El historial se puede filtrar y paginar sin alterar
  las estadísticas.
- **Estadísticas**: totales de partidas, victorias, derrotas y empates;
  porcentaje de victorias sin ceros engañosos cuando no hay partidas (se
  muestra un estado vacío, no «0 %»); racha actual y mejor racha; duración
  media sobre las partidas que la tienen; grupos por nivel y por modalidad solo
  con combinaciones que tienen partidas; y actividad de los últimos 14 días.
- **Condecoraciones**: ocho tipos de condecoración, evaluados individualmente
  para cada una de las cinco personalidades. Son **cuarenta evaluaciones**
  posibles (8 × 5) pero solo **ocho tipos de arte**, reutilizados para las cinco
  personalidades. Cada condecoración se desbloquea una vez por personalidad y
  se persiste en `firenze.logros` o equivalente. La vitrina de honores es
  compartida entre la portada y el duelo, muestra el estado real y el avance
  hacia las bloqueadas, y el desbloqueo se presenta al terminar una partida
  real. Cerrar la presentación o el resultado es idempotente: repetir el cierre
  no duplica el historial ni las condecoraciones. Los nombres y criterios de
  los ocho tipos están aprobados por el PO en
  [`condecoraciones.md`](condecoraciones.md) (1 de enero de 2027), manteniendo
  los identificadores de la capa de progresión.

La personalidad elegida no cambia reglas ni dificultad; cada personalidad
acumula su propio historial y sus propias condecoraciones.

## 10. Persistencia, privacidad y migración

- **Claves propias**: el almacén local usa el prefijo `firenze.` con registros
  versionados. Claves previstas: `firenze.preferencias`, `firenze.instantanea`,
  `firenze.historial` y `firenze.logros` (o nombres equivalentes con el mismo
  prefijo).
- **Validación por forma**: al cargar se comprueba la versión y la forma del
  registro (tablero, turno, coherencia de la instantánea, campos de historial y
  logros). Un registro ausente, corrupto o de una versión no admitida no impide
  jugar.
- **Descarte aislado**: un dato corrupto se descarta solo a sí mismo y nunca
  afecta a las demás claves ni a otros datos del navegador.
- **Versiones no admitidas**: un registro de una versión no admitida se
  conserva sin sobrescribir y se ignora para jugar; una versión posterior del
  juego podrá migrarlo.
- **Migración de la PoC**: el guardado antiguo `firenze:duel` (una única
  partida en `localStorage`) se migra de forma **no destructiva, validada e
  idempotente**. La migración comprueba la forma antes de escribir, conserva el
  dato original sin destruirlo y **nunca sobrescribe una partida válida de la
  versión nueva**; repetirla produce el mismo estado.
- **Almacén no disponible**: si el navegador niega o agota el almacenamiento,
  se muestra un aviso breve y el duelo sigue siendo jugable sin guardar.
- **Privacidad por diseño**: sin cuentas, sin red, sin cookies, sin telemetría
  ni modelos de lenguaje. Todos los datos previstos viven en el dispositivo de
  la persona.

## 11. Accesibilidad

Objetivo: **WCAG 2.2 AA** en los recorridos principales, en ambos temas y en
todos los anchos soportados.

- Todo el recorrido de juego, configuración, Academia y progreso se puede
  completar con teclado, con orden de tabulación coherente y foco visible.
- El contraste de texto y componentes cumple AA; no se depende solo del color
  para distinguir fichas, casillas legales, última jugada, volteo, turno,
  pase, resultado o estado de una condecoración: siempre hay forma, símbolo,
  texto o etiqueta accesible.
- Los diálogos (resultado, ayuda, desbloqueo, ficha narrativa y celebridad)
  tienen `role="dialog"`, nombre y descripción accesibles, foco inicial, cierre
  con `Escape`, trampa de foco y devolución del foco al origen; el fondo queda
  inerte mientras están abiertos.
- Se respeta `prefers-reduced-motion` y las animaciones decorativas no retrasan
  ni compiten con el tablero.
- La interfaz es responsive a 1440, 1024, 768, 390 y 320 px sin desbordamiento
  horizontal y con objetivos táctiles suficientes.
- Los cambios de estado relevantes (turno, pase, final, desbloqueo, errores de
  un ejercicio) se anuncian a tecnologías de apoyo.

## 12. Idioma y sonido

- **Idioma**: castellano monolingüe. Un diccionario único centralizado
  contiene todos los textos de la interfaz, con claves tipadas y sin duplicados
  ni textos vacíos; los textos visibles y los de anuncio accesible proceden de
  ahí. La ruta propuesta es `src/web/textos.ts` hasta su implementación. No hay
  selector de idioma.
- **Sonido**: opcional y sintetizado con Web Audio. El `AudioContext` se crea de
  forma perezosa solo al reproducir un tono con el sonido activo; desactivado no
  se construye ni suena nada. No hay ficheros de audio externos. Si el navegador
  no ofrece Web Audio, el juego no falla. Los efectos previstos son jugada,
  rival, sugerencia, aviso, deshacer, victoria, derrota, empate y desbloqueo; la
  paleta sonora concreta queda como propuesta hasta su revisión.

## 13. Identidad y arte

- **Nombre y colección**: FIRENZE; colección «El arte de la estrategia»; lema
  «El arte de cambiar el destino».
- **Ambientación**: Florencia del siglo XV y Renacimiento italiano. La
  ambientación es una interpretación creativa, no una atribución histórica del
  origen de las reglas.
- **Lenguaje visual**: pintura renacentista e ilustración editorial de alta
  calidad; mármol, madera noble, cuero, manuscritos iluminados y ornamentos
  dorados. Sin fotografía ni render 3D. La luz es contenida y el movimiento
  está al servicio del juego.
- **Paleta aprobada**: burdeos florentino, azul ultramar, oro envejecido, marfil
  y nogal. Los valores concretos de los tokens son la propuesta de
  [`DESIGN.md`](DESIGN.md) hasta su aprobación.
- **Temas**: claro y oscuro equivalentes en jerarquía, componentes y
  legibilidad, con escenas día/noche de idéntica composición.
- **Referencia aprobada**: el boceto `docs/Firenze_ Reversi en la Florencia
  renacentista.png`. La portada toma como referencia de calidad ese boceto y las
  portadas de Jade VI y Connect IV.
- **Cabecera**: cinco paisajes exteriores de Florencia y la Toscana. Las
  escenas ambientales de portada, duelo, Academia y Honores/Configuración se
  solicitarán en parejas de día y noche con idéntica composición.
- **Estudio humanista**: se reserva para una futura escena ambiental interior;
  no forma parte de los lotes gráficos iniciales.
- **Cartela ornamental**: no se solicita una cartela independiente en el
  primer lote. El emblema principal asume la función con FIRENZE, el lirio
  florentino y la inscripción «El arte de la estrategia»; solo se encargaría
  una cartela aparte si una vista futura necesita una pieza propia con un
  consumidor real.
- **Producción de imágenes**: ChatGPT produce las imágenes en coordinación con
  Alfredo. El orquestador prepara los prompts por lotes y registra los bloqueos
  o dependencias que impidan solicitarlos. La planeación y el inventario están
  en [`DESIGN.md`](DESIGN.md). Los nombres definitivos del elenco, los tratados
  y las condecoraciones deben aprobarse antes de solicitar sus lotes gráficos;
  las propuestas de tratados y condecoraciones y sus solicitudes 08 y 09 están
  aprobadas por el PO (1 de enero de 2027).

## 14. Academia de Estrategia

- **Ocho tratados** de Reversi, en orden fijo, cada uno con portada ilustrada,
  explicación editorial, principio estratégico, demostración guiada paso a paso
  y ejercicio interactivo validado por el motor.
- La demostración y la solución del ejercicio respetan las reglas de
  [`rules.md`](rules.md): el motor comprueba las secuencias y los intentos
  ilegales o insuficientes no alteran la posición del ejercicio.
- Los nombres, temario y orden de los ocho tratados están aprobados por el PO
  (1 de enero de 2027) en [`academia.md`](academia.md).
- El estado de la Academia (tratado abierto, fase, paso de demostración e
  intentos del ejercicio) es local y efímero, independiente del guardado del
  duelo. No se persiste progreso académico salvo decisión posterior del PO.
- La Academia es accesible desde la navegación principal y desde la portada; la
  invitación a practicar en una partida conduce a la configuración sin alterar
  la partida guardada.

## 15. Personalidades y adversarios

- **Cinco personalidades humanas** y **cinco adversarios**, uno por nivel de
  dificultad, declarados en un catálogo tipado.
- Cada figura dispone de una ficha narrativa accesible desde la portada, la
  configuración y el duelo, con retrato, perfil, indumentaria, ambientación y
  cita. En la portada y la configuración la ficha permite conocer y elegir; en
  el duelo es informativa.
- La personalidad no altera reglas ni dificultad; el adversario asociado al
  nivel sí define el comportamiento del rival. La interfaz distingue ambos
  grupos con verde inglés para personalidades y burdeos para adversarios, su
  icono propio y el mosaico de cuero teñido compartido con Connect IV, siempre
  acompañados de texto.
- Cada personalidad acumula sus propias condecoraciones e historial.
- El elenco está aprobado por Alfredo y su solicitud gráfica consta en
  `docs/art-requests/06-elenco.md`: personalidades humanas El Estratega, La
  Ingeniosa, El Profesor, La Humanista y El Capitán; adversarios El Aprendiz
  (principiante), El Rival (fácil), La Mecenas (normal), El Consejero
  (difícil) y El Magnífico (experto). Ninguna figura es histórica real.

## 16. Portada y vistas

Vistas principales: **Inicio**, **Jugar**, **Academia**, **Progreso** y
**Configuración** como secciones independientes.

La portada (Inicio) sigue este orden y contenido:

1. **Cabecera**: uno de los cinco paisajes exteriores de Florencia y la Toscana
   (mismo paisaje en claro y oscuro, con tratamiento de luz), emblema FIRENZE con
   lirio y «El arte de la estrategia», navegación principal y acciones globales.
2. **Hero**: escena día/noche de composición idéntica, título, descripción y
   acciones para jugar, configurar o continuar una partida recuperable.
3. **Modos**: acceso a las cuatro modalidades y resumen de cómo se juega.
4. **Tablero de presentación**: muestra ilustrativa del Reversi 8×8, sin
   sustituir al tablero real del duelo.
5. **Protagonistas**: personalidades humanas y adversarios, con selección
   visible y acceso a sus fichas narrativas.
6. **Academia**: acceso al índice y a los ocho tratados, con sus portadas.
7. **Vitrina de honores**: condecoraciones del personaje activo, compartida con
   el duelo y con contador real.
8. **Pie**: identidad, lema y ornamentos.

Las vistas de configuración, duelo, Academia y progreso mantienen una
composición coherente con la portada y las escenas de cada sección; el detalle
visual está en [`DESIGN.md`](DESIGN.md).

## 17. Requisitos funcionales

La columna «Origen» distingue lo ya verificado en la PoC de lo definido en este
documento para el producto.

| ID | Requisito | Origen |
|---|---|---|
| RF-1 | Tablero 8×8 con columnas `a`–`h` y filas `1`–`8`; posición inicial negras `e4`/`d5`, blancas `d4`/`e5`; abren negras | PoC / `rules.md` |
| RF-2 | Colocación legal y volteo en las ocho direcciones calculado sobre la posición anterior; jugada ilegal sin efecto | PoC / `rules.md` |
| RF-3 | Pase automático cuando el rival no tiene jugada legal y el otro sí; prohibido pasar con jugada legal | PoC / `rules.md` |
| RF-4 | Final cuando ningún bando tiene jugada legal, aunque haya huecos; puntuación por casillas ocupadas y empate a igualdad | PoC / `rules.md` |
| RF-5 | El motor es la única fuente de legalidad, transición, final y resultado; sin reloj, azar ni interfaz en el núcleo | PoC |
| RF-6 | Cuatro modalidades: clásica, rápida, mejor de tres y entrenamiento | Producto |
| RF-7 | Serie al mejor de tres: hasta tres rondas, cierre con dos victorias o dos derrotas, empate cuenta como ronda jugada y no suma victoria | Producto |
| RF-8 | Entrenamiento permite deshacer la última jugada humana y todo lo posterior, devuelve el turno y contabiliza el deshacer | Producto |
| RF-9 | Cinco niveles de rival local con perfiles diferenciados: principiante, fácil, normal, difícil y experto | Producto |
| RF-10 | El rival juega siempre una jugada legal y no se declara invencible en el nivel máximo | Producto |
| RF-11 | Búsqueda acotada por tiempo y nodos, determinista con azar inyectado por semilla | Producto |
| RF-12 | Cancelación de la búsqueda y descarte de respuestas obsoletas al sustituir una partida | Producto |
| RF-13 | Ejecución del rival en Web Worker con respaldo documentado si no está disponible | Producto |
| RF-14 | Elección de color negras, blancas o aleatorio; negras abre; el color no altera reglas | Producto |
| RF-15 | Ayudas de sugerencia y aviso, consultables sin alterar la posición; deshacer solo en entrenamiento; contadores reales | Producto |
| RF-16 | Historial de partidas terminadas; las partidas en curso no generan entrada | Producto |
| RF-17 | Estadísticas derivadas del historial: totales, victorias, derrotas, empates, porcentaje sin ceros engañosos, rachas, duración media, grupos por nivel y modalidad y actividad de 14 días | Producto |
| RF-18 | Ocho tipos de condecoración evaluados individualmente para cada una de las cinco personalidades (40 evaluaciones), con ocho tipos de arte reutilizados y persistencia por personalidad | Producto |
| RF-19 | Vitrina compartida en portada y duelo con estado real y contador; presentación de desbloqueo y cierre idempotente | Producto |
| RF-20 | Claves locales propias con prefijo `firenze.` y registros versionados | PoC (prefijo provisional) / Producto |
| RF-21 | Validación por forma, descarte aislado de datos corruptos y conservación de versiones no admitidas | Producto |
| RF-22 | Migración no destructiva, validada e idempotente de `firenze:duel` que nunca sobrescribe una partida válida nueva | Producto |
| RF-23 | Cinco personalidades y cinco adversarios en catálogo tipado, con ficha narrativa accesible desde portada, configuración y duelo | Producto |
| RF-24 | La personalidad no altera reglas ni dificultad y acumula sus propios logros e historial | Producto |
| RF-25 | Academia de Estrategia con ocho tratados: portada, explicación editorial, principio, demostración guiada y ejercicio validado por el motor | Producto |
| RF-26 | Estado de la Academia efímero y sin progreso persistido; independiente del guardado del duelo | Producto |
| RF-27 | Vistas Inicio, Jugar, Academia, Progreso y Configuración como secciones independientes, con la portada en el orden definido | Producto |
| RF-28 | Diccionario único de textos en castellano con claves tipadas | Producto |
| RF-29 | Sonido sintetizado con Web Audio, opcional, creación perezosa y sin ficheros externos | Producto |
| RF-30 | Identidad FIRENZE con dos temas equivalentes, escenas día/noche de idéntica composición y arte local | Producto |
| RF-31 | PWA offline: manifiesto válido y service worker con caché propia `firenze-*` que precarga documento, manifiesto, fuentes locales, arte servido y assets hasheados, incluido el Worker de la IA; la recarga y el duelo completo funcionan sin red tras la primera carga con red; respaldo síncrono de la IA si el Worker falla | Producto |

## 18. Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-1 | Producto local: sin cuentas, red, cookies, telemetría ni modelos de lenguaje |
| RNF-2 | Motor, dominio, rival, persistencia y progresión independientes de Vue y del DOM |
| RNF-3 | Operaciones puras e inmutables sobre tablero, partida y registros |
| RNF-4 | Determinismo del rival con tablero, nivel y azar inyectado; coste acotado por tiempo y nodos |
| RNF-5 | Persistencia robusta: un dato corrupto no afecta a otras claves ni a datos ajenos; una versión no admitida se conserva sin sobrescribir |
| RNF-6 | Migración desde la PoC no destructiva, validada e idempotente y sin sobrescribir partidas válidas |
| RNF-7 | Interfaz conforme a WCAG 2.2 AA en ambos temas y en los anchos soportados |
| RNF-8 | Responsive sin desbordamiento horizontal a 1440, 1024, 768, 390 y 320 px |
| RNF-9 | Respeto de `prefers-reduced-motion` y foco visible en todos los controles |
| RNF-10 | Tipografía y arte servidos localmente; sin CDN ni peticiones externas en ejecución |
| RNF-11 | Español monolingüe con diccionario único centralizado |
| RNF-12 | Sonido tolerante a la ausencia de Web Audio y silencioso sin construcción de contexto cuando está desactivado |
| RNF-13 | Rendimiento percibido: la interfaz responde a la persona mientras el rival busca en segundo plano y nunca aplica una respuesta obsoleta |
| RNF-14 | Pruebas unitarias del núcleo ejecutables sin navegador y comprobaciones documentadas de interfaz |

## 19. Criterios de aceptación

Alineados con el Estándar de los juegos de la colección.
Son criterios a demostrar con evidencia; no se declaran resultados no
ejecutados.

1. **Autonomía**: el duelo se completa en la versión estática sin cuenta,
   servidor de juego, portal ni otro título de la colección.
2. **Reglas y determinismo**: los casos de [`rules.md`](rules.md), incluidas
   las excepciones de cada modalidad, se comprueban con el motor fuera del
   navegador; la misma posición y acción con las mismas entradas de azar
   producen el mismo resultado; toda modalidad respeta las reglas de Reversi.
3. **Rival artificial**: todas las jugadas del rival son legales en las
   posiciones probadas; una respuesta pendiente de otra partida no altera la
   actual; se demuestra el descarte tras sustituir o cancelar una partida; si se
   evalúa dificultad o latencia, se registran las condiciones de la medición.
4. **Persistencia**: las claves son propias (`firenze.*`) y versionadas;
   reanudar conserva el estado; un dato inválido se descarta de forma aislada y
   no afecta a otros; una versión no admitida se conserva; la migración de
   `firenze:duel` es no destructiva, validada e idempotente y no sobrescribe una
   partida válida nueva; repetir el cierre de una partida no duplica historial
   ni logros.
5. **Aprendizaje**: cada demostración y cada solución de la Academia se
   ejecuta de forma reproducible y el motor confirma las secuencias y las
   soluciones; los intentos ilegales no alteran el ejercicio.
6. **Accesibilidad**: los recorridos principales se completan con teclado y foco
   visible; se verifica contraste medido, temas claro y oscuro, preferencia de
   movimiento reducido y adaptación a escritorio y móvil; se distingue
   dispositivo físico de emulación; los diálogos cumplen el contrato de foco.
7. **Identidad y arte**: FIRENZE tiene identidad propia; las parejas de escenas
   día/noche conservan la composición; el inventario identifica origen, uso y
   características de los recursos servidos; hay muestras aprobadas antes de
   producir el inventario completo y revisión visual de Alfredo.
8. **Entrega y verificación**: el proyecto conserva pruebas y comandos de
   verificación (pruebas, análisis estático, comprobación de tipos y
   compilación aplicables); se registra el alcance de la revisión en navegador y
   lo que quede sin comprobar.
9. **PWA offline**: el manifiesto es válido y está enlazado; tras la primera
   carga con red el service worker se activa y controla la página, y su caché
   propia (`firenze-*`) precarga documento, manifiesto, fuentes locales, arte
   servido y assets hasheados, incluido el Worker de la IA; la recarga y un
   duelo completo funcionan sin red con respuestas 200 del origen local, sin 404
   ni peticiones externas; la primera carga requiere red.

## 20. Decisiones pendientes de concretar con el PO

Antes de implementar o solicitar los lotes gráficos correspondientes:

| Decisión | Estado | Dependencia |
|---|---|---|
| Nombres, perfiles, indumentarias, ambientaciones y citas de las cinco personalidades humanas | Aprobado por el PO | Solicitud gráfica en `docs/art-requests/06-elenco.md` |
| Nombres, perfiles, indumentarias, ambientaciones y citas de los cinco adversarios, uno por nivel | Aprobado por el PO | Solicitud gráfica en `docs/art-requests/06-elenco.md` |
| Nombres, temario y orden definitivos de los ocho tratados | Aprobado por el PO (`docs/academia.md`) e implementado | Lote 08 integrado y con aceptación visual registrada en `docs/art-inventory.md` §7 |
| Nombres, descripciones y criterios de los ocho tipos de condecoración | Aprobado por el PO (`docs/condecoraciones.md`) e implementado | Lote 09 integrado y con aceptación visual registrada en `docs/art-inventory.md` §7 |
| Diferencia concreta de la modalidad rápida respecto de la clásica | Resuelto en la implementación: partida única con las reglas de Reversi, sin reglas propias ni diferencia mecánica respecto de la clásica; el encuadre de sesión breve es descriptivo | Documentado en `src/web/contenido/modalidades.ts` y en el README |
| Valores hexadecimales de la paleta y tokens propuestos en `DESIGN.md` | Implementados en `src/web/tema.css` y contrastados con `DESIGN.md` §2; aceptación visual pendiente de Alfredo | No cambia la paleta nombrada ya aprobada |
| Fuentes definitivas con licencia libre servidas localmente | Resuelto: Alegreya, Cinzel e Inconsolata en `public/fonts/` con licencias OFL | Implementadas, precacheadas por el service worker y con prueba; aceptación visual pendiente de Alfredo |
| Cartela ornamental independiente | Resuelto: no se solicita ni se sirve; el emblema principal asume su función y el original `cartela-firenze.png` se conserva sin consumidor en `docs/art/originals/` | Solo se valoraría si una vista futura necesita una cartela propia con consumidor real |
| Parámetros numéricos de los cinco niveles del rival (profundidad, presupuestos, semilla) | Resueltos en `docs/ia.md`: profundidad máxima, presupuesto de nodos, tiempo máximo y probabilidad de azar por nivel; azar inyectable | Deben respetar los perfiles y garantías de §7; revisión de la conformidad con el PO pendiente |
| Paleta y efectos concretos del sonido sintetizado | Implementados los nueve eventos con tonos sintéticos en `src/web/comun/sonido.ts`; conformidad de la paleta sonora pendiente de revisión del PO | No bloquea el juego |
| Aprobación de muestras de arte y de los lotes antes de producir el inventario completo | Aceptación visual de Alfredo registrada el 1 de enero de 2027 para los lotes 01–09 y la portada (`docs/art-inventory.md` §7) | El render en navegador de los lotes fuera del alcance revisado sigue pendiente; requisito del estándar de identidad y arte |
| Progreso académico persistido | Resuelto: no se persiste mientras no se decida lo contrario con el PO | La Academia mantiene estado efímero |
| Cualquier detalle de producto no recogido en este documento | Por concretar con el PO | Se documentará antes de implementarlo |

## 21. Fuentes y límites

| Fuente | Qué aporta | Límite |
|---|---|---|
| [`rules.md`](rules.md) | Fuente normativa de reglas y casos reproducibles de la PoC | Define las reglas comunes; las ampliaciones de modalidades se apoyan en ellas |
| [`poc-acceptance.md`](poc-acceptance.md) | Evidencia de aceptación de la PoC y alcance de sus comprobaciones | No aprueba la gráfica definitiva ni el alcance del estreno |
| Estándar de los juegos de la colección | Garantías exigidas y evidencias esperadas | Los umbrales propios del título se concretan aquí |
| Boceto `docs/Firenze_ Reversi en la Florencia renacentista.png` | Referencia aprobada de composición y dirección artística | Es una referencia de diseño, no una captura de producto terminado |
| Documento [`DESIGN.md`](DESIGN.md) | Sistema visual, tokens propuestos, componentes e inventario de arte por lotes | Sus valores concretos son propuesta hasta implementación y aprobación |
| [`verificacion.md`](verificacion.md) | Estado de verificación por fecha, comandos ejecutados, resultados observados y límites | No sustituye la aceptación de producto ni las comprobaciones pendientes |
| [`aceptacion.md`](aceptacion.md) | Evidencia de aceptación por criterio, alcance y límites | Registra la aceptación de producto de Alfredo del 1 de enero de 2027 y sus límites vigentes |
| [`art-inventory.md`](art-inventory.md) | Inventario canónico del arte servido, originales y catálogo visual | La verificación de consumo es estática; el catálogo PDF es salida local ignorada por Git |

No se declaran verificaciones de producto que no se hayan ejecutado. Las
comprobaciones de la PoC y sus límites son los que constan en
[`poc-acceptance.md`](poc-acceptance.md); el estado de verificación del producto
está en [`verificacion.md`](verificacion.md) y la evidencia de aceptación en
[`aceptacion.md`](aceptacion.md).
