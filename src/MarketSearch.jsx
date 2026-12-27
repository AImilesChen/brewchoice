import {dealInventory} from './deals.mjs';
import React,{useState,useId} from 'react';
import {MagnifyingGlass} from '@phosphor-icons/react';
import {filterDirectory,matchingStore} from './machine-directory.mjs';
import {merchantOptions} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {A} from './ui.jsx';
import {dollars} from './pricing.mjs';
import {useInventory} from './Storefront.jsx';
import {priceSummary} from './product-market.mjs';

export const searchStore=query=>matchingStore(query,dealInventory());
export const searchDirectory=query=>filterDirectory(dealInventory(),{q:query}).map(row=>row.item);

export function ModelSearch({value,onChange,onSearch,home=false}){
 const [text,setText]=useState('');
 const inventory=useInventory();
 const query=value??text;
 const [open,setOpen]=useState(false);
 const [index,setIndex]=useState(-1);
 const id=useId();
 const suggestions=open&&query.trim()?searchDirectory(query).slice(0,4):[];
 const store=suggestions.length?searchStore(query):'';
 const target=item=>machinePath(item.id)+(store?'#stores':'');
 function close(){setOpen(false);setIndex(-1)}
 function keys(e){
   if(e.key==='Escape'){close();return}
   if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();setOpen(true);
    setIndex(i=>e.key==='ArrowDown'?Math.min(i+1,Math.max(0,suggestions.length-1)):Math.max(-1,i-1));
   }
   if(e.key==='Enter'&&!e.nativeEvent.isComposing&&suggestions[index]){
    e.preventDefault();location.assign(target(suggestions[index]));
   }
 }
 return <form role="search" action="/search/" className={(home?'machine-search':'search-form')+' model-search'}
   onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close()}}
   onSubmit={e=>{close();if(onSearch){e.preventDefault();onSearch(query.trim())}}}>
  {home&&<MagnifyingGlass size={25} aria-hidden="true"/>}
  <input aria-label="Search machines and stores" role="combobox" aria-autocomplete="list" aria-expanded={!!suggestions.length}
    aria-controls={id} aria-activedescendant={suggestions[index]?id+index:undefined}
    autoComplete="off" type="search" name="q" maxLength={120} required={home} placeholder={home?"Brand, model or store":"Model, brand, UPC or store"}
    value={query} onKeyDown={keys} onFocus={()=>setOpen(true)} onChange={e=>{(onChange||setText)(e.target.value);setIndex(-1);setOpen(true)}}/>
  <button className="button primary" type="submit">{!home&&<MagnifyingGlass size={18}/>}Search</button>
  <div className="suggestions" role="listbox" id={id} aria-label="Suggested machines" hidden={!suggestions.length}>
    {suggestions.map((m,i)=>{
     const row=inventory.get(m.id);
     const q=store?row?.prices.find(x=>x.store===store):row?.price;
     return <A key={m.id} id={id+i} to={target(m)} role="option" aria-selected={i===index} tabIndex={-1}
      onMouseDown={e=>e.preventDefault()}>{m.image&&<img className="suggest-photo" src={m.image} alt=""/>}<span><b>{m.name}</b><small>{m.model}{q?' · '+q.store:store?' · '+store:''}</small></span>
      <strong>{q?(store?'':'From ')+'$'+q.price.toFixed(2):'Details →'}</strong></A>
    })}
  </div>
 </form>;
}

export function PriceBoard({active,short=false}){
 const [order,setOrder]=useState('price');
 const [min,setMin]=useState('3');
 const [type,setType]=useState('');
 const [channel,setChannel]=useState('');
 const available=active.some(x=>x.platform==='Amazon');
 const source=available?channel:'';
 const rows=dealInventory(active).map(({item})=>{
   const {prices,low,next,ties:best}=priceSummary(merchantOptions(item.id,{quotes:active}));
   const amazon=prices.filter(x=>x.platform==='Amazon');
   return {item,prices,low,spread:next??0,best,amazon};
 }).filter(x=>x.prices.length>=Number(min));
 rows.sort((a,b)=>(order==='stores'?b.prices.length-a.prices.length:order==='gap'?b.spread-a.spread:0)||a.low-b.low);
 if(!active.length||(short&&!rows.length))return null;
 const types=[...new Set(rows.map(x=>x.item.type))].sort();
 const shown=short?['Drip','Single serve','Espresso'].map(t=>rows.find(x=>x.item.type===t)).filter(Boolean):
   rows.filter(x=>(!type||x.item.type===type)&&(!source||x.amazon.length));
 if(short&&!shown.length)return null;
 return <section className={'price-board'+(short?' shell short-board':'')}>
  <div className="market-head">
   {short?<><h2>Compare recent prices</h2><A className="text-link" to="/deals/">All prices →</A></>:<>
    <strong role="status">{shown.length} models · {shown.reduce((n,x)=>n+x.prices.length,0)} prices{source?' · '+shown.reduce((n,x)=>n+x.amazon.length,0)+' on Amazon':''}</strong>
    <div className="board-controls">
    <select aria-label="Brewing style" value={type} onChange={e=>setType(e.target.value)}><option value="">All brew styles</option>
      {types.map(t=><option key={t}>{t}</option>)}</select>
    {available&&<select aria-label="Platform availability" value={source} onChange={e=>setChannel(e.target.value)}>
      <option value="">All models</option><option value="amazon">Includes Amazon</option></select>}
    <select aria-label="Minimum stores" value={min} onChange={e=>{setType('');setMin(e.target.value)}}><option value="3">3+ sellers</option><option value="4">4+ sellers</option><option value="5">5+ sellers</option></select>
    <select aria-label="Rank models" value={order} onChange={e=>setOrder(e.target.value)}><option value="price">Lowest price</option><option value="stores">Most sellers</option><option value="gap">Biggest lead over next offer</option></select></div></>}
  </div>
  <p className="small">US prices before tax and shipping{active.some(x=>x.pilot)?available?' · Amazon preview · ZIP 75201':' · Local preview':''}</p>
  {!shown.length&&<p>No matching machines. Try changing your filters.</p>}
  {shown.map(({item,prices,low,spread,best,amazon})=><article className="board-row" key={item.id}>
   <div><A className="board-model" to={machinePath(item.id)}>
    {item.image&&<img src={item.image} alt="" width="78" height="78" loading="lazy" decoding="async"/>}
    <span>{item.name}<small>{item.model} · {item.type}</small></span>
   </A></div>
   <div><b>{dollars(low)}</b><small>at {best[0].store}{best.length>1?' + '+(best.length-1)+' more':''}</small>
    {!!amazon.length&&<small className="board-amazon">{best[0].platform==='Amazon'?amazon.length+' Amazon '+(amazon.length===1?'seller':'sellers'):'Amazon from '+dollars(amazon[0].amount)}</small>}</div>
   <div>{prices.length} {prices.length===1?'seller':'sellers'}<small>{prices.length===1?'Single price':spread?dollars(spread)+' below next':best.length+' tied for lowest'}</small></div>
   <A className="text-link" to={machinePath(item.id)+'#history'}>History</A>
   <A className="button secondary" to={machinePath(item.id)+'#stores'}>View prices →</A>
  </article>)}
 </section>;
}
