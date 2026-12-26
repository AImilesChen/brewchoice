import React,{useState,useId} from 'react';
import {MagnifyingGlass} from '@phosphor-icons/react';
import {searchMachines,compact} from './discovery.mjs';
import {merchantOptions,machines} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {A} from './ui.jsx';
import {orderOffers,dollars} from './pricing.mjs';

export function searchStore(query){
 const key=compact(query);
 if(!key||machines.some(m=>[m.model,m.brand,m.name].some(x=>compact(x)===key)))return '';
 return machines.flatMap(m=>merchantOptions(m.id)).find(x=>compact(x.store)===key)?.store||'';
}

export function ModelSearch({value,onChange,onSearch,home=false}){
 const [text,setText]=useState('');
 const query=value??text;
 const [open,setOpen]=useState(false);
 const [index,setIndex]=useState(-1);
 const id=useId();
 const suggestions=open&&query.trim()?searchMachines(query).slice(0,4):[];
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
  <input aria-label="Search machines and stores" role="combobox" aria-autocomplete="list" aria-expanded={!!suggestions.length}
    aria-controls={id} aria-activedescendant={suggestions[index]?id+index:undefined}
    autoComplete="off" type="search" name="q" maxLength={120} required={home} placeholder="Model, brand, UPC or store"
    value={query} onKeyDown={keys} onFocus={()=>setOpen(true)} onChange={e=>{(onChange||setText)(e.target.value);setIndex(-1);setOpen(true)}}/>
  <button className="button primary" type="submit">{!home&&<MagnifyingGlass size={18}/>}Search</button>
  <div className="suggestions" role="listbox" id={id} aria-label="Suggested machines" hidden={!suggestions.length}>
    {suggestions.map((m,i)=>{
     const q=merchantOptions(m.id).find(x=>x.price!=null&&(!store||x.store===store));
     return <A key={m.id} id={id+i} to={target(m)} role="option" aria-selected={i===index} tabIndex={-1}
      onMouseDown={e=>e.preventDefault()}><span><b>{m.name}</b><small>{m.model}{store?' · '+store:''}</small></span>
      <strong>{q?(store?'':'From ')+'$'+q.price.toFixed(2):'Details →'}</strong></A>
    })}
  </div>
 </form>;
}

export function PriceBoard({active,short=false}){
 const [order,setOrder]=useState('price');
 const [min,setMin]=useState('3');
 const [type,setType]=useState('');
 const rows=machines.map(item=>{
   const {prices,low,high}=orderOffers(merchantOptions(item.id,{quotes:active}));
   return {item,prices,low,spread:high-low};
 }).filter(x=>x.prices.length>=Number(min));
 rows.sort((a,b)=>(order==='stores'?b.prices.length-a.prices.length:order==='gap'?b.spread-a.spread:0)||a.low-b.low);
 if(!active.length||(short&&!rows.length))return null;
 const types=[...new Set(rows.map(x=>x.item.type))].sort();
 const shown=short?['Drip','Single serve','Espresso'].map(t=>rows.find(x=>x.item.type===t)).filter(Boolean):
   rows.filter(x=>!type||x.item.type===type);
 if(short&&!shown.length)return null;
 return <section className={'price-board'+(short?' shell short-board':'')}>
  <div className="market-head">
   {short?<><h2>Compare recent prices</h2><A className="text-link" to="/deals/">All prices →</A></>:<>
    <strong role="status">{shown.length} models · {shown.reduce((n,x)=>n+x.prices.length,0)} prices</strong>
    <div className="board-controls">
    <select aria-label="Brewing style" value={type} onChange={e=>setType(e.target.value)}><option value="">All brew styles</option>
      {types.map(t=><option key={t}>{t}</option>)}</select>
    <select aria-label="Minimum stores" value={min} onChange={e=>{setType('');setMin(e.target.value)}}><option value="3">3+ stores</option><option value="4">4+ stores</option><option value="5">5+ stores</option></select>
    <select aria-label="Rank models" value={order} onChange={e=>setOrder(e.target.value)}><option value="price">Lowest price</option><option value="stores">Most stores</option><option value="gap">Largest price gap</option></select></div></>}
  </div>
  <p className="small">US prices before tax and shipping · Checked {active.map(x=>x.checkedAt).sort().at(-1).slice(0,16).replace('T',' ')} UTC{active.some(x=>x.pilot)?' · Local preview':' · Updated every 3 days'}</p>
  {!shown.length&&<p>No matching machines. Choose a different brewing style or fewer stores.</p>}
  {shown.map(({item,prices,low,spread})=><article className="board-row" key={item.id}>
   <div><A to={machinePath(item.id)}>{item.name}</A><small>{item.model} · {item.type}</small></div>
   <div><b>{dollars(low)}</b><small>{prices[0].store}{prices.filter(x=>x.amount===low).length>1?' + others':''}</small></div>
   <div>{prices.length} {prices.length===1?'store':'stores'}<small>{prices.length===1?'Single price':spread?dollars(spread)+' gap':'Same price'}</small></div>
   <A className="text-link" to={machinePath(item.id)+'#history'}>History</A>
   <A className="button secondary" to={machinePath(item.id)+'#stores'}>View prices →</A>
  </article>)}
 </section>;
}
