import test from 'node:test';
import assert from 'node:assert/strict';
import {searchMachines} from '../src/discovery.mjs';
import {inCatalog} from '../src/coverage.mjs';
import {models,upcs} from '../src/identifiers.mjs';
import {orderOffers,priceSeries,scopedListings,rankedMatches} from '../src/pricing.mjs';
import {matchGroups} from '../src/finder.mjs';
import {timeline} from '../scripts/prices/timeline.mjs';
import {record} from '../scripts/prices/jobs.mjs';
import {openLocal} from '../scripts/prices/local.mjs';
import {listings} from '../scripts/prices/listings.mjs';
import {homeMarket, pairs, routines} from '../src/home-market.mjs';
import {searchPages} from '../src/seo.mjs';
import {existsSync} from 'node:fs';

test('home page has a unique local photo per model and usable editorial picks without prices',()=>{
 const {rows,cards,gaps,hasPrices}=homeMarket('','',0,[]);
 assert.equal(hasPrices,false);
 assert.equal(cards.length,8);
 assert.equal(gaps.length,0);
 const photos=new Set();
 for(const {item,low} of rows.values()){
  assert.equal(low,null);
  assert.equal(item.image,'/assets/models/'+item.id+'.webp');
  assert.ok(existsSync(new URL('../public'+item.image,import.meta.url)));
  photos.add(item.image);
 }
 assert.equal(photos.size,rows.size);
 const ids=[...cards.map(r=>r.item.id),...pairs.flatMap(([a,b])=>[a,b]),...routines.map(([id])=>id)];
 assert.equal(new Set(ids).size,ids.length);
 assert.ok(ids.every(id=>rows.has(id)));
 for(const field of searchPages.get('/'))assert.match(field,/best coffee maker\b/i);
});

test('homepage compares distinct in-stock sellers and applies strict budget and style filters',()=>{
 const now=Date.parse('2026-12-26T14:00:00Z');
 const quotes=['B','A','C'].map((store,i)=>({
  productId:'breville-bambino',store,url:'https://shop.example/'+store,
  currency:'USD',approved:true,stock:'In stock',price:[270,250,300][i],
  checkedAt:'2026-12-26T12:00:00Z',expiresAt:'2026-12-27T12:00:00Z',
 }));
 const check=(type,budget,records=quotes)=>homeMarket(type,budget,now,records);
 const {cards}=check('Espresso',251,[...quotes,quotes[0]]);
 assert.equal(cards.length,1);
 assert.deepEqual([cards[0].low,cards[0].seller,cards[0].count,cards[0].gap],[25000,'A',3,5000]);
 assert.equal(check('Espresso',250).cards.length,0);
 assert.equal(check('Drip',500).cards.length,0);
 assert.equal(check('','',[...quotes.slice(0,2),{...quotes[2],stock:'Sold out'}]).hasPrices,false);
 assert.equal(homeMarket('','',now+86400000,quotes).hasPrices,false);
});

test('manufacturer identifiers and UPCs resolve to exact US products',()=>{
 for(const m of models){
  if(!inCatalog(m.productId)){
   assert.deepEqual(searchMachines(m.variant),[]);
   if(upcs[m.variant])assert.deepEqual(searchMachines(upcs[m.variant]),[]);
   continue;
  }
  assert.equal(searchMachines(m.variant)[0].id,m.productId);
  if(upcs[m.variant])for(const prefix of ['','0'])
   assert.deepEqual(searchMachines(prefix+upcs[m.variant]).map(x=>x.id),[m.productId]);
 }
 assert.equal(searchMachines('BDC650BSSUSC')[0].id,'breville-grind-control');
 assert.equal(searchMachines('ECAM45086S EX:3').length,0);
 assert.deepEqual(searchMachines('Ninja CFP 101'),[]);
});
test('store filters, range and delivered prices refer to the same seller',()=>{
 const entries=[{store:'A',price:130,shipping:null},{store:'B',price:145,shipping:4.98},
  {store:'C',price:149,shipping:0},{store:'D',price:null,shipping:0}];
 assert.deepEqual(scopedListings(entries,'B','','145'),[]);
 assert.equal(scopedListings(entries,'B','145','150')[0].price,145);
 assert.deepEqual(scopedListings(entries,'D',10),[]);
 assert.equal(orderOffers(entries).low,13000);
 const {prices,low,high}=orderOffers(entries,'total');
 assert.equal(low,14900);
 assert.equal(high,14998);
 assert.deepEqual(prices.map(x=>x.store),['C','B']);
});
test('ranking cannot restore a machine that violates serving size or price ceiling',()=>{
 const live=['ninja-pb051','cuisinart-dcc-3200nas','breville-luxe-brewer-thermal','fellow-aiden'].map((productId,i)=>({productId,price:[99,120,160,200][i]}));
 const {matched}=matchGroups(['Brewed coffee','Under $200','A pot to share'],{live,requireServing:true});
 const items=matched.map(x=>({...x,storeCount:x.id==='breville-luxe-brewer-thermal'?3:2}));
 assert.deepEqual(rankedMatches(items,'lowest').map(x=>x.verifiedPrice),[120,160]);
 assert.equal(rankedMatches(items,'stores')[0].id,'breville-luxe-brewer-thermal');
});
const now=Date.parse('2026-12-26T19:00:00Z');
const sample=(hours,cents,store='A')=>({checked:new Date(now-hours*3600000).toISOString(),store,cents});
test('history keeps repeated checks, gaps, per-store daily minima and UTC cutoffs',()=>{
 const rows=[sample(3,9000),sample(10,8000,'B'),sample(1,9000),sample(721,3500),sample(50,9200),sample(-1,10),sample(2,0)];
 assert.deepEqual(priceSeries(rows,{days:1,now}).points.map(x=>x.cents),[8000,9000,9000]);
 assert.deepEqual(priceSeries(rows,{days:30,now}).points.map(x=>x.cents),[9200,8000]);
 assert.equal(priceSeries(rows,{days:30,now,store:'A'}).low,9000);
 assert.equal(priceSeries(rows,{days:90,now}).low,3500);
 assert.equal(priceSeries([],{now}).low,null);
});
test('timeline separates failed, anomalous and out-of-stock checks from price history',async()=>{
 const db=await openLocal(true);
 try{
  const item=listings.find(x=>x.productId==='breville-luxe-brewer-thermal');
  const row=(h,price,status='matched')=>({...item,page:item.url,checkedAt:sample(h).checked,price,status,reason:status==='unavailable'?'outofstock':undefined});
  for(const entry of [row(12,159),row(6,159),row(5,1),row(4,109,'unavailable')])await record(db,[entry]);
  const {samples,unavailable}=await timeline(db,item.productId,now);
  assert.deepEqual(samples.map(x=>x.cents),[15900,15900]);
  assert.equal(unavailable.length,1);
  assert.equal((await timeline(db,item.productId,now+86400000)).unavailable.length,0);
  assert.deepEqual((await timeline(db,'keurig-k-elite',now)).samples,[]);
  await record(db,[row(1,100,'excluded')]);
  assert.deepEqual((await timeline(db,item.productId,now)).samples,[]);
 }finally{db.close()}
});

test('retired pilots stay out of navigation and the 18 active models share one price manifest', async()=>{
  const {findMachine,merchantOptions,featured}=await import('../src/catalog.mjs');
  const {routes}=await import('../src/routes.mjs');
  const {targets}=await import('../scripts/prices/actions/collect.mjs');
  const active=targets();
  assert.deepEqual(new Set(active.map(r=>r.productId)),new Set(models.filter(m=>inCatalog(m.productId)).map(m=>m.productId)));
  for(const id of ['cuisinart-dgb-400nas','keurig-k-slim','ninja-ce251','ninja-cfp101']){
    assert.equal(findMachine(id),undefined);
    assert.ok(!routes.some(path=>path.includes(id)));
    assert.deepEqual(merchantOptions(id),[]);
    assert.ok(!listings.some(entry=>entry.productId===id));
  }
  for(const entry of active){
    assert.equal(findMachine(entry.productId).model,entry.model);
    assert.equal(findMachine(entry.productId).brand,entry.brand);
    assert.ok(listings.some(x=>x.productId===entry.productId&&x.store===entry.store&&x.url===entry.url));
  }
  for(const m of featured)assert.ok(active.some(x=>x.productId===m.id));
  for(const id of ['breville-luxe-brewer-glass','breville-luxe-brewer-thermal','aeropress-original','chemex-classic-6']){
    const links=merchantOptions(id,{now:Date.parse('2026-12-27'),quotes:[]});
    assert.ok(new Set(links.map(x=>x.store)).size>=3);
    assert.ok(links.every(x=>x.price===null));
  }
});
