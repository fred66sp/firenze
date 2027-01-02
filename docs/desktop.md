# Firenze portable para Windows 11

## Compilar y distribuir

Desde la raíz del proyecto en WSL, con Node.js 26, npm, Go 1.27.3 o posterior,
Python 3 y `libcairo2` para derivar el icono del PNG:

```bash
npm ci
bash desktop/build.sh
```

En Ubuntu WSL el paquete de sistema es `python3` y `libcairo2`. La primera
compilación puede necesitar acceso a los registros de dependencias de Go y npm.
No se necesita la CLI de Wails ni un compilador C para Windows.

El script compila y valida el frontend de escritorio, genera los recursos
nativos con `go-winres` v0.3.3 y enlaza `desktop/bin/Firenze.exe` con
`GOOS=windows`, `GOARCH=amd64`, `CGO_ENABLED=0`, el tag `production` y
`-H=windowsgui`. El icono deriva de
[`public/art/favicon-firenze.png`](../public/art/favicon-firenze.png) y el
manifiesto declara DPI por monitor v2.

Copia solo `Firenze.exe` a Windows 11 AMD64 y ejecútalo. Instala Microsoft Edge
WebView2 Runtime antes de empezar cualquier prueba sin conexión. No hacen falta
Node.js, Go, un instalador del juego ni recursos al lado del ejecutable. No se
incluyen instalador, firma digital ni actualizaciones automáticas.

## Qué comparte con la web

Wails **v3.2.0** es la versión fijada en `desktop/go.mod`. `go:embed` incluye el
build Vue completo y Wails lo sirve a WebView2 desde `http://wails.localhost`,
sin un servidor TCP independiente, Vite ni `file://`.

`npm run build:desktop` compila con base `/` en `desktop/dist/` y
[`src/web/main.ts`](../src/web/main.ts) omite el registro del service worker con
`MODE=desktop`; el resto de builds lo conserva. La interfaz, el motor, la IA en
Worker y el sonido son idénticos a los de la web. El contenedor no aporta lógica
de juego.

Firenze es de instancia única: si se lanza `Firenze.exe` con otra instancia
abierta, la segunda notifica a la primera y sale con código 0; la ventana
existente se restaura y enfoca. El bloqueo lo gestiona Wails v3.2.0 mediante
`SingleInstance`. Las pruebas de escritorio se ejecutan desde `desktop/` con
`go test profile.go profile_test.go sizing.go sizing_test.go single_instance.go single_instance_test.go`;
`go test ./...` requiere `pkg-config` y las dependencias de sistema de Wails
para Linux.

## Datos y portabilidad

El perfil WebView2 está en `%LOCALAPPDATA%\Firenze`. El juego usa las
[mismas claves `firenze.*` en `localStorage`](persistencia.md) para
preferencias, instantánea, historial y logros. Mover el ejecutable no cambia los
datos de esa cuenta de Windows. El perfil no viaja con el ejecutable y no se
migra desde los navegadores. Si se produce un error del contenedor, consulta
`firenze.log` en el perfil si se pudo escribir; si el error impide abrir la
ventana, el contenedor intenta mostrar un diálogo de error.

## Evidencia de esta compilación

- **Wails v3.2.0 en WSL.** Con Node v26.13.1, npm 11.20.0, Go 1.27.3 y
  Python 3.14.4 pasaron `npm run typecheck`, `npm test` (236 pruebas, 0 fallos),
  `npx --no-install vite build --base=/firenze/` y `npm run build`. Con Wails
  v3.2.0 fijado en `desktop/go.mod`, `bash desktop/build.sh` generó
  `desktop/bin/Firenze.exe` (44 721 152 bytes) y validó el build de escritorio:
  141 ficheros, 3 assets y 137 públicos, entrada `index-CgXBJ3hZ.js`, CSS
  `assets/index-C0HWObiX.css` con `fonts/fuentes.css`, worker
  `ia.worker-HJVB6nqd.js` y 3 fuentes. El script comprobó también el icono
  (144 168 bytes, tamaños 16, 24, 32, 48, 64, 128 y 256) y el manifiesto de DPI
  por monitor. Pasaron `GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go vet .` (sin
  salida), `go test profile.go profile_test.go sizing.go sizing_test.go` (`ok`
  0.003 s) y `go mod verify` (`all modules verified`).
- **Binario.** `file desktop/bin/Firenze.exe` informa de un PE32+ para MS
  Windows 10.00 de subsistema GUI, x86-64 y 17 secciones. El ejecutable de
  Windows no se ha ejecutado desde Linux.
- **Contenedor.** `desktop/main.go` abre la ventana «Firenze · El arte de la
  estrategia» centrada y maximizada, con color de fondo oscuro `0x16,0x11,0x0e`,
  y muestra diálogo de error y registro. `desktop/profile.go` y
  `desktop/sizing.go` tienen pruebas propias. `desktop/make-icon.py` deriva el
  ICO del PNG con libcairo y `desktop/verify-dist.mjs` valida el build de
  escritorio.
- **Aceptación del PO.** El PO comunicó el 1 de enero de 2027 que ejecutó y
  comprobó visualmente el escritorio con resultado correcto («ya lo he ejecutado
  y comprobado visualmente, todo correcto»). Es una comprobación manual
  comunicada por el PO; no se registraron la versión de Windows ni de WebView2,
  la resolución, la escala ni el número de monitores.

## Lista de aceptación en Windows

Usa una cuenta de prueba con WebView2 instalado que no haya ejecutado Firenze
portable. Desconecta la red **antes** de lanzar el ejecutable. No borres el
perfil de una cuenta que pueda contener progreso real.

| Recorrido | Resultado esperado |
|---|---|
| Primer arranque sin red | Abre sin consola ni archivos adjuntos. Aparecen portada, arte, vídeos de la portada, fuentes y estilos sin errores; la IA funciona desde el origen interno. |
| Ventana y DPI | El título es `Firenze · El arte de la estrategia` y el icono es propio. Abre maximizada y permite restaurar, redimensionar, minimizar y cerrar. Repite con escala superior al 100 % y, si hay otro monitor, mueve la ventana entre ambos. |
| Duelo e IA | Completa un duelo con la IA y comprueba que el rival responde mediante el worker en los niveles probados. |
| Academia y progreso | Completa un ejercicio y consulta historial, estadísticas y condecoraciones tras cerrar una partida. |
| Sonido, temas y Configuración | Escucha un efecto con sonido activo y comprueba el silencio con el ajuste desactivado. Revisa los temas claro, oscuro y automático y la preferencia «Animación de la portada». |
| Reinicio | Deja una partida en curso. Cierra, vuelve a abrir y reanuda. Confirma que preferencias, partida, historial y logros siguen disponibles al mover el ejecutable a otra carpeta. |
| Instancia única | Con Firenze abierto, ejecutar de nuevo `Firenze.exe`: no aparece una segunda ventana y la existente se restaura y enfoca. |

Para registrar métricas comparables, anota la versión de Windows y WebView2,
resolución y escala. Mide el tiempo desde el lanzamiento hasta que se puede usar
la portada, por separado en la primera apertura y las posteriores. El script
informa del tamaño del ejecutable.

La comprobación visual con el navegador web y la aceptación del PO son distintas
de la compilación cruzada y de los recorridos automatizados.
