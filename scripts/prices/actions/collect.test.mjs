import {test} from 'node:test';
import assert from 'node:assert/strict';
import {targets,run,report} from './collect.mjs';
import {isCollectionDay} from './calendar.mjs';

test('UTC collection slots remain 72 hours apart across leap years and month ends',()=>{
  const start=Date.UTC(2026,11,26);
  for(let day=0;day<1500;day++){
    const t=start+day*86400000;
    assert.equal(isCollectionDay(t),day%3===0);
    assert.equal(isCollectionDay(t+86399999),day%3===0);
  }
});

test('the pilot covers 18 active models across 27 stores and 68 unique pages',()=>{
  const pages=targets();
  assert.equal(pages.length,68);
  assert.equal(new Set(pages.map(p=>p.url)).size,68);
  assert.equal(new Set(pages.map(p=>p.store)).size,27);
  const groups=Object.values(Object.groupBy(pages,p=>p.productId));
  assert.equal(groups.length,18);
  for(const group of groups)assert.ok(new Set(group.map(p=>p.store)).size>=3);
  const [sample]=pages;
  for(const url of ['http://shop.example.com','https://www.breville.com','https://shop.example.com/?test=1'])
    assert.throws(()=>targets([{...sample,pages:[[sample.store,url]]}]));
  assert.throws(()=>targets([{...sample,pages:[[sample.store,sample.url],[sample.store,sample.url]]}]));
});

const example=targets().filter(x=>x.productId==='breville-oracle-jet');
function fixture(changes={}){
  const data={'@type':'Product',brand:'Breville',name:'Breville Oracle Jet',sku:example[0].variant,
    offers:{'@type':'Offer',availability:'InStock',priceCurrency:'USD',price:'1899.95',...changes}};
  return {checkedAt:new Date().toISOString(),body:'<script type="application/ld+json">'+JSON.stringify(data)+'</script>'};
}
const simulated=responses=>run(example,async(items,consume)=>{
  for(const [i,item] of items.entries())await consume(item,responses[i]);
});
test('stock loss or an inaccessible store removes the model from comparison without stale fallback',async()=>{
  const ok=await simulated([fixture(),fixture(),fixture()]);
  assert.equal(ok.summary.comparable,1);
  assert.equal(ok.summary.comparablePrices,3);
  assert.ok(ok.rows.every(r=>r.approved===false&&r.price===1899.95&&!('body' in r)));
  assert.match(report(ok),/1899.95/);
  const r=await simulated([fixture(),fixture({availability:'OutOfStock'}),{error:'HTTP 429'}]);
  assert.equal(r.summary.inStock,1);
  assert.equal(r.summary.outOfStock,1);
  assert.equal(r.summary.unknown,1);
  assert.equal(r.summary.comparable,0);
  assert.doesNotMatch(report(r),/1899.95/);
  assert.ok(r.rows.filter(x=>x.status!=='matched').every(x=>!('price' in x)));
});
test('incomplete fetches, conflicting variants, old data and non-USD offers fail closed',async()=>{
  await assert.rejects(run(example,async()=>{}),/Incomplete/);
  const result=await simulated([fixture({priceCurrency:'CAD'}),fixture({sku:'BES985ALM1BNA1'}),fixture({priceValidUntil:'2021-01-01'})]);
  assert.equal(result.summary.inStock,0);
  assert.equal(result.summary.unknown,3);
});
