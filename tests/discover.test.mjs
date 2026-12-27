import test from 'node:test';
import assert from 'node:assert/strict';
import {models} from '../scripts/prices/listings.mjs';
import {discover,select,allowed,identify,productMaps} from '../scripts/prices/discover.mjs';
import {current,observation} from '../scripts/prices/quotes.mjs';
import {plan,record,summary,state,tick} from '../scripts/prices/jobs.mjs';
import {openLocal} from '../scripts/prices/local.mjs';
import {candidate,modelLink} from '../scripts/prices/new-models.mjs';
import {recordModels} from '../scripts/prices/jobs.mjs';

const now=Date.parse('2026-01-01T00:00:00Z');
const host='goodsstores.com', origin='https://'+host;
const page=origin+'/products/ninja-pb051-black';
const item={...models.find(x=>x.productId==='ninja-pb051'),store:'Goods Store',source:'sitemap',url:page};
function markup(product,extra=''){
 return {checkedAt:new Date(now).toISOString(),body:extra+'<script type="application/ld+json">'+JSON.stringify({
  '@type':'Product',offers:{'@type':'Offer',price:'135.00',priceCurrency:'USD',availability:'InStock'},...product
 })+'</script>'};
}
test('catalog slices rotate, ignore non-product maps and never revisit a retired seller',()=>{
 const pages=Array.from({length:7},(_,i)=>origin+'/sitemap_products_'+i+'.xml');
 const maps=[origin+'/sitemap_collections.xml',...pages];
 const slices=[0,1,2].flatMap(week=>productMaps(maps,week));
 assert.equal(slices.length,9);
 assert.deepEqual([...new Set(slices)],pages);
 assert.deepEqual(productMaps(pages.slice(0,2),5),pages.slice(0,2));
 assert.equal(allowed({...models[10],store:'Opentip',url:'https://www.opentip.com/Ninja-CE251'}),false);
 assert.equal(identify(origin+'/products/cuisinart-12-cups-black-grind-and-brew-coffee-maker')[0].variant,'DGB-400NAS');
});
test('Cuisinart barcode and OXO repeated manufacturer barcode never override a conflict',()=>{
 const cuisinart={...models[16],store:'Factory Hardware Store',url:page};
 const maker={brand:'Cuisinart',name:'Cuisinart 12 cups Black Grind and Brew Coffee Maker',sku:'6093511',gtin:'086279244505'};
 assert.equal(observation(cuisinart,markup(maker)).status,'matched');
 assert.equal(observation(cuisinart,markup({...maker,gtin:'086279244376'})).status,'review');
 const oxo={...models[17],store:'Common Housefly',url:page};
 const p={brand:'OXO',sku:'11237500',name:'OXO Compact Cold Brew Coffee Maker',mpn:'719812685311',gtin:'719812685311'};
 const offers={'@type':'Offer',gtin:p.gtin,sku:p.sku,price:39.99,priceCurrency:'USD',availability:'InStock'};
 const check=o=>observation(oxo,markup({...p,offers:o},'<h1>'+p.name+'</h1>')).status;
 assert.equal(check(offers),'matched');
 assert.equal(check({...offers,sku:'alternate'}),'review');
 assert.equal(check({...offers,availability:'OutOfStock'}),'unavailable');
});
test('single-variant storefront needs consistent title, code, price and active cart',()=>{
 const source={...models[10],store:'Da Vecca',url:page};
 const title='Ninja 12-Cup Programmable Coffee Brewer';
 const product={title,available:true,price:8999,variants:[{available:true,price:8999}]};
 const body='<h1>'+title+'</h1><meta property="og:title" content="'+title+'"><meta property="og:url" content="'+page+'">'+
 '<meta property="og:price:currency" content="USD"><meta property="og:price:amount" content="89.99">'+
 '<tr>Item model number CE251</tr><tr>UPC 622356559225</tr><form action="/cart/add"><button type="submit"></button></form>'+
 '<script id="ProductJson-product-template">'+JSON.stringify(product)+'</script>';
 const check=html=>observation(source,{body:html,checkedAt:new Date(now).toISOString()}).status;
 assert.equal(check(body),'matched');
 for(const [from,to] of [['89.99','80.00'],['CE251','CE252'],['622356559225','622356559224'],['<button','<button disabled'],['true','false']])
  assert.equal(check(body.replace(from,to)),'review');
});
test('UPC from a single product specification and barcode SKU are scoped to the correct retailer',()=>{
 const keurig={...models[5],store:'Home Smart Camera',url:page};
 const name='Keurig K-Elite Single Serve Coffee Maker – Brushed Silver';
 const html='<h1>Store</h1><h1>'+name+'</h1><table><tr class="specs-table-row"><th>UPC</th><td>611247369449</td></tr></table>';
 assert.equal(observation(keurig,markup({name},html)).status,'matched');
 assert.equal(observation(keurig,markup({name,gtin12:'611247385777'},html)).status,'review');
 assert.equal(observation(keurig,markup({name},html.replace('UPC','SKU'))).status,'review');
 const cuisinart={...models[9],store:'CDA Gourmet',url:page};
 const data={name:'Programmable Coffee Maker - 14 Cup',brand:'Cuisinart',sku:'086279244376'};
 assert.equal(observation(cuisinart,markup(data)).status,'matched');
 assert.equal(observation(cuisinart,markup({...data,mpn:'DCC-3400NAS'})).status,'review');
 assert.equal(observation(cuisinart,markup(data,'<a name="SpreadrLink" href="https://www.amazon.com/dp/test">Buy</a>')).status,'excluded');
});
test('packaging barcode requires exact MPN and confirmed single unit, other revisions are held',()=>{
 const ninja={...models[6],store:'National Hardware Group',url:page};
 const data={name:'Ninja Coffee Maker',brand:'Ninja',sku:'6087031',mpn:'CFP101',gtin14:'10622356603895'};
 const unit=value=>markup({...data,additionalProperty:[{name:'Number in Package',value}]});
 assert.equal(observation(ninja,unit('1')).status,'matched');
 assert.equal(observation(ninja,unit('2')).status,'review');
 assert.equal(observation(ninja,markup(data)).status,'review');
 assert.equal(observation({...models[3],store:'Example',url:page},markup({name:'Eletta Explore',brand:'DeLonghi',mpn:'ECAM45086S'})).status,'review');
});
test('monthly sitemap sampling records review-only new models separately from prices',async()=>{
 const url=origin+'/products/example-coffee-maker';
 const data={brand:'Example',name:'Example Coffee Maker',gtin12:'085276001005'};
 assert.equal(modelLink(origin+'/products/stacking-cubes-100257'),false);
 assert.equal(candidate(url,item.store,markup({...data,gtin12:'085276001006'})),undefined);
 assert.equal(candidate(url,item.store,markup({...data,gtin12:'611247369449'})),undefined);
 assert.equal(candidate(url,item.store,markup({...data,name:'Replacement coffee maker'})),undefined);
 const log=await discover(host,models,async()=>({maps:[],read:async u=>u.endsWith('.xml')?
   {body:'<urlset><url><loc>'+url+'</loc></url></urlset>'}:markup(data)}));
 assert.equal(log.candidates.length,1);
 assert.equal(log.candidates[0].key,'gtin:085276001005');
 const db=await openLocal(true);
 try{
  await recordModels(db,log.candidates);
  await recordModels(db,[...log.candidates,{...log.candidates[0],page:'https://other.example/products/coffee-maker'}]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM model_candidates').first().n,1);
  assert.equal((await state(db)).rows.length,0);
 }finally{db.close()}
});
function response(price,when,code='622356602020'){
 const data={'@type':'Product',name:'Ninja PB051',brand:'Ninja',gtin13:'0'+code,
  offers:{'@type':'Offer',price,priceCurrency:'USD',availability:'InStock'}};
 return {body:'<script type="application/ld+json">'+JSON.stringify(data)+'</script>',checkedAt:new Date(when).toISOString()};
}
test('sitemap index discovers a model without a product URL, refuses unrelated hosts and duplicates',async()=>{
 const calls=[];
 const result=await discover(host,models,async()=>({maps:[],read:async url=>{
  calls.push(url);
  if(url.endsWith('sitemap.xml'))return {body:'<sitemapindex><sitemap><loc>'+origin+'/product.xml</loc></sitemap><sitemap><loc>https://bad.example/1.xml</loc></sitemap></sitemapindex>'};
  if(url.endsWith('product.xml'))return {body:'<urlset>'+[page,page,'https://bad.example/keurig-k-slim',origin+'/products/jeans-patchwork-slim'].map(x=>'<url><loc>'+x+'</loc></url>').join('')+'</urlset>'};
  return response(130,now);
 }}));
 assert.deepEqual(calls,[origin+'/sitemap.xml',origin+'/product.xml',page+'?country=US']);
 assert.equal(result.rows.length,1);
 assert.equal(current(result.rows,now)[0].price,130);
 assert.deepEqual(summary(result.rows,now).newStores,['Goods Store']);
 assert.equal(allowed({...item,url:'https://bad.example/keurig-k-slim'}),false);
 assert.equal(select(host,['abc','https://other.example/kslim']).length,0);
 assert.equal(identify(origin+'/products/bambino-plus')[0].variant,models[1].variant);
 assert.equal(identify(origin+'/products/oxo-8-cup-french-press').length,0);
 assert.equal(observation(item,response(50,now,'111111111111')).status,'review');
});
test('one store counts once, a newer sold-out result removes an older price',()=>{
 const row=observation(item,response(135,now));
 assert.equal(current([row,row],now).length,1);
 assert.equal(current([row,{...row,status:'unavailable',checkedAt:new Date(now+1).toISOString()}],now+1).length,0);
});
test('SQLite history ignores repeats and late results, quarantines jumps, and honors a busy job lock',async()=>{
 const db=await openLocal(true);
 try{
  for(const [price,offset] of [[130,0],[130,1],[145,2],[145,2],[130,0],[2,3]])await record(db,[observation(item,response(price,now+offset))]);
  assert.deepEqual(db.prepare('SELECT cents FROM price_history ORDER BY checked').all().results.map(x=>x.cents),[13000,14500]);
  assert.equal((await state(db)).rows[0].reason,'price anomaly');
  db.prepare('INSERT INTO locks VALUES(?,?,?)').bind('tick',now+1000,'other').run();
  assert.equal(await tick(db,{now}),false);
 }finally{db.close()}
});
test('new matches are rechecked at six hours and sparse catalogs at seven days',async()=>{
 const db=await openLocal(true);
 try{
  const row=observation(item,response(119,now));
  await record(db,[row],{host,checkedAt:row.checkedAt,pages:1,errors:[]});
  const data=await state(db);
  const due=hours=>plan(data,now+hours*3600000,'auto').find(t=>t.host===host);
  assert.equal(due(5),undefined);
  assert.equal(due(6).links[0].url,page);
  assert.equal(due(6).targets.length,0);
  assert.equal(due(168).targets.length,models.filter(m=>inCatalog(m.productId)).length);
  for(const task of plan(data,now+168*3600000,'auto'))
   for(const entry of [...task.targets,...task.links])assert.ok(inCatalog(entry.productId));
  assert.equal(due(168).full,false);
  assert.equal(due(720).full,true);
  assert.equal(due(720).targets.length,models.filter(m=>inCatalog(m.productId)).length);
 }finally{db.close()}
});

import {inCatalog} from '../src/coverage.mjs';
import {listings} from '../scripts/prices/listings.mjs';
import {hosts} from '../scripts/prices/discover.mjs';
import {findTrackedMachine as findMachine,merchantLinks} from '../src/catalog.mjs';
import {isRetail} from '../src/retail.mjs';

test('manufacturer domains are excluded from retail sources, fixed listings and old snapshots',()=>{
 for(const link of [...merchantLinks,...listings])assert.ok(isRetail(link.url));
 for(const m of models) assert.ok(findMachine(m.productId));
 for(const brand of ['fellowproducts.com','us.moccamaster.com','www.breville.com']){
  assert.equal(hosts.includes(brand),false);
  assert.equal(isRetail('https://'+brand+'/products/machine'),false);
 }
 const old={...observation(item,response(119,now)),...models[7],url:'https://fellowproducts.com/products/aiden-precision-coffee-maker?country=US',store:'Fellow'};
 assert.deepEqual(current([{...old,page:old.url}],now),[]);
});

test('category discovery ignores prices on index pages and checks only same-store products',async()=>{
 const product='/cuisinart-14-cups-automatic-coffee-maker-silver-dcc3200nas/product_24657928';
 const markupLinks='<a href="'+product+'">$1</a><a href="https://invalid.example'+product+'">cheap</a>';
 const seen=[];
 const result=await discover('www.staples.com',[models[9]],async()=>({maps:[],read:async url=>{
   seen.push(url);
   return url.endsWith(product)?markup({brand:'Cuisinart',name:'Coffee Maker (DCC3200NAS)',mpn:'DCC3200NAS'}):{body:markupLinks};
 }}));
 assert.equal(seen.filter(url=>url.endsWith(product)).length,1);
 assert.equal(result.rows[0].directory,'category');
 assert.equal(current(result.rows,now)[0].price,135);
});

test('sibling variants and conflicting UPCs cannot leak into the comparison',()=>{
 const product=variant=>models.find(m=>m.variant===variant);
 assert.deepEqual(identify(origin+'/products/ninja-pb051gn2'),[]);
 assert.deepEqual(identify(origin+'/products/ninja-pb051-24-oz'),[product('PB051')]);
 assert.deepEqual(identify(origin+'/products/breville-barista-touch-impress'),[product('BES881BSS1BNA1')]);
 const machine={...product('BES880BSS1BUS1'),url:page,store:'Example'};
 const p={brand:'Breville',name:'Barista Touch',sku:machine.variant};
 assert.equal(observation(machine,markup({...p,gtin12:'021614807946'})).status,'review');
 assert.equal(observation(machine,markup(p,'<meta property="og:price:amount" content="1,135.00">')).status,'review');
 const price=markup(p,'<meta property="og:price:amount" content="1,135.00">');
 price.body=price.body.replace('"135.00"','"1135.00"');
 assert.equal(observation(machine,price).price,1135);
});

test('a stock conflict hides the older offer and sold out listings avoid frequent polling',()=>{
 const row=observation(item,response(135,now));
 assert.deepEqual(current([row,{...row,status:'review',reason:'stock conflict'}],now),[]);
 const empty={rows:[{...row,status:'unavailable',reason:'outofstock'}],scans:[]};
 const due=h=>plan(empty,now+h*3600000,'auto').find(t=>t.host===host)?.links;
 assert.equal(due(7).length,0);
 assert.equal(due(168).length,1);
});
