import { initialPosition, play, type Position } from '../motor/reversi.ts';
import { buscarJugada, type ResultadoIa } from './ia.ts';
import { NIVELES_IA, type NivelIa } from './niveles.ts';

const SECUENCIA =
  'f5 d6 c5 b6 b5 f4 a7 c6 e6 b7 c4 a6 a5 f6 c7 a8 d7 e7 f7 c8 g4 a4 g6 g5 h6 h5 d8 h3'.split(
    ' ',
  );

interface PosicionBateria {
  readonly nombre: string;
  readonly position: Position;
}

function posicionTras(jugadas: readonly string[]): Position {
  let posicion = initialPosition();
  for (const jugada of jugadas) {
    const resultado = play(posicion, jugada);
    if (!resultado.ok) {
      throw new Error(`Secuencia de benchmark ilegal en ${jugada}`);
    }
    posicion = resultado.position;
  }
  return posicion;
}

const POSICIONES: readonly PosicionBateria[] = [
  { nombre: 'inicial', position: initialPosition() },
  { nombre: 'apertura', position: posicionTras(SECUENCIA.slice(0, 8)) },
  { nombre: 'medio', position: posicionTras(SECUENCIA.slice(0, 16)) },
  { nombre: 'final', position: posicionTras(SECUENCIA) },
];

function azarDeterminista(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 0x100000000;
  };
}

function ejecutar(
  position: Position,
  nivel: NivelIa,
  semilla: number,
): { resultado: ResultadoIa | null; ms: number } {
  const inicio = performance.now();
  const resultado = buscarJugada(position, nivel, {
    ahora: () => performance.now(),
    azar: azarDeterminista(semilla),
  });
  return { resultado, ms: performance.now() - inicio };
}

function formatear(valor: string | number, ancho: number): string {
  return String(valor).padStart(ancho);
}

const anchos = [12, 12, 8, 7, 8, 11];
const cabecera = ['Posición', 'Nivel', 'Jugada', 'Nodos', 'Prof.', 'ms', 'Puntuación'];
console.log(
  [
    cabecera[0]?.padEnd(anchos[0] ?? 0),
    cabecera[1]?.padEnd(anchos[1] ?? 0),
    cabecera[2]?.padEnd(anchos[2] ?? 0),
    formatear(cabecera[3] ?? '', anchos[3] ?? 0),
    formatear(cabecera[4] ?? '', anchos[4] ?? 0),
    formatear(cabecera[5] ?? '', anchos[5] ?? 0),
    formatear(cabecera[6] ?? '', anchos[6] ?? 0),
  ].join('  '),
);

let semilla = 20261231;
for (const { nombre, position } of POSICIONES) {
  for (const nivel of NIVELES_IA) {
    semilla += 1;
    const { resultado, ms } = ejecutar(position, nivel.id, semilla);
    if (resultado === null) {
      throw new Error(`Sin jugada para ${nombre} en ${nivel.id}`);
    }
    const puntuacion = resultado.puntuacion === 0 ? 0 : resultado.puntuacion;
    console.log(
      [
        nombre.padEnd(anchos[0] ?? 0),
        nivel.id.padEnd(anchos[1] ?? 0),
        resultado.jugada.padEnd(anchos[2] ?? 0),
        formatear(resultado.nodos, anchos[3] ?? 0),
        formatear(resultado.profundidad, anchos[4] ?? 0),
        formatear(ms.toFixed(1), anchos[5] ?? 0),
        formatear(puntuacion, anchos[6] ?? 0),
      ].join('  '),
    );
  }
}
