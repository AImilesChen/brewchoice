import {dealInventory,dealsFor,dealsGraph,readDealFilters} from '../src/deals.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {findMachine,machines} from '../src/catalog.mjs';
import {productionOrigin,searchPages} from '../src/seo.mjs';
import {guidesById} from '../src/product-guides.mjs';
import {directoryModels,directoryInventory,directoryGraph,filterDirectory,readDirectoryFilters,readyForDirectory} from '../src/machine-directory.mjs';
import {priceSummary,productGraph,productIdentity} from '../src/product-market.mjs';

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
  assert.match(upc,/^\d{12}$/);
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
