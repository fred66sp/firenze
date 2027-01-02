import type { SequenceStep } from "../leccion/lesson.ts";
import {
  applySequence,
  DEMO_MOVES,
  DEMO_START,
  DEMO_STEPS,
  EXERCISE_MOVES,
  EXERCISE_START,
  evaluateExercise,
} from "../leccion/lesson.ts";
import type { Color, Position, Square } from "../motor/reversi.ts";
import { applyMove, initialPosition } from "../motor/reversi.ts";

export type Justificacion = "movilidad" | "frontera" | "paridad";

export interface Demo {
  readonly semilla: readonly Square[];
  readonly inicio: Position;
  readonly jugadas: readonly Square[];
  readonly pasos: readonly SequenceStep[];
}

export interface Exercise {
  readonly semilla: readonly Square[];
  readonly inicio: Position;
  readonly solucion: Square;
  readonly alternativasRechazadas: readonly string[];
}

export interface PlanPaso {
  readonly jugada: Square;
  readonly criterio: Justificacion;
  readonly valor: number;
}

interface Comun {
  readonly numero: number;
  readonly numeroRomano: string;
  readonly titulo: string;
  readonly inicial: string;
  readonly demo: Demo;
  readonly ejercicio: Exercise;
}

export type Tratado =
  | (Comun & {
      readonly id: "encerrar";
      readonly demo: Demo & { readonly volteos: readonly Square[] };
      readonly ejercicio: Exercise & {
        readonly volteos: readonly Square[];
        readonly direcciones: number;
      };
    })
  | (Comun & {
      readonly id: "esquinas";
      readonly demo: Demo & { readonly estable: readonly Square[] };
      readonly ejercicio: Exercise & { readonly esquina: Square };
    })
  | (Comun & {
      readonly id: "envenenadas";
      readonly demo: Demo & { readonly esquina: Square; readonly envenenada: Square };
      readonly ejercicio: Exercise & { readonly esquinasLibres: readonly Square[] };
    })
  | (Comun & {
      readonly id: "movilidad";
      readonly demo: Demo & {
        readonly contraste: Square;
        readonly movilidadRival: number;
        readonly movilidadContraste: number;
      };
      readonly ejercicio: Exercise & { readonly movilidadRival: number };
    })
  | (Comun & {
      readonly id: "frontera";
      readonly demo: Demo & {
        readonly contraste: Square;
        readonly fronteraInicial: number;
        readonly fronteraJugada: number;
        readonly fronteraContraste: number;
      };
      readonly ejercicio: Exercise & {
        readonly fronteraInicial: number;
        readonly fronteraSolucion: number;
        readonly movilidadRival: number;
      };
    })
  | (Comun & {
      readonly id: "paridad";
      readonly demo: Demo & {
        readonly region: readonly Square[];
        readonly ultimaJugada: Color;
      };
      readonly ejercicio: Exercise & {
        readonly region: readonly Square[];
        readonly ultimaJugada: Color;
        readonly ganador: Color;
      };
    })
  | (Comun & {
      readonly id: "tempo";
      readonly demo: Demo & { readonly pase: Color };
      readonly ejercicio: Exercise & { readonly pase: Color };
    })
  | (Comun & {
      readonly id: "apertura";
      readonly demo: Demo & { readonly plan: readonly PlanPaso[] };
      readonly ejercicio: Exercise & {
        readonly movilidadRival: number;
        readonly fronteraPropia: number;
        readonly paridad: number;
      };
    });

const SEMILLA_VACIA: readonly Square[] = [];

function aplicarSemilla(semilla: readonly Square[]): Position {
  let posicion = initialPosition();
  for (const jugada of semilla) {
    const resultado = applyMove(posicion, jugada);
    if (!resultado.ok) {
      throw new Error(`Jugada de semilla no legal: ${jugada} (${resultado.reason})`);
    }
    posicion = resultado.position;
  }
  return posicion;
}

function crearDemo(semilla: readonly Square[], jugadas: readonly Square[]): Demo {
  const inicio = aplicarSemilla(semilla);
  return { semilla, inicio, jugadas, pasos: applySequence(inicio, jugadas) };
}

function crearEjercicio(
  semilla: readonly Square[],
  solucion: Square,
  alternativasRechazadas: readonly string[],
): Exercise {
  const inicio = aplicarSemilla(semilla);
  const resultado = applyMove(inicio, solucion);
  if (!resultado.ok) {
    throw new Error(`Solución de ejercicio no legal: ${solucion} (${resultado.reason})`);
  }
  return { semilla, inicio, solucion, alternativasRechazadas };
}

const resultadoE3 = evaluateExercise(EXERCISE_START, "e3");
if (resultadoE3.status !== "solved") {
  throw new Error("El ejercicio del tratado I no resuelve e3");
}

export const TRATADOS: readonly Tratado[] = [
  {
    id: "encerrar",
    numero: 1,
    numeroRomano: "I",
    titulo: "Encerrar y voltear fichas",
    inicial: "E",
    demo: {
      semilla: SEMILLA_VACIA,
      inicio: DEMO_START,
      jugadas: DEMO_MOVES,
      pasos: DEMO_STEPS,
      volteos: ["d4"],
    },
    ejercicio: {
      semilla: EXERCISE_MOVES,
      inicio: EXERCISE_START,
      solucion: "e3",
      alternativasRechazadas: ["c3", "c7", "b4"],
      volteos: ["d4", "e4"],
      direcciones: 2,
    },
  },
  {
    id: "esquinas",
    numero: 2,
    numeroRomano: "II",
    titulo: "Las esquinas y las fichas estables",
    inicial: "L",
    demo: {
      ...crearDemo(
        ["f5", "f6", "d3", "g5", "g7", "e7", "g6", "h8", "g8", "f8", "f7", "f4", "g4", "h7"],
        ["e6"],
      ),
      estable: ["h8", "g8", "f8", "h7"],
    },
    ejercicio: {
      ...crearEjercicio(["e6", "f6", "f5", "f4", "g7"], "h8", ["c5", "f7"]),
      esquina: "h8",
    },
  },
  {
    id: "envenenadas",
    numero: 3,
    numeroRomano: "III",
    titulo: "Casillas envenenadas: la X y la C",
    inicial: "C",
    demo: {
      ...crearDemo(
        ["d3", "c3", "f5", "e3", "c2", "d2", "e2", "g6", "g5", "b1", "c5", "f1", "e1", "f6"],
        ["b2", "a1"],
      ),
      esquina: "a1",
      envenenada: "b2",
    },
    ejercicio: {
      ...crearEjercicio(
        [
          "f5",
          "d6",
          "c6",
          "b6",
          "c7",
          "e6",
          "c5",
          "e3",
          "f4",
          "c4",
          "f6",
          "c8",
          "e2",
          "f2",
          "b5",
          "g3",
          "b3",
          "e7",
          "d8",
          "c3",
          "f7",
          "d2",
          "e1",
          "a4",
          "c1",
          "g5",
          "g4",
          "a2",
          "h2",
          "g6",
          "d3",
          "d1",
          "b8",
          "d7",
          "h5",
          "g8",
          "f8",
          "h6",
          "b4",
          "f3",
          "h8",
          "f1",
          "a5",
          "h4",
          "c2",
          "a7",
          "a3",
        ],
        "a6",
        ["b1", "b2", "b7", "g7", "e8"],
      ),
      esquinasLibres: ["a1", "h1", "a8"],
    },
  },
  {
    id: "movilidad",
    numero: 4,
    numeroRomano: "IV",
    titulo: "Movilidad: las opciones del rival",
    inicial: "M",
    demo: {
      ...crearDemo(["f5"], ["f6"]),
      contraste: "f4",
      movilidadRival: 4,
      movilidadContraste: 5,
    },
    ejercicio: {
      ...crearEjercicio(["f5", "f6"], "e6", ["d3", "c4", "f7"]),
      movilidadRival: 2,
    },
  },
  {
    id: "frontera",
    numero: 5,
    numeroRomano: "V",
    titulo: "La frontera: no exponer fichas",
    inicial: "F",
    demo: {
      ...crearDemo(
        ["d3", "e3", "f5", "e6", "f6", "g4", "f2", "c6", "g6", "f3", "g3", "c2", "g5", "e2"],
        ["f4"],
      ),
      contraste: "b1",
      fronteraInicial: 10,
      fronteraJugada: 9,
      fronteraContraste: 14,
    },
    ejercicio: {
      ...crearEjercicio(
        ["c4", "c5", "b6", "b3", "c3", "b5", "f6", "c2", "d6", "f4", "b4", "a4", "f3", "a6", "a3"],
        "a5",
        ["f5", "e6", "a2"],
      ),
      fronteraInicial: 9,
      fronteraSolucion: 8,
      movilidadRival: 9,
    },
  },
  {
    id: "paridad",
    numero: 6,
    numeroRomano: "VI",
    titulo: "Paridad y final de partida",
    inicial: "P",
    demo: {
      ...crearDemo(
        [
          "c4",
          "c5",
          "f6",
          "c3",
          "b4",
          "a3",
          "b6",
          "b5",
          "b2",
          "c2",
          "a4",
          "e3",
          "a6",
          "a1",
          "d6",
          "d7",
          "f2",
          "b3",
          "c6",
          "a5",
          "e6",
          "c7",
          "d8",
          "f5",
          "a7",
          "c8",
          "g6",
          "d3",
          "c1",
          "e8",
          "f7",
          "d1",
          "b8",
          "d2",
          "f4",
          "h5",
          "f8",
          "b7",
          "a8",
          "g3",
          "g4",
          "f3",
          "a2",
          "b1",
          "e7",
          "g5",
          "e2",
          "g1",
          "g2",
          "e1",
          "h7",
          "h6",
          "h4",
          "h3",
          "h2",
          "h1",
          "f1",
        ],
        ["h8", "g7", "g8"],
      ),
      region: ["g7", "g8", "h8"],
      ultimaJugada: "white",
    },
    ejercicio: {
      ...crearEjercicio(
        [
          "f5",
          "f6",
          "f7",
          "e3",
          "c3",
          "c4",
          "f3",
          "f4",
          "g3",
          "e6",
          "c6",
          "g4",
          "c5",
          "g2",
          "g5",
          "b2",
          "g1",
          "h6",
          "c2",
          "h3",
          "h4",
          "b7",
          "e2",
          "e1",
          "c7",
          "h1",
          "h2",
          "d3",
          "d6",
          "e7",
          "f2",
          "d2",
          "f8",
          "b5",
          "b4",
          "e8",
          "b6",
          "g8",
          "f1",
          "d7",
          "d1",
          "a4",
          "b1",
          "h5",
          "a6",
          "b3",
          "a8",
          "g6",
          "a3",
          "a2",
          "b8",
          "c1",
          "a1",
          "a7",
          "c8",
          "d8",
          "a5",
        ],
        "h7",
        ["g7", "h8"],
      ),
      region: ["g7", "h7", "h8"],
      ultimaJugada: "black",
      ganador: "black",
    },
  },
  {
    id: "tempo",
    numero: 7,
    numeroRomano: "VII",
    titulo: "Tempo y pases",
    inicial: "T",
    demo: {
      ...crearDemo(["c4", "c3", "e6", "b4", "a4", "a5", "b2"], ["a3"]),
      pase: "black",
    },
    ejercicio: {
      ...crearEjercicio(
        [
          "d3",
          "c3",
          "b3",
          "b2",
          "b1",
          "f4",
          "f6",
          "c4",
          "f3",
          "a2",
          "b5",
          "d2",
          "g4",
          "a1",
          "d1",
          "e6",
          "e7",
          "f7",
          "a3",
          "g7",
          "d6",
          "c1",
          "h8",
          "a4",
          "g8",
          "e1",
          "b4",
        ],
        "c2",
        ["e3", "h4", "a5", "c5", "b6", "c6", "d7"],
      ),
      pase: "black",
    },
  },
  {
    id: "apertura",
    numero: 8,
    numeroRomano: "VIII",
    titulo: "Apertura y plan de partida",
    inicial: "A",
    demo: {
      ...crearDemo(SEMILLA_VACIA, ["d3", "c3", "b3", "b2"]),
      plan: [
        { jugada: "d3", criterio: "movilidad", valor: 3 },
        { jugada: "c3", criterio: "movilidad", valor: 4 },
        { jugada: "b3", criterio: "frontera", valor: 5 },
        { jugada: "b2", criterio: "paridad", valor: 0 },
      ],
    },
    ejercicio: {
      ...crearEjercicio(["d3"], "c3", ["e3", "c5"]),
      movilidadRival: 4,
      fronteraPropia: 3,
      paridad: 0,
    },
  },
];
