import {appendFile, mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {models} from '../../../src/identifiers.mjs';
import {comparableOffers,inCatalog} from '../../../src/coverage.mjs';
import {isRetail} from '../../../src/retail.mjs';
import {collect} from '../read.mjs';
import {extractProduct} from '../extract-core.mjs';
import manifest from './targets.json' with {type:'json'};

// No website build, secrets, discovery queue, remote database or fallback prices.
export function targets(items=manifest){
  const seen=new Set(),shops=new Map(),result=[];
  for(const {productId,variant,brand,model,pages} of items){
    if(!inCatalog(productId)||!brand||!model||!models.some(m=>m.productId===productId&&m.variant===variant))
      throw Error('Unknown or retired US variant '+variant);
    for(const [store,url] of pages){
      const u=new URL(url);
      if(!store||u.protocol!=='https:'||u.username||u.password||u.port||u.hash||!isRetail(url)||
         !/^[a-z0-9.-]+\.(com|coffee)$/.test(u.hostname)||!['','?country=US'].includes(u.search))
        throw Error('Invalid retail target '+store);
      const key=productId+'|'+u.hostname;
      if(seen.has(key)||shops.has(u.hostname)&&shops.get(u.hostname)!==store)
        throw Error('Duplicate or inconsistent store '+store);
      seen.add(key);
      shops.set(u.hostname,store);
      result.push({productId,variant,brand,model,store,url});
    }
  }
  return result;
}
export async function run(inputs=targets(),read=collect){
  const rows=[];
  const startedAt=new Date().toISOString();
  await read(inputs,async (item,response)=>{
    const checkedAt=response.checkedAt||new Date().toISOString();
    let parsed;
    try{parsed=extractProduct(item,response,item)}
    catch{parsed={status:'review',reason:'malformed product data'}}
    // Restrict exported fields to observations, never raw responses or headers.
    const {productId,variant,store,url}=item;
    const base={productId,variant,store,page:url,checkedAt};
    rows.push(parsed.status==='matched'?{...base,...parsed}:
      {...base,status:parsed.status,reason:parsed.reason,
       stock:parsed.status==='unavailable'&&parsed.reason==='outofstock'?'Out of stock':'Unknown'});
  });
  if(!inputs.length||rows.length!==inputs.length)throw Error('Incomplete collection');
  rows.sort((a,b)=>a.productId.localeCompare(b.productId)||a.store.localeCompare(b.store));
  const finishedAt=new Date().toISOString();
  const available=rows.filter(r=>r.status==='matched'&&r.checkedAt<=finishedAt&&r.expiresAt>finishedAt);
  const eligible=comparableOffers(available);
  const counts=list=>new Set(list.map(x=>x.productId)).size;
  const summary={pages:rows.length,stores:new Set(rows.map(r=>r.store)).size,models:counts(rows),
    inStock:available.length,outOfStock:rows.filter(r=>r.stock==='Out of stock').length,
    unknown:rows.filter(r=>r.stock==='Unknown').length,comparable:counts(eligible),comparablePrices:eligible.length};
  return {startedAt,finishedAt,summary,rows};
}
export function report({summary:s,rows,finishedAt}){
  const lines=['## BrewChoice · 价格和库存测试','',finishedAt,
    '',s.models+' 款 · '+s.stores+' 家商户 · '+s.pages+' 个商品页',
    '',s.inStock+' 条有效在售报价，'+s.outOfStock+' 条明确缺货，'+s.unknown+' 条无法确认。',
    '',s.comparable+' 款达到三家门槛，共 '+s.comparablePrices+' 条可比报价。仅供测试，美元标价未含税费和配送。',
    '','| 型号 | 在售商家 | 明确缺货 | 未确认 | 三家以上标价范围 |','|---|---:|---:|---:|---|'];
  for(const group of Object.values(Object.groupBy(rows,r=>r.productId))){
    const live=group.filter(r=>r.status==='matched'&&r.checkedAt<=finishedAt&&r.expiresAt>finishedAt);
    const prices=comparableOffers(live).map(r=>r.price);
    const range=prices.length?'$'+Math.min(...prices).toFixed(2)+' – $'+Math.max(...prices).toFixed(2):'—';
    lines.push('| '+[group[0].variant,live.length,group.filter(r=>r.stock==='Out of stock').length,
      group.filter(r=>r.stock==='Unknown').length,range].join(' | ')+' |');
  }
  return lines.join('\n')+'\n';
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const output=resolve(process.argv[2]||'docs/price-pilot/actions');
  const result=await run(),md=report(result);
  await mkdir(output,{recursive:true});
  await writeFile(resolve(output,'observations.json'),JSON.stringify(result,null,2)+'\n');
  await writeFile(resolve(output,'coverage.md'),md);
  if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,md);
  console.log(result.summary);
  if(!result.summary.inStock){console.error('No verified in-stock offers');process.exitCode=1}
}
