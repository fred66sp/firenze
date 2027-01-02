import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { ESCENAS, VIDEOS_ESCENAS, VISTA_ESCENA, videoEscena } from "./contenido/escenas.ts";

const NOMBRES = ["portada", "duelo", "academia", "honores"] as const;
const VISTAS = ["inicio", "jugar", "academia", "progreso", "configuracion"] as const;

test("las cuatro parejas definen ocho rutas únicas con los nombres esperados", () => {
  assert.deepEqual(Object.keys(ESCENAS).sort(), [...NOMBRES].sort());
  const rutas: string[] = [];
  for (const nombre of NOMBRES) {
    const pareja = ESCENAS[nombre];
    assert.equal(pareja.dia, `escenas/${nombre}-dia.webp`);
    assert.equal(pareja.noche, `escenas/${nombre}-noche.webp`);
    rutas.push(pareja.dia, pareja.noche);
  }
  assert.equal(new Set(rutas).size, 8);
  for (const ruta of rutas) {
    assert.match(ruta, /^escenas\/[a-z]+-(dia|noche)\.webp$/);
  }
});

test("cada escena existe en public/art/", () => {
  for (const nombre of NOMBRES) {
    const pareja = ESCENAS[nombre];
    for (const ruta of [pareja.dia, pareja.noche]) {
      const archivo = resolve(process.cwd(), "public", "art", ruta);
      assert.ok(existsSync(archivo), `Falta ${archivo}`);
    }
  }
});

test("VISTA_ESCENA asigna las cinco vistas a las cuatro escenas", () => {
  assert.deepEqual(Object.keys(VISTA_ESCENA).sort(), [...VISTAS].sort());
  const asignadas = VISTAS.map((vista) => VISTA_ESCENA[vista]);
  assert.deepEqual(asignadas, ["portada", "duelo", "academia", "honores", "honores"]);
  assert.equal(new Set(asignadas).size, 4);
});

test("solo la portada tiene vídeo diurno y nocturno, con el póster de su escena", () => {
  assert.deepEqual(Object.keys(VIDEOS_ESCENAS).sort(), [...NOMBRES].sort());
  assert.equal(Object.isFrozen(VIDEOS_ESCENAS), true);
  for (const nombre of NOMBRES) {
    assert.equal(Object.isFrozen(VIDEOS_ESCENAS[nombre]), true);
    for (const variante of ["dia", "noche"] as const) {
      const video = videoEscena(nombre, variante);
      if (nombre === "portada" && variante === "dia") {
        assert.deepEqual(video, {
          webm: "escenas/portada-dia-v1.webm",
          mp4: "escenas/portada-dia-v1.mp4",
          poster: ESCENAS.portada.dia,
        });
      } else if (nombre === "portada" && variante === "noche") {
        assert.deepEqual(video, {
          webm: "escenas/portada-noche-v2.webm",
          mp4: "escenas/portada-noche-v2.mp4",
          poster: ESCENAS.portada.noche,
        });
      } else {
        assert.equal(video, null, `${nombre}-${variante}`);
      }
    }
  }
});

test("los vídeos y póster declarados existen en public/art/", () => {
  for (const variante of ["dia", "noche"] as const) {
    const video = videoEscena("portada", variante);
    assert.ok(video);
    for (const ruta of [video.webm, video.mp4, video.poster]) {
      const archivo = resolve(process.cwd(), "public", "art", ruta);
      assert.ok(existsSync(archivo), `Falta ${archivo}`);
    }
  }
});
