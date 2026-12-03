import React from 'react';
import {ArrowRight, ArrowUpRight, BookOpen, Check, Coffee, Plus} from '@phosphor-icons/react';
import {A,Button,Label} from './ui.jsx';
import {merchantOptions,slug} from './catalog.mjs';

export const machinePath=id=>'/machines/'+id+'/';
export const toolPath=id=>'/tools/'+id+'/';
export const guidePath=title=>'/guides/'+slug(title)+'/';
export const pairPath=ids=>'/compare/'+[...ids].sort().join('-vs-')+'/';
export function parsePair(segment, lookup){
 const candidates=segment?.split('-vs-')||[];
 return candidates.length===2&&candidates.every(lookup)&&candidates[0]!==candidates[1]?candidates:[];
}
export function ProductCard({item,selected,onCompare,reason}){
 return <article className="product-card">
  {item.image&&<A to={machinePath(item.id)} className="card-image"><img src={item.image} alt={item.name} loading="lazy"/></A>}
  <div className="card-content">
   <div className="meta-row"><Label>{item.type}</Label><span className="status">{item.brand}</span></div>
   <h3><A to={machinePath(item.id)}>{item.name}</A></h3>
   <p>{item.detail}</p>
   {reason&&<p className="small"><strong>Why it matches</strong> {reason}</p>}
   {item.checks?.map(check=><p key={check} className="small">{check}</p>)}
   <div className="card-actions"><A className="text-link" to={machinePath(item.id)}>View details <ArrowRight size={16}/></A>
    <Button kind="compact" aria-label={'Compare '+item.name} aria-pressed={selected} onClick={()=>onCompare(item.id)}>{selected?<><Check size={16}/> Added</>:<><Plus size={16}/> Compare</>}</Button>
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
   <Button to={item.source}>{item.sourceKind==='catalog'?'Browse at':'View at'} {item.brand} <ArrowUpRight size={18}/></Button>}
  <p className="small">Confirm the exact model, current price and shipping with the merchant.</p>
 </div>;
}
