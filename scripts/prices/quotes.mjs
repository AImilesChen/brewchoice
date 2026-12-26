import {inCatalog} from '../../src/coverage.mjs';
import {listings} from './listings.mjs';
import {extract} from './extract.mjs';
import {allowed} from './discover.mjs';
const hour=3600000;
const sources=new Map(listings.map(x=>[x.url,x]));
export function observation(item,response){
  let parsed;
  try{parsed=extract(item,response)}
  catch{parsed={status:'review',reason:'malformed product data'}}
  return {...item,page:item.url,checkedAt:response.checkedAt||new Date().toISOString(),...parsed};
}
export function current(rows,now=Date.now()){
  const winners=new Map();
  const last=new Map();
  for(const row of rows){
    if(!sources.has(row.page)&&!allowed({...row,url:row.page}))continue;
    const k=row.productId+"|"+row.store;
    if(["unavailable","excluded","stale"].includes(row.status)||['price anomaly','stock conflict'].includes(row.reason))last.set(k,Math.max(last.get(k)||0,Date.parse(row.checkedAt)));
  }
  for(const row of rows){
    if(!inCatalog(row.productId))continue;
    const source=sources.get(row.page) || (['sitemap','search'].includes(row.source)&&allowed({...row,url:row.page})?{...row,url:row.page}:null);
    if(!source||row.productId!==source.productId||row.variant!==source.variant||row.store!==source.store||
       !URL.canParse(row.url)||new URL(row.url).origin!==new URL(row.page).origin||
       row.approved!==false||row.affiliate!==false||row.status!=='matched'||row.stock!=='In stock'||
       row.market!=='US'||row.currency!=='USD'||row.bundle!==false||row.condition!=='new'||
       !Number.isFinite(row.price)||row.price<=0||
       !(Date.parse(row.checkedAt)<=now&&now<Math.min(Date.parse(row.expiresAt),
          Date.parse(row.checkedAt)+6*hour,Date.parse(row.asOf)+24*hour)))continue;
    const key=row.productId+'|'+row.store;
    if(last.get(key)>=Date.parse(row.checkedAt))continue;
    const other=winners.get(key);
    if(!other||other.checkedAt<row.checkedAt)winners.set(key,row);
  }
  return [...winners.values()].sort((a,b)=>a.price-b.price);
}
