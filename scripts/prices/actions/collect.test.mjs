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

test('the pilot covers 24 active models across 43 stores and 109 unique pages',()=>{
  const pages=targets();
  assert.equal(pages.length,109);
  assert.equal(new Set(pages.map(p=>p.url)).size,109);
  assert.equal(new Set(pages.map(p=>p.store)).size,43);
  const groups=Object.values(Object.groupBy(pages,p=>p.productId));
  assert.equal(groups.length,24);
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

test('rotation never accepts the wrong carafe, AeroPress package or Chemex size',async()=>{
  const check=async(variant,store,product,offer={})=>{
    const item=targets().find(x=>x.variant===variant&&x.store===store);
    assert.ok(item);
    const json={'@type':'Product',...product,offers:{'@type':'Offer',availability:'InStock',priceCurrency:'USD',price:'49.95',...offer}};
    const result=await run([item],async([entry],consume)=>consume(entry,{checkedAt:new Date().toISOString(),body:'<script type="application/ld+json">'+JSON.stringify(json)+'</script>'}));
    return result.summary.inStock;
  };
  const glass={brand:'Breville',name:'Breville Luxe Brewer Glass',sku:'BDC415BSS'};
  assert.equal(await check('BDC415BSS1BNA1','Espresso Outlet',glass),1);
  assert.equal(await check('BDC465BSS1BNA1','Espresso Outlet',glass),0);
  assert.equal(await check('BDC415BSS1BNA1','Espresso Outlet',{...glass,gtin:'021614814579'}),0);
  const press={brand:'Espresso Parts',name:'AeroPress Original Coffee Maker',sku:'AEROPRESS',gtin:'085276000824'};
  assert.equal(await check('085276000824','Savorista',press),1);
  assert.equal(await check('085276000824','Savorista',{...press,gtin:'085276000855'}),0);
  assert.equal(await check('085276000824','Savorista',{...press,name:'AeroPress Original XL'}),0);
  const chemex={brand:'Chemex',name:'Chemex Classic Coffeemaker, Multiple Sizes',sku:'CM-6A',gtin:'028068001012'};
  assert.equal(await check('CM-6A','Common Housefly',chemex,{sku:'CM-6A',mpn:chemex.gtin,gtin:chemex.gtin}),1);
  assert.equal(await check('CM-6A','Common Housefly',chemex,{sku:'CM-8A',mpn:'028068001029',gtin:'028068001029'}),0);
});

test('Magnifica milk systems, seller references and OXO supplier codes stay separate',async()=>{
  async function checked(variant,store,product,seller){
    const item=targets().find(x=>x.variant===variant&&x.store===store);
    const data={'@type':'Product',...product,offers:{'@type':'Offer',availability:'InStock',priceCurrency:'USD',price:49.99,seller}};
    const body='<script type="application/ld+json">'+JSON.stringify(data)+'</script>';
    return (await run([item],async([entry],consume)=>consume(entry,{checkedAt:new Date().toISOString(),body}))).summary.inStock;
  }
  const evo={name:'DeLonghi Magnifica Evo',mpn:'ECAM29043SB',gtin13:'0044387290432'};
  const abt={'@id':'https://www.abt.com/#organization'};
  assert.equal(await checked('ECAM29043SB','Abt',evo,abt),1);
  assert.equal(await checked('ECAM29043SB','Abt',evo,{'@id':'https://other.example/#organization'}),0);
  assert.equal(await checked('ECAM29043SB','Abt',{...evo,mpn:'ECAM29084SB'},abt),0);
  assert.equal(await checked('ECAM29043SB','Abt',{...evo,gtin13:'0044387290845'},abt),0);
  const press={name:'OXO 8-Cup French Press with Grounds Lifter',brand:'Espresso Parts',sku:'11294500',gtin12:'719812000893'};
  assert.equal(await checked('11294500','Savorista',press),1);
  assert.equal(await checked('11294500','Savorista',{...press,gtin12:'719812093796'}),0);
  assert.equal(await checked('11294500','Savorista',{...press,name:'OXO replacement carafe'}),0);
});

test('Everything Kitchens requires matching visible USD price, part number, barcode and active checkout',async()=>{
  const item=targets().find(x=>x.variant==='11294500'&&x.store==='Everything Kitchens');
  const html='<h1>OXO Brew 8-Cup French Press</h1><table><tr><td>Manufacturer Part Number 11294500</td></tr><tr><td>GTIIN / UPC Code 00719812000893</td></tr></table>'+
    '<meta property="product:price:currency" content="USD"><meta property="product:price:amount" content="49.95">'+
    '<div class="product-info-main"><span class="price">$49.95</span></div><span class="stock available">Availability:In stock</span><button id="product-addtocart-button">Add to Cart</button>';
  const check=async body=>(await run([item],async([entry],consume)=>consume(entry,{checkedAt:new Date().toISOString(),body}))).summary.inStock;
  assert.equal(await check(html),1);
  for(const [a,b] of [['USD','CAD'],['$49.95','$44.95'],['11294500','11294501'],['00719812000893','00719812000894'],['In stock','Out of stock'],['<button','<button disabled']])
    assert.equal(await check(html.replace(a,b)),0);
});

test('French press sizes and handle finishes cannot inherit another variant’s offer',async()=>{
  const check=async (variant,store,data,offers,title=data.name)=>{
    const item=targets().find(t=>t.variant===variant&&t.store===store);
    const product={'@type':'Product',...data,offers:{'@type':'Offer',price:'99.95',priceCurrency:'USD',availability:'InStock',...offers}};
    const body='<h1>'+title+'</h1><script type="application/ld+json">'+JSON.stringify(product)+'</script>';
    const result=await run([item],async([row],consume)=>consume(row,{body,checkedAt:new Date().toISOString()}));
    return result.summary.inStock;
  };
  const yama={name:'Yama Glass 2 Cup Coffee/Tea French Press - 8oz',brand:'Espresso Parts',sku:'YAM0292C',gtin13:'4711467465269'};
  assert.equal(await check('YAM0292C','Toca Coffee',yama),1);
  assert.equal(await check('YAM0292C','Toca Coffee',{...yama,gtin13:'4711467465276'}),0);
  assert.equal(await check('YAM0292C','Toca Coffee',{...yama,name:yama.name.replace('8oz','25oz')}),0);
  assert.equal(await check('YAM0292C','Toca Coffee',yama,{availability:'OutOfStock'}),0);
  const clara={brand:'Fellow',name:'Fellow Clara French Press',sku:'1212MBLA48'};
  const black={sku:clara.sku,gtin12:'850014962135'};
  assert.equal(await check(clara.sku,'Premium Home Source',clara,black),1);
  assert.equal(await check(clara.sku,'Premium Home Source',clara,{sku:'1212WALN48',gtin12:'850014962173'}),0);
  assert.equal(await check(clara.sku,'Premium Home Source',clara,black,'Fellow Clara Walnut'),0);
  const gear={...clara,sku:'ACC111K0260'};
  const url='https://www.seattlecoffeegear.com/products/fellow-clara-french-press?variant=47157315043635';
  assert.equal(await check(clara.sku,'Seattle Coffee Gear',gear,{url}),1);
  assert.equal(await check(clara.sku,'Seattle Coffee Gear',gear,{url:url+'0'}),0);
});
