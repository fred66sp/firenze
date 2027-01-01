import type { Tratado } from './tratados.ts';

export interface ContenidoTratado {
  readonly resumen: string;
  readonly conceptos: readonly string[];
  readonly explicacion: readonly string[];
  readonly principio: string;
  readonly demoInicio: string;
  readonly pasos: readonly string[];
  readonly demoCierre: string;
  readonly enunciado: string;
  readonly pista: string;
  readonly acierto: string;
  readonly conclusion: string;
}

export const CONTENIDOS: Readonly<Record<Tratado['id'], ContenidoTratado>> = {
  encerrar: {
    resumen:
      'Encerrar y voltear fichas es la operación básica del Reversi: una jugada legal coloca una ficha propia y rodea en línea al menos una ficha rival.',
    conceptos: ['Jugada legal', 'Encierro en línea', 'Volteo', 'Ocho direcciones'],
    explicacion: [
      'En el Reversi, una jugada legal coloca una ficha propia en una casilla vacía y encierra en línea una o más fichas rivales entre la ficha colocada y otra ficha propia, en cualquiera de las ocho direcciones. Todas las fichas encerradas se voltean al color de quien juega.',
      'Sin una línea cerrada por fichas propias no hay jugada: que la casilla esté vacía no basta. Por eso cada movimiento cambia el tablero en dos sentidos a la vez: añade una ficha y convierte las que quedan encerradas.',
    ],
    principio:
      'La regla fundamental del Reversi es encerrar fichas rivales en línea para voltearlas; sin línea cerrada no hay jugada.',
    demoInicio:
      'Desde la posición inicial, con las negras al turno, las blancas ocupan d4 y e5 y las negras ocupan e4 y d5. En esa configuración el tablero solo ofrece cuatro jugadas legales a las negras.',
    pasos: [
      'Las negras juegan en d3 y colocan una ficha en esa casilla; la línea vertical d3-d4-d5 encierra la ficha blanca de d4 contra la ficha negra de d5. Al quedar entre dos negras, d4 se voltea a negra y el turno pasa a las blancas.',
    ],
    demoCierre:
      'La jugada no se limita a ocupar una casilla: forma una línea cerrada entre d3 y d5 y convierte d4. Así se ve que una jugada legal nace de un encierro y termina volteando las fichas encerradas.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, juega la casilla legal que encierra y voltea dos fichas negras en dos direcciones distintas.',
    pista:
      'Busca una casilla vacía que forme a la vez una línea vertical y otra diagonal con fichas blancas al otro extremo. Las jugadas que solo cierran una dirección no cumplen el objetivo.',
    acierto:
      'e3 forma dos líneas cerradas: d4 queda entre e3 y c5 en diagonal, y e4 entre e3 y e5 en vertical. Las dos fichas negras se voltean a blancas en direcciones distintas.',
    conclusion:
      'Cada jugada del Reversi se comprueba con la misma pregunta: qué línea cerrada forma y cuántas fichas rivales encierra. Si no hay línea cerrada, la casilla no es legal; si la hay, todas las fichas encerradas se voltean.',
  },
  esquinas: {
    resumen:
      'Las esquinas y las fichas estables son las piezas que ya no pueden cambiar de color en ninguna continuación legal: una esquina es el anclaje más evidente del tablero.',
    conceptos: ['Esquina', 'Ficha estable', 'Cadena de borde', 'Volteo imposible'],
    explicacion: [
      'Las esquinas son las cuatro casillas de los vértices del tablero: a1, h1, a8 y h8. Una ficha colocada en una esquina no puede voltearse porque ninguna línea del tablero puede atravesarla con fichas propias a ambos lados.',
      'Una ficha estable es la que ya no puede cambiar de color en ninguna continuación legal de la partida. Una cadena contigua de fichas propias en el borde, anclada en una esquina ocupada, suele reunir esa condición. Comprobar las respuestas inmediatas de esta posición no demuestra estabilidad general: solo verifica que las jugadas legales actuales del rival no las voltean.',
      'Ocupar una esquina no gana por sí solo la partida, pero asegura una ficha que el rival no podrá voltear y da pie a cadenas estables en el borde.',
    ],
    principio:
      'Ocupar una esquina y las cadenas del borde que de ella dependen asegura fichas estables para el final de la partida.',
    demoInicio:
      'En la posición de la demostración, las blancas ya ocupan la esquina h8 y la cadena contigua del borde formada por f8, g8 y h7. Las negras tienen el turno y disponen de dos jugadas legales: e6 y d8.',
    pasos: [
      'Las negras juegan e6 y voltean f5; es una jugada legal que no toca ninguna de las cuatro fichas blancas de la cadena: h8, g8, f8 y h7. En esta posición, el motor confirma que ni e6 ni la otra jugada legal negra, d8, voltea esas casillas.',
    ],
    demoCierre:
      'Después de e6, la esquina h8 y la cadena f8, g8 y h7 siguen siendo blancas. La esquina no admite volteo y, en esta posición, las dos respuestas legales negras no alcanzan la cadena: siguen siendo blancas tras ambas.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, juega la casilla que asegura una esquina para las blancas y comprueba que esa ficha permanece estable tras cualquier respuesta negra.',
    pista:
      'Mira la esquina h8: está libre y es una jugada legal para las blancas. Al ocuparla, su ficha ya no podrá voltearse en ninguna respuesta posterior.',
    acierto:
      'h8 ocupa la esquina y voltea g7, f6 y e5 en diagonal. Después, en cualquier respuesta legal negra, h8 sigue blanca: la esquina ya es estable.',
    conclusion:
      'Las esquinas son el anclaje del tablero: una ficha en ellas no puede voltearse. Antes de dar una esquina por segura, comprueba con el motor qué jugadas legales tiene el rival y si la cadena del borde permanece de tu lado.',
  },
  envenenadas: {
    resumen:
      'Cuidado con las casillas envenenadas: la X y la C son las vecinas de una esquina que pueden regalar al rival la esquina que abre el borde.',
    conceptos: ['Casilla X', 'Casilla C', 'Esquina libre', 'Entrega de esquina'],
    explicacion: [
      'Cerca de cada esquina hay casillas especialmente peligrosas: la X es la casilla diagonal a la esquina, como b2 para a1 o g7 para h8, y las C son las dos contiguas en ortogonal, como a2 y b1 para a1. Ocuparlas puede abrir al rival la línea que entra en la esquina.',
      'Que una casilla sea X o C no la convierte automáticamente en ilegal: la pregunta es si, después de tu jugada, el rival tiene la esquina como jugada legal. Evitarlas mientras la esquina no esté controlada o la jugada no sea segura es el criterio de este tratado.',
    ],
    principio:
      'Evitar las casillas X y C mientras la esquina no esté controlada o la jugada no sea segura.',
    demoInicio:
      'En la posición de la demostración, la esquina a1 está libre y las negras tienen el turno. La casilla b2 es la X de a1: la diagonal que lleva directamente a la esquina.',
    pasos: [
      'Las negras juegan b2, la X de a1. Es una jugada legal que voltea c2, pero al ocupar b2 deja a las blancas la esquina a1 como jugada legal: la esquina queda expuesta.',
      'Las blancas juegan a1, ocupan la esquina y voltean b2. La ficha de a1 ya no podrá voltearse y la negra de b2 pasa a blanca; las blancas ganan el anclaje del borde.',
    ],
    demoCierre:
      'La jugada b2 parecía ganar c2, pero entregó a1; con a1 las blancas ocupan una esquina imposible de voltear y recuperan b2. El precio de una casilla X no es inmediato: se mide por la esquina que abre al rival.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, elige la jugada legal que no entrega ninguna de las esquinas libres al rival y evita las casillas X y C.',
    pista:
      'Las esquinas libres son a1, h1 y a8. Comprueba qué jugadas legales dejan al rival alguna de esas esquinas; las casillas X y C de a1 y de a8 son las candidatas a descartar.',
    acierto:
      'a6 voltea a5, a4, a3, b5, c4 y d3, y deja a las negras sin ninguna de las tres esquinas libres como jugada legal. No es X ni C de ninguna de esas esquinas: a1, h1 y a8.',
    conclusion:
      'Las casillas X y C no son malas por su nombre, sino por lo que permiten después: si al ocuparlas el rival puede jugar una esquina libre, la jugada entrega un anclaje y un borde. Antes de mover, comprueba las esquinas libres y las respuestas legales del rival.',
  },
  movilidad: {
    resumen:
      'Movilidad es el número de jugadas legales de cada bando: reducir las del rival y conservar las propias es una guía práctica para elegir.',
    conceptos: ['Movilidad', 'Jugadas legales', 'Pase forzado', 'Fin de partida'],
    explicacion: [
      'Movilidad es la cantidad de jugadas legales que un bando tiene en una posición. Si un jugador se queda sin ninguna mientras el otro sí tiene, debe pasar; si ambos se quedan sin jugadas legales, la partida termina aunque queden casillas vacías.',
      'Jugar para reducir las jugadas legales del rival y conservar las propias es una guía estratégica, no una garantía: una jugada con menos opciones para el rival puede fallar por otros motivos, como entregar una esquina o empeorar la frontera. Por eso conviene medir la movilidad con el motor y revisar el resto del tablero.',
    ],
    principio:
      'Jugar para reducir las jugadas legales del rival y conservar las propias.',
    demoInicio:
      'En la posición de la demostración, tras la jugada previa de las negras en f5, las blancas tienen el turno. Varias jugadas blancas son legales; comparamos f6 con la alternativa f4.',
    pasos: [
      'Las blancas juegan f6 y voltean e5. Después, el motor cuenta 4 jugadas legales para las negras: d3, c4, e6 y f7. La alternativa f4 también es legal, pero deja a las negras 5 jugadas legales: c3, d3, e3, f3 y g3.',
    ],
    demoCierre:
      'En esta posición, f6 deja al rival con 4 opciones frente a las 5 que conserva con f4. La movilidad se contó con las jugadas legales que calcula el motor, no con una impresión del tablero.',
    enunciado:
      'En la posición del ejercicio, con las negras al turno, elige la jugada legal que deja a las blancas con menos jugadas legales sin entregar una esquina.',
    pista:
      'Compara cuántas jugadas legales le quedan a las blancas después de cada movimiento negro. La mejor opción puede voltear una sola ficha: mide las respuestas legales de las blancas tras cada candidata.',
    acierto:
      'e6 voltea e5 y deja a las blancas solo 2 jugadas legales: f4 y d6. Es el mínimo de respuestas rivales entre las jugadas legales negras y no entrega ninguna esquina.',
    conclusion:
      'Contar la movilidad del rival es una comprobación objetiva que el motor ofrece en cada posición. Úsala como parte del plan, junto con la seguridad de las esquinas y la frontera, pero no como único criterio: menos jugadas rivales no siempre significa ventaja si la jugada regala una esquina o expone fichas.',
  },
  frontera: {
    resumen:
      'Frontera es el conjunto de fichas propias en contacto con una casilla vacía; reducirla protege líneas y limita las entradas del rival.',
    conceptos: ['Frontera', 'Ficha expuesta', 'Casilla vacía', 'Ocho direcciones'],
    explicacion: [
      'Fichas fronterizas son las fichas propias que tocan al menos una casilla vacía, aunque sea en diagonal. Cuantas más fichas propias haya en la frontera, más líneas abiertas tiene el rival para encerrarlas y voltearlas.',
      'Reducir la frontera propia no significa encerrarse sin más: se busca refugiar las fichas en posiciones interiores o estables, sin ceder movilidad ni una esquina. El motor cuenta como frontera cada ficha propia con alguna vecina vacía en las ocho direcciones.',
    ],
    principio:
      'Reducir las fichas propias en contacto con casillas vacías y refugiar las fichas en posiciones interiores o estables.',
    demoInicio:
      'En la posición de la demostración, con las negras al turno, el motor cuenta 10 fichas negras en la frontera.',
    pasos: [
      'Las negras juegan f4 y voltean e4. Tras la jugada, la frontera negra baja de 10 a 9 fichas. La alternativa b1 también es legal y voltea c2, d3 y e4, pero sube la frontera negra hasta 14 fichas.',
    ],
    demoCierre:
      'La comparación es directa: f4 reduce la exposición de las negras a 9 fichas fronterizas, mientras b1 la sube a 14. En esta posición, b1 consigue más volteos inmediatos, pero deja más fichas negras en contacto con casillas vacías.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, elige la jugada legal que reduce la frontera propia sin ceder movilidad ni una esquina.',
    pista:
      'Cuenta las fichas blancas que tocan casillas vacías antes y después de cada jugada legal. La solución también debe mantener el número de respuestas negras en el mínimo y no regalar esquinas.',
    acierto:
      'a5 voltea b4 y baja la frontera blanca de 9 a 8 fichas. Deja a las negras 9 jugadas legales, el mínimo posible, y ninguna esquina libre como respuesta: reduce la exposición sin ceder movilidad ni esquinas.',
    conclusion:
      'La frontera mide cuántas fichas propias quedan expuestas a las casillas vacías. Una jugada que aumenta los volteos puede empeorar la frontera; por eso conviene comparar ambas cifras antes de elegir.',
  },
  paridad: {
    resumen:
      'Paridad y final de partida: en una región de casillas vacías, la última jugada decide el reparto; contar las casillas ayuda a saber a quién corresponde.',
    conceptos: ['Paridad', 'Región de casillas vacías', 'Última jugada', 'Orden de turno'],
    explicacion: [
      'Paridad es la relación entre el número de casillas vacías de una región y el orden de turno. En el final de una partida, las casillas vacías de una región se van jugando por turnos y la última jugada decide cuántas fichas quedan en ella; contar las casillas ayuda a saber a quién le toca esa última jugada.',
      'Con un número impar de casillas vacías y un orden alternado sin pases, quien empieza la región también juega la última; con un número par, la última corresponde al otro bando. En una posición real el rival puede elegir otra casilla o forzar un pase, así que la paridad orienta el cálculo, pero el motor debe confirmar las continuaciones.',
      'Una jugada en la región no siempre cierra la partida por sí sola: a veces solo asegura que, juegue lo que juegue el rival, la última casilla de la región caerá de nuestro lado.',
    ],
    principio:
      'Contar las casillas vacías de cada región y controlar la última jugada para quedarse con la paridad favorable.',
    demoInicio:
      'En la posición de la demostración solo quedan tres casillas vacías: g7, g8 y h8, que forman una sola región. Las blancas tienen el turno.',
    pasos: [
      'Las blancas juegan h8 y voltean h2, h3, h4, h5, h6 y h7. La región baja de tres casillas a dos y el turno pasa a las negras.',
      'Las negras juegan g7 y voltean g6. Queda una sola casilla vacía en la región, g8, y el turno vuelve a las blancas.',
      'Las blancas juegan g8 y voltean g5, g6, f7 y g7. Era la última casilla vacía del tablero: ninguno de los dos bandos tiene ya jugadas legales y la partida termina con las blancas jugando la última de la región.',
    ],
    demoCierre:
      'Con tres casillas vacías y las blancas al turno, la última jugada de la región correspondió a las blancas. En la demostración se jugaron las tres casillas y g8 cerró el tablero; la paridad permite prever quién juega la última si la región se disputa alternadamente.',
    enunciado:
      'En la posición del ejercicio, con las negras al turno, juega la casilla legal que asegura que la última jugada de la región g7, h7, h8 sea negra y que el resultado final favorezca a las negras en cualquier continuación legal.',
    pista:
      'La región tiene tres casillas vacías y juegan las negras. Comprueba todas las continuaciones legales de cada candidata: no basta con que una línea funcione; la última jugada de la región y el ganador deben cumplirse siempre.',
    acierto:
      'h7 voltea g6 y deja dos casillas vacías en la región. Juegue las blancas g7 o h8, las negras jugarán la otra como última casilla de la región y el resultado final será negro en ambos casos. h7 no completa la partida por sí sola: asegura la paridad de la región.',
    conclusion:
      'En el final, contar las casillas vacías de cada región dice a quién corresponde la última jugada si se juegan alternadamente. Esa lectura orienta la elección, pero una jugada solo queda justificada cuando se comprueban sus continuaciones con el motor: paridad y marcador final deben cumplirse.',
  },
  tempo: {
    resumen:
      'Tempo y pases: si un bando no tiene jugada legal y el otro sí, el primero pasa automáticamente y el que jugó conserva el turno.',
    conceptos: ['Pase automático', 'Tempo', 'Jugada legal', 'Turno'],
    explicacion: [
      'Tempo y pases dependen de una regla del Reversi: si un bando no tiene ninguna jugada legal y el otro sí, el primero pasa automáticamente. No se permite pasar cuando existe al menos una jugada legal, y la partida solo termina cuando ninguno de los dos puede jugar.',
      'Forzar el pase del rival permite al bando que acaba de jugar encadenar dos jugadas seguidas y administrar el orden de turno. La jugada que fuerza el pase debe comprobarse con el motor: no basta con que el rival parezca incómodo, tiene que quedarse sin ninguna jugada legal.',
    ],
    principio:
      'Forzar el pase del rival y administrar el orden de turno para encadenar jugadas propias.',
    demoInicio:
      'En la posición de la demostración, las blancas tienen el turno y disponen de la jugada legal a3. Las negras aún no están sin jugadas antes de ese movimiento.',
    pasos: [
      'Las blancas juegan a3 y voltean a4. Después de esa jugada, las negras no tienen ninguna jugada legal mientras las blancas sí conservan jugadas: el motor registra el pase automático de las negras y devuelve el turno a las blancas.',
    ],
    demoCierre:
      'a3 no se limita a voltear a4: deja a las negras sin jugadas legales y provoca su pase. Las blancas vuelven a mover de inmediato y encadenan dos turnos.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, elige la jugada legal que fuerza el pase automático de las negras y conserva una jugada legal para las blancas después del pase.',
    pista:
      'Después de cada jugada legal blanca, cuenta las respuestas legales de las negras: solo una las deja en cero y mantiene jugadas blancas para volver a mover.',
    acierto:
      'c2 voltea b3 y deja a las negras sin ninguna jugada legal; el motor marca el pase de las negras y devuelve el turno a las blancas, que conservan jugadas legales para continuar. Las demás jugadas legales dan al menos una respuesta a las negras.',
    conclusion:
      'Un pase forzado regala una jugada extra en el mismo cambio de turno. Búscalo cuando puedas dejar al rival sin jugadas legales y conserves las tuyas, y comprueba siempre el pase con el motor: no se declara pase si el rival tiene alguna jugada.',
  },
  apertura: {
    resumen:
      'Apertura y plan de partida: desde la posición inicial las negras solo tienen cuatro jugadas legales; la apertura observa movilidad, frontera y equilibrio material, medidas distintas de la paridad de regiones del final.',
    conceptos: ['Apertura', 'Movilidad', 'Frontera', 'Equilibrio material', 'Paridad de regiones'],
    explicacion: [
      'Apertura y plan de partida: desde la posición inicial, las negras solo tienen cuatro jugadas legales: d3, c4, f5 y e6. Las blancas responden y cada jugada cambia tres medidas que conviene mirar juntas: las jugadas legales del rival como movilidad, las fichas propias en contacto con casillas vacías como frontera y la diferencia de fichas en el marcador como equilibrio material. Este equilibrio material no es la paridad de regiones del tratado VI, que cuenta casillas vacías y última jugada en el final.',
      'La apertura fija el equilibrio de movilidad, frontera y equilibrio material. Encadenar esas tres medidas en un plan coherente en cada jugada evita elegir solo por el número de volteos inmediatos; ninguna de las tres, por separado, decide la partida. La paridad de casillas vacías y la última jugada de cada región se estudian al final, cuando quedan regiones por cerrar.',
    ],
    principio:
      'Encadenar movilidad, frontera y paridad en un plan de partida coherente en cada jugada.',
    demoInicio:
      'La demostración parte de la posición inicial, con las negras al turno. Las cuatro jugadas legales negras son d3, c4, f5 y e6, y el plan encadena cuatro jugadas con un criterio distinto en cada paso: movilidad, movilidad, frontera y equilibrio material.',
    pasos: [
      'Las negras juegan d3 y voltean d4. El criterio es la movilidad: la jugada deja 3 jugadas legales a las blancas, el valor mínimo de la apertura, que comparten las cuatro opciones iniciales.',
      'Las blancas responden c3 y voltean d4. De nuevo manda la movilidad: c3 deja a las negras 4 jugadas legales, frente a las 5 que dejan e3 o c5.',
      'Las negras juegan b3 y voltean c3. El criterio pasa a la frontera: la frontera negra queda en 5 fichas, el valor mínimo entre las jugadas legales, compartido con c4, f5 y e6.',
      'Las blancas juegan b2 y voltean c3. El criterio es el equilibrio material: el marcador queda igualado, con 0 de diferencia para las blancas, el valor máximo entre las jugadas legales de esa posición, que todas quedan en 0. Es equilibrio de fichas; no confundir con la paridad de casillas vacías del final.',
    ],
    demoCierre:
      'La secuencia d3, c3, b3, b2 es legal de principio a fin y cada paso se justifica con una medida del motor: movilidad en d3 y c3, frontera en b3 y equilibrio material en b2. El plan no persigue una sola cifra: alterna criterios según lo que ofrece la posición, sin confundir el equilibrio material con la paridad de regiones del final.',
    enunciado:
      'En la posición del ejercicio, con las blancas al turno, elige la jugada legal que mantiene un plan conjunto: reduce o mantiene la movilidad rival en el mínimo, conserva la frontera propia en el mínimo, mantiene el equilibrio material en el máximo (marcador igualado o favorable) y no entrega esquinas.',
    pista:
      'Mide las tres cifras de cada jugada legal: cuántas respuestas dejan a las negras, cuántas fichas blancas quedan en la frontera y qué diferencia de marcador resulta. La solución es la que deja menos respuestas negras sin empeorar la frontera ni el equilibrio material; esta medida no es la paridad de casillas vacías del final.',
    acierto:
      'c3 voltea d4 y deja a las negras 4 jugadas legales, la cifra mínima entre las tres opciones; la frontera blanca queda en 3, también mínima, y el marcador queda igualado con 0 de diferencia para las blancas, el máximo equilibrio material. No entrega ninguna esquina.',
    conclusion:
      'En la apertura no basta con una buena cifra aislada: movilidad, frontera y equilibrio material se leen juntas en cada jugada. Un plan coherente comprueba esas tres medidas con el motor y elige la jugada que no empeora ninguna sin regalar una esquina; la paridad de regiones y la última jugada pertenecen al final de la partida.',
  },
};
