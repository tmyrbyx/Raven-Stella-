# Validación de instaladores y dependencias

Fecha: 2026-12-29. Base: `c20fe2220d38aedf7ca0bd2a03eb1d70ca2ea2ee` (1.0.0-beta.8).

## Resultado reproducible en Linux

Entorno aislado Linux x64, Node.js 24.24.0, npm 11.21.3 y Python 3.12.16, sin archivos .env ni sesiones personales.

- Las siete dependencias directas coinciden con package-lock.json. El archivo de bloqueo contiene 160 entradas de dependencias para distintas plataformas; sus descargas declaradas pertenecen a registry.npmjs.org y tienen integridad.
- `npm ci` instaló 135 paquetes en Linux. Se probaron primero sin scripts y después con la invocación normal, usando la caché en modo offline. Los hashes de los manifiestos no cambiaron.
- Base original: 42/42 pruebas aprobadas. Con estos cambios: 47/47 pruebas aprobadas (sin ejecutar el bot ni conectar WhatsApp). El instalador de Linux ejecutado de principio a fin en su fase `--instalar` también terminó con 47/47 pruebas aprobadas.
- `bash -n install.sh iniciar.sh` sin errores.
- `bash install.sh --multimedia` creó un entorno .venv e instaló yt-dlp 2026.12.12 y gallery-dl 1.32.23. `pip check` no encontró requisitos rotos. Se verificaron versiones con sus comandos, sin descargar contenido multimedia.
- `bash install.sh --diagnostico` detectó los requisitos básicos, FFmpeg, FFprobe, módulos Python multimedia y SQLite, usando un OWNER sintético por variable de entorno. Chromium y las herramientas Python avanzadas no se instalaron.
- npm notificó una dependencia obsoleta (node-domexception) y avisos de política de scripts de instalación de tres paquetes; no se realizó una auditoría de vulnerabilidades ni se modificaron permisos de scripts.

## Cambios y alcance

Windows, Linux y el panel verifican las pruebas locales después de instalar dependencias. Los instaladores y la guía recomiendan el actualizador oficial en lugar de git pull directo. En Termux, la instalación npm experimental ya no actualiza todo el sistema, instala paquetes Python globalmente ni modifica las dependencias fuera del lockfile. Los requisitos del sistema siguen siendo una decisión manual; el usuario puede intentar el entorno virtual multimedia por separado.

La lógica de Termux se probó con comandos simulados, incluidos fallos intencionales. Los archivos CMD y las instrucciones se revisaron estáticamente; no se ejecutaron en Windows. No se afirma compatibilidad completa con Android, Windows ni con el servicio real de WhatsApp.

## Pendientes

- Integrar esta propuesta y la protección del actualizador después de revisión, y volver a probar ambas juntas.
- Probar instalación real en Windows y una instalación experimental en Termux.
- Probar conexión y funciones multimedia con una cuenta de pruebas y contenido autorizado.
- Revisar dependencias y avisos de seguridad antes de una publicación pública.

No hay cambios en la instalación personal ni en main.
