import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,CaretLeft,CaretRight,Check,MagnifyingGlass,Plus,SlidersHorizontal,X} from '@phosphor-icons/react';
import {A,Button,IconButton} from './ui.jsx';
import {machinePath} from './cards.jsx';
import {activeOffers} from './catalog.mjs';
import {dollars} from './pricing.mjs';
import {buildQuotes} from './product-market.mjs';
import {directoryInventory,directoryStores,directoryTypes,directoryGraph,filterDirectory,filterKeys,readDirectoryFilters} from './machine-directory.mjs';
import {DirectoryAdvice} from './DirectoryAdvice.jsx';
import './machine-directory.css';

const extraLabels={brand:'Brand',store:'Seller',batch:'Serving',width:'Max width',grinder:'Built-in grinder',milk:'Automatic milk',minPrice:'From',coverage:'Minimum sellers'};
const budgets=['50','100','200','300','500','1000'];
function highlight(m){
 if(m.type==='Espresso')return (m.grind==='Built-in grinder'?'Built-in grinder':'Separate grinder')+' · '+(m.milk==='Steam wand'?'Steam wand':'Auto milk');
 if(m.type==='Drip')return m.grind==='Built-in grinder'?m.grind:m.capacity?.replace('manufacturer cups','cups')||m.grind;
 return m.capacity||m.grind;
}

function Listing({row,selected,onCompare,priority}){
 const {item:m,amount,prices,ties,fromStore}=row;
 const path=machinePath(m.id);
 const title=m.id==='ninja-pb051'?'Ninja Pods & Grounds':m.name;
 const seller=row.shown;
 const [failed,setFailed]=useState(false);
 const priceLabel=seller?'at '+(seller.platform||seller.store)+(!fromStore&&ties>1?' + '+(ties-1)+' more':''):'';
 return <article className="dir-product">
  <A className="dir-photo" to={path} aria-label={'View '+m.name}>
   {failed?<span>{m.brand} · {m.model}</span>:<img src={m.image} alt={m.name} width="320" height="200" loading={priority?'eager':'lazy'} onError={()=>setFailed(true)}/>}
  </A>
  <div className="dir-copy">
   <small>{m.type} · {m.model}</small>
   <h3><A to={path}>{title}</A></h3>
   <p>{highlight(m)}</p>
  </div>
  {amount!=null&&<div className="dir-price"><b>{dollars(amount)}</b><span>{priceLabel}</span>{!fromStore&&row.low<amount&&<small>Verify lower offer · {dollars(row.low)}</small>}</div>}
  <div className="dir-actions">
   <Button to={path+(prices.length?'#stores':'')} aria-label={prices.length?'View '+prices.length+' prices for '+m.name:'View details for '+m.name}>
    {prices.length?'View '+prices.length+' prices':'View details'} <ArrowRight aria-hidden="true" size={16}/>
   </Button>
   <Button kind="secondary" aria-pressed={selected} aria-label={'Compare '+m.name} onClick={()=>onCompare(m.id)}>
    {selected?<Check size={16}/>:<Plus size={16}/>}{selected?'Added':'Compare'}
   </Button>
  </div>
 </article>;
}

function ExtraFilters({inventory,params,apply,hasPrices,number}){
 const ref=useRef(null);
 const [draft,setDraft]=useState({});
 const merge=(k,v)=>setDraft(current=>({...current,[k]:v}));
 const brands=[...new Set(inventory.map(r=>r.item.brand))].sort();
 const shops=directoryStores(inventory);
 const valid=!draft.minPrice||!draft.under||Number(draft.minPrice)<Number(draft.under);
 const count=valid?filterDirectory(inventory,draft,{recommend:true}).length:0;
 const select=(key,name,values)=><label>{name}
  <select value={draft[key]||''} onChange={e=>merge(key,e.target.value)}>
   <option value="">Any</option>{values.map(([key,value])=><option key={key} value={key}>{value}</option>)}
  </select>
 </label>;
 const amount=(key,label)=><label>{label}<input type="number" inputMode="decimal" step="any" min={key==='minPrice'?0:0.01}
   value={draft[key]||''} onChange={e=>merge(key,e.target.value)}/></label>;
 return <>
  <Button className="dir-filter" kind="secondary" aria-haspopup="dialog" onClick={()=>{setDraft(params);ref.current.showModal()}}>
   <SlidersHorizontal size={18}/>Filters{number?' ('+number+')':''}
  </Button>
  <dialog ref={ref} aria-labelledby="dir-filter-title" className="dir-dialog">
   <form onSubmit={event=>{event.preventDefault();if(valid){apply(draft);ref.current.close()}}}>
    <div className="dir-line"><h2 id="dir-filter-title">Filter coffee makers</h2><IconButton label="Close filters" onClick={()=>ref.current.close()}><X size={22}/></IconButton></div>
    {select('brand','Brand',brands.map(b=>[b,b]))}
    {hasPrices&&select('store','Seller',shops.map(s=>[s,s]))}
    {hasPrices&&<div className="dir-fields">{amount('minPrice','From ($)')}{amount('under','Under ($)')}</div>}
    {!valid&&<p role="alert">The upper limit must be higher than the starting price.</p>}
    <div className="dir-fields">{select('batch','Serving',[['single','Single cup'],['batch','Multiple cups']])}{amount('width','Max width (in)')}</div>
    {['grinder','milk'].map(key=><label className="dir-check" key={key}><input type="checkbox" checked={!!draft[key]} onChange={e=>merge(key,e.target.checked?'yes':'')}/>{extraLabels[key]}</label>)}
    <div className="dir-line dir-submit"><button type="button" onClick={()=>setDraft({})}>Clear all</button>
     <button className="button primary" type="submit" disabled={!valid}>Show {count} {count===1?'model':'models'}</button></div>
   </form>
  </dialog>
 </>;
}
function Filters({params,apply,inventory,hasPrices}){
 const set=(k,v)=>apply({...params,[k]:v});
 const chips=Object.keys(extraLabels).filter(k=>params[k]);
 const label=k=>extraLabels[k]+({grinder:'',milk:'',minPrice:' $'+params[k],width:' '+params[k]+' in',batch:params[k]==='single'?' · Single cup':' · Multiple cups'}[k]??' · '+params[k]);
 return <>
  <div className="dir-intro">
   <div><h1>Compare Coffee Makers</h1>
    <p>Search our tracked models or <A to="/finder/">find a match for your routine →</A></p></div>
   <label className="dir-search"><MagnifyingGlass size={22} aria-hidden="true"/>
    <input type="search" maxLength={120} placeholder="Brand, model or store" value={params.q||''}
      aria-label="Search by model, brand, UPC or store" onChange={e=>set('q',e.target.value)}/>
   </label>
  </div>
  <div className="dir-tools">
   <div className="dir-tabs" role="group" aria-label="Brewing style">
    {['',...directoryTypes].map(t=><button type="button" key={t} aria-pressed={t===(params.style||'')} onClick={()=>set('style',t)}>{t||'All'}</button>)}
   </div>
   <div className="dir-controls">
    {(hasPrices||params.under)&&<select aria-label="Maximum budget" value={params.under||''} onChange={e=>set('under',e.target.value)}>
     <option value="">Any budget</option>
     {params.under&&!budgets.includes(params.under)&&<option value={params.under}>Under ${params.under}</option>}
     {budgets.map(v=><option value={v} key={v}>Under ${v}</option>)}
    </select>}
    <select aria-label="Sort models" value={params.sort||''} onChange={e=>set('sort',e.target.value)}>
     <option value="">{params.q?'Relevance':'Featured'}</option>
     {hasPrices&&<><option value="price">Lowest price</option><option value="stores">Most sellers</option></>}
     <option>Brand A–Z</option>
    </select>
    <ExtraFilters params={params} apply={apply} inventory={inventory} hasPrices={hasPrices} number={chips.length}/>
   </div>
  </div>
  {Object.keys(params).length>0&&<div className="dir-chips">
   {chips.map(k=><button key={k} onClick={()=>set(k,'')} aria-label={'Remove '+label(k)}>{label(k)} <X size={14}/></button>)}
   <button onClick={()=>apply({})}>Clear all</button>
  </div>}
 </>;
}

const pageSize=8;
export function PageBar({page,pages,total,go,pageSize=8}){
 if(pages<2)return null;
 return <nav aria-label="Coffee maker results" className="dir-pagination">
  <span>{page*pageSize+1}–{Math.min(total,(page+1)*pageSize)} of {total}</span>
  <div>
   <button aria-label="Previous page" disabled={!page} onClick={()=>go(page-1)}><CaretLeft size={18}/></button>
   {Array.from({length:pages},(_,i)=><button key={i} aria-current={page===i?'page':undefined}
     aria-label={'Page '+(i+1)} onClick={()=>go(i)}>{i+1}</button>)}
   <button aria-label="Next page" disabled={page===pages-1} onClick={()=>go(page+1)}><CaretRight size={18}/></button>
  </div>
 </nav>;
}

export function MachineDirectory({selection,onCompare,snapshotAt,origin}){
 const [params,setParams]=useState({});
 const [requested,setRequested]=useState(0);
 const heading=useRef(null);
 useEffect(()=>{
  function restore(){
   const search=new URLSearchParams(location.search);
   setParams(readDirectoryFilters(search));
   const number=Number(search.get('page'));
   setRequested(Number.isSafeInteger(number)&&number>0?number-1:0);
  }
  restore();window.addEventListener('popstate',restore);
  return ()=>window.removeEventListener('popstate',restore);
 },[]);
 function apply(raw){
  const url=new URL(location.href);
  for(const k of [...filterKeys,'page'])url.searchParams.delete(k);
  const clean=readDirectoryFilters(new URLSearchParams(raw));
  for(const [key,value] of Object.entries(clean))url.searchParams.set(key,value);
  history.replaceState(history.state,'',url);
  setParams(clean);setRequested(0);
 }
 const inventory=directoryInventory(snapshotAt?buildQuotes(snapshotAt):activeOffers());
 const hasPrices=inventory.some(x=>x.prices.length);
 const results=filterDirectory(inventory,params,{recommend:true});
 const graph=directoryGraph(results,origin);
 const pages=Math.ceil(results.length/pageSize);
 const page=Math.max(0,Math.min(requested,pages-1));
 function go(next){
  const url=new URL(location.href);
  if(next)url.searchParams.set('page',next+1);
  else url.searchParams.delete('page');
  url.hash='';
  history.pushState(history.state,'',url);
  setRequested(next);
  requestAnimationFrame(()=>{
   heading.current?.focus({preventScroll:true});
   heading.current?.scrollIntoView({block:'start'});
  });
 }
 const offerCount=results.reduce((sum,r)=>sum+(r.fromStore?1:r.prices.length),0);
 return <div className="dir-page shell" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replaceAll('<','\\u003c')}}/>
  <Filters params={params} apply={apply} inventory={inventory} hasPrices={hasPrices}/>
  <section className="dir-results" aria-labelledby="dir-heading">
   <div className="dir-line"><h2 ref={heading} tabIndex={-1} id="dir-heading" aria-live="polite">
    {results.length} {results.length===1?'model':'models'}{offerCount>0&&<> · {offerCount} {offerCount===1?'offer':'offers'}</>}
    {pages>1&&<span className="dir-announcement">, page {page+1} of {pages}</span>}</h2>
    {hasPrices?<small>US prices before tax and shipping</small>:<small>Prices unavailable · Specifications only</small>}
   </div>
   <noscript>Showing the most recent build snapshot. Enable JavaScript for live filters and price expiry checks.</noscript>
   {!results.length?<div className="dir-empty"><h3>No matching models</h3><p>Try a broader budget or remove a filter.</p><Button kind="secondary" onClick={()=>apply({})}>Reset search</Button></div>:
    Array.from({length:pages},(_,i)=><div className="dir-grid" key={i} data-inactive={i!==page||undefined}>
     {results.slice(i*pageSize,(i+1)*pageSize).map((row,j)=><Listing key={row.item.id} row={row}
       onCompare={onCompare} selected={selection.includes(row.item.id)} priority={page===i&&j<4}/>)}
    </div>)}
   <PageBar page={page} pages={pages} total={results.length} go={go}/>
  </section>
  <DirectoryAdvice/>
 </div>;
}
