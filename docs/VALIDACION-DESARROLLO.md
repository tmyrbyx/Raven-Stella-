# Validación de desarrollo

## Pruebas locales sin servicios externos

En una copia limpia del código, con Node.js 24 o superior:

```sh
npm run test:offline
```

No requiere una sesión de WhatsApp, claves API ni instalar dependencias externas. Ejecuta las pruebas de configuración, identificación y permisos OWNER, rutas administrativas, comandos de proyecto, supervisor, vinculación simulada y protección del actualizador. Usa datos sintéticos y archivos temporales.

## Resultado de la primera mejora — 2026-12-29

- Base de integración: `c20fe2220d38aedf7ca0bd2a03eb1d70ca2ea2ee` (1.0.0-beta.8).
- Node.js 24.24.0, Linux, copia aislada: 43 pruebas aprobadas, 0 fallos.
- Se verificó además el inventario del árbol de develop con la nueva validación; fue aceptado.
- El actualizador rechaza directorios locales y archivos sensibles incluso en subcarpetas, rutas ambiguas, enlaces simbólicos y submódulos.
- Se mantiene la restricción del origen público anterior mientras se define el canal oficial de publicación. No se ha configurado el actualizador para el repositorio privado.

## Pendientes

- Instalar y probar las dependencias externas con `npm ci` y `npm test` en una instalación de desarrollo independiente.
- Comprobar el flujo real de actualización (sin sesión personal), Windows y Termux, antes de publicar.
- Revisar secretos contenidos dentro de archivos y la seguridad de dependencias. El filtro de rutas es una defensa adicional, no una auditoría completa.
- Comparar las correcciones de la laptop con la base histórica.

No se inició el bot, no se conectó WhatsApp, no se ejecutó el actualizador real y no se modificó la rama main.
