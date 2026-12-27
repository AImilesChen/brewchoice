import {collect} from './read.mjs';
import {products,offers} from './extract-core.mjs';
import {load} from 'cheerio/slim';
import fs from 'node:fs';
const urls=[
 "https://specialtyfoodsource.com/products/yama-glass-6-cup-coffee-tea-french-press-25oz",
 "https://www.drinktrade.com/products/yama-glass-6-cup-coffee-tea-french-press-25oz",
 "https://specialtyfoodsource.com/products/yama-glass-2-cup-coffee-tea-french-press-8oz",
 "https://kaleidoscopecoffee.com/products/yama-glass-2-cup-coffee-tea-french-press-8oz",
 "https://silverscootercoffee.com/products/fellow-clara-french-press",
 "https://clivecoffee.com/products/fellow-clara-french-press",
 "https://goshencoffee.com/products/fellow-clara-french-press",
 "https://www.premiumhomesource.com/products/clara-french-press",
 "https://thecupculture.com/products/fellow-clara-french-press",
 "https://www.coffeepourlife.com/products/espro-p3-french-press-coffee-maker-black",
 "https://www.frenchpresscoffee.com/products/espro-press-p3",
 "https://www.thecoffeeexchange.com/products/espro-p3-french-press-black-with-glass-carafe",
 "https://fredssouthend.com/products/espro-p3-french-press-coffee-maker",
 "https://www.onelinecoffee.com/products/espro-p3-coffee-french-press-32-oz",
 "https://jonesranchcoffee.com/products/p3-espro-french-press-coffee-maker",
 "https://www.coffeepourlife.com/products/p7-french-press-coffee-maker-insulated-stainless-steel",
 "https://www.thecoffeeexchange.com/products/espro-p7-french-press",
 "https://www.freshroastedcoffee.com/products/espro-p7-french-press",
 "https://javesca.com/products/bodum-french-press-32-oz"
];
const records=[];
await collect(urls.map(url=>({url})),async({url},r)=>{
 const {date,age,error,checkedAt}=r;
 const record={url,date,age,error,checkedAt,items:[]};
 records.push(record);
 if(error)return;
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
});
fs.writeFileSync('market.json',JSON.stringify(records));
