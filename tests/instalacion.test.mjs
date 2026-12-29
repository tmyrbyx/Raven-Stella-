import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,copyFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,delimiter} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const raiz=fileURLToPath(new URL('../',import.meta.url));
const leer=p=>readFileSync(join(raiz,p),'utf8');

test('las dependencias declaradas coinciden con su archivo de bloqueo',()=>{
  const pkg=JSON.parse(leer('package.json')),lock=JSON.parse(leer('package-lock.json'));
  assert.equal(lock.lockfileVersion,3);
  assert.equal(lock.packages[''].name,pkg.name);
  assert.equal(lock.packages[''].version,pkg.version);
  assert.deepEqual(lock.packages[''].dependencies,pkg.dependencies);
  for(const nombre of Object.keys(pkg.dependencies)){
    const dep=lock.packages['node_modules/'+nombre];
    assert.ok(dep?.version&&dep?.integrity,nombre);
    assert.match(dep.resolved,/^https:\/\/registry\.npmjs\.org\//,nombre);
  }
});

test('Windows y Linux recomiendan el actualizador oficial y verifican dependencias',()=>{
  const windows=leer('INSTALAR.cmd'), linux=leer('install.sh'),panel=leer('scripts/panel.mjs');
  assert.match(windows,/call npm\.cmd ci[\s\S]*?call npm\.cmd test\r?\nif errorlevel 1 goto :failed/);
  assert.match(linux,/npm ci \|\|[\s\S]*?npm test \|\|/);
  assert.match(panel,/if\(ejecutar\(\['ci'\]\)\)ejecutar\(\['test'\]\)/);
  for(const contenido of [windows,linux,leer('docs/PLATAFORMAS.md')]){
    assert.match(contenido,/npm run update/);
    assert.doesNotMatch(contenido,/git pull --ff-only/);
  }
});

function ejecutarTermux(fallos){
  const dir=mkdtempSync(join(tmpdir(),'raven-instalacion-test-'));
  try{
    const bin=join(dir,'bin'),log=join(dir,'llamadas.log');mkdirSync(bin);
    copyFileSync(join(raiz,'install.sh'),join(dir,'install.sh'));
    writeFileSync(join(dir,'package.json'),'{}');
    const shell=spawnSync('bash',['-c','command -v sh'],{encoding:'utf8'});
    assert.equal(shell.status,0);
    const sh=shell.stdout.trim();
    assert.ok(sh.startsWith('/'),'no se encontró un shell del sistema');
    const stub=(nombre,script)=>writeFileSync(join(bin,nombre),'#!'+sh+'\n'+script+'\n',{mode:0o755});
    stub('node','exit 0');
    stub('npm','printf "%s\\n" "$*" >> "$LOG_TEST"\nif [ "$1" = "$FALLO_TEST" ]; then exit 1; fi\nexit 0');
    stub('pkg','printf "pkg %s\\n" "$*" >> "$LOG_TEST"; exit 99');
    stub('python3','printf "python %s\\n" "$*" >> "$LOG_TEST"; exit 99');
    const env={...process.env,TERMUX_VERSION:'test',PATH:bin+delimiter+process.env.PATH,LOG_TEST:log,FALLO_TEST:fallos||''};
    const r=spawnSync('bash',[join(dir,'install.sh'),'--instalar'],{encoding:'utf8',env,timeout:10000});
    if(r.error)throw r.error;
    return {status:r.status,stdout:r.stdout,calls:readFileSync(log,'utf8').trim().split('\n')};
  }finally{rmSync(dir,{recursive:true,force:true})}
}

test('Termux instala solo desde el lockfile y ejecuta pruebas locales',{skip:process.platform==='win32'},()=>{
  const r=ejecutarTermux('');
  assert.equal(r.status,0);
  assert.deepEqual(r.calls,['ci','test']);
  assert.match(r.stdout,/experimental/i);
});

test('si npm ci o las pruebas fallan no se confirma una instalación válida',{skip:process.platform==='win32'},()=>{
  const errorCi=ejecutarTermux('ci');
  assert.notEqual(errorCi.status,0);
  assert.deepEqual(errorCi.calls,['ci']);
  const errorTest=ejecutarTermux('test');
  assert.notEqual(errorTest.status,0);
  assert.deepEqual(errorTest.calls,['ci','test']);
  assert.doesNotMatch(errorTest.stdout,/Dependencias listas y pruebas locales aprobadas/);
});
