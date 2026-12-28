import {dealInventory,dealsFor,dealsGraph,readDealFilters} from '../src/deals.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {findMachine,machines} from '../src/catalog.mjs';
import {productionOrigin,searchPages} from '../src/seo.mjs';
import {guidesById} from '../src/product-guides.mjs';
import {directoryModels,directoryInventory,directoryGraph,filterDirectory,readDirectoryFilters,readyForDirectory} from '../src/machine-directory.mjs';
import {priceSummary,productGraph,productIdentity,productSnippetJson} from '../src/product-market.mjs';

test('indexed product pages have a complete guide, a photo, a distinct US ID and two viable alternatives',()=>{
 const titles=new Set(), descriptions=new Set(), ids=new Set();
 for(const item of machines){
  const path='/machines/'+item.id+'/';
  const guide=guidesById[item.id];
  assert.equal(searchPages.has(path),!!guide);
  if(!guide)continue;
  const [title,desc]=searchPages.get(path);
  const {categoryPath,upc}=productIdentity(item);
  assert.ok(searchPages.has(categoryPath));
  assert.match(upc,/^\d{12,13}$/);
  const product=productGraph(item,[],productionOrigin)['@graph'].find(n=>n['@type']==='Product');
  assert.equal(product['gtin'+upc.length],upc);
  assert.equal(Object.keys(product).filter(k=>k.startsWith('gtin')).length,1);
  assert.ok(existsSync('public'+item.image));
  assert.equal(new Set([item.id,...guide.peers]).size,3);
  assert.ok(guide.peers.every(id=>guidesById[id]&&findMachine(id)?.image));
  assert.ok(guide.choice&&guide.faq.length>=2);
  ids.add(upc);titles.add(title);descriptions.add(desc);
 }
 for(const set of [ids,titles,descriptions])assert.equal(set.size,Object.keys(guidesById).length);
});

test('compare the next item price in cents and group every tie without changing store sort',()=>{
 const rows=[269.95,299,299.95,299.95,299.95,299.95,413.48].map((price,i)=>({price,store:'Shop '+i}));
 const summary=priceSummary(rows);
 assert.equal(summary.next,2905);
 assert.deepEqual(summary.groups.map(g=>g.length),[1,1,4,1]);
 assert.equal(priceSummary(rows,'store').groups.length,7);
 assert.equal(priceSummary([...rows,{store:'Another',price:269.95}]).next,null);
 assert.equal(priceSummary(rows.slice(0,1)).next,null);
 assert.equal(priceSummary([]).next,null);
});

test('offer markup drops expired, duplicate, unavailable, bundle, pilot and different version quotes',()=>{
 const item=findMachine('breville-bambino');
 const now=Date.parse('2026-12-26T10:00Z');
 const rows=[269.95,299,299.95].map((price,i)=>({
  store:'Shop '+i,price,url:'https://espressooutlet.com/products/bambino',approved:true,productId:item.id,
  model:item.model,variant:'BES450BSS1BUS1',currency:'USD',stock:'In stock',
  checkedAt:new Date(now).toISOString(),expiresAt:new Date(now+3600000).toISOString()
 }));
 const offers=(quotes,time=now)=>productGraph(item,quotes,productionOrigin,time)['@graph'][1].offers;
 const expected={'@type':'AggregateOffer',priceCurrency:'USD',lowPrice:269.95,highPrice:299.95,offerCount:3};
 assert.deepEqual(offers(rows),expected);
 assert.equal(offers(rows,now+3600000),undefined);
 assert.equal(offers([rows[0],rows[0],rows[1]]),undefined);
 for(const invalid of [{variant:'BES500'},{stock:'Sold out'},{bundle:true},{pilot:true},{approved:false},{productId:'breville-bambino-plus'}]){
  const bad={...rows[2],store:'Other',price:1,...invalid};
  assert.equal(offers([rows[0],rows[1],bad]),undefined);
  assert.deepEqual(offers([...rows,bad]),expected);
 }
 const upcoming={...rows[0],store:'Fourth Shop',price:309,expiresAt:new Date(now+7200000).toISOString()};
 const timed=[rows[0],...rows.slice(1).map(q=>({...q,expiresAt:upcoming.expiresAt})),upcoming];
 const snippet=time=>JSON.parse(productSnippetJson(item,timed,productionOrigin,time))['@graph'];
 assert.equal(snippet(now)[1].offers.offerCount,4);
 assert.deepEqual(snippet(now+3600000)[1].offers,{
  '@type':'AggregateOffer',priceCurrency:'USD',lowPrice:299,highPrice:309,offerCount:3
 });
 assert.deepEqual(snippet(now+7200000).map(node=>node['@type']),['BreadcrumbList']);
});


test('directory lists only complete machines with a distinct local image and an indexed guide',()=>{
 const rows=directoryInventory([]);
 assert.ok(rows.length>0);
 assert.equal(rows.length,directoryModels.length);
 assert.equal(new Set(directoryModels.map(item=>item.image)).size,rows.length);
 for(const {item,prices,low} of rows){
  assert.ok(existsSync('public'+item.image));
  assert.ok(searchPages.has('/machines/'+item.id+'/'));
  for(const key of ['image','source','model','detail'])assert.equal(readyForDirectory({...item,[key]:null}),false);
  assert.equal(low,null);
  assert.deepEqual(prices,[]);
 }
 assert.equal(filterDirectory(rows,{under:'500'}).length,0);
 const graph=directoryGraph(rows,productionOrigin)['@graph'][1];
 assert.equal(graph.numberOfItems,rows.length);
 assert.deepEqual(graph.itemListElement.map(el=>el.url),rows.map(r=>productionOrigin+'/machines/'+r.item.id+'/'));
});

test('directory applies seller prices before budget filters and excludes insufficient coverage',()=>{
 const quotes=(id,amounts)=>amounts.map((price,i)=>({productId:id,price,store:['First Seller','Espresso Outlet','Third Seller'][i]}));
 const rows=directoryInventory([
  ...quotes('breville-bambino',[269.95,299,315]),
  ...quotes('breville-bambino-plus',[499,499,499]),
  ...quotes('ninja-pb051',[79,89])
 ]);
 assert.equal(rows.length,2);
 assert.equal(filterDirectory(rows,{q:'Espresso'}).length,2);
 assert.equal(filterDirectory(rows,{q:'BES450'})[0].amount,26995);
 assert.equal(filterDirectory(rows,{q:'Espresso Out'})[0].amount,29900);
 assert.equal(filterDirectory(rows,{q:'BES450',store:'Espresso Outlet',under:'299'}).length,0);
 assert.equal(filterDirectory(rows,{q:'BES450',store:'Espresso Outlet',minPrice:'299'})[0].amount,29900);
 assert.equal(filterDirectory(rows,{milk:'yes'})[0].ties,3);
 assert.deepEqual(readDirectoryFilters('?minPrice=50&under=100&coverage=3&width=bad&utm_campaign=x'),{minPrice:'50',under:'100'});
});

function dealFixtures(){
 const quotes=(id,values)=>values.map((price,index)=>({
  productId:id,store:['Alpha Shop','Two Goods','Third Seller','Last Store'][index],price
 }));
 return dealInventory([
  ...quotes('breville-bambino',[269.95,299,315]),
  ...quotes('breville-bambino-plus',[499,499,499,499]),
  ...quotes('ninja-pb051',[80,130,135]),
  ...quotes('oxo-brew-8-cup',[199,202]),
 ]);
}

test('deal board compares different stores and counts tied lows without inventing a saving',()=>{
 const {rows,stores,count}=dealsFor(dealFixtures());
 assert.equal(rows.length,3);
 assert.equal(stores,4);
 assert.equal(count,10);
 assert.deepEqual(rows.map(r=>r.gap),[5000,2905,0]);
 assert.equal(rows[2].ties,4);
 assert.ok(rows.every(r=>r.first.store!==r.other.store));
 assert.equal(dealsFor(dealFixtures(),{sort:'stores'}).rows[0].prices.length,4);
});

test('deal board screens exceptional low prices before ranking price gaps',()=>{
 const {rows}=dealsFor(dealFixtures(),{sort:'gap'});
 assert.equal(rows[0].item.model,'BES450');
 assert.equal(rows.at(-1).item.model,'PB051');
 assert.equal(rows.at(-1).flagged,true);
 assert.equal(rows[0].flagged,false);
});

test('deal store filter and search compare the selected offer with its best competitor',()=>{
 for(const filters of [{store:'Two Goods'},{q:'Two Goods'}]){
  const scoped=dealsFor(dealFixtures(),{...filters,under:'300',style:'Espresso'});
  assert.equal(scoped.scoped,true);
  assert.equal(scoped.rows.length,1);
  const [r]=scoped.rows;
  assert.equal(r.first.amount,29900);
  assert.equal(r.other.amount,26995);
  assert.equal(r.gap,2905);
  assert.equal(dealsFor(dealFixtures(),{...filters,under:'299',brand:'Breville'}).rows.length,0);
 }
 assert.equal(dealsFor(dealFixtures(),{q:'BES450',store:'Two Goods'}).rows.length,1);
 assert.equal(dealsFor(dealFixtures(),{q:'Two Goods',store:'Alpha Shop'}).rows.length,0);
});

test('deal board omits unavailable inventory and keeps its own metadata',()=>{
 assert.deepEqual(dealInventory([]),[]);
 assert.equal(dealsGraph([],productionOrigin)['@graph'].length,1);
 const {rows,page}=dealsFor(dealFixtures(),{page:'9999'});
 assert.equal(page,0);
 const [crumbs,list]=dealsGraph(rows,productionOrigin)['@graph'];
 assert.equal(crumbs.itemListElement.at(-1).item,productionOrigin+'/deals/');
 assert.equal(list.numberOfItems,3);
 assert.equal(list.itemListElement[0].url,productionOrigin+'/machines/ninja-pb051/');
 assert.deepEqual(readDealFilters('?q=PB051&under=NaN&sort=bad&page=-8&utm_campaign=abc'),{q:'PB051'});
 assert.deepEqual(readDealFilters('?grinder=yes&sort=gap&under=500&page=2'),{grinder:'yes',sort:'gap',under:'500',page:'2'});
});

import {finderInventory,selectMachines,alternatives,measure,changeDrink,initialProfile} from '../src/finder-selection.mjs';
import {structuredDataByPath} from '../src/seo.mjs';
import {comparableOffers} from '../src/coverage.mjs';

const offersFor=(productId,prices)=>prices.map((price,i)=>({productId,price,store:'Store '+i,checkedAt:'2026-12-01T12:00:00Z'}));
const quizQuotes=[
 ...offersFor('ninja-pb051',[80.99,129.99,140.99]),
 ...offersFor('aeropress-original',[44.95,44.95,44.95]),
 ...offersFor('breville-bambino',[269.95,299,299.95]),
 ...offersFor('breville-bambino-plus',[499.95,499.95,499.95]),
 ...offersFor('oxo-brew-8-cup',[219,229,239]),
 ...offersFor('oxo-compact-cold-brew',[39.99,39.99,39.99]),
 ...offersFor('chemex-classic-6',[47.95,47.95,47.95])
];
const quiz=finderInventory(quizQuotes);
test('Finder uses the board inventory and never falls back to incomplete or unavailable models',()=>{
 assert.deepEqual(finderInventory([]),[]);
 assert.equal(quiz.length,7);
 assert.deepEqual(finderInventory(offersFor('breville-bambino',[123,130])),[]);
 const duplicate=offersFor('breville-bambino',[123,130,130]);
 duplicate[2].store=duplicate[1].store;
 assert.deepEqual(finderInventory(comparableOffers(duplicate)),[]);
 assert.deepEqual(finderInventory(offersFor('keurig-k-slim',[11,12,13])),[]);
 assert.ok(quiz.every(m=>m.image&&m.model&&m.storeCount>=3));
});

test('Finder does not certify or rank by an outlier even without a spending limit',()=>{
 const p={drink:'brewed',size:'single',budget:'100'};
 const {rows,warnings}=selectMachines(quiz,p);
 assert.deepEqual(rows.map(m=>m.id),['aeropress-original']);
 assert.equal(warnings[0].flagged.price,80.99);
 const other=selectMachines(quiz,{...p,budget:'',format:'pods'}).rows;
 assert.equal(other.length,1);
 assert.equal(other[0].verifiedPrice,129.99);
 assert.equal(other[0].quote.store,'Store 1');
});

test('Finder respects inclusive custom maxima, exclusive presets, and hard vs preferred workflow',()=>{
 const p={drink:'latte',size:'single',budget:'269.95'};
 assert.equal(selectMachines(quiz,p).rows.length,0);
 assert.equal(selectMachines(quiz,{...p,inclusive:true}).rows.length,1);
 assert.equal(selectMachines(quiz,{...p,budget:'300',milk:'auto'}).rows.length,0);
 assert.equal(selectMachines(quiz,{...p,budget:'500',milk:'auto'}).rows[0].id,'breville-bambino-plus');
 assert.equal(selectMachines(quiz,{drink:'brewed',size:'pot',budget:'100',method:'auto'}).rows.length,0);
 assert.deepEqual(selectMachines(quiz,{drink:'brewed',size:'pot',method:'easy'}).rows.map(m=>m.id),['oxo-brew-8-cup','chemex-classic-6']);
});

test('Finder measures in both units, explains one shortfall and never admits an unknown width',()=>{
 const p={drink:'latte',size:'single',budget:'300',width:{inches:7}};
 assert.deepEqual(selectMachines(quiz,p).rows,[]);
 const options=alternatives(quiz,p);
 assert.equal(options.length,1);
 assert.equal(options[0].item.id,'breville-bambino');
 assert.equal(measure(options[0].extra,false),0.7);
 assert.equal(measure(options[0].extra,true),1.778);
 assert.equal(selectMachines(quiz,{...p,width:{inches:19.558/2.54}}).rows.length,1);
 assert.ok(!selectMachines(quiz,{drink:'brewed',width:{inches:20}}).rows.some(m=>m.id==='aeropress-original'));
 assert.equal(alternatives(quiz,{...p,budget:'100'}).length,0);
});

test('Finder starts with diverse examples and keeps all qualifying products when only preferences change',()=>{
 const {rows,exploring}=selectMachines(quiz,{drink:'not-sure'});
 assert.ok(exploring);
 assert.equal(new Set(rows.slice(0,3).map(m=>m.type)).size,3);
 const preferred=selectMachines(quiz,{drink:'brewed',clean:true,compact:true,size:'flex'}).rows;
 assert.equal(preferred[0].id,'oxo-brew-8-cup');
 assert.equal(preferred.length,selectMachines(quiz,{drink:'brewed'}).rows.length);
 assert.equal(selectMachines(quiz,{drink:'brewed',clean:true},'lowest').rows[0].id,'aeropress-original');
});

test('Finder presets map to supported answers, clearing incompatible choices when switching branches',()=>{
 assert.deepEqual(initialProfile('?routine=family&budget=200'),{drink:'brewed',size:'pot',budget:'200'});
 assert.deepEqual(initialProfile('?routine=constructor&budget=-1'),{});
 const next=changeDrink({drink:'latte',milk:'auto',second:'brewed',budget:'300',size:'double'},'brewed');
 assert.equal(next.milk,undefined);
 assert.equal(next.size,undefined);
 assert.equal(next.budget,'300');
 assert.equal(next.second,'');
 assert.equal(structuredDataByPath.get('/finder/').itemListElement.at(-1).item,productionOrigin+'/finder/');
});
