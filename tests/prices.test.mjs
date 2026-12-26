import test from 'node:test';
import assert from 'node:assert/strict';
import {listings,models} from '../scripts/prices/listings.mjs';
import {observation,current} from '../scripts/prices/run.mjs';
import {activeOffers,merchantOptions,replacePilotQuotes} from '../src/catalog.mjs';

const item=listings[0];
const time=Date.parse('2026-01-01T00:00:00Z');
function sample(change={},response={},product={},source=item){
 const offer={'@type':'Offer',sku:source.variant,price:'299.95',priceCurrency:'USD',availability:'https://schema.org/InStock',...change};
 const target={'@type':'Product',name:'The Bambino',sku:source.variant,offers:offer,...product};
 const data={'@graph':[{'@type':'ProductGroup',brand:{name:'Breville'},hasVariant:[
   {...target,sku:'BES450BLACK',offers:{...offer,sku:'BES450BLACK',price:'99.99'}},target
 ]}]};
 return observation(source,{body:'<script type="application/ld+json">'+JSON.stringify(data)+'</script>',
  checkedAt:new Date(time).toISOString(),...response});
}
test('replacement coffee makers require three separate stores each and exact US variants',()=>{
 for(const id of ['breville-oracle-jet','breville-grind-control']){
  const links=listings.filter(x=>x.productId===id);
  assert.ok(new Set(links.map(x=>x.store)).size>=3);
  assert.ok(new Set(links.map(x=>new URL(x.url).hostname)).size>=3);
 }
 const source=listings.find(x=>x.productId==='breville-grind-control'&&x.store==='House of Keacher');
 const grind=(sku,gtin)=>sample({sku},{},{sku,gtin,name:'Breville Grind Control 12-Cup Coffee Maker in Brushed Stainless Steel'},source);
 assert.equal(grind('BDC650BSSUSC').status,'matched');
 assert.notEqual(grind('BDC650BSSUSC','021614812995').status,'matched');
 assert.notEqual(grind('BDC650BSSCA').status,'matched');
 const jet=listings.find(x=>x.productId==='breville-oracle-jet');
 for(const sku of ['BES985BSS1BCA1','BES985ALM1BNA1','BES985'])
  assert.notEqual(sample({sku},{},{sku,name:'Breville Oracle Jet'},jet).status,'matched');
});

test('retail coverage extends the initial ten models and uses unique fixed pages',()=>{
 assert.ok(models.length>10);
 assert.equal(new Set(models.map(x=>x.productId)).size,models.length);
 assert.equal(new Set(listings.map(x=>x.url)).size,listings.length);
 for(const link of listings)assert.ok(models.some(x=>x.variant===link.variant&&link.productId===x.productId));
});
test('uses only the exact variant and rejects mismatched offers',()=>{
 assert.equal(sample().price,299.95);
 assert.equal(sample({sku:'BES450BSS1BUS1-PLUS'}).status,'review');
 assert.equal(sample({price:'0'}).status,'review');
 assert.equal(sample({priceCurrency:'CNY'}).status,'review');
 assert.equal(sample({url:'https://unrelated.example/a'}).status,'review');
 assert.equal(sample({seller:'Third party'}).status,'review');
 assert.equal(sample({}, {},{name:'Bambino refurbished'}).status,'excluded');
 assert.equal(sample({validForMemberTier:'Gold'}).status,'excluded');
 assert.equal(sample({}, {body:'Shopify.country = "CN"'}).status,'excluded');
 assert.equal(sample({'@type':'AggregateOffer',lowPrice:19}).status,'review');
 assert.equal(sample({sku:'ECAM45086S'}, {},{brand:'DeLonghi',name:'ECAM45086S'},listings.find(x=>x.productId==='delonghi-eletta-explore')).status,'review');
});
test('stock loss, expired prices, blocked access and cached pages cannot supply a price',()=>{
 const first=sample();
 assert.equal(current([first],time).length,1);
 assert.equal(current([first],time+6*3600000).length,0);
 assert.equal(current([first],time-1).length,0);
 assert.equal(current([{...first,page:'https://unknown.example/'}],time).length,0);
 assert.equal(sample({},{age:86401}).status,'stale');
 assert.equal(sample({priceValidUntil:'2025-12-31'}).status,'stale');
 assert.equal(current([sample({availability:'OutOfStock'}),sample({},{error:'HTTP 429'})],time).length,0);
});
test('local refresh changes a price without publishing it or requiring manual input',()=>{
 const revised=sample({price:'249.99'},{checkedAt:new Date(time+1000).toISOString()});
 const rows=current([sample(),revised],time+1000);
 assert.deepEqual(rows.map(x=>x.price),[249.99]);
 assert.equal(activeOffers(time+1000,rows).length,0);
 try{
  globalThis.window={location:{origin:'https://brewchoice.cc'}};
  replacePilotQuotes(rows);
  assert.equal(activeOffers(time+1000).length,0);
  window.location.origin='http://127.0.0.1:4492';
  replacePilotQuotes([sample()]);
  const options=()=>merchantOptions(item.productId,{now:time+1000,links:[]});
  assert.deepEqual(options(),[]);
  const second={...sample(),store:'Shop B',price:350};
  const third={...sample(),store:'Shop C',price:399,expiresAt:new Date(time+2000).toISOString()};
  replacePilotQuotes([sample(),second,{...second,store:'shop b '}]);
  assert.deepEqual(options(),[]);
  replacePilotQuotes([sample(),second,third]);
  assert.equal(activeOffers(time+2000).length,0);
  assert.deepEqual(activeOffers(time,[sample(),second,{...third,variant:'another-version'}]),[]);
  assert.deepEqual(activeOffers(time,[sample(),second,{...third,stock:'Out of stock'}]),[]);
  assert.equal(options()[0].price,299.95);
  replacePilotQuotes([...rows,second,third]);
  assert.equal(options()[0].price,249.99);
  assert.equal(options()[0].approved,false);
  replacePilotQuotes([sample({availability:'OutOfStock'})]);
  assert.deepEqual(options(),[]);
 }finally{replacePilotQuotes([]);delete globalThis.window}
});
