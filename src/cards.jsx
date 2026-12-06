import React from 'react';
import {ArrowRight, ArrowUpRight, BookOpen, Check, Coffee, Plus} from '@phosphor-icons/react';
import {A,Button,Label} from './ui.jsx';
import {merchantOptions,slug} from './catalog.mjs';

export const machinePath=id=>'/machines/'+id+'/';
export const toolPath=id=>'/tools/'+id+'/';
export const guidePath=title=>'/guides/'+slug(title)+'/';
export {pairPath} from './compare.mjs';
export function parsePair(segment, lookup){
 const candidates=segment?.split('-vs-')||[];
 return candidates.length===2&&candidates.every(lookup)&&candidates[0]!==candidates[1]?candidates:[];
}
export function ProductCard({item,selected,onCompare,reason}){
 const merchant=merchantOptions(item.id)[0];
 const destination=merchant?.url ?? machinePath(item.id);
 const rel=merchant?.affiliate ? 'sponsored nofollow' : undefined;
 const label=merchant ? 'View '+item.name+' at '+merchant.store : undefined;
 return <article className="product-card">
  {item.image&&<A to={destination} rel={rel} aria-label={label} className="card-image"><img src={item.image} alt={item.name} loading="lazy"/></A>}
  <div className="card-content">
   <div className="meta-row"><Label>{item.type}</Label><span className="status">{item.brand}</span></div>
   <h3><A to={destination} rel={rel} aria-label={label}>{item.name}</A></h3>
   <p>{item.detail}</p>
   {reason&&<p className="small"><strong>Why it matches</strong> {reason}</p>}
   {item.checks?.map(check=><p key={check} className="small">{check}</p>)}
   {merchant?.affiliate&&<p className="small">Affiliate link. We may earn a commission.</p>}
   <div className="card-actions"><A className="text-link" to={destination} rel={rel}>
    {merchant ? <>View at {merchant.store} <ArrowUpRight size={16} aria-hidden="true"/></> : <>View details <ArrowRight size={16} aria-hidden="true"/></>}
   </A>
    <Button kind="compact" aria-label={'Compare '+item.name} aria-pressed={selected} onClick={()=>onCompare(item.id)}>{selected?<><Check size={16}/> Added</>:<><Plus size={16}/> Compare</>}</Button>
   </div>
  </div>
 </article>;
}
export function FeaturedMachine({item, highlight, categoryImage, selected, onCompare}) {
  const merchant = merchantOptions(item.id)[0];
  const destination = merchant?.url ?? machinePath(item.id);
  const rel = merchant?.affiliate ? 'sponsored nofollow' : undefined;
  const reviewDate = item.retailerSource?.checkedAt ?? item.checkedAt;
  return <article className="home-featured-card">
    <figure>
      <A to={destination} rel={rel} aria-label={merchant ? 'View ' + item.name + ' at ' + merchant.store : 'View details for ' + item.name}>
        <img src={item.image || categoryImage} alt={item.image ? item.name : ''} width="960" height="640" loading="lazy" decoding="async"/>
      </A>
      {!item.image && <figcaption>Brewing style illustration</figcaption>}
    </figure>
    <div className="home-featured-content">
      <p className="home-featured-highlight">{highlight}</p>
      <h3><A to={destination} rel={rel} aria-label={merchant ? 'View ' + item.name + ' at ' + merchant.store : undefined}>{item.name}</A></h3>
      <p>{item.detail}</p>
      <p className="home-featured-tradeoff"><strong>Keep in mind</strong> {item.tradeoff}</p>
      <p className="home-featured-source small">Specs checked <time dateTime={reviewDate}>{reviewDate}</time>{item.retailerSource && ' · ' + item.retailerSource.store}</p>
      {merchant?.affiliate && <p className="small">Affiliate link. We may earn a commission.</p>}
      <div className="home-featured-actions">
        <A className="text-link" to={destination} rel={rel}>
          {merchant ? <>View at {merchant.store} <ArrowUpRight size={17} aria-hidden="true"/></> : <>View model details <ArrowRight size={17} aria-hidden="true"/></>}
        </A>
        <Button kind="compact" aria-label={'Compare ' + item.name} aria-pressed={selected} onClick={() => onCompare(item.id)}>
          {selected ? <><Check size={16} aria-hidden="true"/> Added</> : <><Plus size={16} aria-hidden="true"/> Compare</>}
        </Button>
      </div>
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
 return <div className="merchant-block"><h2>View merchant options</h2>
  {active.some(x=>x.affiliate)&&<p className="disclosure">We may earn a commission if you buy through marked links. <A to="/affiliate-disclosure/">Affiliate disclosure</A></p>}
  {active.length?<ul className="merchant-list">{active.map(x=><li key={x.url}>
   <div><strong>{x.store}</strong>{x.price!==null&&<> · {new Intl.NumberFormat('en-US',{style:'currency',currency:x.currency}).format(x.price)}<span className="small"> · Price checked {x.checkedAt.slice(0,10)}{x.stock?' · '+x.stock:''}</span></>}{x.affiliate&&<span className="small"> · Affiliate link</span>}</div>
   <Button to={x.url} rel={x.affiliate?'sponsored nofollow':undefined}>{x.price===null?'Check price at':'View at'} {x.store} <ArrowUpRight size={18}/></Button>
  </li>)}</ul>:
   <p className="small">No verified retailer listing is available for this model yet.</p>}
  {active.length>0&&<p className="small">Confirm the exact model, current price and shipping with the merchant.</p>}
 </div>;
}
