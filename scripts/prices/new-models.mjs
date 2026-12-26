import {load} from 'cheerio/slim';
import {allMachineSpecs as machines} from '../../src/catalog.mjs';
import {models} from './listings.mjs';
import {products,offers,upcs} from './extract.mjs';

const norm=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const existing=machines.map(m=>[norm(m.brand),norm(m.model),norm(m.name)]);
const knownCodes=new Set(Object.values(upcs));
const equipment=/coffeemaker|coffeemachine|espressomachine|espressomaker|coffeebrewer|automaticespresso|cappuccinomaker|dualbrew|magnifica|ecam\d|dcc\d|brevillebes\d|^bes\d|baristaexpress|bialetti|moccamaster|aeropress/;
const omit=/gasket|tamper|filter|carafeonly|replacement|cleaner|handle|frotheronly|kettle|mug|parts|maintenance|refurb|preowned|waterline|accessor|basket|knob|cupholder|pitcher|descal|capsules|bundle|grinderpackage|starterkit|giftcard|cleaning|manuals|podsfor|grinderonly/;
export function modelLink(link){
 const url=new URL(link);
 if(!/\/(?:products?|p|equipment|shop)\//i.test(url.pathname))return false;
 const key=norm(url.pathname.split('/').filter(Boolean).at(-1));
 return equipment.test(key)&&!omit.test(key)&&!existing.some(([,code,name])=>key.includes(name)||(code.length>=5&&key.includes(code)));
}
function gtin(x){
 const digits=String(x??'');
 if(!/^(?:\d{12}|\d{13}|\d{14})$/.test(digits)||/^0+$/.test(digits))return '';
 const sum=[...digits].reverse().reduce((total,n,i)=>total+Number(n)*(i%2?3:1),0);
 return sum%10?'':digits.replace(/^0+(?=\d{12})/,'');
}
export function candidate(page,store,r){
 if(!r.body||r.error||(r.url&&r.url!==page)||!modelLink(page)||/Shopify\.country\s*=\s*"(?!US)/.test(r.body))return;
 const $=load(r.body);
 for(const tag of $('script[type="application/ld+json"]').toArray()){
  let value;
  try{value=JSON.parse($(tag).text())}catch{continue}
  for(const p of products(value)){
   const name=String(p.name||'').slice(0,180),brand=String(p.brand?.name??p.brand??'').trim().slice(0,65);
   if(!brand||brand==='[object Object]'||!equipment.test(norm(name))||omit.test(norm(name))||/\b(renewed|used|open box|for (the )?(?:breville|ninja|keurig|delonghi))\b/i.test(name))continue;
   for(const o of offers(p.offers)){
    if(o.priceCurrency!=='USD'||!Number.isFinite(Number(o.price))||Number(o.price)<=0||!/(?:^|\/)instock$/i.test(o.availability||'')||
       (o.itemCondition&&!/NewCondition$/i.test(o.itemCondition)))continue;
    if(o.url&&(!URL.canParse(o.url,page)||new URL(o.url,page).origin!==new URL(page).origin))continue;
    const codes=[p.gtin,p.gtin12,p.gtin13,p.gtin14,o.gtin,o.gtin12,o.gtin13,o.gtin14].filter(Boolean).map(gtin);
    if(codes.includes('')||new Set(codes).size>1)continue;
    const barcode=codes[0];
    const model=String(p.mpn||p.model?.name||p.model||'').trim().slice(0,48);
    const sku=String(p.sku||o.sku||'').slice(0,48);
    const id=/^[\w .:/-]{3,48}$/.test(model)&&/\d/.test(model)?model:'';
    if(!id&&!barcode)continue;
    if(knownCodes.has(barcode)||models.some(m=>norm(m.variant)===norm(sku)))continue;
    if(existing.some(([b,code,title])=>norm(name).includes(title)||(norm(brand)===b&&
      [id,sku,name].some(x=>norm(x)===code||(code.length>=5&&norm(x).includes(code))))))continue;
    return {page,store,name,brand,model:id,barcode:barcode||'',sku,checkedAt:r.checkedAt,
     key:barcode?'gtin:'+barcode:'mpn:'+norm(brand)+'/'+id.toUpperCase(),status:'review'};
   }
  }
 }
}
export async function sampleModels(log,client,limit=3){
 const out=[];
 if(!log.modelLinks?.length||[...log.errors,...log.rows.map(r=>r.reason)].some(x=>/401|403|412|429|disallow/.test(x)))return out;
 const links=[...new Set(log.modelLinks)].sort();
 const start=(Math.floor(Date.parse(log.checkedAt)/2592000000)*limit)%links.length;
 for(const page of [...links.slice(start),...links.slice(0,start)].slice(0,limit)){
  const url=new URL(page);
  if(url.hostname!==log.host||url.protocol!=='https:'||url.username||url.password||url.port)continue;
  if(url.pathname.startsWith('/products/'))url.searchParams.set('country','US');
  const r=await client.read(url.href);
  if(/401|403|412|429/.test(r.error||''))break;
  const row=candidate(url.href,log.store,r);
  if(row)out.push(row);
 }
 return out;
}
