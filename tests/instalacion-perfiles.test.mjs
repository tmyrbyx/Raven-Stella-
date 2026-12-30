import test from 'node:test';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {instalarPerfil,planPerfil,buscarPython,validarPerfil} from '../scripts/instalacion-perfiles.mjs';
import {seleccionarPython,pythonEnVenv} from '../scripts/python-runtime.mjs';

function fixture({plataforma='linux',fail=()=>false,existing=false}={}){
  const calls=[],root=join('raven-test','no-real-install');
  let created=existing;
  const existe=p=>created&&p===pythonEnVenv(root,'.venv',plataforma==='windows'?'win32':'linux');
  const opts={plataforma,root,npm:'npm-cli.js',node:'node',nodeMajor:24,uid:1000,log:()=>{},existe,
    run:(bin,args,{probe=false}={})=>{
      calls.push({bin,args,probe});
      if(fail(bin,args,probe))return false;
      if(!probe&&args.includes('venv'))created=true;
      return true;
    }};
  return {root,opts,calls,actions:()=>calls.filter(c=>!c.probe)};
}

test('básica instala únicamente Node desde lockfile, sintaxis y pruebas',()=>{
  const f=fixture();
  assert.equal(instalarPerfil('basica',f.opts).perfil,'basica');
  assert.deepEqual(f.actions().map(c=>c.args),[['npm-cli.js','ci'],['npm-cli.js','run','check'],['npm-cli.js','test']]);
  assert.ok(!f.calls.some(c=>['ffmpeg','ffprobe','python3','py'].includes(c.bin)));
});
test('multimedia crea entorno aislado y valida sus paquetes, no instala globalmente',()=>{
  const f=fixture({plataforma:'windows'});
  instalarPerfil('multimedia',f.opts);
  assert.ok(f.actions().some(c=>c.bin==='py'&&c.args[0]==='-3.12'&&c.args.includes('venv')));
  const python=pythonEnVenv(f.root,'.venv','win32');
  assert.ok(f.actions().some(c=>c.bin===python&&c.args.join(' ').includes('-m pip install -r')));
  for(const modulo of ['yt_dlp','gallery_dl'])assert.ok(f.calls.some(c=>c.bin===python&&c.probe&&c.args.includes(modulo)));
  assert.ok(!f.actions().some(c=>c.args.includes('chromium')));
});
test('no modifica dependencias cuando falta FFmpeg',()=>{
  const f=fixture({fail:bin=>bin==='ffmpeg'});
  assert.throws(()=>instalarPerfil('multimedia',f.opts),/Falta ffmpeg/);
  assert.equal(f.actions().length,0);
});
test('detiene la instalación si falla npm ci o una prueba local',()=>{
  for(const arg of ['ci','test','check']){
    const f=fixture({fail:(_bin,args,probe)=>!probe&&args.includes(arg)});
    assert.throws(()=>instalarPerfil('multimedia',f.opts),/No se completó/);
    assert.ok(!f.actions().some(c=>c.args.includes('pip')));
  }
});
test('completa usa navegador solo en Windows/Linux y verifica su arranque',()=>{
  const f=fixture({existing:true});
  instalarPerfil('completa',f.opts);
  assert.ok(f.actions().some(c=>c.args.join(' ').includes('playwright install chromium')));
  assert.ok(f.actions().some(c=>c.args.join(' ').includes('about:blank')));
  const t=fixture({plataforma:'termux'});
  assert.throws(()=>instalarPerfil('completa',t.opts),/Termux/);
  assert.equal(t.calls.length,0);
});
test('Termux multimedia permanece aislado y no llama pkg, sudo o navegador',()=>{
  const f=fixture({plataforma:'termux'});
  instalarPerfil('multimedia',f.opts);
  assert.ok(!f.calls.some(c=>['pkg','sudo','apt','winget'].includes(c.bin)||c.args.includes('chromium')));
});
test('no se ejecutan comandos bajo root en Linux ni con Node antiguo',()=>{
  for(const invalid of [{uid:0},{nodeMajor:22}]){
    const f=fixture();assert.throws(()=>instalarPerfil('basica',{...f.opts,...invalid}));assert.equal(f.calls.length,0);
  }
});
test('planes y selección de Python son deterministas y sin ejecutar programas',()=>{
  assert.ok(planPerfil('multimedia','linux').some(x=>x.includes('.venv')));
  assert.throws(()=>validarPerfil('desconocido','linux'));
  const candidates=[];
  assert.deepEqual(buscarPython('windows',(bin,args)=>{candidates.push([bin,args]);return candidates.length===2}),{bin:'py',prefijo:[]});
  const root='fixture',media=pythonEnVenv(root,'.venv','win32'),rembg=pythonEnVenv(root,'.venv-rembg','win32');
  assert.equal(seleccionarPython({root,platform:'win32',existe:p=>p===media||p===rembg}),media);
  assert.equal(seleccionarPython({root,platform:'win32',existe:p=>p===media||p===rembg,rembg:true}),rembg);
  assert.equal(seleccionarPython({root,platform:'linux',existe:()=>false}),'python3');
});
test('un fallo del navegador no confirma perfil completo',()=>{
  const f=fixture({fail:(_bin,args,probe)=>!probe&&args.join(' ').includes('about:blank')});
  assert.throws(()=>instalarPerfil('completa',f.opts),/Prueba de navegador/);
});
