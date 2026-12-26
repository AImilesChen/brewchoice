import {load} from 'cheerio/slim';
import {upcs} from '../../../src/identifiers.mjs';
import targets from '../actions/targets.json' with {type:'json'};

const sku=new Map(targets.map(t=>[t.variant,t]));
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
const excluded=/\b(?:refurbished|renewed|broken|used|pre[- ]owned|replacement|bundle|without lid|open box|parts only|damaged|for parts)\b/i;
const money=value=>{
 const m=clean(value).match(/^(?:US\s*)?\$\s*((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d\d)?)$/);
 return m?Number(m[1].replaceAll(',','')):null;
};

export function amazon(row,body){
 const $=load(body);$('script,style').remove();
 const t=selector=>clean($(selector).first().text());
 const details=$('tr').toArray().map(e=>clean($(e).text()));
 const field=k=>details.find(s=>s.startsWith(k+' '))?.slice(k.length+1);
 const model=field('Model Number'),part=field('Part Number'),upc=field('UPC')?.split(' ')||[];
 const selected=t('#inline-twister-expanded-dimension-text-color_name');
 const box='#desktop_buybox';
 const title=t('#productTitle');
 const seller=t(box+' #sellerProfileTriggerId')||(/Shipper\s*\/\s*Seller Amazon\.com/.test(t(box+' #merchantInfoFeature_feature_div'))?'Amazon.com':'');
 const href=$(box+' #sellerProfileTriggerId').first().attr('href');
 const sellerId=href&&URL.canParse(href,row.url)?new URL(href,row.url).searchParams.get('seller'):null;
 const raw=t(box+' .a-price .a-offscreen')||t(box+' .apex-pricetopay-accessibility-label'),price=money(raw);
 const stock=t(box+' #availability')||t('#availability');
 const id=$('#ASIN').first().attr('value'),v=row.variant,expected=upcs[v];
 const result={platform:'Amazon',variant:v,at:row.at,url:row.url,zip:row.zip,seller,sellerId,price,raw,
  model,part,selected,barcode:upc.includes(expected)?expected:null,stock,condition:'standard offer (inferred)'};
 const reject=reason=>({...result,reason});
 if(!sku.has(v)||!title||!id||new URL(row.url).origin!=='https://www.amazon.com'||new URL(row.url).pathname!=='/dp/'+id)return reject('ASIN');
 if(!upc.includes(expected))return reject('UPC');
 if(v!==expected&&![model,part].includes(v))return reject('version');
 if(v.includes('BSS')&&selected&&!/silver|brushed|stainless/i.test(selected))return reject('finish');
 if(excluded.test(title+' '+t('#conditionInfoFeature_feature_div')+' '+t('#renewedSingleOfferHeader'))||
    row.condition?.some(s=>s.toLowerCase()!=='new')||/\b(?:buy used|used -|refurbished|renewed)\b/i.test(t(box).split('Quantity')[0]))return reject('condition');
 if(!price||price>100000||!row.zip||!t('#glow-ingress-block').includes(row.zip))return reject('market');
 if(!/^(in stock|only \d+ left in stock)/i.test(stock)||!/add to cart|buy now/i.test(t(box)))return reject('stock');
 if(!seller)return reject('seller');
 if(v.includes('BSS')&&part?.startsWith(v.slice(0,6))&&/^[A-Z]{3}\d{3}(?!BSS)[A-Z]{3}/.test(part))return reject('part conflict');
 return {...result,reason:'matched',source:'primary'};
}

// Only consider panels captured on the same verified item, delivery area and visit.
export function panelOffers(row,primary,cards){
 if(primary.reason!=='matched'||primary.source!=='primary'||row.panel!=='read'||
   primary.url!==row.url||primary.variant!==row.variant||row.zip!==primary.zip||
   primary.at!==row.at||!row.region?.includes(row.zip)||cards.length!==row.count||
   !(Date.parse(row.panelAt)>=Date.parse(row.at)&&Date.parse(row.panelAt)-Date.parse(row.at)<120000))return [];
 return cards.map(card=>{
   const $=load(card.html),t=q=>clean($(q).first().text());
   const condition=t('#aod-offer-heading');
   const seller=t('#aod-offer-soldBy a')||(/^Sold by Amazon\.com(?: |$)/i.test(t('#aod-offer-soldBy'))?'Amazon.com':'');
   const sellerId=$('#aod-offer-soldBy a').first().attr('data-seller-id')||null;
   const raw=(t('#aod-offer-price .apex-pricetopay-accessibility-label')||t('#aod-offer-price .a-price .a-offscreen')||
      t('#aod-offer-price [id^="aod-price-"]').split(' ')[0]).replace(/ with \d+ percent savings$/i,'');
   const price=money(raw),visible=clean(card.text);
   const score=t('#aod-offer-seller-rating').match(/(\d{1,3})% positive over last 12 months/i);
   let reason='matched';
   if(!/^new$/i.test(condition)||!/^new\s/i.test(visible))reason='condition';
   else if(!seller||!visible.toLowerCase().includes(('sold by '+seller).toLowerCase()))reason='seller';
   else if(!price||price>100000||!visible.includes(raw)||/\b(?:CNY|CAD|AUD|EUR|GBP)\b/i.test(visible))reason='price';
   else if(!/add to cart/i.test(visible)||/out of stock|currently unavailable|cannot be shipped|unavailable for|pre.order|not deliverable|usually ships within \d+ months/i.test(visible))reason='stock';
   return {platform:'Amazon',url:row.url,variant:row.variant,zip:row.zip,at:row.panelAt,source:'seller panel',
     barcode:primary.barcode,seller,sellerId,price,condition,stock:reason==='matched'?'Add to Cart visible':'unconfirmed',
     positive12m:score&&Number(score[1])<=100?Number(score[1]):null,reason};
 });
}

// Public item detail structured offers. No recommendations, aggregate lows or auctions.
export function structured(row,body){
 const $=load(body),link=new URL(row.final||row.url),variant=row.variant;
 const list=v=>Array.isArray(v)?v:v?[v]:[];
 const output=[],id=u=>u.pathname.split('/').filter(Boolean).at(-1);
 const main=new URL(row.url);
 if(!sku.has(variant)||main.origin!==link.origin||link.protocol!=='https:'||link.hostname!==({Walmart:'www.walmart.com',eBay:'www.ebay.com'})[row.platform]||id(main)!==id(link)||!/^\d+$/.test(id(link)))return [];
 const products=$('script[type="application/ld+json"]').toArray().flatMap(el=>{
  try{return list(JSON.parse($(el).html())).flatMap(x=>list(x?.['@graph']||x))}catch{return []}
 }).filter(p=>p?.['@type']==='Product');
 if(products.length!==1)return [];
 const [p]=products;
 if(excluded.test(p.name)||!p.name||String(p.gtin12||p.gtin13||p.gtin||'').replace(/^0+/,'')!==upcs[variant].replace(/^0+/,''))return [];
 $('script,style').remove();
 const visible=$.root().text();
 for(const offer of list(p.offers)){
   const seller=clean(offer.seller?.name),price=Number(offer.price);
   if(!seller||!price||!(price>0&&price<=100000)||offer.priceCurrency!=='USD'||offer['@type']!=='Offer'||
      !/^(?:https?:\/\/schema.org\/)?NewCondition$/.test(offer.itemCondition)||!/^(?:https?:\/\/schema.org\/)?InStock$/.test(offer.availability))continue;
   if(!URL.canParse(offer.url,link)||!offer.url)continue;
   const u=new URL(offer.url,link);
   if(u.origin!==link.origin||u.username||u.password||id(u)!==id(link))continue;
   if(row.platform==='eBay'&&(!/buy it now/i.test(visible)||/current bid|place bid|bidding has ended/i.test(visible)))continue;
   output.push({platform:row.platform,variant,at:row.at,url:u.href,price,seller,condition:'new',stock:'In stock',reason:'matched'});
 }
 return output;
}

// Never let an earlier observation overwrite a more recent seller price.
export const key=x=>x.platform+'|'+clean(x.seller).toLowerCase();
export function distinct(rows){
 const seen=new Map(),aliases=new Map();
 for(const r of rows)if(r.reason==='matched'&&r.seller&&r.sellerId){
   if(!aliases.has(key(r)))aliases.set(key(r),new Set());
   aliases.get(key(r)).add(r.sellerId);
 }
 for(const r of rows){
  if(r.reason!=='matched'||!r.seller||!r.price||!sku.has(r.variant)||!Number.isFinite(Date.parse(r.at)))continue;
  const ids=aliases.get(key(r));
  const sellerId=r.sellerId||(ids?.size===1?[...ids][0]:null);
  const id=(sellerId?r.platform+'|id:'+sellerId:key(r))+'|'+r.variant,prior=seen.get(id);
  if(!prior||Date.parse(r.at)>Date.parse(prior.at)||
     (Date.parse(r.at)===Date.parse(prior.at)&&r.price<prior.price))seen.set(id,r);
 }
 return [...seen.values()];
}
