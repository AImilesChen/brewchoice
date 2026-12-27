import {collect} from './read.mjs';
import {products,offers} from './extract-core.mjs';
import {load} from 'cheerio/slim';
import fs from 'node:fs';
const urls=[
 "https://www.roastn.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://savorista.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.bendixcoffee.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.tocacoffee.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.espressoparts.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.discoroasters.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://coffeeco.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://ballstonbrothers.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://precisionbrewco.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.maxwarehouse.com/products/bodum-chambord-34-oz-silver-french-press",
 "https://houseofkeacher.com/products/delonghi-magnifica-evo-automatic-espresso-machine",
 "https://specialtyfoodsource.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://www.seattlecoffeegear.com/products/oxo-8-cup-french-press-with-lift",
 "https://athenscooks.com/products/bodum-chambord-french-press-34-oz-stainless-steel",
 "https://www.wholelattelove.com/products/fellow-clara-french-press",
 "https://www.wholelattelove.com/products/delonghi-magnifica-evo-ecam29043sb",
 "https://www.seattlecoffeegear.com/products/delonghi-magnifica-evo-ecam29043sb-superautomatic-espresso-machine",
 "https://homeoutletdirect.com/products/delonghi-magnifica-evo-coffee-and-espresso-machine-ecam29043sb",
 "https://www.consiglioskitchenware.com/products/delonghi-magnifica-evo-super-automatic-espresso-machine-ecam29084sb",
 "https://surfridercoffee.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://mississippimudcoffee.com/products/oxo-8-cup-french-press-with-grounds-lifter",
 "https://shopkitchenclique.com/products/oxo-good-grips-groundslifter-french-press-8-cup",
 "https://dealorakitchen.com/products/delonghi-magnifica-duo-fully-automatic-espresso-machine/",
 "https://dealorakitchen.com/products/delonghi-magnifica-evo-lattecrema-espresso-machine-ecam29084sb/",
 "https://www.wholelattelove.com/products/delonghi-magnifica-evo-ecam29084sb",
 "https://www.seattlecoffeegear.com/products/delonghi-magnifica-evo-ecam29084sb-superautomatic-espresso-machine",
 "https://homeoutletdirect.com/products/delonghi-magnifica-evo-coffee-and-espresso-machine-ecam29084sb"
];
const records=[];
await collect(urls.map(url=>({url})),async({url},r)=>{
 const {date,age,error,checkedAt}=r;
 const record={url,date,age,error,checkedAt,items:[]};
 records.push(record);
 if(error)return;
 const $=load(r.body);
 record.title=$('h1').first().text().trim().slice(0,150);
 record.country=r.body.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/)?.[1];
 record.image=$('meta[property="og:image"]').attr('content');
 record.soldOut=$('button[name="add"]:disabled,.price--sold-out').length;
 record.price=$('meta[property="product:price:amount"],meta[property="og:price:amount"]').first().attr('content');
 record.stock=$('meta[property="product:availability"]').attr('content');
 $('script[type="application/ld+json"]').each((i,t)=>{try{for(let p of products(JSON.parse($(t).text()))) for(let o of offers(p.offers)){
 const {name,sku,brand,gtin,gtin12,gtin13,gtin14,mpn,model,itemCondition}=p;
 record.items.push({name,sku,brand:brand?.name||brand,gtin,gtin12,gtin13,gtin14,mpn,model,itemCondition,offers:Object.fromEntries(Object.entries(o).filter(([k])=>['@type','price','priceCurrency','availability','url','priceValidUntil','sku','gtin','mpn','name','gtin12','gtin13','gtin14','itemCondition','seller','validForMemberTier','eligibleCustomerType'].includes(k)))});
 }}catch{}});
});
fs.writeFileSync('market.json',JSON.stringify(records));
