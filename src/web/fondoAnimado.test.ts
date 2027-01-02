import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

const leer = (ruta: string): string => readFileSync(resolve(process.cwd(), ruta), "utf8");
const fondo = leer("src/web/comun/FondoAnimado.vue");
const inicio = leer("src/web/app/VistaInicio.vue");
const app = leer("src/web/app/App.vue");

test("FondoAnimado monta un vídeo decorativo en bucle, silenciado y sin controles", () => {
  const apertura = fondo.match(/<video[\s\S]*?>/)?.[0];
  assert.ok(apertura, "No se encontró el elemento <video>");
  for (const atributo of [
    "autoplay",
    "muted",
    "loop",
    "playsinline",
    'preload="none"',
    ':poster="video.poster"',
    'aria-hidden="true"',
    'tabindex="-1"',
  ]) {
    assert.ok(apertura.includes(atributo), `Falta ${atributo}`);
  }
  assert.doesNotMatch(apertura, /\bcontrols\b/);
  const webm = fondo.indexOf('<source :src="video.webm" type="video/webm"');
  const mp4 = fondo.indexOf('<source :src="video.mp4" type="video/mp4"');
  assert.ok(webm >= 0 && mp4 > webm, "El <source> WebM debe ir antes que el MP4");
});

test("FondoAnimado prioriza el primer pintado, silencia y respeta la visibilidad", () => {
  assert.match(fondo, /requestIdleCallback/);
  assert.match(fondo, /timeout:\s*600/);
  assert.match(fondo, /setTimeout/);
  assert.match(fondo, /\.play\(\)/);
  assert.match(fondo, /\.muted = true/);
  assert.match(fondo, /visibilitychange/);
  assert.match(fondo, /document\.hidden/);
  assert.match(fondo, /\.pause\(\)/);
  assert.match(fondo, /removeEventListener\(\s*["']visibilitychange["']/);
  assert.match(fondo, /removeAttribute\(\s*["']poster["']\s*\)/);
  assert.match(fondo, /\.load\(\)/);
});

test("FondoAnimado no programa ni monta el vídeo con ahorro de datos activo", () => {
  assert.match(fondo, /navigator\.connection\?\.saveData/);
  const programar = fondo.match(/function programarMontaje\(\)[\s\S]*?\n}/)?.[0];
  assert.ok(programar, "No se encontró programarMontaje");
  assert.match(programar, /ahorroDatos\(\)/);
  const visibilidad = fondo.match(/function alCambiarVisibilidad\(\)[\s\S]*?\n}/)?.[0];
  assert.ok(visibilidad, "No se encontró alCambiarVisibilidad");
  assert.match(visibilidad, /programarMontaje\(\)/);
  assert.doesNotMatch(visibilidad, /montar\.value\s*=\s*true/);
});

test("VistaInicio solo renderiza FondoAnimado cuando hay vídeo de portada", () => {
  assert.match(inicio, /videoPortada:\s*VideoEscena \| null/);
  assert.match(
    inicio,
    /<FondoAnimado v-if="videoPortada" :key="videoPortada\.webm" :video="videoPortada" \/>/,
  );
  const animado = inicio.indexOf('<FondoAnimado v-if="videoPortada"');
  const hero = inicio.indexOf('<div class="hero">');
  assert.ok(animado >= 0 && hero > animado);
});

test("App deriva el vídeo de portada del tema, el movimiento reducido y la preferencia", () => {
  assert.match(app, /useMedioVisual\(apariencia\)/);
  assert.match(app, /const animacionFondo = ref\(preferenciasIniciales\.animacionFondo\)/);
  assert.match(
    app,
    /videoEscena\(\s*VISTA_ESCENA\.inicio,\s*oscuro\.value\s*\?\s*["']noche["']\s*:\s*["']dia["']\s*\)/,
  );
  assert.match(app, /if \(!animacionFondo\.value \|\| movimientoReducido\.value\) return null/);
  assert.match(app, /:video-portada="videoPortada"/);
  assert.match(app, /cambio\.animacionFondo/);
  assert.match(app, /animacionFondo:\s*animacionFondo\.value/);
});
