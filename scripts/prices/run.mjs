import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
export * from './snapshot.mjs';
export async function refresh(mode='refresh'){
  const {runLocal}=await import('./local.mjs');
  return runLocal(mode);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await refresh(process.argv[2]);
