// Inventario de migración: solo lee archivos nombrados previamente.
// No ejecuta Raven, no accede a servicios, no extrae contenido ni crea archivos.
import {createHash} from 'node:crypto';
import {lstat,readFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const BASE_COMMIT = "f1645e556f91dbab5f5499522a4c51f5edb550ba";
export const ARCHIVOS = Object.freeze([
  "INICIAR.cmd",
  "INSTALAR.cmd",
  "Modelfile",
  "index.js",
  "iniciar-eve.cmd",
  "iniciar.sh",
  "install.sh",
  "package-lock.json",
  "package.json",
  "raven-boot.mjs",
  "raven-comandos/botones.mjs",
  "raven-comandos/bromas.mjs",
  "raven-comandos/catalogo.mjs",
  "raven-comandos/formato.mjs",
  "raven-comandos/generar-kick.mjs",
  "raven-comandos/inteligencia.mjs",
  "raven-comandos/invocador.mjs",
  "raven-comandos/kicksticker.mjs",
  "raven-comandos/proyecto.mjs",
  "raven-core/cola.mjs",
  "raven-core/owner-directo.mjs",
  "raven-core/owner-identidad.mjs",
  "raven-core/owner-ruta.mjs",
  "raven-core/supervisor.mjs",
  "raven-core/vinculacion.mjs",
  "raven-editor/agente-analisis.mjs",
  "raven-editor/agente-dialogo.mjs",
  "raven-editor/agente-montaje.mjs",
  "raven-editor/agente-plan.mjs",
  "raven-editor/agente.mjs",
  "raven-editor/catalogo.mjs",
  "raven-editor/central.mjs",
  "raven-editor/diagnostico.mjs",
  "raven-editor/exportar.mjs",
  "raven-editor/fuente.mjs",
  "raven-editor/index.mjs",
  "raven-editor/limites.mjs",
  "raven-editor/motor.mjs",
  "raven-editor/opciones.mjs",
  "raven-editor/plan.mjs",
  "raven-editor/procesar.py",
  "raven-universo/almacenamiento.mjs",
  "raven-universo/aventuras.mjs",
  "raven-universo/casino.mjs",
  "raven-universo/catalogos.mjs",
  "raven-universo/clanes.mjs",
  "raven-universo/comercio.mjs",
  "raven-universo/economia.mjs",
  "raven-universo/index.mjs",
  "raven-universo/perfil.mjs",
  "raven-universo/piratas.mjs",
  "raven-universo/pokemon.mjs",
  "raven-universo/utilidades.mjs",
  "raven-world/index.mjs",
  "requirements-media.txt",
  "scripts/audit-public.mjs",
  "scripts/check.mjs",
  "scripts/config.mjs",
  "scripts/doctor.mjs",
  "scripts/panel.mjs",
  "scripts/plataforma.mjs",
  "scripts/setup.mjs",
  "scripts/start.mjs",
  "scripts/update.mjs",
  "wa-sound-sticker/package-lock.json",
  "wa-sound-sticker/package.json",
  "wa-sound-sticker/src/cli.js",
  "wa-sound-sticker/src/hermes-bridge.js",
  "wa-sound-sticker/src/index.js",
  "wa-sound-sticker/src/mcp.js",
  "wa-sound-sticker/src/media.js",
  "wa-sound-sticker/src/sender.js",
  "wa-sound-sticker/src/webp.js",
  "wa-sound-sticker/src/wire.js"
]);
const LIMITE=8*1024*1024;

function huellaGit(bytes){
  return createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
}
async function revisar(raiz,ruta){
  let actual=raiz;
  const partes=ruta.split('/');
  try{
    // Comprueba todos los componentes para no seguir enlaces simbólicos o junctions.
    for(let i=0;i<partes.length;i++){
      actual=join(actual,partes[i]);
      const stat=await lstat(actual);
      if(stat.isSymbolicLink())return {ruta,estado:'enlace_omitido'};
      if(i<partes.length-1){
        if(!stat.isDirectory())return {ruta,estado:'no_regular'};
      }else{
        if(!stat.isFile())return {ruta,estado:'no_regular'};
        if(stat.size>LIMITE)return {ruta,estado:'demasiado_grande'};
      }
    }
    const bytes=await readFile(actual);
    if(bytes.length>LIMITE)return {ruta,estado:'demasiado_grande'};
    let lf=null;
    try{
      // Normaliza solo CRLF, sin cambiar los demás bytes de texto.
      const texto=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);
      lf=huellaGit(Buffer.from(texto.replace(/\r\n/g,'\n'),'utf8'));
    }catch{}
    return {ruta,estado:'ok',bytes:bytes.length,git_sha1:huellaGit(bytes),git_sha1_lf:lf};
  }catch(e){
    return {ruta,estado:e.code==='ENOENT'?'ausente':'no_legible'};
  }
}
export async function inventario(directorio){
  if(typeof directorio!=='string'||!directorio.trim())throw Error('Indica la carpeta de Raven.');
  const raiz=resolve(directorio);
  try{
    const stat=await lstat(raiz);
    if(!stat.isDirectory()||stat.isSymbolicLink())throw Error();
  }catch{throw Error('No se encontró una carpeta normal de Raven.')}
  const archivos=[];
  for(const ruta of ARCHIVOS)archivos.push(await revisar(raiz,ruta));
  return {formato:'raven-inventario-v1',base:BASE_COMMIT,total:archivos.length,leidos:archivos.filter(x=>x.estado==='ok').length,archivos};
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url))){
  try{
    if(process.argv.length!==3)throw Error('Uso: node inventario-migracion.mjs "CARPETA_RAVEN"');
    console.log(JSON.stringify(await inventario(process.argv[2]),null,2));
  }catch(e){console.error(e.message);process.exitCode=1}
}
