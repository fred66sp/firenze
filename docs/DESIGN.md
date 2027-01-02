# DESIGN — Sistema visual de FIRENZE — El arte de la estrategia

Sistema visual de FIRENZE. Este documento fija el concepto, los roles de color,
la tipografía, la forma, los componentes, el movimiento, el responsive y el
inventario previsto de arte. Los valores concretos de tokens, tipografías y
lotes son una **propuesta** hasta su aprobación e implementación. El boceto
aprobado de referencia es `docs/Firenze_ Reversi en la Florencia renacentista.png`.
Los requisitos de producto están en [`PRD.md`](PRD.md).

## 1. Concepto y principios

- **Pintura renacentista e ilustración editorial de alta calidad**: escenas de
  la Florencia del siglo XV y de la Toscana con luz y composición pictórica,
  pensadas para convivir con una interfaz legible. Sin fotografía ni render 3D.
- **Materiales de identidad**: mármol, madera noble (nogal), cuero, manuscritos
  iluminados y ornamentos dorados. La paleta nombrada y aprobada es burdeos
  florentino, azul ultramar, oro envejecido, marfil y nogal.
- **Luz contenida**: la luz guía la jerarquía y el foco; no compite con el
  tablero, las fichas ni el estado de la partida.
- **Movimiento al servicio del juego**: las transiciones explican cambios de
  estado; no decoran por decorar. Todo movimiento decorativo se anula con
  `prefers-reduced-motion`.
- **Producto local**: interfaz monolingüe en castellano, sin recursos externos
  en ejecución (ni CDN, ni fuentes remotas, ni imágenes externas, ni sonidos
  descargados).
- **Dos temas equivalentes**: claro y oscuro mantienen la misma jerarquía, los
  mismos componentes, la misma composición de escenas y contraste equivalente.
  El tema oscuro no es un filtro del claro.
- **Lenguaje de interfaz**: la interfaz habla de casillas, fichas, jugadas
  legales, volteo, pase, turno, modalidad, nivel, sugerencia, aviso, deshacer,
  resultado, tratado y condecoración.
- **Trazabilidad**: los cambios de contrato visual se documentan aquí y se
  verifican en navegador; la aceptación visual es de Alfredo.

### 1.1 Dirección no fijada como definitiva

- La fuente única de tokens es `src/web/tema.css` (tokens `--fz-*` de §2); la
  hoja `src/web/styles.css` consume solo esos tokens y las familias de §3.
- La tipografía local (Alegreya, Cinzel e Inconsolata), los hexadecimales de §2
  y las muestras de arte quedan implementados; su aceptación visual es de
  Alfredo y se comprueba en navegador.
- El **estudio humanista** se reserva para una futura escena ambiental interior;
  no se incluye en los lotes gráficos iniciales.
- La **cartela ornamental** solo se mantiene si tiene una función visual
  diferenciada y un consumidor real en la interfaz. Si no lo tiene, no se
  encarga.

## 2. Color y tokens

Propuesta de tokens propios `--fz-*`, con variantes de tema claro («luz de
jardín») y oscuro («noche de estudio»). Los contrastes indicados están
calculados sobre los valores hexadecimales de los tokens, no medidos aún sobre
el render final; la medición sobre píxeles del render es una verificación
pendiente.

### 2.1 Tema claro

| Token | Valor | Uso |
|---|---|---|
| `--fz-bg` | `#f4ead8` | Fondo general marfil cálido |
| `--fz-bg-2` | `#eadcc3` | Fondo secundario y bandas |
| `--fz-surface` | `#fbf4e6` | Superficie de paneles y tarjetas |
| `--fz-surface-2` | `#efe1c9` | Superficie secundaria y controles |
| `--fz-surface-3` | `#e4d3b6` | Tercera superficie de apoyo |
| `--fz-text` | `#2a1d17` | Texto principal (nogal muy oscuro) |
| `--fz-text-soft` | `#564235` | Texto secundario y metadatos |
| `--fz-text-tenue` | `#6e5846` | Texto tenue |
| `--fz-border` | `#b49a72` | Bordes decorativos y separadores |
| `--fz-border-strong` | `#85673f` | Bordes reforzados y controles |
| `--fz-accent` | `#7c2f2a` | Burdeos florentino: acción y acento principal |
| `--fz-accent-2` | `#1f4a7a` | Azul ultramar: enlaces, foco secundario y gráficos |
| `--fz-gold` | `#7a5216` | Oro envejecido para texto y filetes AA |
| `--fz-focus` | `#1b4f7a` | Anillo de foco visible |
| `--fz-victory` | `#286046` | Estado semántico de victoria |
| `--fz-defeat` | `#8a2f2a` | Estado semántico de derrota |
| `--fz-draw` | `#7a5216` | Estado semántico de empate |
| `--fz-danger` | `#8a2f2a` | Error y acciones destructivas |

### 2.2 Tema oscuro

| Token | Valor | Uso |
|---|---|---|
| `--fz-bg` | `#16110e` | Fondo general nogal profundo |
| `--fz-bg-2` | `#1f1813` | Fondo secundario y bandas |
| `--fz-surface` | `#241b15` | Superficie de paneles y tarjetas |
| `--fz-surface-2` | `#2d221a` | Superficie secundaria y controles |
| `--fz-surface-3` | `#392a20` | Tercera superficie de apoyo |
| `--fz-text` | `#f3e8d4` | Texto principal marfil |
| `--fz-text-soft` | `#cdb99a` | Texto secundario y metadatos |
| `--fz-text-tenue` | `#b09b7e` | Texto tenue |
| `--fz-border` | `#6f5942` | Bordes decorativos y separadores |
| `--fz-border-strong` | `#9a7f5c` | Bordes reforzados y controles |
| `--fz-accent` | `#d98a7a` | Burdeos florentino aclarado para texto y acento |
| `--fz-accent-2` | `#8fb7de` | Azul ultramar aclarado |
| `--fz-gold` | `#d9b26c` | Oro envejecido para texto y filetes |
| `--fz-focus` | `#9fc4e8` | Anillo de foco visible |
| `--fz-victory` | `#8fca9f` | Estado semántico de victoria |
| `--fz-defeat` | `#e0958a` | Estado semántico de derrota |
| `--fz-draw` | `#d9b26c` | Estado semántico de empate |
| `--fz-danger` | `#e0958a` | Error y acciones destructivas |

### 2.3 Contrastes AA calculados sobre tokens

| Combinación | Claro | Oscuro | Mínimo exigido |
|---|---:|---:|---:|
| `--fz-text` sobre `--fz-surface` | 14,91:1 | 13,93:1 | 4,5:1 (AA texto) |
| `--fz-text` sobre `--fz-bg` | 13,69:1 | 15,44:1 | 4,5:1 |
| `--fz-text-soft` sobre `--fz-surface` | 8,62:1 | 8,85:1 | 4,5:1 |
| `--fz-text-tenue` sobre `--fz-surface-3` | 4,54:1 | 5,13:1 | 4,5:1 |
| `--fz-accent` sobre `--fz-surface` | 8,35:1 | 6,33:1 | 4,5:1 |
| `--fz-accent-2` sobre `--fz-surface` | 8,27:1 | 8,04:1 | 4,5:1 |
| `--fz-gold` sobre `--fz-bg` | 5,78:1 | 9,40:1 | 4,5:1 |
| `--fz-focus` sobre `--fz-surface` | 7,84:1 | 9,28:1 | 3:1 (componente) |
| `--fz-border-strong` sobre `--fz-bg` | 4,39:1 | 4,97:1 | 3:1 |
| `--fz-victory` / `--fz-defeat` / `--fz-draw` sobre `--fz-surface` | 6,73 / 7,61 / 6,30:1 | 8,95 / 7,11 / 8,48:1 | 4,5:1 |

`--fz-border` es un borde decorativo de bajo énfasis y no se usa como único
indicador de control ni como texto. `--fz-border-strong` se reserva para
controles y límites que necesitan 3:1.

### 2.4 Tokens de materiales, tablero y forma

El tablero y las fichas son un objeto físico que conserva sus materiales en
ambos temas; la luz del tema lo baña sin cambiar su identidad.

| Token | Valor propuesto | Uso |
|---|---|---|
| `--fz-marfil` | `#f3e7cf` | Superficie de mármol y papel |
| `--fz-marfil-ficha` | `#f6efe0` | Ficha clara (blancas) |
| `--fz-nogal` | `#5a3a22` | Madera de nogal, mesa y casillas oscuras |
| `--fz-nogal-profundo` | `#3a2416` | Profundidad de madera y marcos |
| `--fz-nogal-ficha` | `#2b1d16` | Ficha oscura (negras) |
| `--fz-cuero` | `#4a2c22` | Cuero de encuadernaciones y paneles |
| `--fz-oro-ornamento` | `#b08a45` | Ornamento dorado no textual |
| `--fz-casilla-clara` | `#e8d8b8` | Casilla clara del tablero |
| `--fz-casilla-oscura` | `#5a3a22` | Casilla oscura del tablero |
| `--fz-texto-sobre-oscuro` | `#f6efe0` | Texto sobre madera o cuero |
| `--fz-grupo-personalidad-claro` | `#235a4f` | Verde inglés claro de las personalidades |
| `--fz-grupo-personalidad-fondo` | `#1b443c` | Verde inglés de fondo de las personalidades |
| `--fz-grupo-personalidad-fondo-2` | `#0f2823` | Verde inglés profundo de las personalidades |
| `--fz-grupo-adversario-claro` | `#7c2d28` | Burdeos claro de los adversarios |
| `--fz-grupo-adversario-fondo` | `#6a2521` | Burdeos de fondo de los adversarios |
| `--fz-grupo-adversario-fondo-2` | `#3f1311` | Burdeos profundo de los adversarios |
| `--fz-grupo-oro` | `#e2c183` | Oro de filetes, títulos y foco de los grupos del elenco |
| `--fz-grupo-texto-suave` | `#dcc9a8` | Texto secundario sobre los fondos de grupo |
| `--fz-grupo-cuero-tamano` | `300px` | Mosaico del cuero teñido en paneles y ficha |
| `--fz-grupo-cuero-luz` | `radial-gradient(ellipse 85% 100% at 50% 0%, rgb(255 240 214 / 0.05), rgb(255 240 214 / 0) 72%)` | Luz cenital sobre el cuero teñido |
| `--fz-sombra-1` | `0 1px 2px rgb(20 12 8 / 0.18)` | Sombra contenida |
| `--fz-sombra-2` | `0 10px 28px rgb(20 12 8 / 0.28)` | Sombra de panel elevado |
| `--fz-radio-s` | `4px` | Controles y chips |
| `--fz-radio-m` | `8px` | Tarjetas y paneles |
| `--fz-radio-l` | `14px` | Diálogos y vitrina |
| `--fz-foco-ancho` | `3px` | Anillo de foco con desplazamiento de 2 px |
| `--fz-duracion-micro` | `140ms` | Hover, foco y pulsación |
| `--fz-duracion-entrada` | `220ms` | Entrada de la vista al montar |
| `--fz-duracion-panel` | `340ms` | Entrada de contenido y paneles |
| `--fz-duracion-celebracion` | `1100ms` | Resplandor de la vitrina de honores y otros realces |
| `--fz-curva` | `cubic-bezier(0.22, 1, 0.36, 1)` | Curva de movimiento |
| `--fz-cielo-filtro` | `sepia(0.3) saturate(0.85)` en claro; `sepia(0.32) saturate(1.08) brightness(0.86) contrast(1.08)` en oscuro | Velo del paisaje de cabecera, como en Connect IV y Jade VI |

La ficha clara (marfil) y la oscura (nogal) se distinguen además por forma y
marca interior: la clara lleva un aro interior grabado y la oscura un lirio
estilizado; ambas tienen etiqueta textual accesible y símbolo en la
representación accesible. El contraste de ficha clara sobre casilla oscura es
8,89:1 y el de ficha oscura sobre casilla clara 11,59:1, calculados sobre los
valores propuestos.

El cuero teñido compartido con Connect IV (`public/art/materiales/textura-cuero-tenido.webp`,
300 × 300 px con alfa, original de colección) se aplica como mosaico repetido
a `--fz-grupo-cuero-tamano` en los paneles de grupo y en la columna de
ilustración de la ficha narrativa, bajo la luz cenital de `--fz-grupo-cuero-luz`
y con fusión `multiply`.

**Acentos de los tratados de la Academia.** Ocho pares de tokens
`--fz-academia-<tratado>` y `--fz-academia-<tratado>-papel`, adaptados de
Connect IV a la paleta de Firenze, en `src/web/tema.css` (tema claro, oscuro y
media noche):

| Token | Claro | Oscuro |
|---|---|---|
| `--fz-academia-centro` / `...-papel` | `#134e45` / `#0d3b34` | `#7fc8bb` / `#0d3b34` |
| `--fz-academia-doble-amenaza` / `...-papel` | `#7d2a25` / `#641d19` | `#d98b78` / `#641d19` |
| `--fz-academia-superpuestas` / `...-papel` | `#164a5c` / `#0f3445` | `#8bc5d6` / `#0f3445` |
| `--fz-academia-paridad` / `...-papel` | `#6b4226` / `#4a2c15` | `#d9ad78` / `#4a2c15` |
| `--fz-academia-defensa` / `...-papel` | `#3f6b1f` / `#2f4f16` | `#a8cf7f` / `#2f4f16` |
| `--fz-academia-iniciativa` / `...-papel` | `#4f3a80` / `#3a2a61` | `#c5a8ea` / `#3a2a61` |
| `--fz-academia-finales` / `...-papel` | `#8a4a26` / `#6b371a` | `#e3a47a` / `#6b371a` |
| `--fz-academia-analisis` / `...-papel` | `#1f4c6b` / `#163a53` | `#8fb8d8` / `#163a53` |

La portada de Academia de Estrategia usa esos acentos en el filete y el numeral
de cada portada de tratado y en la cabecera del panel; `src/web/styles.css`
conserva el token de grupo como respaldo. El acento de cada tratado se alinea con
el color dominante de su portada: `encerrar` (`doble-amenaza`, rojo), `esquinas`
(`defensa`, verde), `envenenadas` (`superpuestas`, azul), `movilidad` (`centro`,
verde azulado), `frontera` (`doble-amenaza`, rojo), `paridad` (`iniciativa`, morado),
`tempo` (`defensa`, verde) y `apertura` (`analisis`, azul marino). El mapa
`ACENTOS_TRATADO` de `src/web/app/App.vue` rige las tarjetas de Inicio y
`src/web/academia/Academia.vue` aplica la misma asignación en `.libro-*` y
`.academia-tratado-*`; `src/web/academiaArte.test.ts` comprueba que ambos
coinciden con la familia de color de la portada.

### 2.5 Reglas de color

- La fuente única de tokens es `src/web/tema.css`. El bloque oscuro se declara
  por `prefers-color-scheme` y por `data-apariencia="oscuro"` (el claro por
  `data-apariencia="claro"`), y debe permanecer idéntico en ambos lugares;
  `src/web/tema.test.ts` comprueba que no divergen y que los valores coinciden
  con §2.
- Los estados semánticos de victoria, derrota, empate y error se acompañan
  siempre de texto, icono o forma además del color.
- Los colores de grupo (verde inglés para personalidades y burdeos para
  adversarios) identifican el grupo y nunca comunican estado ni resultado; se
  acompañan siempre de nombre, icono de grupo y texto.
- Los estados de las casillas (jugada legal, última jugada, volteo) y de las
  fichas no dependen solo del color: usan marca, contorno, símbolo y texto
  accesible.
- Las sombras, velos y degradados con alfa usan canales RGB de tokens del mismo
  bloque para conservar el valor exacto en ambos temas.
- El tema oscuro no se obtiene con un filtro global; tiene sus propios valores,
  escenas nocturnas y superficies.
- Las barras de desplazamiento usan tokens del tema con contraste mínimo 3:1 y
  sin animación.

## 3. Tipografía

Implementada con tres familias libres bajo OFL servidas localmente, sin CDN,
con `font-display: swap`, subconjuntos latinos y su licencia junto a los
ficheros en `public/fonts/`. Se declaran en `public/fonts/fuentes.css`
(enlazado en `index.html`) y el service worker las precachea; `src/web/tema.test.ts`
y `src/web/pwa.test.ts` lo comprueban.

- **Titulares y cartelas**: **Cinzel** (mayúsculas de inscripción renacentista),
  con alternativa `Georgia, serif`.
- **Prosa e interfaz**: **Alegreya** (serif editorial), con cuerpo base de
  16 px e interlineado de 1,5–1,6.
- **Números, coordenadas y notación**: **Inconsolata** (cifras tabulares) para
  coordenadas `a`–`h` y `1`–`8`, marcadores, contadores, estadísticas y
  duración.

Roles:

- Titulares, nombres de secciones, nombres de personalidades y adversarios,
  títulos de tratados y lema usan la familia de titulares.
- Prosa, botones, navegación, formularios y textos de ayuda usan la familia de
  prosa.
- Coordenadas, cifras, contadores y notación usan la familia de números.
- Los textos de interfaz son HTML; no se incrustan en las ilustraciones. El
  emblema puede incluir la leyenda «El arte de la estrategia» como pieza
  gráfica, pero la interfaz ofrece siempre el nombre accesible en texto.
- Tamaños y jerarquía se definen por tamaño, peso y espaciado; se evita el
  texto inferior a 13 px en contenido funcional. Los titulares mantienen
  interlineado amplio para no recortar trazos descendentes.

## 4. Forma, profundidad y ornamentos

- **Mármol y manuscrito iluminado**: superficies de lectura claras y cálidas
  con textura contenida, sin ruido que reduzca la legibilidad.
- **Madera noble y cuero**: marcos, tablero, encuadernaciones y paneles de
  profundidad; la veta y el grano son sutiles y no compiten con el contenido.
- **Ornamentos dorados**: filetes, esquinas, separadores y remates finos que
  marcan jerarquía; el dorado nunca es el único portador de un estado ni se usa
  como texto de bajo contraste.
- **Luz y sombra**: profundidad en dos niveles (sombra contenida y sombra de
  panel), filo claro superior y esquinas de radio moderado. Se evita el exceso
  de marcos y el ornamento por el ornamento.
- **Filigranas y esquinas**: las piezas ornamentales se reservan a paneles
  principales (cabecera de Jugar y paneles de Academia, Progreso y
  Configuración); los paneles secundarios conservan un filete fino. La esquina
  ornamental se repite en las cuatro esquinerías, espejada según la esquina, y
  la filigrana central remata el panel por arriba.
- **Cartela ornamental**: solo si tiene función visual diferenciada y un
  consumidor real; no se añade como decoración sin uso.
- **Iconografía**: estilo coherente de grabado y color contenido, con el mismo
  lenguaje en navegación, acciones, modos y estados.
- **Botones con icono**: base común `.boton` (alto mínimo de 2,5 rem, borde de
  2 px y radio de 6 px) e icono `.boton-icono` de 1.25em, que acompaña siempre a
  la etiqueta en texto y nunca la sustituye (`src/web/estilos/08-buttons.css`).
- **Sin materiales ajenos**: nada de vidrio esmerilado, neón, plástico ni
  estéticas de otras ambientaciones de la colección.

## 5. Componentes

Los componentes consumen los tokens de `src/web/tema.css` y los
textos del diccionario único. Su implementación concreta corresponde al código;
este apartado fija el comportamiento visual esperado.

### 5.1 Cabecera y navegación

- Cabecera panorámica a ancho completo con uno de los **cinco paisajes
  exteriores** de Florencia y la Toscana (una sola ilustración por paisaje; el
  tema claro u oscuro aplica velo y tratamiento de luz, sin exigir una imagen
  distinta por tema), con el emblema centrado y una banda de navegación de cuero
  y oro debajo. Se muestra el encuadre completo o recortado sin deformar la imagen.
  El paisaje rota al pulsar la cabecera y vuelve a Inicio, como en Connect IV y
  Jade VI, sin recargar ni repetir de forma molesta. La imagen del paisaje dice
  velo con `filter: var(--fz-cielo-filtro)` (`sepia(0.3) saturate(0.85)` en
  claro; `sepia(0.32) saturate(1.08) brightness(0.86) contrast(1.08)` en
  oscuro), de modo que el cambio de tema la trata como en los proyectos
  hermanos, con transición de filtro que se anula con movimiento reducido.
- **Emblema FIRENZE** con lirio y «El arte de la estrategia»; el acceso al
  inicio no repite la navegación ni provoca saltos de composición.
- **Navegación principal**: Inicio, Jugar, Academia, Progreso y Configuración
  como secciones independientes, con estado activo visible y accesible (no solo
  color), iconografía coherente (un icono de la familia de `src/web/contenido/iconos.ts`
  junto a la etiqueta de cada sección) y acciones globales de sonido y tema como
  dos botones de icono de 44 × 44 px con icono de 24 px (`.accion-cabecera`):
  sonido con `sonidoActivo`/`sonidoSilenciado`, `aria-pressed` y preferencia
  `sonido`; apariencia que cicla automático → oscuro → claro con
  `ICONO_APARIENCIA`. En Configuración se conserva el selector de los tres modos.
- **Apariencia**: selector con tres modos —claro, oscuro y automático (sigue
  `prefers-color-scheme`)—. La elección se guarda en la preferencia
  `apariencia` de `firenze.preferencias` y se aplica con `data-apariencia` en el
  elemento raíz; el modo automático no fija atributo y sigue al sistema. El botón
  de apariencia de la cabecera muestra el icono del modo actual
  (`ICONO_APARIENCIA`) y cicla en orden automático → oscuro → claro; los botones
  de icono llevan nombre accesible en `aria-label` y el selector de Configuración
  mantiene la etiqueta visible.
- **Geometría**: las medidas de la cabecera y la barra coinciden con Connect IV y
  Jade VI: `.marca-cartela` con `width: min(430px, 70vw, 36vh)` y proporción
  `442/236` (`.header-emblema` con la misma proporción y `scale(1.06)`), interior
  de la barra de navegación de `54px` con `padding-block: 5px`, botones de
  navegación de `44px` e iconos de `24px`, y breakpoints 761-960, 760 y 640.
- En anchos estrechos la navegación se reorganiza en filas sin recorte ni
  desplazamiento horizontal; los destinos conservan nombre accesible y objetivo
  táctil suficiente.

### 5.2 Portada (Inicio)

Sigue el orden del PRD y toma Connect IV como referencia principal (y Jade VI
como secundaria): se copian su estructura, medidas, interacción y sistema de
color, adaptando solo los datos, los recursos y la paleta de Firenze. Orden:
cabecera; hero con escena día/noche de composición idéntica, antetítulo, título,
descripción, enfrentamiento de medallones, tira de indicadores y acciones;
sección «Elige cómo jugar» con las cuatro modalidades y el panel «La mesa en
juego / Así se juega una partida.»; protagonistas; Academia de Estrategia;
vitrina de honores; pie.

- El hero usa una columna de texto legible con velo localizado y, junto a ella,
  el **enfrentamiento de medallones** de la personalidad y el adversario activos
  (`medallonPersonajeActivo` y `medallonAdversarioActivo`, servidos por
  `src/web/contenido/elenco.ts`) separados por «vs», con sus nombres. Debajo, la **tira de
  indicadores** resume la colección: 5 personalidades, 5 adversarios, 4 modos,
  8 tratados y 8 condecoraciones (`INDICADORES_PORTADA`, derivado de los datos,
  no escrito a mano).
- **Fondo animado del hero (día y noche)**: sobre la escena estática se monta
  una capa de vídeo ambiental (`src/web/comun/FondoAnimado.vue`) con la misma máscara,
  encuadre y adaptación responsive que `.escena-inicio::before`, bajo el velo
  `::after`. En tema oscuro usa `public/art/escenas/portada-noche-v2.webm`
  (prioritario) y `.mp4` (alternativo) con póster y respaldo
  `escenas/portada-noche.webp`; en tema claro usa `public/art/escenas/portada-dia-v1.webm`
  (prioritario) y `.mp4` (alternativo) con póster y respaldo
  `escenas/portada-dia.webp`. Los vídeos son mudos, en bucle y sin controles; se
  definen por escena y variante en `src/web/contenido/escenas.ts` (`VIDEOS_ESCENAS`,
  `videoEscena`, `portada.dia` y `portada.noche`), sin recursos ficticios, y se
  precargan los dos WebM en la PWA mientras los MP4 se sirven bajo demanda.
- **Acciones del hero**: botones «Jugar ahora» (`iconos.jugar`, abre Jugar),
  «Configurar partida» (`iconos.configuracion`, abre Configuración) y «Entrar en
  la Academia.» (`iconos.academia`, abre Academia). Si hay una partida
  recuperable en curso aparece además el botón «Continuar partida» con el
  resumen del duelo y el icono de continuar; abre Jugar y mantiene el contrato
  de reanudación.
- **Elige cómo jugar**: cuatro tarjetas de modalidad con **emblema circular**
  (`icono-modalidad-clasica`, `icono-modalidad-rapida`,
  `icono-modalidad-mejor-de-tres` y `icono-modalidad-entrenamiento`), nombre y
  la descripción del PRD §6, sin inventar reglas ni alterar las de Reversi. Las
  tarjetas son informativas (no son botones de inicio de partida); la partida se
  inicia desde «Jugar ahora» o Configuración. La ayuda breve **«Cómo se juega»**
  se presenta en el panel editorial de la sección «La mesa en juego / Así se
  juega una partida.» junto al tablero de presentación.
- El **tablero de presentación** es ilustrativo y determinista, derivado de una
  secuencia legal; si se anima, se detiene al salir de la vista, con la pestaña
  oculta o con movimiento reducido.
- Los **protagonistas** se presentan en dos paneles (personalidades y
  adversarios, `PanelElenco`) con retrato, nombre, icono de grupo
  (`icono-personaje` / `icono-adversario`) y selección visible mediante
  distintivo y texto accesible; cada panel usa su código de color —verde inglés
  para personalidades y burdeos para adversarios— con el mosaico de cuero teñido;
  abrir una ficha narrativa no cambia la selección hasta confirmarla.
- La **Academia de Estrategia** ocupa un panel de color con esquinas y
  separador ornamental, etiqueta «Academia de Estrategia», titular «El
  conocimiento es tu ventaja.», descripción breve y botón «Entrar en la
  Academia.». A su derecha muestra las **ocho portadas del lote 08** (1200 ×
  1600 px, sin marcos) en rejilla de cuatro columnas, cada una con su número
  romano y título y acentos por tratado (`--fz-academia-*`); cada portada es un
  botón que abre su tratado en la vista Academia (`src/web/app/VistaInicio.vue` y
  `src/web/app/App.vue`).
  Las ocho capitulares del lote 08 se consumen en los tratados de la Academia.
- La **vitrina de honores** «La vitrina de honores.» usa el componente
  compartido `src/web/progreso/VitrinaHonores.vue` (copia de VitrinaLogros de Connect IV):
  medallones de las ocho condecoraciones, estado conseguido o bloqueado,
  contador real de la personalidad activa, subtítulo con su nombre y **tooltip
  en hover y foco** con nombre, descripción, estado y avance. Las tarjetas
  bloqueadas se distinguen por estado y tooltip, sin icono superpuesto. Incluye
  el enlace «Consultar mi progreso.» que abre Progreso.
- El pie conserva la jerarquía de identidad, lema y ornamento.

### 5.3 Configuración y preparación de partida

- La vista es la escena `escena-configuracion` con cabecera de sección (icono
  `configuracion`, título «Prepara la partida» y descripción «Elige tu
  personaje, adversario, modalidad y ayudas de juego.»), como Progreso y
  Academia; comparte con Progreso el ritmo de la escena (hueco de 26 px a 1440)
  y la escena interior limitada a `max-height: 100svh`
  (`src/web/estilos/04-content-scenes.css`).
- Rejilla de dos columnas `.config-rejilla` (formulario a la izquierda y
  `aside.config-previa` a la derecha) con grupos
  `fieldset.grupo.panel.pergamino`:
  - **Tu personaje**: cinco tarjetas con retrato, nombre y perfil; abren la
    ficha y la elección se confirma allí (`aria-pressed` en la tarjeta elegida).
  - **Rival**: cinco tarjetas con retrato, nombre de la figura, nombre del
    nivel, cinco puntos de nivel y descripción del nivel; abren la ficha del
    adversario.
  - **Modo**: radios con icono y nombre, y debajo la descripción del modo
    elegido.
  - **Color de las fichas**: tres tarjetas con las imágenes de ficha (negras,
    blancas, aleatorio) y nota de que el color no cambia las reglas ni la
    dificultad.
  - **Apariencia**: segmentado con `aria-pressed` (Automático, Claro, Oscuro).
  - Ajustes con interruptores `role="switch"` (Sugerencias, Avisos y Sonido, y
    «Animación de la portada», que persiste la preferencia `animacionFondo` y
    desactivado deja el fondo estático), con su descripción y la nota de que
    deshacer solo está disponible en entrenamiento.
- Previa: personaje y adversario elegidos (retrato que abre la ficha, nombre y
  descripción), tablero de muestra, resumen con Modalidad, Dificultad, Color y
  Ayudas, y botón principal «Comenzar el duelo» con icono. Los cambios se
  conservan en `firenze.preferencias`.
- A ≤980 px la previa se apila bajo el formulario; a ≤760 px las tarjetas pasan
  a rejilla adaptable y a ≤560 px los ajustes a una columna
  (`src/web/duelo/PreparacionPartida.vue`).

### 5.4 Duelo

- **Composición**: la misma rejilla que la arena de Connect IV: cabecera en fila
  con el título «El duelo» a la izquierda, chips de modalidad, nivel, color y
  serie a la derecha y botón de salir al inicio sobre burdeos oscuro
  (`.cabecera-salir`, 44 × 44 px con icono de cerrar); debajo, rejilla de tres
  columnas `1fr minmax(410px, min(58%, 112svh - 276px)) 1fr` con áreas
  `humano tablero rival` / `. mensajes .` / `. vitrina .`; a ≤1120 px pasa a dos
  columnas y a ≤640 px a una.
- **Escena**: la escena de Jugar se muestra entera, a todo el ancho y a su
  proporción original 1672:941 (`.escena-jugar::before`, `aspect-ratio`), sin
  desenfoque ni velo propios, y se desvanece al pie tras la arena; el tablero
  ilustrado queda bajo el tablero interactivo, que lo tapa.
- **Tablero 8×8**: cuadrícula de 64 casillas con texturas de mármol en las
  claras y nogal en las oscuras, relieve y surco entre casillas; el marco
  ornamental se atenúa con un velo (`.board-marco::before`). Coordenadas
  `a`–`h` y `1`–`8` siempre legibles, en medallones circulares dentro del marco
  alineados con las 64 casillas (`.files` y `.ranks`), sin reducir el área de
  juego.
- **Fichas**: marfil (claras) y nogal oscuro (negras), al 89 % de la casilla,
  con aro, sombra y brillo que les dan volumen; forma, marca y etiqueta
  accesible. Nunca se identifican solo por color.
- **Casillas legales**: marca visible (punto, contorno o símbolo) y nombre
  accesible; las jugadas ilegales no alteran el tablero ni el turno.
- **Última jugada**: resaltado discontinuo diferenciado de las casillas legales;
  la sugerencia usa un rombo distinto del punto de casilla legal.
- **Volteo**: animación breve de transición de la ficha (`fz-volteo-ficha`,
  340 ms) cuando el movimiento reducido lo permite; se anula con
  `prefers-reduced-motion` y el estado final es siempre inmediato y legible.
- **Barra de estado, marcador y turno**: barra de tres zonas —Negras, estado
  central y Blancas— con la ficha y el recuento real de cada bando y el marcador
  dentro; el `border-image` usa `barra-marcador` (azul) para tu turno, victoria
  y empate, y `barra-turno` (burdeos) para turno rival y derrota. El centro
  muestra el turno con texto, el icono de resultado cuando lo hay y el chip
  «Pensando…» mientras responde el rival; el pase se anuncia de forma visible y
  accesible.
- **Avisos**: solo aparecen cuando tienen contenido, en el contenedor
  `.mesa-mensajes` con `role="status"` y `aria-live="polite"`, que se colapsa
  cuando está vacío (`:empty`) sin desplazar el tablero; usan `.aviso` o
  `.aviso-amenaza` con icono, y los errores o bloqueos llevan `role="alert"`.
- **Resultado**: victoria, derrota o empate con texto, símbolo y color
  semántico, sin depender del color; el diálogo de resultado muestra el
  marcador final, el motivo, el resultado de serie cuando la hay y la acción
  «Siguiente ronda» o «Jugar de nuevo». La presentación de desbloqueo de
  condecoraciones se muestra en cola, con la ilustración de la condecoración
  conseguida junto al texto, y el cierre repetido no duplica datos.
- **Paneles de duelo**: copiados de Connect IV, alineados por arriba con la mesa
  (`align-self: start`), sin estirarse ni centrarse: etiqueta («El desafiante»
  o el nombre del rival), medallón de la figura, nombre (en el rival, el nivel),
  descripción, muestra de ficha con su color (marfil o nogal), separador y, en
  el desafiante, tiempo, movimientos y mejor racha; el panel usa el código de
  color de su grupo (verde inglés o burdeos) y el mosaico de cuero teñido, y
  pulsar el medallón abre su ficha narrativa.
- **Acciones**: dentro del panel del rival, tras el separador, con el título
  «Acciones». Los botones de ayuda van en pergamino (lección «Encerrar y voltear
  fichas», «Sugerir jugada», «Aviso» y «Deshacer» en entrenamiento) y los de
  gestión van separados por `.acciones-divisor` en esmalte primario («Siguiente
  ronda» o «Jugar de nuevo» al terminar), madera oscura («Nueva partida») o
  destructivo burdeos («Salir al inicio»); sugerencia y aviso aparecen según las
  preferencias. El resultado de serie se muestra como chip de la cabecera.
- **Vitrina de honores**: bajo el tablero, en la columna central del duelo, se
  muestra la misma pieza compacta de Connect IV (`src/web/progreso/VitrinaHonores.vue`, clase
  `vitrina-arena`): título «La vitrina de honores.» y medallones de las ocho
  condecoraciones con su estado real y **tooltip en hover y foco**, con
  resplandor en las recién conseguidas al cerrar el resultado; sin tapar el
  tablero ni generar desbordamiento. Las ocho portadas y las ocho capitulares
  del lote 08 están en uso en la portada y en la Academia.
- **Mesa y marco**: el tablero es el objeto central; el resto de paneles no
  compite por atención. Las ayudas y avisos se muestran en un área propia que no
  provoca saltos ni desplaza el tablero.

### 5.5 Academia de Estrategia

- Índice con los ocho tratados en orden fijo, con portada, número romano, título
  y resumen; cada portada abre su tratado. Incluye el acceso «Practicar en una
  partida» que lleva a Configuración (`src/web/academia/componentes/AcademiaIndice.vue`).
- Vista de tratado con cabecera editorial, portada, contexto, ficha didáctica
  con conceptos clave, explicación con la capitular ilustrada como inicial del
  primer párrafo y principio estratégico (`src/web/academia/componentes/AcademiaLectura.vue`).
- Pestañas **Demostración** y **Práctica** con el tablero de la misma escala
  que el duelo (`src/web/academia/Academia.vue`). La demostración avanza paso a
  paso con controles de anterior, siguiente, indicador de paso y reinicio
  (`src/web/academia/componentes/AcademiaDemoPanel.vue`).
- Ejercicio interactivo con selección de casilla, pista, comprobar, ver solución
  y reinicio; los aciertos, errores y la pista se anuncian en una región viva.
  La cabecera usa el título breve «Ejercicio» y el enunciado completo se muestra
  debajo como párrafo de lectura, siguiendo la separación de Jade VI.
  La evaluación solo acepta la solución canónica fijada para cada tratado; los
  intentos ilegales o insuficientes no alteran la posición
  (`src/web/academia/componentes/AcademiaPracticaPanel.vue`).
- El taller tiene relleno lateral propio para separar el tablero del borde del
  panel, sin cambiar el componente `Board`. La conclusión usa una columna
  contraíble y altura natural, alineada arriba, en lugar de estirarse al alto
  de la lectura; sus elementos de texto permiten contraer el ancho intrínseco.
- Navegación al tratado anterior y siguiente y vuelta al índice
  (`src/web/academia/componentes/AcademiaNavegacion.vue` y `src/web/academia/componentes/AcademiaCabeceraLeccion.vue`).
  Los controles de demostración y práctica
  deben caber en móvil sin recortes ni desbordamiento; el estado es efímero y
  no se persiste ni escribe en las claves del duelo.
- Portada de respaldo tipográfica con el número romano si faltara una imagen.
- Las ocho portadas y las ocho capitulares del lote 08 se consumen en esta
  vista; la portada de Inicio abre el tratado elegido. La lección breve
  «Encerrar y voltear fichas» permanece disponible desde el duelo. La
  verificación anterior en navegador de la Academia está registrada en `fz-16`
  (tablero local). La corrección posterior de jerarquía, conclusión, separación
  del tablero y alineación de acentos con las portadas se comprobó por
  estructura, tipos, 221 pruebas y compilación sin abrir navegador; Alfredo
  revisó el resultado y lo aceptó visualmente el 1 de enero de 2027 («revisado y
  ok»). Esa aceptación cubre la revisión visual de la Academia, no una auditoría
  global de accesibilidad.

### 5.6 Progreso y honores

- La vista es el port de Progreso de Connect IV y Jade VI con la paleta y los
  datos de Firenze: cabecera de sección con icono y descripción, estado vacío
  con acceso a jugar, fila de indicadores y rejilla de doce columnas con
  paneles de Resultados (donut de latón con los tres resultados y cifras
  centrales), Evolución (polilínea de las últimas doce partidas con los niveles
  Victoria, Empate y Derrota, fecha inicial y final y flecha del sentido
  antiguo → reciente), barras de porcentaje de victorias por dificultad y por
  modalidad con el detalle `victorias/total · porcentaje` y escala 0–50–100 %,
  Actividad de 14 días con marca de nivel y fechas cada tres días,
  Condecoraciones e Historial reciente. Los componentes `src/web/progreso/ProgresoDonut.vue`,
  `src/web/progreso/ProgresoLinea.vue`, `src/web/progreso/ProgresoBarras.vue` y `src/web/progreso/ProgresoActividad.vue` viven en
  `src/web/progreso/` y consumen solo tokens `--fz-*`.
- Los márgenes laterales son los del contenedor de Jade VI
  (`max(1rem, (100% - 1180px) / 2)`), y el ritmo de la vista, los indicadores,
  los paneles y la rejilla usan las mismas medidas que Jade VI: separación entre
  bloques de 1–1,6 rem (cabecera → indicadores → rejilla → condecoraciones →
  historial, 26 px en 1440), rejilla de 0,75–1 rem, paneles con relleno lateral
  e inferior de 0,9–1,3 rem, banda superior que deja libre la esquina
  ornamentada y radio de 14 px, indicadores con relleno de 0,8–1,1 rem, título
  de 0,72 rem y cifra de 1,35–1,9 rem.
- La escena interior de Academia, Progreso y Configuración se ancla arriba y se
  limita a una pantalla (`max-height: 100svh`), de modo que no se redimensiona
  con el alto del contenido ni al filtrar o paginar, como `.escena-clara` de
  Connect IV.
- Estadísticas e historial son de la personalidad activa. El selector de
  personalidad de las condecoraciones está dentro de su panel, con botones
  segmentados, y solo cambia la vitrina consultada.
- Historial en tabla con resultado, nivel, modo, fecha, duración (`m:ss`) y
  movimientos; filtro segmentado por resultado, paginación de ocho entradas y
  estado vacío propio del filtro. En anchos estrechos las filas pasan a flujo
  con la etiqueta delante de la duración y los movimientos.
- Vitrina de las ocho condecoraciones con estado conseguido o bloqueado, avance
  real y nombre accesible; el contador nombra la personalidad consultada. La
  portada y la columna central del duelo usan el componente compartido
  `src/web/progreso/VitrinaHonores.vue` con medallones y tooltips. El diálogo de desbloqueo
  muestra la versión conseguida. Las portadas y las capitulares del lote 08
  están en uso en la portada y en la Academia.
- Gráficos y barras usan los colores semánticos con etiqueta y patrón, no solo
  color; la barra de avance bloqueada usa el tono neutro `--fz-text-tenue`.
- Los paneles de pergamino llevan adorno de esquina en la esquina superior
  izquierda y en la inferior derecha (imagen de esquina al 190 %, 30 px, opacidad
  0,75), como los `.pergamino` de Connect IV; el panel de Condecoraciones añade
  la filigrana arriba y abajo con esquinas de 36 px, como `.pergamino.logros`.
  Los paneles que ya montan `EsquinasPanel` o los de Academia con esquinas
  propias no las repiten.

### 5.7 Fichas narrativas

- Un único diálogo modal accesible para las diez figuras (cinco personalidades
  y cinco adversarios), abierto desde portada, configuración y duelo, de hasta
  1040 × 820 px con dos mitades; la ilustración llega hasta 760 px de alto
  (86dvh) y los controles se superponen en los bordes con 46 px: cierre arriba
  centrado y flechas laterales de anterior y siguiente.
- La columna de la ilustración usa el color del grupo (verde inglés o burdeos)
  con el mosaico de cuero teñido; los botones conservan icono y etiqueta
  textual.
- Contiene ficha de cuerpo entero cargada bajo demanda, nombre, tipo, perfil,
  indumentaria, ambientación, cita y, en adversarios, nivel y dificultad.
- En portada y configuración permite confirmar la elección; en el duelo es
  informativa.
- Navegación circular dentro del mismo grupo con botones y flechas laterales sin
  mezclar personalidades y adversarios; `Escape` y el cierre devuelven el foco
  al origen.
- La ilustración tiene alternativa textual; si falla la carga del cuerpo entero
  se muestra el retrato de la figura como respaldo, y si tampoco hay retrato se
  conserva un respaldo tipográfico.

### 5.8 Pie

- Pie común en las cinco secciones, oculto durante la lección: separador
  ornamental centrado sobre la banda ilustrada con identidad FIRENZE, lema «El
  arte de cambiar el destino» y ornamento, integrada con el fondo del tema y
  legible en ambos.
- La banda se muestra a ancho completo con tope de 1000 px
  (`src/web/estilos/17-footer.css`).
- En anchos estrechos la ilustración y la leyenda se apilan sin solaparse ni
  generar desbordamiento horizontal; la composición no desborda a 320 px
  (comprobación visual en navegador pendiente).
- El pie no tapa controles ni compite con el contenido; no incluye enlaces
  externos ni recursos remotos.

## 6. Movimiento y `prefers-reduced-motion`

- Las transiciones de vista se limitan al contenido y evitan animar el tablero
  o retrasar su interactividad; entrar o salir del duelo no espera animación.
- Las demás escenas y fondos permanecen estáticos durante la carga y los
  cambios de vista; el cambio de tema puede fundir la escena diurna y la
  nocturna con la misma composición, sin movimiento. La excepción es el vídeo
  ambiental de la portada (`src/web/comun/FondoAnimado.vue`, diurno o nocturno según el tema):
  arranca tras el primer pintado sin parpadeo porque debajo permanece la imagen
  estática, se detiene al abandonar Inicio o con la pestaña oculta
  (`visibilitychange`) y no se activa con la preferencia `animacionFondo`
  desactivada.
- El volteo de fichas y el resaltado de la última jugada explican el cambio de
  estado con duración breve; las microinteracciones de botones y tarjetas usan
  `--fz-duracion-micro`.
- Los avisos de ayuda y los desbloqueos aparecen sin tapar el tablero ni
  bloquear la lectura del resultado.
- Con `prefers-reduced-motion: reduce` se anulan las animaciones decorativas, el
  volteo animado, el vídeo ambiental de la portada, el fundido de tema y las
  transiciones de vista; los cambios de color, opacidad y contorno breves que
  comunican estado se conservan. Nada queda oculto esperando una animación.
- El contenido nunca depende de JavaScript para ser visible: sin animación o
  sin observador de intersección, todo se muestra desde el primer momento.

## 7. Responsive y accesibilidad visual

- Sin desbordamiento horizontal a **1440, 1024, 768, 390 y 320 px**, en ambos
  temas.
- El tablero es la pieza central en todos los anchos; las columnas se apilan sin
  perder el orden de lectura ni la legibilidad de coordenadas.
- A partir de 1024 px la portada puede usar dos columnas en protagonistas y
  Academia; a 768 px se simplifican columnas y controles; a 390 y 320 px todo
  se apila, la navegación se reorganiza y los botones de ancho completo
  permanecen alcanzables.
- Objetivo de contraste WCAG 2.2 AA para texto, componentes, foco y estados en
  ambos temas; el objetivo táctil cumple el mínimo de 24 × 24 px CSS.
- Foco visible con anillo de 3 px y desplazamiento de 2 px, con contraste AA
  sobre el fondo del componente; sobre fondos oscuros se usa el token de oro o
  foco claro del panel.
- No se depende solo del color: piezas con forma, símbolo y etiqueta; casillas
  legales, última jugada y volteo con marca; estados con texto o icono.
- Los diálogos modales cumplen el contrato de foco: nombre y descripción,
  foco inicial, trampa de foco, cierre con `Escape`, fondo inerte y devolución
  del foco al origen.
- `lang="es"` en el documento y textos alternativos en las imágenes relevantes;
  las ilustraciones decorativas llevan `alt=""` y `aria-hidden="true"`.
- Las regiones vivas anuncian turno, jugada, pase, resultado, desbloqueo y
  errores de práctica.

## 8. Inventario previsto de arte por lotes

La producción de imágenes es responsabilidad de ChatGPT en coordinación con
Alfredo. El orquestador prepara los prompts por lotes y registra los bloqueos o
dependencias que impidan solicitarlos. Ningún lote con nombres de personalidades,
adversarios, tratados o condecoraciones se solicita hasta que el PO apruebe sus
nombres y perfiles. Las dimensiones son objetivos de integración y pueden
ajustarse si ChatGPT entrega otra resolución o proporción, según §9. El
inventario servido y la trazabilidad de los lotes recibidos están en
[`art-inventory.md`](art-inventory.md) y el catálogo visual en
`.explanations/art-catalog/firenze-asset-catalog.pdf`.

### Lote 1 — Identidad y cabecera

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Emblema FIRENZE con lirio y «El arte de la estrategia» | 1 | 1600 × 640 px (con alfa) | PNG | Cabecera, portada y pie |
| Cartela ornamental independiente | 0 | — | — | No se solicita en el lote 1: el emblema asume su función; solo se valoraría si una vista futura necesita una cartela propia con consumidor real |
| Favicon | 1 | 512 × 512 px | PNG | Pestaña e icono de la aplicación |
| Cabeceras exteriores de Florencia y la Toscana | 5 | 1920 × 640 px | PNG opaco | Cabecera |

### Lote 2 — Escenas interiores día/noche

Cuatro parejas de escenas de **idéntica composición** por pareja, cambiando
solo la luz (día y noche). El estudio humanista queda reservado para una futura
escena ambiental interior y no se solicita en este lote. Los protagonistas de la
portada se producirán posteriormente como recursos independientes.

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Escena de portada | 1 pareja (2) | 1920 × 1080 px | PNG opaco | Hero de Inicio |
| Escena de duelo | 1 pareja (2) | 1920 × 1080 px | PNG opaco | Fondo de Jugar |
| Escena de Academia | 1 pareja (2) | 1920 × 1080 px | PNG opaco | Fondo de Academia |
| Escena de Honores/Configuración | 1 pareja (2) | 1920 × 1080 px | PNG opaco | Fondo de Progreso y de Configuración (secciones independientes) |

### Lote 3 — Tablero, fichas, marcos, barras, materiales y texturas

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Mesa o marco del tablero | 1 | 1600 × 1600 px | PNG con alfa | Marco del tablero 8×8 |
| Ficha clara (marfil) y ficha oscura (nogal) | 2 | 512 × 512 px | PNG con alfa | Fichas y muestras de configuración |
| Barra de estado del duelo (marcador y turno) | 1–2 | 1200 × 240 px | PNG con alfa | Barra de estado del duelo |
| Textura de nogal | 1 | 1024 × 1024 px | PNG sin alfa | Tablero, marcos y paneles |
| Textura de mármol o papel | 1 | 1024 × 1024 px | PNG sin alfa | Superficies de lectura |
| Textura de cuero | 1 | 512 × 512 px | PNG con alfa | Encuadernaciones y fichas |
| Textura de cuero teñido (colección Connect IV) | 1 | 300 × 300 px | PNG con alfa | Mosaico de paneles de grupo y ficha narrativa |
| Manuscrito iluminado base | 1 | 1200 × 1600 px | PNG | Fondo editorial de Academia |

Las texturas se usan con baja densidad; no sustituyen el color de tokens ni
reducen el contraste del texto.

### Lote 4 — Elenco: personalidades y adversarios

**Recibido e integrado** como lote artístico 06 el 1 de enero de 2027
(`docs/art-requests/06-elenco.md`): 30 piezas servidas en `public/art/elenco/`,
originales en `docs/art/originals/lote-06/` y catálogo tipado en
`src/web/contenido/elenco.ts`. El elenco está aprobado por Alfredo: cinco personalidades
humanas (El Estratega, La Ingeniosa, El Profesor, La Humanista y El Capitán),
que no alteran reglas ni dificultad y acumulan su propio historial y
condecoraciones, y cinco adversarios, uno por nivel del rival (El Aprendiz en
principiante, El Rival en fácil, La Mecenas en normal, El Consejero en difícil y
El Magnífico en experto), con sus perfiles, indumentarias, ambientaciones y
citas. Ninguna figura es histórica real.

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Retrato de personalidad y adversario | 10 (5 + 5) | 512 × 512 px | PNG | Portada, configuración y respaldo de ficha |
| Medallón de duelo | 10 (5 + 5) | 512 × 512 px (con alfa) | PNG | Paneles del duelo |
| Ficha de cuerpo entero | 10 (5 + 5) | 1024 × 1536 px (con alfa) | PNG | Diálogo de ficha narrativa |

### Lote 5 — Iconografía

**Recibido** como lote artístico 04 el 1 de enero de 2027: 33 iconos de
256 × 256 px con transparencia, servidos en WebP con alfa. **Recibido** también
el lote artístico 07 el 1 de enero de 2027: 2 iconos de 256 × 256 px con alfa
(el busto para personalidades y las espadas cruzadas para adversarios),
servidos en `public/art/iconos/` y declarados en `src/web/contenido/iconos.ts`. El
1 de enero de 2027 se retiraron de `public/art/iconos/` los dos iconos del
lote 04 sin consumidor visual (estado bloqueado y candado), que se conservan
como originales sin servir; `src/web/contenido/iconos.ts` queda con 33 claves, todas con
consumo visual actual —incluidos reiniciar, comprobar y ver solución en la
Academia— (`docs/art-requests/04-iconografia.md`,
`docs/art-requests/07-iconos-elenco.md`, `docs/art-inventory.md` §2.6 y §4).

Un solo estilo para navegación, modos, acciones y estados, con margen homogéneo
y misma lectura en tema claro y oscuro.

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Iconos de navegación y acciones | 18–24 | 256 × 256 px (con alfa) | PNG | Inicio, jugar, academia, progreso/configuración, sonido, tema, continuar, cerrar, anterior, siguiente, confirmar, sugerencia, aviso, deshacer, abandonar, nueva partida |
| Iconos de modalidad | 4 | 256 × 256 px (con alfa) | PNG | Clásica, rápida, mejor de tres, entrenamiento |
| Iconos de estado | 3 | 256 × 256 px (con alfa) | PNG | Victoria, derrota, empate |
| Iconos del elenco (lote 07) | 2 | 256 × 256 px (con alfa) | PNG | Cabecera de paneles de grupo y botones de elegir personalidad o adversario |

### Lote 6 — Academia

Aprobado por el PO el 1 de enero de 2027: propuesta en [`academia.md`](academia.md)
y solicitud en [`art-requests/08-academia.md`](art-requests/08-academia.md).

**Recibido** como lote artístico 08 el 1 de enero de 2027: 16 PNG RGBA con
transparencia real servidos como WebP con alfa sin reescalar en
`public/art/academia/` (8 portadas de tratado de 1200 × 1600 px y 8 capitulares
de 512 × 512 px), con originales en `docs/art/originals/lote-08/` y el ZIP
`firenze-arte-lote-08-academia.zip`. Las 8 portadas tienen consumo visual en la
portada de Inicio con acentos por tratado y en el índice y la cabecera de cada
tratado; las 8 capitulares se muestran como inicial del primer párrafo de su
tratado en la Academia (`docs/art-requests/08-academia.md`,
`docs/art-inventory.md` §2.9). Alfredo registró la aceptación visual del lote 08
y de la portada el 1 de enero de 2027 («ya está todo revisado y ok»), y aceptó
visualmente la interfaz de la Academia el 1 de enero de 2027 («revisado y ok»);
su verificación en navegador está registrada en `fz-16` (tablero local).

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Portada de tratado | 8 | 1200 × 1600 px (3:4, con alfa) | PNG | Índice, portada y cabecera del tratado |
| Capitular ilustrada | 4–8 | 512 × 512 px (con alfa) | PNG | Inicial del primer párrafo; respaldo tipográfico si falta |

### Lote 7 — Condecoraciones

Ocho tipos de condecoración reutilizados por las cinco personalidades; no se
producen cuarenta ilustraciones distintas. Aprobado por el PO el 1 de enero de
2027: propuesta en [`condecoraciones.md`](condecoraciones.md) y solicitud en
[`art-requests/09-condecoraciones.md`](art-requests/09-condecoraciones.md).

**Recibido** como lote artístico 09 el 1 de enero de 2027: 16 PNG RGBA con
transparencia real de 800 × 960 px servidos como WebP con alfa sin reescalar en
`public/art/condecoraciones/` (8 tipos × versión conseguida y bloqueada), con
originales en `docs/art/originals/lote-09/` y el ZIP
`firenze-arte-lote-09-condecoraciones.zip`. La vitrina de honores compartida
(`src/web/progreso/VitrinaHonores.vue`) muestra la versión conseguida o bloqueada en la portada y
en la columna central del duelo, y Progreso conserva su vitrina detallada; el diálogo
de desbloqueo muestra las conseguidas (`docs/art-requests/09-condecoraciones.md`,
`docs/art-inventory.md` §2.10). Alfredo registró la aceptación visual del lote
09 el 1 de enero de 2027 («ya está todo revisado y ok»).

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Condecoración conseguida | 8 | 800 × 960 px (con alfa) | PNG | Vitrina, progreso y desbloqueo |
| Condecoración bloqueada | 8 | 800 × 960 px (con alfa) | PNG | Vitrina y progreso |

### Lote 8 — Ornamentos y pie

**Recibido** como lote artístico 05 el 1 de enero de 2027: 4 PNG RGBA con
transparencia servidos como WebP con alfa sin reescalar; el separador y la
filigrana se muestran en la cabecera de los paneles principales, la esquina en
las cuatro esquinerías espejadas y la banda en el pie común con el separador
encima (`docs/art-requests/05-ornamentos-y-pie.md`, `docs/art-inventory.md`
§2.7). Alfredo registró la aceptación visual del lote 05 el 1 de enero de 2027
(«ya está todo revisado y ok»).

| Pieza | Cantidad | Dimensiones objetivo | Formato | Uso |
|---|---:|---|---|---|
| Separador ornamental | 1 | 1200 × 120 px (con alfa) | PNG | Entre secciones y filetes |
| Esquina ornamental | 1 | 240 × 240 px (con alfa) | PNG | Paneles principales |
| Filigrana central | 1 | 640 × 72 px (con alfa) | PNG | Paneles principales |
| Banda ilustrada del pie | 1 | 1920 × 640 px (con alfa) | PNG | Pie común |

Los ornamentos simples pueden vectorizarse después a SVG si se conserva la
forma aprobada; el PNG original queda como fuente.

## 9. Entrega de arte y trazabilidad

- **Formato de entrega**: PNG original de máxima calidad, generado por ChatGPT,
  con transparencia real cuando la pieza la requiera y sin texto, interfaz,
  marcas de agua ni bordes de hoja salvo el emblema. Una imagen por encargo,
  con referencia adjunta del mismo rol para conservar coherencia.
- **Conservación**: los originales se guardan en un directorio documental fuera
  del directorio servido; la optimización al formato servido (WebP, AVIF o PNG)
  se hace después y conserva los originales.
- **Resolución o proporción distinta**: si ChatGPT entrega mayor resolución o
  una proporción ligeramente distinta, se conservan los originales y se
  integra mediante recorte, encuadre o escala sin perder la composición
  aprobada ni deformar la imagen. No se sustituye una imagen aprobada sin
  autorización de Alfredo.
- **Proceso por lotes**: el orquestador prepara los prompts por lote, adjunta
  las referencias del mismo rol y registra los bloqueos cuando faltan nombres,
  perfiles o decisiones del PO. La generación masiva no empieza hasta que el PO
  apruebe muestras de estilo de cada familia.
- **Trazabilidad**: el inventario final de recursos servidos identificará para
  cada fichero su función, dimensiones, formato, peso, origen y estado de uso
  visual. Este apartado es el inventario previsto, no el inventario servido.

## 10. Criterios de calidad y verificación

1. **Contraste medido sobre el render**: además del cálculo sobre tokens de §2,
   se mide el contraste de píxeles del render final en ambos temas y en los
   anchos soportados; ningún texto funcional queda por debajo de AA. Los tokens
   no sustituyen la medición.
2. **Teclado y foco**: los recorridos principales (inicio, configuración, duelo
   completo, Academia, ejercicio, progreso, ficha narrativa, resultado y
   desbloqueo) se completan con teclado; el foco es visible y sigue un orden
   coherente; los diálogos atrapan y devuelven el foco.
3. **Movimiento reducido**: con la preferencia activa no hay animación
   decorativa, volteo animado, fundido de tema ni transición de vista; todo el
   contenido es visible de inmediato.
4. **Sin desbordamiento**: comprobación en navegador a 1440, 1024, 768, 390 y
   320 px en ambos temas.
5. **Comprobación en navegador headless**: capturas y comprobaciones en Chromium
   sin ventana con emulación de ancho, tema y movimiento reducido. Se distingue
   la emulación del dispositivo físico; otros navegadores, lectores de pantalla
   y móviles físicos quedan como comprobaciones pendientes hasta que se hagan.
6. **Recursos locales**: ninguna petición de red en ejecución; fuentes, arte y
   sonido sintetizado son locales o generados; el inventario servido
   corresponde a los ficheros referenciados.
7. **Aceptación visual de Alfredo**: la dirección artística, la paleta
   definitiva, la tipografía y las muestras de cada lote se aceptan antes de
   producir el inventario completo. Ninguna comprobación automática sustituye
   esa revisión.
8. **Coherencia día/noche**: cada pareja de escenas conserva composición y
   encuadre; el cambio de tema no desplaza ni sustituye elementos.
9. **Sin verificación declarada**: lo que no se haya comprobado se declara como
   pendiente; este documento no acredita resultados de pruebas ni aceptaciones
   no realizadas.
