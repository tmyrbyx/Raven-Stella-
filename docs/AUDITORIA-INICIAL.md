# Auditoría inicial y recuperación de la base pública

Fecha: 2026-12-29.

## Procedencia

La base pública anterior se recuperó de `ravenstella/Raven-Stella`, commit `334ac7f6fc8d4ed4142b8ec442bbbc63f853d05f` (2026-12-23), cuyo manifiesto identifica la versión 1.0.0-beta.8. Se verificaron los 99 hashes Git de los archivos recuperados contra el árbol original. No se ha importado el historial de commits.

La rama de integración contiene esta base histórica, no la versión actualmente en ejecución en Windows. Los archivos de código conservan su contenido original; el README público se conserva en `docs/README-BASE-PUBLICA.md`, y se combinan las reglas de exclusión. La rama `main` no se ha modificado.

## Comprobaciones

- Base pública: 99 archivos de texto; 69 JavaScript/MJS y 1 Python aprobaron validación de sintaxis. No se instaló ni inició el bot.
- Búsqueda preliminar de patrones habituales de claves, credenciales y enlaces de invitación: no se encontraron coincidencias de alta especificidad en la base pública. Los JID encontrados en pruebas corresponden a valores de ejemplo. No es una garantía de ausencia de secretos.
- Copia local histórica (revisión separada): 60 JavaScript/MJS y 1 Python aprobaron validación de sintaxis. Se detectó una invitación fija en esa copia; no se importó. Las sesiones, datos, dependencias instaladas y entornos virtuales de dicha copia tampoco se importaron.
- No se ejecutaron pruebas funcionales, instaladores, actualizadores ni comandos que conecten a WhatsApp. Las referencias al antiguo repositorio siguen presentes en documentación y configuración; deben revisarse antes de usar el actualizador.

## Pendientes antes de publicar

1. Obtener de la laptop una copia actual únicamente del código, sin datos privados.
2. Comparar las correcciones recientes; no copiar automáticamente credenciales, sesiones ni configuración personal.
3. Revisar referencias de actualización y configuración al nuevo repositorio.
4. Revisar dependencias, pruebas automatizadas, instaladores y funcionamiento aislado (Windows, Linux y Termux).
5. Resolver Instagram y probar LM Studio por separado.
6. Solo después de las pruebas y aprobación del responsable, integrar en main y preparar una versión.
