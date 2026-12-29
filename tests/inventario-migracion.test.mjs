import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {inventario,ARCHIVOS} from '../scripts/inventario-migracion.mjs';

async function aislado(fn){
  const dir=await mkdtemp(join(tmpdir(),'raven-inventario-'));
  try{await fn(dir)}finally{await rm(dir,{recursive:true,force:true})}
}
const huella=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
test('solo devuelve huellas de archivos de la lista, no contenido ni rutas personales',async()=>{
  await aislado(async dir=>{
    const contenido='const dato="contenido-sintetico";\r\n';
    await writeFile(join(dir,'index.js'),contenido);
    await writeFile(join(dir,'.env'),'no-exportar-valor');
    await mkdir(join(dir,'session'));
    await writeFile(join(dir,'session','creds.json'),'no-exportar-sesion');
    await mkdir(join(dir,'data'));
    await writeFile(join(dir,'data','stats.json'),'no-exportar-datos');
    const r=await inventario(dir),j=JSON.stringify(r),index=r.archivos.find(x=>x.ruta==='index.js');
    assert.equal(r.total,ARCHIVOS.length);
    assert.equal(r.leidos,1);
    assert.equal(index.git_sha1,huella(Buffer.from(contenido)));
    assert.equal(index.git_sha1_lf,huella(Buffer.from(contenido.replace(/\r\n/g,'\n'))));
    assert.doesNotMatch(j,/contenido-sintetico|no-exportar|creds\.json|stats\.json/);
    assert.ok(!j.includes(dir));
    assert.equal(r.archivos.find(x=>x.ruta==='package.json').estado,'ausente');
    assert.ok(!r.archivos.some(x=>x.ruta==='.env'||x.ruta.startsWith('session/')||x.ruta.startsWith('data/')));
  });
});
test('omite archivos y directorios enlazados sin seguirlos',{skip:process.platform==='win32'},async()=>{
  await aislado(async dir=>{
    const destino=join(dir,'otro');await mkdir(destino);
    await writeFile(join(destino,'cola.mjs'),'contenido-sintetico');
    await symlink(join(destino,'cola.mjs'),join(dir,'index.js'));
    await symlink(destino,join(dir,'raven-core'),'dir');
    const r=await inventario(dir);
    assert.equal(r.archivos.find(x=>x.ruta==='index.js').estado,'enlace_omitido');
    assert.equal(r.archivos.find(x=>x.ruta==='raven-core/cola.mjs').estado,'enlace_omitido');
    assert.equal(r.leidos,0);
  });
});
test('rechaza una raíz inexistente o un archivo en lugar de una carpeta',async()=>{
  await aislado(async dir=>{
    await writeFile(join(dir,'file'),'x');
    await assert.rejects(()=>inventario(join(dir,'ausente')),/carpeta normal/);
    await assert.rejects(()=>inventario(join(dir,'file')),/carpeta normal/);
  });
});
