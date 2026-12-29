# Migración de RAVEN STELLA

## Separación de entornos

1. **Producción personal:** instalación de Windows en uso. Se mantiene intacta mientras se desarrolla.
2. **Repositorio:** código fuente y documentación, sin sesiones ni datos de ejecución.
3. **Pruebas:** instalación y cuenta de WhatsApp independientes para verificar cambios.
4. **Publicación:** versiones identificadas con etiqueta y notas de cambios, después de superar las pruebas.

## Estado observado

- [x] Recuperación de la instalación personal y conexión a WhatsApp.
- [x] Comprobación de descargas de Facebook, X, TikTok y YouTube en la instalación personal.
- [x] Creación del nuevo repositorio privado.
- [x] Primera protección de archivos locales con `.gitignore`.
- [ ] Confirmar arranque automático después de reiniciar Windows sin iniciar sesión (la ejecución manual de la tarea ya funcionó).
- [ ] Obtener la versión pública anterior o una copia actual del código de producción, sin datos.
- [ ] Revisar el código y eliminar cualquier credencial fija o información personal.
- [ ] Comparar las correcciones recientes con la base importada.
- [ ] Revisar las dependencias e instaladores para Windows, Linux y Termux.
- [ ] Probar funciones y regresiones; registrar los resultados.
- [ ] Resolver Instagram (las pruebas sin autenticación y con varios extractores fallaron).
- [ ] Configurar y probar la IA local con LM Studio.
- [ ] Preparar una versión pública y sus notas de publicación.

## Reglas de trabajo

- No copiar la carpeta personal completa al repositorio, ni siquiera si es privado.
- Excluir sesiones, datos, claves, configuraciones privadas, dependencias instaladas, entornos virtuales y archivos temporales.
- Auditar el contenido de cada archivo que se importe: `.gitignore` no elimina secretos ya versionados ni impide subirlos por otros medios.
- Comprobar sintaxis, instalación limpia y funcionamiento antes de integrar cambios a `main`.
- No publicar ni modificar la instalación personal durante las pruebas. La publicación requiere revisión y aprobación del responsable del proyecto.
- Registrar los cambios y las pruebas con cada versión.
