# Instrucciones de trabajo para Firenze

- Consulta primero el [README](README.md) y el tablero local. Desde la raíz, ejecuta `printf '%s\n' '{"aif":"0.2","operation":"tasks_board"}' | .tasks-ai/bin/tasks-ai aif`.
- Antes de implementar el motor, confirma que Alfredo haya aprobado la [especificación de reglas](docs/rules.md).
- Registra el trabajo y las evidencias en Firenze. Para el reparto entre repositorios, consulta la [arquitectura de la colección](https://github.com/fred66sp/art-strategy-framework/blob/main/docs/architecture.md).
- Al construir o rehacer interfaz, copia literalmente de Connect IV (referencia principal) y Jade VI la estructura, las medidas, la interacción (hover, pulsación, foco, tooltips, animaciones) y el sistema de color; adapta solo los datos, los recursos y la paleta de Firenze. No improvises valores ni componentes propios.
- Al añadir, sustituir o retirar cualquier recurso gráfico, actualiza `docs/art-inventory.md` y regenera el catálogo con `node tools/art-catalog/build.mjs` siguiendo `tools/art-catalog/AGENTS.md`.

@.tasks-ai/AGENTS.md
@.tasks-ai/CONTRATO_ETIQUETAS.md
