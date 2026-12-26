import {DatabaseSync} from 'node:sqlite';
import {mkdir,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {record,tick,state,summary} from './jobs.mjs';
import {folder,snapshot,save} from './snapshot.mjs';

// Run the same D1 statements offline with SQLite. No cloud account or production binding.
export async function openLocal(memory=false){
 if(!memory)await mkdir(folder,{recursive:true});
 const sql=new DatabaseSync(memory?':memory:':fileURLToPath(new URL('pilot.sqlite',folder)));
 sql.exec('PRAGMA busy_timeout=5000');
 sql.exec(await readFile(new URL('./migrations/0001_pilot.sql',import.meta.url),'utf8'));
 sql.exec(await readFile(new URL('./migrations/0002_candidates.sql',import.meta.url),'utf8'));
 sql.exec(await readFile(new URL('./migrations/0003_samples.sql',import.meta.url),'utf8'));
 return {
  close:()=>sql.close(),
  prepare(query){
   const stmt=sql.prepare(query);
   const bind=(...args)=>({bind,all:()=>({results:stmt.all(...args)}),first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})});
   return bind();
  },
  batch(statements){
   sql.exec('BEGIN IMMEDIATE');
   try{const r=statements.map(s=>s.run());sql.exec('COMMIT');return r}
   catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
}
export async function runLocal(mode='auto'){
 const db=await openLocal();
 try{
  const previous=await readFile(snapshot,'utf8').then(JSON.parse).catch(e=>{if(e.code!=='ENOENT')throw e});
  if(previous&&!db.prepare('SELECT 1 FROM observations LIMIT 1').first())await record(db,previous.rows);
  const hints=await readFile(new URL('search-links.json',folder),'utf8').then(JSON.parse).catch(e=>{if(e.code!=='ENOENT')throw e;return []});
  if(!Array.isArray(hints)||hints.length>500||!hints.every(h=>typeof h==='string'))throw Error('Expected up to 500 search links');
  if(!(await tick(db,{mode,hints,limit:Infinity,progress:(host,rows)=>console.log(host,rows.length)})))return previous;
  const {rows}=await state(db);
  console.log(summary(rows));
  if(previous&&previous.rows.length===rows.length&&rows.every(row=>previous.rows.some(old=>row.page===old.page&&row.checkedAt===old.checkedAt)))return previous;
  return save(rows,previous);
 }finally{db.close()}
}
