import approvedQuotes from './approved-quotes.mjs';
import {activeOffers,categories,slug} from './catalog.mjs';
import {guidesById} from './product-guides.mjs';
import {models,upcs} from './identifiers.mjs';
import {minimumStores} from './coverage.mjs';
import {orderOffers} from './pricing.mjs';

export function productIdentity(item){
  const guide=guidesById[item.id];
  const code=models.find(x=>x.productId===item.id)?.variant;
  const upc=upcs[code];
  const category=categories.find(c=>c[3]===item.type)?.[0];
  const name=guide?.title || item.name;
  const model=item.model;
  const label=(!model || name.includes(model)) ? name : name+' ('+model+')';
  return {label, code:code===upc?model:code||model, upc, category,
    categoryPath:category?'/best/'+slug(category)+'/':'/machines/'};
}

export function productMetadata(item){
  const guide=guidesById[item.id];
  if(item.id==='breville-bambino')return ['Breville Bambino BES450 Prices & Price History',
    'Compare US prices for the Breville Bambino BES450 in stainless steel. Check price history, counter space and grinder needs before choosing a seller.'];
  const base=guide.title.replace(' Espresso Machine','');
  const short=base.includes(item.model)||base.length>33?base:base+' '+item.model;
  return [short+' Prices & Price History', 'Compare US prices for the '+short+'. '+guide.verdict];
}

// A dated build snapshot keeps SSR and hydration identical. Subsequent renders use the live clock.
export const buildQuotes=now=>activeOffers(now,approvedQuotes);

// Same screening rule on the price board and detail page. This is a
// relative outlier signal, not proof of a price cut or a seller rating.
export function reviewThreshold(entries){
  const amounts=entries.map(x=>x.price).filter(p=>p>0).sort((a,b)=>a-b);
  return amounts.length>=minimumStores?amounts[Math.floor(amounts.length/2)]*.65:0;
}

// Recommendation surfaces use the same checked price. The complete offer
// table and price history retain the raw low, including any flagged offer.
export function recommendationPrice(prices){
 const threshold=reviewThreshold(prices);
 return prices.find(p=>p.price>=threshold);
}

export function shoppingOffers(row,store='',min='',under=''){
 if(!row)return [];
 const offers=store?row.prices.filter(p=>p.store===store):row.prices;
 const price=store?offers[0]:row.price;
 if(!price||(min&&price.price<Number(min))||(under&&price.price>=Number(under)))return [];
 return [price,...offers.filter(p=>p!==price)];
}

export function priceSummary(entries,order='item'){
  const result=orderOffers(entries,order);
  const {prices,low}=result;
  const ties=prices.filter(p=>p.amount===low);
  const next=ties.length===1&&prices.length>1
    ? Math.min(...prices.filter(p=>p.amount>low).map(p=>p.amount))-low : null;
  const groups=[];
  for(const offer of prices){
    const last=groups.at(-1);
    if(order==='item' && last?.[0].amount===offer.amount) last.push(offer);
    else groups.push([offer]);
  }
  return {...result,ties,next,groups};
}

export function productGraph(item,entries,origin,now=Date.now()){
  const {label,code,upc,category,categoryPath}=productIdentity(item);
  const url=origin+'/machines/'+item.id+'/';
  const trail=[['Home','/'],['Coffee makers','/machines/']];
  if(category)trail.push([category,categoryPath]);
  trail.push([item.name,'/machines/'+item.id+'/']);
  const graph=[{'@type':'BreadcrumbList',itemListElement:trail.map(([name,path],i)=>({
    '@type':'ListItem',position:i+1,name,item:origin+path
  }))}];
  if(guidesById[item.id]&&item.image){
    const product={'@type':'Product',name:label,url,image:origin+item.image,
      description:item.detail,brand:{'@type':'Brand',name:item.brand},sku:code,[upc?.length===13?'gtin13':'gtin12']:upc};
    const variant=models.find(x=>x.productId===item.id)?.variant;
    const approved=entries.filter(q=>q.productId===item.id&&q.approved===true&&!q.pilot&&q.variant===variant);
    const {prices,low,high}=orderOffers(activeOffers(now,approved));
    if(prices.length>=minimumStores)product.offers={'@type':'AggregateOffer',
      priceCurrency:'USD',lowPrice:low/100,highPrice:high/100,offerCount:prices.length};
    graph.push(product);
  }
  return {'@context':'https://schema.org','@graph':graph};
}

export function productSnippetJson(item,entries,origin,now=Date.now()){
  const graph=productGraph(item,entries,origin,now);
  graph['@graph']=graph['@graph'].filter(node=>node['@type']!=='Product'||node.offers);
  return JSON.stringify(graph).replaceAll('<','\\u003c');
}
