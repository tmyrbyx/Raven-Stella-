# Validación de integración

Fecha: 2026-12-29. Base integrada: `369c0bc89c6bd6d9b1bac9c2166fb2259fe457fa`.

## Cambios aceptados

- PR #1: protección del árbol de actualización y pruebas de regresión.
- PR #2: validación de instaladores y pruebas de dependencias.
- Ambas solicitudes apuntaron a develop, no a main.

## Resultado local conjunto

Se recuperaron los 106 archivos resultantes de la integración. Sus hashes coinciden con el árbol publicado en develop. En una instalación aislada Linux x64, Node.js 24.24.0 y npm 11.21.3:

- `npm ci`: 135 paquetes instalados.
- `npm run check`: 71/71 archivos JavaScript/MJS correctos.
- `npm test`: 51/51 pruebas aprobadas, incluidas las dos propuestas.
- `bash -n install.sh` y `bash -n iniciar.sh`: ambas comprobaciones aprobadas.
- `node scripts/audit-public.mjs`: 106 archivos inspeccionados, 0 alertas en la copia de código limpia. No constituye una auditoría completa de seguridad.

## Validación automática

El flujo de GitHub Actions se configura para las propuestas dirigidas a develop o main y los cambios enviados a develop. Está diseñado para ejecutar las comprobaciones en Linux y Windows, sin iniciar el bot, sin claves de proveedores, sin publicar artefactos y con permiso de lectura del código. Las acciones externas se fijan a commits concretos de sus versiones v6. Cada trabajo tiene un límite de diez minutos y se cancelan ejecuciones previas del mismo ref si llega una nueva.

Las pruebas de instalación simuladas mediante Bash se omiten en Windows; las demás siguen ejecutándose. El menú de instalación Windows se revisa estáticamente. La primera ejecución fue confirmada mediante los resultados de GitHub Actions. Las ejecuciones usan la cuota de GitHub Actions del repositorio. No hay ejecuciones programadas ni publicaciones automáticas.

## Pendientes

- Revisar los avisos de dependencias y mantener la validación automática.
- Revisar y comparar el código actualizado de la laptop, sin sesiones.
- Probar el arranque y las funciones con una instalación independiente en Windows y Termux.
- Probar Instagram y LM Studio por separado y completar la revisión previa a publicación.

La rama main y la instalación personal permanecen intactas.

## Primera ejecución de CI confirmada

[Resultados de la ejecución](https://github.com/tmyrbyx/Raven-Stella-/actions/runs/52636302838) — commit `9db078d56ba6df41fa5403f256944ef43b689ce4`.

| Entorno | Instalación | Sintaxis | Pruebas | Auditoría de patrones |
|---|---:|---:|---|---|
| Linux | 135 paquetes | 71/71 | 51 aprobadas, 0 fallos | 108 archivos, 0 alertas |
| Windows | 134 paquetes | 71/71 | 49 aprobadas, 0 fallos, 2 omitidas por requerir Bash | 108 archivos, 0 alertas |

Ambos trabajos terminaron con éxito. Se registran los resultados en un commit exclusivamente documental, sin volver a consumir minutos de CI. No se ejecutó el cliente real de WhatsApp ni el menú CMD interactivo.
