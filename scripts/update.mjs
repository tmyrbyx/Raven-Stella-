import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createInterface} from 'node:readline/promises';

const root=fileURLToPath(new URL('../',import.meta.url));
const official=new Set([
  'https://github.com/ravenstella/Raven-Stella.git',
  'https://github.com/ravenstella/Raven-Stella',
  'git@github.com:ravenstella/Raven-Stella.git'
]);
// Los nombres de Git usan /, incluso en Windows. No se confía en el .gitignore remoto.
const directorioLocal=/^(?:\.git|session(?:s)?|auth|auth_info_baileys|data|logs?|backups?|cache|downloads|tmp|temp|node_modules|\.venv.*|venv|\.private.*)$/i;
const archivoLocal=/^(?:\.env(?:\..*)?|\.envrc|\.npmrc|\.eve-restart|credentials\.json|creds\.json|secrets\.json|cookies\.txt|stats-export-.*\.json)$|\.cookies\.txt$|\.(?:pem|key|p12|pfx|log|bak|backup|tmp|part|ytdl|session|zip|7z|rar|sqlite[^/]*|db(?:-.*)?)$/i;
const dispositivoWindows=/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i;
export function verificarArchivosActualizacion(archivos){
  if(!Array.isArray(archivos)||!archivos.length)return false;
  const vistos=new Set();
  for(const archivo of archivos){
    if(typeof archivo!=='string'||!archivo||/[\x00-\x1f\x7f\\:*?"<>|]/.test(archivo))return false;
    const partes=archivo.split('/');
    if(partes.some(p=>!p||p==='.'||p==='..'||/[. ]$/.test(p)||dispositivoWindows.test(p)||directorioLocal.test(p)))return false;
    if(archivo!=='.env.example'&&partes.some(p=>archivoLocal.test(p)))return false;
    if(/^(?:index2\.js|bing-tiktok\.html)$/i.test(archivo))return false;
    const normal=archivo.toLowerCase();
    if(vistos.has(normal))return false;
    vistos.add(normal);
  }
  return true;
}
// Solo archivos regulares; una actualización nunca incorpora enlaces o submódulos.
export function verificarArbolActualizacion(arbol){
  if(typeof arbol!=='string'||!arbol.endsWith('\0'))return false;
  const archivos=[];
  for(const entrada of arbol.slice(0,-1).split('\0')){
    const m=/^100(?:644|755) blob (?:[0-9a-f]{40}|[0-9a-f]{64})\t([\s\S]+)$/.exec(entrada);
    if(!m)return false;
    archivos.push(m[1]);
  }
  return verificarArchivosActualizacion(archivos);
}
export function verificarRepositorio({origen,branch,limpio,raiz}){
  return limpio&&branch==='main'&&official.has(origen)&&resolve(raiz)===resolve(root);
}
function git(args,capture=true){
  const r=spawnSync('git',args,{cwd:root,encoding:'utf8',stdio:capture?'pipe':'inherit',maxBuffer:8*1024*1024});
  if(r.status!==0)throw Error('Git no completó '+args[0]+'. Revisa la instalación o el repositorio.');
  return capture?r.stdout.trim():'';
}
async function main(){
  if(!process.stdin.isTTY)throw Error('La actualización requiere una terminal local interactiva.');
  if(!process.env.npm_execpath)throw Error('Ejecuta npm run update.');
  let info;
  try{info={origen:git(['remote','get-url','--all','origin']),branch:git(['branch','--show-current']),limpio:!git(['status','--porcelain','--untracked-files=all']),raiz:git(['rev-parse','--show-toplevel'])}}
  catch{throw Error('Necesitas una copia clonada por Git. Si usaste ZIP, descarga una nueva carpeta desde GitHub.')}
  if(!verificarRepositorio(info))throw Error('Actualización detenida: se requiere main, origen oficial y archivos de código sin cambios. No se sobrescribirá tu trabajo.');
  const rl=createInterface({input:process.stdin,output:process.stdout});
  let respuesta;
  try{respuesta=(await rl.question('Detén Raven. Conserva un respaldo privado de .env, session y data. ¿Actualizar esta copia? [s/N] ')).trim().toLowerCase()}
  finally{rl.close()}
  if(respuesta!=='s'){console.log('Actualización cancelada.');return}
  git(['fetch','--no-tags','origin','refs/heads/main'],false);
  const destino=git(['rev-parse','FETCH_HEAD']);
  const arbol=git(['ls-tree','-r','-z','--full-tree',destino]);
  if(!verificarArbolActualizacion(arbol))throw Error('La versión remota contiene rutas o tipos de archivo no permitidos. Se canceló.');
  git(['merge-base','--is-ancestor','HEAD',destino]);
  if(git(['status','--porcelain','--untracked-files=all']))throw Error('El código cambió durante la comprobación. Se canceló.');
  git(['merge','--ff-only','--no-overwrite-ignore',destino],false);
  const r=spawnSync(process.execPath,[process.env.npm_execpath,'ci'],{cwd:root,stdio:'inherit'});
  if(r.status!==0)throw Error('Código actualizado, dependencias incompletas. Corrige el error y ejecuta npm ci antes de iniciar.');
  console.log('Actualización completada. Ejecuta npm test y npm start.');
}
if(process.argv[1]&&resolve(process.argv[1])===resolve(fileURLToPath(import.meta.url)))main().catch(e=>{console.error(e.message);process.exitCode=1});
