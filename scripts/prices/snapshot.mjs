import {inCatalog} from '../../src/coverage.mjs';
import {writeFile,mkdir,rename} from 'node:fs/promises';
import {models} from './listings.mjs';
import {current} from './quotes.mjs';
export {current,observation} from './quotes.mjs';
export const folder=new URL('../../docs/price-pilot/local/',import.meta.url);
export const snapshot=new URL('latest.json',folder);
export async function save(rows,previous=null){
  const savedAt=new Date().toISOString();
  const old=new Map(previous?.rows.map(r=>[r.page,r])||[]);
  const data={savedAt,previousRun:previous?.savedAt||null,rows:rows.map(row=>{
    const before=old.get(row.page);
    if(!before||before.checkedAt===row.checkedAt)return row;
    return {...row,previousStatus:before.status,previousPrice:before.price??null};
  })};
  await mkdir(folder,{recursive:true});
  const tmp=new URL('next-'+process.pid+'.json',folder);
  await writeFile(tmp,JSON.stringify(data,null,2));
  await rename(tmp,snapshot);
  const prices=current(rows);
  const tracked=models.filter(m=>inCatalog(m.productId));
  const coverage=tracked.map(m=>prices.filter(r=>r.productId===m.productId));
  for(const [i,entries] of coverage.entries()){
    console.log(tracked[i].variant,entries.map(r=>r.store+' $'+r.price.toFixed(2)).join(' | ')||'No current match');
  }
  console.log(savedAt, prices.length+' prices, '+coverage.filter(x=>x.length).length+' models, '+coverage.filter(x=>x.length>=2).length+' comparable');
  return data;
}
