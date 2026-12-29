import test from 'node:test';
import assert from 'node:assert/strict';
import {verificarArchivosActualizacion,verificarArbolActualizacion} from '../scripts/update.mjs';

test('permite archivos de código normales y la plantilla de entorno de la raíz',()=>{
  assert.equal(verificarArchivosActualizacion(['.env.example','.github/ISSUE_TEMPLATE/bug_report.yml','scripts/update.mjs','raven-core/owner-ruta.mjs','iniciar.sh']),true);
});
test('rechaza sesiones, datos y credenciales incluso en subcarpetas',()=>{
  for(const p of ['plugins/session/creds.json','plugins/SESSIONS/estado.json','src/.env.local','scripts/.env.example','core/data/id.json','nested/Auth/archivo','misc/cookies.txt','misc/cliente.cookies.txt','nested/secrets.json','docs/secret.PEM','nested/auth_info_baileys/key.json','doc/.npmrc','db/local.sqlite3','cache/file','tmp/archivo','nested/.venv-rembg/bin/python','index2.js','bing-tiktok.html','env/backup.zip']){
    assert.equal(verificarArchivosActualizacion([p]),false,p);
  }
});
test('rechaza rutas ambiguas o no portables y duplicados',()=>{
  for(const p of ['/index.js','../index.js','a/../index.js','a//b.js','a\\b.js','C:/index.js','a/.git/config','a/NUL.txt','a/archivo.','a/archivo ','a/b\n.js','a/b\0.js','a/file:stream','a/COM1']){
    assert.equal(verificarArchivosActualizacion([p]),false,JSON.stringify(p));
  }
  assert.equal(verificarArchivosActualizacion(['README.md','readme.md']),false);
  assert.equal(verificarArchivosActualizacion([]),false);
  assert.equal(verificarArchivosActualizacion(null),false);
});
const sha='a'.repeat(40);
const entrada=(modo,tipo,ruta)=>modo+' '+tipo+' '+sha+'\t'+ruta+'\0';
test('el árbol remoto admite únicamente archivos regulares válidos',()=>{
  assert.equal(verificarArbolActualizacion(entrada('100644','blob','index.js')+entrada('100755','blob','iniciar.sh')),true);
  assert.equal(verificarArbolActualizacion(entrada('120000','blob','enlace')),false);
  assert.equal(verificarArbolActualizacion(entrada('160000','commit','modulo')),false);
  assert.equal(verificarArbolActualizacion(entrada('100644','blob','nested/session/creds.json')),false);
  assert.equal(verificarArbolActualizacion(''),false);
  assert.equal(verificarArbolActualizacion(entrada('100644','blob','index.js').slice(0,-1)),false);
});
