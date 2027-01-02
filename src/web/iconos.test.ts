import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { test } from "node:test";
import { ICONOS } from "./contenido/iconos.ts";

const CLAVES = [
  "inicio",
  "jugar",
  "academia",
  "progreso",
  "configuracion",
  "sonidoActivo",
  "sonidoSilenciado",
  "temaAutomatico",
  "temaClaro",
  "temaOscuro",
  "continuar",
  "cerrar",
  "anterior",
  "siguiente",
  "confirmar",
  "sugerencia",
  "aviso",
  "deshacer",
  "abandonar",
  "nuevaPartida",
  "reiniciar",
  "comprobar",
  "verSolucion",
  "modalidadClasica",
  "modalidadRapida",
  "modalidadMejorDeTres",
  "modalidadEntrenamiento",
  "estadoVictoria",
  "estadoDerrota",
  "estadoEmpate",
  "personaje",
  "adversario",
] as const;

const DIRECTORIO_ICONOS = resolve(process.cwd(), "public", "art", "iconos");

test("ICONOS define las 32 claves servidas con rutas únicas", () => {
  assert.deepEqual(Object.keys(ICONOS).sort(), [...CLAVES].sort());
  const rutas = Object.values(ICONOS);
  assert.equal(rutas.length, 32);
  assert.equal(new Set(rutas).size, 32);
  for (const ruta of rutas) {
    assert.match(ruta, /^iconos\/icono-[a-z-]+\.webp$/);
  }
});

test("cada icono existe en public/art/iconos/ y el directorio coincide con ICONOS", () => {
  for (const ruta of Object.values(ICONOS)) {
    const archivo = resolve(process.cwd(), "public", "art", ruta);
    assert.ok(existsSync(archivo), `Falta ${archivo}`);
  }
  const enDisco = readdirSync(DIRECTORIO_ICONOS).sort();
  const declarados = Object.values(ICONOS)
    .map((ruta) => basename(ruta))
    .sort();
  assert.deepEqual(enDisco, declarados);
});

test("los nombres de ICONOS coinciden con las tablas de 04-iconografia.md y 07-iconos-elenco.md", () => {
  const leerTabla = (archivo: string): string[] => {
    const doc = readFileSync(resolve(process.cwd(), "docs", "art-requests", archivo), "utf8");
    return [...doc.matchAll(/^\|\s*`(icono-[a-z-]+\.png)`\s*\|/gm)].map((match) =>
      (match[1] ?? "").replace(/\.png$/, ".webp"),
    );
  };
  const base = leerTabla("04-iconografia.md");
  const elenco = leerTabla("07-iconos-elenco.md");
  assert.equal(base.length, 33);
  assert.equal(elenco.length, 2);
  // Tres iconos del lote 04 se solicitaron pero se retiraron por no tener consumidor.
  const retirados = new Set(["icono-estado-bloqueado.webp", "icono-candado.webp", "icono-como-jugar.webp"]);
  const nombresDoc = [...base, ...elenco].filter((nombre) => !retirados.has(nombre)).sort();
  assert.equal(nombresDoc.length, 32);
  const declarados = Object.values(ICONOS)
    .map((ruta) => basename(ruta))
    .sort();
  assert.deepEqual(nombresDoc, declarados);
});
