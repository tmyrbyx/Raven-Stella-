# Instalación por plataforma

Raven necesita **Node.js 24 o superior y npm** para conectarse. Git permite clonar y actualizar. Python 3.11+ (se recomienda 3.12), FFmpeg, FFprobe, Chromium y proveedores de IA amplían las funciones, pero no todos son necesarios para arrancar.

## Instalación guiada por perfiles

Después de comprobar los requisitos de tu sistema, abre `INSTALAR.cmd` (Windows), `bash install.sh` (Linux/Termux) o `npm run panel`. Selecciona la opción **2 — Instalación guiada**.

| Perfil | Incluye |
| --- | --- |
| Básica | Dependencias Node desde el lockfile, sintaxis y pruebas locales. |
| Multimedia (recomendada) | Básica + entorno Python .venv, yt-dlp, gallery-dl y comprobaciones de FFmpeg/FFprobe. |
| Completa | Multimedia + Chromium y prueba de arranque local del navegador. La IA y la edición avanzada se configuran por separado. |

El asistente verifica primero los requisitos; si falta una herramienta, detiene la instalación y explica cómo conseguirla. No instala paquetes globalmente, no usa sudo, no modifica tu sesión ni vincula WhatsApp. En Windows la opción 1 puede ofrecer WinGet previo consentimiento. En Linux y Termux los requisitos del sistema se instalan manualmente.

```bash
npm run instalar
```

Para ver las etapas sin instalar nada: `npm run instalar -- --plan multimedia`. Para automatizar en una instalación detenida, `npm run instalar -- --perfil multimedia --si`. La opción completa no está disponible en Termux.

Después, configura tu propio OWNER, ejecuta el diagnóstico e inicia Raven. El asistente no descarga modelos de IA automáticamente, ni instala paquetes avanzados de edición sin que los elijas. Las comprobaciones no certifican los servicios externos o una conexión real de WhatsApp.

## Windows

### Instalar requisitos con WinGet

Abre **CMD** (busca "Símbolo del sistema" en Inicio). Instala lo que falte:

```cmd
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Git.Git -e
winget install --id Python.Python.3.12 -e
winget install --id Gyan.FFmpeg -e
```

WinGet puede pedir confirmación, licencia o elevación del instalador. No necesitas abrir Raven como administrador. Cierra y abre CMD después de instalar. Comprueba:

```cmd
node -v
npm -v
git --version
py --version
ffmpeg -version
ffprobe -version
```

Asegúrate de que Node es 24 o superior (recomendamos 24 LTS). Si WinGet no está disponible, usa las páginas oficiales: [Node.js](https://nodejs.org/en/download), [Git](https://git-scm.com/download/win), [Python](https://www.python.org/downloads/windows/) (incluye el lanzador py) y [FFmpeg](https://ffmpeg.org/download.html) (agrega su carpeta bin a PATH). Git es opcional si usas ZIP.

### Descargar y ejecutar

Puedes extraer el [ZIP de una versión publicada](https://github.com/tmyrbyx/Raven-Stella-/releases) y abrir `INSTALAR.cmd`. El menú ofrece requisitos, instalación por perfiles, configuración y diagnóstico. Si aún no hay versiones en Releases, espera la publicación de la beta. Después utiliza `INICIAR.cmd`.

Si Windows bloquea un archivo CMD descargado o prefieres la terminal, **no desactives Control inteligente de aplicaciones ni otras protecciones**. Abre una terminal en la carpeta extraída y ejecuta `npm run panel`; elige instalación guiada, configurar e iniciar. También puedes ejecutar `npm ci`, `npm test`, `npm run setup`, `npm run doctor` y `npm start` por separado. Si aún no has descargado el proyecto, puedes obtenerlo con Git:

```cmd
git clone https://github.com/ravenstella/Raven-Stella.git
cd Raven-Stella
npm ci
npm test
npm run setup
npm run doctor
npm start
```

Si PowerShell bloquea npm.ps1, utiliza CMD o llama `npm.cmd`; no desactives la política de seguridad.

### Herramientas multimedia

El menú de instalación, opción 3, crea un entorno Python exclusivo de Raven. Equivale a:

```cmd
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-media.txt
```

Arranca con `INICIAR.cmd` (activa .venv antes de ejecutar npm start). Comprueba que FFmpeg y FFprobe estén en PATH. Si necesitas funciones de navegador, opción 4:

```cmd
npm exec -- playwright install chromium
```

## Linux / VPS (experimental)

Ejemplo Ubuntu 24.04+ / Debian 12+; utiliza una cuenta de usuario normal para Raven.

```bash
sudo apt update
sudo apt install git curl less python3 python3-venv ffmpeg
```

Instala Node.js 24 desde la [guía oficial](https://nodejs.org/en/download). En Linux puedes utilizar [nvm](https://github.com/nvm-sh/nvm). Si aún no lo tienes, descarga y revisa el instalador oficial antes de ejecutarlo:

```bash
curl -fsSLo nvm-install.sh https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.7/install.sh
less nvm-install.sh
# Sal de less con q. Si estás de acuerdo, continúa:
bash nvm-install.sh
source "$HOME/.nvm/nvm.sh"
```

Una vez que tengas nvm:

```bash
nvm install 24
nvm use 24
node -v
npm -v
```

Evita instalar un Node antiguo de los repositorios del sistema. Después:

```bash
git clone https://github.com/ravenstella/Raven-Stella.git
cd Raven-Stella
bash install.sh
```

El instalador guía los pasos. También puedes ejecutar cada uno por separado:

```bash
bash install.sh --instalar
bash install.sh --configurar
bash install.sh --multimedia
bash install.sh --diagnostico
bash iniciar.sh
```

El instalador Python necesita Python 3.11+; crea `.venv` y usa requirements-media.txt. El extra `yt-dlp[default]` incluye componentes como EJS requeridos por algunas funciones de YouTube. El inicio y diagnóstico del asistente activan ese entorno. Para funciones de navegador opcionales, `bash install.sh --navegador`; en una distribución compatible puede ser necesario instalar las bibliotecas del sistema siguiendo [Playwright](https://playwright.dev/docs/browsers). No ejecutes Raven como root.

## Termux

**Experimental: aún no se ha probado el arranque completo en Android.** No instales pensando que todas las funciones están garantizadas. Usa la [distribución oficial de Termux](https://github.com/termux/termux-app#installation).

```bash
pkg update
pkg install git nodejs-lts python ffmpeg
node -v
npm -v
cd ~
git clone https://github.com/ravenstella/Raven-Stella.git
cd Raven-Stella
bash install.sh
```

Node debe ser 24 o superior. Si falta una herramienta, comprueba los paquetes disponibles de Termux. Instala dentro de la carpeta privada de Termux, no en almacenamiento compartido. La opción 2 instala el perfil elegido con `npm ci` y exige que pasen las pruebas locales, sin actualizar paquetes del sistema, introducir dependencias fuera del lockfile ni instalar paquetes Python globalmente. Si falla, no fuerces binarios de otra plataforma ni omitas los errores: el soporte está pendiente. Para multimedia intenta la opción 3, que utiliza el entorno aislado `.venv`.

Sharp, SQLite y Playwright necesitan pruebas específicas de Android; la opción Chromium no se ofrece en Termux. Puedes elegir la vinculación por código (experimental) en una terminal interactiva; no necesita mostrar un QR en otra pantalla. La opción aún requiere prueba real en Android y WhatsApp. Android también puede detener procesos en segundo plano.

## Capacidades avanzadas (opcionales)

El editor cuenta con herramientas adicionales que pueden exigir descarga de modelos, RAM y almacenamiento considerables. No se instalan automáticamente. Instálalas **una a la vez si necesitas la función** y valida la compatibilidad de Python y del sistema.

| Función | Paquete(s) Python |
|---|---|
| Texto en imágenes (OCR) | Tesseract y datos de idioma spa/eng, instalados en el sistema |
| Transcripción | faster-whisper |
| Eliminación de fondo | rembg[cpu] |
| Separación de audio | demucs, soundfile |

Para OCR, en Ubuntu/Debian: `sudo apt install tesseract-ocr tesseract-ocr-spa tesseract-ocr-eng`. En Windows: `winget install --id UB-Mannheim.TesseractOCR -e`; agrega Tesseract a PATH e instala los idiomas español e inglés siguiendo [su documentación](https://tesseract-ocr.github.io/). Comprueba `tesseract --list-langs` (debe mostrar spa y eng para ambos idiomas).

En Windows, usa `.venv\Scripts\python.exe -m pip install faster-whisper`, `.venv\Scripts\python.exe -m pip install "rembg[cpu]"` o `.venv\Scripts\python.exe -m pip install demucs soundfile`. En Linux usa `.venv/bin/python -m pip install` con el paquete correspondiente. Estas instalaciones avanzadas no se han validado en todos los sistemas; consulta `.editoradmin diagnostico` y `.menueditor`. Raven utiliza primero el intérprete de su propio .venv; un .venv-rembg existente tiene prioridad solo para quitar fondos.

IA: necesitas LM Studio con un modelo cargado y una URL accesible, o credenciales propias de un proveedor compatible. [Configuración de IA](CONFIGURACION.md). No hay claves preconfiguradas.

## Diagnóstico y actualización

`npm run doctor` comprueba dependencias sin conectar WhatsApp. El diagnóstico del asistente activa .venv. Los requisitos **FALTA** deben resolverse; los **OPCIONAL** dependen de lo que quieras usar. Que aparezca Chromium detectado no garantiza que su proceso funcione.

Detén Raven con Ctrl+C antes de actualizar. Si clonaste, comprueba `git status`, usa `npm run update` para aplicar las comprobaciones del actualizador oficial. Si usaste ZIP, descarga la actualización en una carpeta nueva. Respalda .env, session y data en privado. No envíes QR, sesiones ni claves a nadie.

## Validación antes de iniciar

Los instaladores guiados y el panel ejecutan `npm test` después de `npm ci`. Las pruebas usan datos sintéticos y no crean una conexión a WhatsApp. Si fallan, revisa el error antes de continuar. Una prueba aprobada no certifica la conexión real ni las funciones multimedia completas.
