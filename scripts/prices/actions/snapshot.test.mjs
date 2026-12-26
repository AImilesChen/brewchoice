import test from 'node:test';
import assert from 'node:assert/strict';
import {targets} from './collect.mjs';
import {publishable} from './snapshot.mjs';

const now=Date.UTC(2026,11,26);
const at=h=>new Date(now+3600000*h).toISOString();
const rows=targets().map(t=>({...t,page:t.url,status:'matched',checkedAt:at(0),asOf:at(0),
  expiresAt:at(6),snapshotUntil:at(74),price:120,stock:'In stock',market:'US',condition:'new',
  currency:'USD',bundle:false,affiliate:false}));
const data={finishedAt:at(0),rows};
test('snapshots respect earlier offer deadlines and keep only 90 days of history',()=>{
 const result=publishable({...data,rows:rows.map(r=>({...r,snapshotUntil:at(7)}))},
  {history:[[rows[0].productId,rows[0].store,at(-2200),2000]]},now);
 assert.equal(result.offers.length,rows.length);
 assert.ok(result.offers.every(x=>x.expiresAt===at(7)));
 assert.equal(result.history.length,rows.length);
 assert.throws(()=>publishable(data,result,now));
 assert.throws(()=>publishable({...data,rows:rows.slice(1)},{},now));
 assert.throws(()=>publishable(data,{},now+7*3600000));
});
test('invalid destination, out-of-stock and missing sellers cannot carry old offers forward',()=>{
 const id='aeropress-original';
 for(const change of [{url:'https://another.example/'},{stock:'Out of stock'},{status:'review'},{price:0},{snapshotUntil:at(75)}]){
  const result=publishable({...data,rows:rows.map((r,i)=>r===rows.find(t=>t.productId===id)?{...r,...change}:r)},{},now);
  assert.ok(result.offers.length>0&&!result.offers.some(x=>x.productId===id));
 }
});