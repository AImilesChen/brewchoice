import {dollars,orderOffers,scopedListings} from './pricing.mjs';
import {PriceHistory,useTimeline} from './PriceHistory.jsx';
import {models,upcs} from './identifiers.mjs';
import {bodyLabel} from './kitchen-fit.mjs';
import {PriceNotes} from './PriceNotes.jsx';
import {journey} from './journey.mjs';
import React from 'react';
import {ArrowRight, ArrowUpRight, BookOpen} from '@phosphor-icons/react';
import {A,Button,CompareToggle,Label} from './ui.jsx';
import {merchantOptions,slug} from './catalog.mjs';

export const machinePath=id=>'/machines/'+id+'/';
export const toolPath=id=>'/tools/'+id+'/';
export const guidePath=title=>'/guides/'+slug(title)+'/';
export {pairPath} from './compare.mjs';
export function parsePair(segment, lookup){
 const candidates=segment?.split('-vs-')||[];
 return candidates.length===2&&candidates.every(lookup)&&candidates[0]!==candidates[1]?candidates:[];
}
export function CardShop({item,merchant,options=merchantOptions(item.id)}){
 if(!merchant)return null;

 const priced=options.filter(x=>x.price!=null);
 if(priced.length)return <Button className="card-shop" to={machinePath(item.id)+'#stores'}>{priced.length>1?'From ':''}${priced[0].price.toFixed(2)} · {priced.length===1?'1 price':priced.length+' prices'} <ArrowRight size={16}/></Button>;
 if(options.length>1)return <Button className="card-shop" to={machinePath(item.id)+'#stores'}>Check {options.length} stores <ArrowRight size={16}/></Button>;
 return <Button className="card-shop" to={merchant.url} onClick={()=>journey('store_click',{id:item.id,store:merchant.store})}
  rel={merchant.affiliate?'sponsored nofollow':undefined}
  aria-label={'Check price for '+item.name+' at '+merchant.store}>
  <span>Check price at {merchant.store}</span><ArrowUpRight size={15} aria-hidden="true"/>
 </Button>;
}
export function ProductCard({item,selected,onCompare,reason,store='',minPrice='',under=''}) {
 const options=scopedListings(merchantOptions(item.id),store,minPrice,under);
 const merchant=options[0];
 const destination=machinePath(item.id);
 return <article className="product-card">
  <div className="card-media">
   {item.image&&<A to={destination} aria-label={'View '+item.name} className="card-image"><img src={item.image} alt={item.name} loading="lazy"/></A>}
   <div className="card-choices"><CompareToggle item={item} selected={selected} onCompare={onCompare}/></div>
  </div>
  <div className="card-content">
   <div className="meta-row"><Label>{item.type}</Label><span className="status">{item.brand}</span></div>
   <h3><A className="card-model-link" to={machinePath(item.id)}>{item.name}</A></h3>
   <div className="model-facts"><span>{item.model}</span>{item.width&&<span>{bodyLabel(item,'width')} wide</span>}</div>
   <p>{item.detail}</p>
   {merchant&&<p className="small card-stores">{merchant.price!=null?'Lowest at '+merchant.store:options.map(x=>x.store).join(' · ')}</p>}
   {reason&&<p className="small"><strong>Why it matches</strong> {reason}</p>}
   {item.checks?.map(check=><p key={check} className="small">{check}</p>)}
   {merchant?.affiliate&&<p className="small">Affiliate link. We may earn a commission.</p>}
   {merchant&&<div className="card-actions"><CardShop item={item} merchant={merchant} options={options}/></div>}
   {merchant?.price!=null&&<A className="text-link history-link" to={destination+'#history'}>Price history ↗</A>}
  </div>
 </article>;
}
export function FeaturedMachine({item, highlight, categoryImage, selected, onCompare}) {
  const merchant = merchantOptions(item.id)[0];
  const destination = machinePath(item.id);
  return <article className="home-featured-card">
    <div className="card-media">
      <figure>
        <A to={destination} aria-label={'View details for ' + item.name}>
          <img src={item.image || categoryImage} alt={item.image ? item.name : ''} width="960" height="640" loading="lazy" decoding="async"/>
        </A>
        {!item.image && <figcaption>Brewing style illustration</figcaption>}
      </figure>
      <div className="card-choices"><CompareToggle item={item} selected={selected} onCompare={onCompare}/></div>
    </div>
    <div className="home-featured-content">
      <p className="home-featured-highlight">{highlight}</p>
      <h3><A className="card-model-link" to={machinePath(item.id)}>{item.name}</A></h3>
      <p>{item.detail}</p>
      <p className="home-featured-tradeoff"><strong>Keep in mind</strong>{item.tradeoff}</p>
      {merchant?.affiliate && <p className="small">Affiliate link. We may earn a commission.</p>}
      {merchant&&<div className="home-featured-actions"><CardShop item={item} merchant={merchant}/></div>}
    </div>
  </article>;
}

export function GuideRows({items}){
 return <div className="guide-list">{items.map(([title,group,desc])=><A to={guidePath(title)} className="guide-row" key={title}>
  <BookOpen size={22}/><div><Label>{group}</Label><h3>{title}</h3><p>{desc}</p></div><ArrowRight size={19}/>
 </A>)}</div>;
}
export function MerchantLinks({item}){
 const active=merchantOptions(item.id);
 React.useEffect(()=>{
   if(!active.length)return;
   const target=document.getElementById('stores');
   if(!target||typeof IntersectionObserver==='undefined')return;
   const observer=new IntersectionObserver(entries=>{
     if(entries.some(entry=>entry.isIntersecting)){
       journey('stores_view',{id:item.id,count:active.length});
       observer.disconnect();
     }
   });
   observer.observe(target);
   return ()=>observer.disconnect();
 },[item.id,active.length]);
 const [sort,setSort]=React.useState('item');
 const timeline=useTimeline(item,active);
 const live=active.filter(x=>x.price!=null);
 const [channel,setChannel]=React.useState('');
 const amazon=live.filter(x=>x.platform==='Amazon');
 const source=amazon.length?channel:'';
 const visible=live.filter(x=>!source||(source==='amazon'?x.platform==='Amazon':x.platform!=='Amazon'));
 const availableTotal=visible.some(x=>x.shipping!=null);
 const order=availableTotal?sort:sort==='total'?'item':sort;
 const {prices,low,high}=orderOffers(visible,order);
 const winners=prices.filter(x=>x.amount===low);
 const selectSource=value=>{setSort('item');setChannel(value)};
 const median=live.map(x=>x.price).sort((a,b)=>a-b)[Math.floor(live.length/2)];
 const unavailable=timeline.unavailable.filter(x=>!live.some(q=>q.store===x.store));
 const other=active.filter(x=>x.price==null&&!unavailable.some(q=>q.store===x.store));
 const variant=models.find(x=>x.productId===item.id)?.variant||item.model;
 const skimlinksPilot=entry=>item.id==='keurig-k-slim'&&entry.store==='Walmart';
 const visit=x=><Button to={x.url} aria-label={'Check price at '+x.store} onClick={()=>journey('store_click',{id:item.id,store:x.store})}
  target="_blank" rel={x.affiliate||skimlinksPilot(x)?'sponsored nofollow noopener':'noopener'}
  data-skimlinks-pilot={skimlinksPilot(x)||undefined}>{x.price==null?'Check price':'View offer'} <ArrowUpRight size={17}/></Button>;
 return <div className="market-grid">
 <section id="stores" className="market-panel">
  <div className="market-head"><h2>{prices.length>1?'Compare prices':prices.length?'Single store price':'Store availability'}</h2>
   {live.length>0&&<select value={order} aria-label="Sort offers" onChange={e=>setSort(e.target.value)}>
    <option value="item">Lowest price</option><option value="latest">Recently checked</option>
    <option value="store">Store A–Z</option>{availableTotal&&<option value="total">With shipping</option>}
   </select>}
  </div>
  <div className="offer-model">{item.image&&<img src={item.image} alt="" width="60" height="60"/>}<div><strong>{item.name}</strong><small>US · {variant===upcs[variant]?item.model:variant}{upcs[variant]?' · UPC '+upcs[variant]:''} · New only</small></div></div>
  {!!amazon.length&&<div className="source-tabs" role="group" aria-label="Filter sellers">
    {[['','All',live.length],['amazon','Amazon',amazon.length],['direct','Retailers',live.length-amazon.length]].map(([key,name,n])=>
      n>0&&<button key={key} type="button" aria-pressed={key===source} onClick={()=>selectSource(key)}>{name} ({n})</button>)}
  </div>}
  {prices.length>0?<div className="price-band"><b>{dollars(low)}</b><div><strong>at {winners[0].store}{winners.length>1?' + '+(winners.length-1)+' more':''}</strong>
     <small>{prices.length} {prices.length===1?'seller':'sellers'}{high>low?' · '+dollars(high-low)+' price gap':''}</small></div></div>:
   <p className="first-sample">No current prices for this version. Check store listings for availability.</p>}
  {!!live.length&&<p className="small">{order==='total'?'Includes shipping, before tax.':'Before tax and shipping.'}
   {visible.some(x=>x.pilot)&&(amazon.length?' Amazon preview · ZIP '+amazon[0].zip+' · Select “Other sellers”.':' Local preview.')}</p>}
  {active.some(x=>x.affiliate)&&<p className="disclosure">We may earn a commission if you buy through marked links. <A to="/affiliate-disclosure/">Affiliate disclosure</A></p>}
  {active.some(skimlinksPilot)&&<p className="disclosure">We may earn a commission on eligible Walmart purchases. <A to="#affiliate-preferences">Affiliate tracking preferences</A></p>}
  <div className="offer-list">{prices.map(x=><div key={x.sellerId||x.store} className="offer-line">
    <div><strong>{x.platform||x.store}</strong>{x.amount===low&&prices.length>1&&<span className="best-tag">Lowest</span>}
     {x.affiliate&&<small>Affiliate</small>}
     {x.platform&&<small className="seller-by">{x.seller}{Number.isFinite(x.positive12m)?' · '+x.positive12m+'% positive (12 mo)':''}</small>}
     {x.store==='CDA Gourmet'?<small>Check pickup terms</small>:x.shipping!=null&&order!=='total'&&
      <small>{x.shipping===0?'Free shipping':'Shipping '+dollars(Math.round(x.shipping*100))}</small>}
     {live.length>=3&&x.price<median*.65&&<small>Unusually low price. Verify seller and warranty.</small>}
    </div>
    <b>{dollars(x.amount)}</b>{visit(x)}
   </div>)}</div>
  {source!=='amazon'&&other.length>0&&<details open={!live.length}><summary>Store links without a current price ({other.length})</summary>
    {other.map(x=><div key={x.store} className="offer-line plain"><strong>{x.store}{x.affiliate?' · Affiliate':''}</strong>{visit(x)}</div>)}
  </details>}

  <PriceNotes item={item} stores={active}/>
 </section>
 <PriceHistory data={timeline} offers={visible} source={source}/>
 </div>;
}
