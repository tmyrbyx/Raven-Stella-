// Shared guided installer for Windows, Linux and experimental Termux.
// No WhatsApp connection, personal configuration, privilege escalation or global pip installs.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createInterface} from 'node:readline/promises';
import {detectPlatform,requirementsText} from './plataforma.mjs';
import {pythonEnVenv} from './python-runtime.mjs';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
export const PERFILES=Object.freeze({
  basica:{nombre:'Básica',descripcion:'Bot, comandos, grupos y entretenimiento',media:false,browser:false},
  multimedia:{nombre:'Multimedia',descripcion:'Base + descargas autorizadas, stickers y edición',media:true,browser:false},
  completa:{nombre:'Completa',descripcion:'Multimedia + navegador y guía de IA/edición avanzada',media:true,browser:true}
});
const PY_OK=['-c','import sys;sys.exit(0 if sys.version_info >= (3,11) else 1)'];
const BROWSER_TEST="import('playwright').then(async({chromium})=>{const b=await chromium.launch({headless:true});try{const p=await b.newPage();await p.goto('about:blank')}finally{await b.close()}}).catch(e=>{console.error(e.message);process.exitCode=1})";

export function validarPerfil(perfil,plataforma){
  if(!Object.hasOwn(PERFILES,perfil))throw Error('Elige básica, multimedia o completa.');
  if(!['windows','linux','termux'].includes(plataforma))throw Error('Plataforma todavía no validada.');
  if(plataforma==='termux'&&PERFILES[perfil].browser)throw Error('Completa no disponible en Termux: el navegador no está validado. Elige básica o multimedia.');
  return PERFILES[perfil];
}

export function planPerfil(perfil,plataforma){
  const p=validarPerfil(perfil,plataforma);
  const elementos=['Comprobar requisitos del sistema','Instalar paquetes Node desde package-lock.json','Comprobar sintaxis y pruebas locales'];
  if(p.media)elementos.push('Preparar .venv y comprobar yt-dlp, gallery-dl, FFmpeg y FFprobe');
  if(p.browser)elementos.push('Descargar Chromium y probar un navegador sin visitar servicios externos','Mostrar guía de IA y edición avanzada (instalación por separado)');
  elementos.push('Mostrar cómo configurar OWNER y vincular tu cuenta');
  return elementos;
}

export function buscarPython(plataforma,comprobar){
  const candidatos=plataforma==='windows'
    ?[['py',['-3.12']],['py',[]],['python',[]]]
    :[['python3.12',[]],['python3',[]]];
  for(const [bin,prefijo] of candidatos){
    if(comprobar(bin,[...prefijo,...PY_OK]))return {bin,prefijo};
  }
  return null;
}

function defaultRun(bin,args,{probe=false,cwd=ROOT}={}){
  const r=spawnSync(bin,args,{cwd,windowsHide:true,shell:false,stdio:probe?'ignore':'inherit',...(probe?{timeout:10000}:{})});
  return r.status===0;
}

// Inject only in tests; the real implementation executes fixed commands with fixed arguments.
export function instalarPerfil(perfil,{
  plataforma=detectPlatform(),root=ROOT,npm=process.env.npm_execpath,
  node=process.execPath,nodeMajor=Number(process.versions.node.split('.')[0]),
  uid=typeof process.getuid==='function'?process.getuid():null,
  run=defaultRun,existe=existsSync,log=console.log
}={}){
  const p=validarPerfil(perfil,plataforma);
  if(plataforma==='linux'&&uid===0)throw Error('Ejecuta Raven con un usuario normal, no root.');
  if(nodeMajor<24||!npm)throw Error('Se necesita Node.js 24+ y npm. Ejecuta npm run instalar.');
  const comprobar=(bin,args)=>run(bin,args,{probe:true,cwd:root});
  const ejecutar=(etapa,bin,args)=>{
    log('\n→ '+etapa);
    if(!run(bin,args,{cwd:root}))throw Error('No se completó: '+etapa+'. Revisa el mensaje anterior.');
  };
  const npmRun=(etapa,args)=>ejecutar(etapa,node,[npm,...args]);
  if(!comprobar(node,[npm,'--version']))throw Error('No se pudo comprobar npm.');
  if(!comprobar(node,['--input-type=module','-e',"import {DatabaseSync} from 'node:sqlite';const d=new DatabaseSync(':memory:');d.exec('SELECT 1');d.close()"]))throw Error('Node.js no incluye SQLite funcional. Instala una compilación compatible de Node.js 24+.');
  let python,sistema;
  if(p.media){
    for(const cmd of ['ffmpeg','ffprobe']){
      if(!comprobar(cmd,['-version']))throw Error('Falta '+cmd+'. Instálalo desde los requisitos del sistema antes de continuar.');
    }
    python=pythonEnVenv(root,'.venv',plataforma==='windows'?'win32':'linux');
    if(existe(python)){
      if(!comprobar(python,PY_OK))throw Error('El entorno .venv existente no es compatible. Revísalo antes de volver a instalar.');
    }else{
      sistema=buscarPython(plataforma,comprobar);
      if(!sistema)throw Error('Falta Python 3.11+ (recomendado 3.12). Revisa los requisitos del sistema.');
    }
  }
  npmRun('Paquetes Node (archivo de bloqueo)',['ci']);
  npmRun('Sintaxis',['run','check']);
  npmRun('Pruebas locales',['test']);
  if(p.media){
    if(!existe(python))ejecutar('Crear entorno Python aislado',sistema.bin,[...sistema.prefijo,'-m','venv',join(root,'.venv')]);
    if(!existe(python)||!comprobar(python,PY_OK))throw Error('No se creó un intérprete Python compatible en .venv.');
    ejecutar('Herramientas multimedia',python,['-m','pip','install','-r',join(root,'requirements-media.txt')]);
    for(const modulo of ['yt_dlp','gallery_dl']){
      if(!comprobar(python,['-m',modulo,'--version']))throw Error('No se pudo comprobar '+modulo+' dentro de .venv.');
    }
    log('Multimedia: herramientas detectadas. Los servicios externos aún requieren pruebas.');
  }
  if(p.browser){
    npmRun('Chromium',['exec','--','playwright','install','chromium']);
    ejecutar('Prueba de navegador local',node,['--input-type=module','-e',BROWSER_TEST]);
    log('IA y edición avanzada: configura tus propios proveedores y elige los componentes en docs/PLATAFORMAS.md y docs/CONFIGURACION.md.');
  }
  log('\nPerfil '+p.nombre+' preparado. No se inició ni vinculó WhatsApp.');
  log('Siguiente: npm run setup  →  npm run doctor  →  npm start');
  return {perfil,plataforma};
}

function ayuda(plataforma){
  console.log('\nRAVEN STELLA · INSTALACIÓN GUIADA\n'+plataforma.toUpperCase());
  for(const [i,id] of ['basica','multimedia','completa'].entries()){
    const p=PERFILES[id];
    console.log('['+(i+1)+'] '+p.nombre+' — '+p.descripcion+(id==='completa'&&plataforma==='termux'?' [no disponible]':''));
  }
  console.log('[0] Volver\n');
}
async function main(){
  const plataforma=detectPlatform(),args=process.argv.slice(2);
  let perfil;
  if(args.length===0){
    if(!process.stdin.isTTY)throw Error('Usa una terminal interactiva, o indica --perfil multimedia --si explícitamente.');
    ayuda(plataforma);
    const rl=createInterface({input:process.stdin,output:process.stdout});
    try{
      const option=(await rl.question('Perfil (1/2/3/0): ')).trim();
      if(option==='0')return;
      perfil=({1:'basica',2:'multimedia',3:'completa'})[option];
      validarPerfil(perfil,plataforma);
      for(const etapa of planPerfil(perfil,plataforma))console.log('  · '+etapa);
      if(plataforma==='termux')console.log('Termux experimental: algunas dependencias nativas pueden fallar.');
      const confirmar=(await rl.question('¿Raven está detenido y aceptas instalar los componentes de este perfil? [s/N] ')).trim().toLowerCase();
      if(confirmar!=='s'){console.log('Cancelado sin instalar.');return;}
    }finally{rl.close();}
  }else if(args.length===2&&args[0]==='--plan'){
    for(const etapa of planPerfil(args[1],plataforma))console.log('· '+etapa);
    return;
  }else if(args.length===3&&args[0]==='--perfil'&&args[2]==='--si'){
    perfil=args[1];
    validarPerfil(perfil,plataforma);
    if(plataforma==='termux')console.log('Termux experimental: algunas dependencias nativas pueden fallar.');
  }else if(args.length===1&&['--ayuda','--help','-h'].includes(args[0])){
    ayuda(plataforma);console.log('Vista previa: npm run instalar -- --plan multimedia\nInstalar: npm run instalar -- --perfil multimedia --si (detén el bot primero).');return;
  }else throw Error('Argumentos inválidos. Usa npm run instalar -- --ayuda.');
  instalarPerfil(perfil);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
  main().catch(e=>{console.error('\nInstalación no completada: '+e.message);console.log(requirementsText(detectPlatform()));process.exitCode=1;});
}
