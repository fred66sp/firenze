export const ORNAMENTOS = {
  separador: "ornamentos/separador-ornamental.webp",
  esquina: "ornamentos/esquina-ornamental.webp",
  filigrana: "ornamentos/filigrana-central.webp",
  bandaPie: "pie/banda-pie.webp",
} as const;

export type ClaveOrnamento = keyof typeof ORNAMENTOS;

export type RecursosOrnamentos = Readonly<Record<ClaveOrnamento, string>>;

export function rutaOrnamento(base: string, clave: ClaveOrnamento): string {
  return `${base}art/${ORNAMENTOS[clave]}`;
}

export function recursosOrnamentos(base: string): RecursosOrnamentos {
  return {
    separador: rutaOrnamento(base, "separador"),
    esquina: rutaOrnamento(base, "esquina"),
    filigrana: rutaOrnamento(base, "filigrana"),
    bandaPie: rutaOrnamento(base, "bandaPie"),
  };
}
