// Resolve the project's isolated interpreter ahead of a system Python.
// This module does not execute Python, create environments or download anything.
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const projectRoot=fileURLToPath(new URL('../',import.meta.url));
export function pythonEnVenv(root,nombre='.venv',platform=process.platform){
  return platform==='win32'
    ?join(root,nombre,'Scripts','python.exe')
    :join(root,nombre,'bin','python');
}
export function seleccionarPython({root=projectRoot,platform=process.platform,existe=existsSync,rembg=false}={}){
  const entornos=rembg?['.venv-rembg','.venv']:['.venv'];
  for(const nombre of entornos){
    const bin=pythonEnVenv(root,nombre,platform);
    if(existe(bin))return bin;
  }
  return platform==='win32'?'py':'python3';
}
