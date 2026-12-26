import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {targets} from './collect.mjs';
import {comparableOffers} from '../../../src/coverage.mjs';

const hour=3600000;
const filename='src/price-snapshot.json';
const key=r=>r.productId+'|'+r.store;
const expected=new Map(targets().map(x=>[key(x),x]));

export function publishable(data,previous={},now=Date.now()){
  const {rows,finishedAt}=data;
  const end=Date.parse(finishedAt);
  if(!Number.isFinite(end)||end>now||end<now-6*hour||Date.parse(previous.finishedAt)>=end)
    throw Error('Stale or out-of-order price collection');
  const seen=new Set(),prices=[];
  for(const r of rows){
    const item=expected.get(key(r));
    if(!item||seen.has(key(r))||r.page!==item.url||r.variant!==item.variant)
      throw Error('Unexpected, duplicate or conflicting price target');
    seen.add(key(r));
    if(r.status!=='matched')continue;
    const target=new URL(item.url),link=new URL(r.url);
    const checked=Date.parse(r.checkedAt),asOf=Date.parse(r.asOf),until=Date.parse(r.snapshotUntil);
    if(link.origin!==target.origin||link.pathname!==target.pathname||link.username||link.password||link.hash||
       [...link.searchParams].some(([k,v])=>k==='country'?v!=='US':!['variant','sku'].includes(k)||!/^[-A-Za-z0-9_]{1,80}$/.test(v))||
       item.model!==r.model||r.market!=='US'||r.currency!=='USD'||r.condition!=='new'||r.bundle!==false||
       r.stock!=='In stock'||r.affiliate!==false||!Number.isFinite(r.price)||r.price<=0||r.price>100000||
       Math.abs(r.price*100-Math.round(r.price*100))>0.00001||
       !(end-hour<=checked&&checked<=end&&asOf<=checked&&asOf>checked-24*hour&&
         until<=asOf+74*hour&&until>now&&Date.parse(r.expiresAt)>now))continue;
    const {productId,model,variant,store,url,price,checkedAt}=r;
    prices.push({productId,model,variant,store,url,price,checkedAt,expiresAt:r.snapshotUntil});
  }
  if(seen.size!==expected.size)throw Error('Partial run');
  const offers=comparableOffers(prices);
  if(!offers.length)throw Error('No models with three sellers');
  const history=(previous.history||[]).filter(([id,store,checked])=>
    expected.has(key({productId:id,store}))&&Date.parse(checked)>=end-90*24*hour&&Date.parse(checked)<end);
  for(const r of offers)history.push([r.productId,r.store,r.checkedAt,Math.round(r.price*100)]);
  return {finishedAt,offers,history};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const input=JSON.parse(await readFile(process.argv[2],'utf8'));
  const previous=JSON.parse(await readFile(filename,'utf8').catch(e=>{if(e.code==='ENOENT')return '{}';throw e}));
  const next=publishable(input,previous);
  await writeFile(filename,JSON.stringify(next)+'\n');
  console.log(next.finishedAt,new Set(next.offers.map(x=>x.productId)).size,'models',next.offers.length,'prices');
}
