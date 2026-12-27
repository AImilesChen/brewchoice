import {openHost} from './read.mjs';
import {products,offers} from './extract-core.mjs';
import {load} from 'cheerio/slim';
import fs from 'node:fs';
const hosts=["www.espressoparts.com","www.tocacoffee.com","www.roastn.com","savorista.com","www.bendixcoffee.com","www.discoroasters.com","coffeeco.com","ballstonbrothers.com","precisionbrewco.com","surfridercoffee.com","mississippimudcoffee.com","gillespiecoffee.com","espressooutlet.com","shopkitchenclique.com","www.wholelattelove.com","www.seattlecoffeegear.com","www.kitchenkapers.com","www.kitchenandcompany.com","www.kitchen-outfitters.com","www.kitchenalamode.com","www.kitchen-universe.com","cookswarehouse.com","www.cookshopplus.com","www.kitchenkaboodle.com","commonhousefly.com","frenchpresscoffee.com","www.frenchpresscoffee.com","prima-coffee.com","coffeebros.com","www.coffeebeancorral.com","www.equatorcoffees.com","www.counterculturecoffee.com","www.stumptowncoffee.com","www.intelligentsia.com","www.vervecoffee.com","www.klatchcoffee.com","www.bonescoffee.com","www.happymugcoffee.com","www.chriscoffee.com","houseofkeacher.com","www.athenscooks.com","athenscooks.com","www.maxwarehouse.com"];
const records=[];
async function scan(host){
const origin='https://'+host,c=await openHost(origin);
const links=new Set();const maps=[origin+'/sitemap.xml'];
for(let n=0;n<4&&maps.length;n++){
 const r=await c.read(maps.shift());if(r.error)break;
 const found=Array.from(r.body.matchAll(/<(?:url|sitemap)(?:\s[^>]*)?>\s*<loc>\s*([^<]+?)\s*<\/loc>/gi),m=>m[1].replaceAll('&amp;','&')).filter(x=>x.startsWith(origin+'/'));
 if(/<sitemapindex/i.test(r.body)){maps.push(...found.filter(u=>/sitemap_products|product-sitemap/.test(u)));continue}
 for(let url of found)if(/\/products\//.test(url)&&/french-?press|clara.*press|chambord|espro.*press|bodum.*brazil|frieling.*press|press.*frieling|press-pot/i.test(url)&&!/replacement|filter-|gasket|parts-|beaker|coffee-maker-press-spare|carafe-for|spare|kit-|bundle|used-|open-box|refurb|travel-mug|syrup|grind-|grounds-lifter|gift-set|french-press-grind|french-press-coffee-beans/.test(url))links.add(url)
}
if(host==='www.espressoparts.com'||host==='www.tocacoffee.com')for(const slug of ['yama-glass-6-cup-coffee-tea-french-press-25oz','yama-glass-2-cup-coffee-tea-french-press-8oz'])links.add(origin+'/products/'+slug);
for(const url of [...links].sort((a,b)=>+!/clara|yama|bodum|chambord/.test(a)- +!/clara|yama|bodum|chambord/.test(b)).slice(0,9)){
const r=await c.read(url);if(r.error)continue;
const {date,age,error,checkedAt}=r;
 const record={url,date,age,error,checkedAt,items:[]};
 records.push(record);
 if(error)continue;
 const $=load(r.body);
 record.referral=$('a[name="SpreadrLink"][href*="amazon."],[data-redirect-url*="amazon."],a[rel~="sponsored"][href*="amazon."]').length;
 record.title=$('h1').first().text().trim().slice(0,150);
 record.country=r.body.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/)?.[1];
 record.image=$('meta[property="og:image"]').attr('content');
 record.soldOut=$('button[name="add"]:disabled,.price--sold-out').length;
 record.price=$('meta[property="product:price:amount"],meta[property="og:price:amount"]').first().attr('content');
 record.stock=$('meta[property="product:availability"]').attr('content');
 $('script[type="application/ld+json"]').each((i,t)=>{try{for(let p of products(JSON.parse($(t).text()))) for(let o of offers(p.offers)){
 const {name,sku,brand,gtin,gtin12,gtin13,gtin14,mpn,model,itemCondition}=p;
 record.items.push({image:p.image,name,sku,brand:brand?.name||brand,gtin,gtin12,gtin13,gtin14,mpn,model,itemCondition,offers:Object.fromEntries(Object.entries(o).filter(([k])=>['@type','price','priceCurrency','availability','url','priceValidUntil','sku','gtin','mpn','name','gtin12','gtin13','gtin14','itemCondition','seller','validForMemberTier','eligibleCustomerType'].includes(k)))});
 }}catch{}});

}}
await Promise.all(Array.from({length:6},async()=>{while(hosts.length)await scan(hosts.shift())}));
fs.writeFileSync('market.json',JSON.stringify(records));
