# Comparar la instalación de producción sin compartir datos

Este inventario está preparado para la migración desde la base `f1645e556f91dbab5f5499522a4c51f5edb550ba`. No es una copia de seguridad y no modifica archivos.

## Cuando tengas la laptop

1. Descarga solo `scripts/inventario-migracion.mjs` desde el repositorio privado (botón de descarga del archivo). Guarda el archivo en Descargas.
2. Abre PowerShell. Ajusta la ubicación del script si lo guardaste en otra carpeta.
3. Ejecuta:

```powershell
node "$HOME\Downloads\inventario-migracion.mjs" "C:\RAVEN-BOT" | Set-Content -Encoding UTF8 "$HOME\Downloads\inventario-raven.json"
```

4. Abre el JSON para verificar que contiene exclusivamente rutas relativas conocidas, estados, tamaños y huellas. Comparte solo `inventario-raven.json` en el chat privado, no una copia de toda la carpeta del bot.

El script no inicia, detiene ni modifica Raven. No incluye el contenido de los archivos, no enumera conversaciones ni sesiones, no lee .env ni data y no hace conexiones. Usa una lista explícita de 74 archivos conocidos; omite enlaces y archivos de más de 8 MiB. Las huellas Git SHA-1 son identificadores de comparación, no una protección criptográfica de los datos. La variante LF permite distinguir cambios de finales de línea CRLF en Windows. Los archivos personalizados nuevos que no figuren en la lista necesitarán una revisión posterior.

Con el inventario podremos detectar qué módulos cambiaron antes de solicitar una copia selectiva y revisada de los archivos necesarios. La comparación no certifica que el código local no tenga secretos.
