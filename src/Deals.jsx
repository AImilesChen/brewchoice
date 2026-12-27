import React,{useEffect,useRef,useState} from 'react';
import {ArrowUpRight,CaretDown,ChartLine,MagnifyingGlass,SlidersHorizontal,WarningCircle} from '@phosphor-icons/react';
import {A,Button} from './ui.jsx';
import {activeOffers} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {PageBar} from './MachineDirectory.jsx';
import {directoryStores} from './machine-directory.mjs';
import {buildQuotes} from './product-market.mjs';
import {dollars} from './pricing.mjs';
import {journey} from './journey.mjs';
import {budgets,dealInventory,dealKeys,dealsFor,dealsGraph,pageSize,readDealFilters} from './deals.mjs';
import './deals.css';

const plural=(n,word)=>n+' '+word+(n===1?'':'s');
const seller=o=>o.platform&&o.seller?o.platform+' · '+o.seller:o.store;

function Toolbar({inventory,filters,apply}){
 const [open,setOpen]=useState(false);
 const set=(k,v)=>apply({...filters,[k]:v,page:''});
 const options=key=>[...new Set(inventory.map(r=>r.item[key]))].sort();
 const select=(key,name,items)=><select aria-label={name} value={filters[key]||''} onChange={e=>set(key,e.target.value)}>
  <option value="">All {name.toLowerCase()}s</option>
  {filters[key]&&!items.includes(filters[key])&&<option value={filters[key]}>{filters[key]}</option>}
  {items.map(s=><option key={s}>{s}</option>)}
 </select>;
 const selected=[filters.style,filters.grinder&&'Built-in grinder',filters.brand,filters.store,
  filters.under&&'Under $'+filters.under].filter(Boolean);
 const count=selected.length;
 return <>
  <div className="deal-title">
   <h1>Coffee Maker Deals &amp; Price Comparison</h1>
   <label><MagnifyingGlass size={21} aria-hidden="true"/>
    <input type="search" placeholder="Brand, model, UPC or store" aria-label="Search by brand, model, UPC or store" maxLength={120}
     value={filters.q||''} onChange={e=>set('q',e.target.value)}/>
   </label>
  </div>
  <div className="deal-tools">
   <button className="deal-toggle" aria-expanded={open} aria-controls="deal-filters" onClick={()=>setOpen(!open)}>
    <SlidersHorizontal size={17}/> Filters{count?' ('+count+')':''}
   </button>
   <div id="deal-filters" className={open?'is-open':''}>
    <div className="deal-budgets" role="group" aria-label="Budget">
     {['',...budgets].map(v=><button key={v} aria-pressed={(filters.under||'')===v} onClick={()=>set('under',v)}>
      {v?'Under $'+v:'All prices'}
     </button>)}
    </div>
    <select aria-label="Brew style" value={filters.grinder?'grinder':filters.style||''} onChange={e=>{
     const v=e.target.value;
     apply({...filters,style:v==='grinder'?'':v,grinder:v==='grinder'?'yes':'',page:''});
    }}>
     <option value="">All brew styles</option>
     {options('type').map(s=><option key={s}>{s}</option>)}
     <option value="grinder">Built-in grinder</option>
    </select>
    {select('brand','Brand',options('brand'))}
    {select('store','Store',directoryStores(inventory))}
   </div>
   <select aria-label="Sort prices" value={filters.sort||''} onChange={e=>set('sort',e.target.value)}>
    <option value="">Lowest price</option><option value="gap">Largest gap</option><option value="stores">Most sellers</option>
   </select>
  </div>
  {!open&&count>0&&<div className="deal-chosen">{selected.join(' · ')}</div>}
 </>;
}

function Price({offer,caption,threshold,lowest}){
 const check=offer.price<threshold;
 return <div className={'deal-cell'+(check?' unusual':lowest?' best':'')}>
  <span className="deal-caption">{caption}</span>
  <b>{dollars(offer.amount)}</b><span>{seller(offer)}</span>
 </div>;
}

function StoreList({row}){
 const {item,prices,threshold,low,fromStore}=row;
 return <div className="deal-stores">
  <h3>All offers for {item.name}</h3>
  {row.flagged&&<p className="deal-warning"><WarningCircle size={18}/> Unusually low price. Check the model, condition, seller and warranty before paying.</p>}
  <ul>{prices.map(o=>{
   const check=o.price<threshold;
   const top=o.amount===low&&!check;
   return <li key={o.sellerId||o.store}>
    <div><strong>{seller(o)}</strong>
     {check?<span className="deal-flag">Check price</span>:top&&<span className="deal-tag">Lowest</span>}
     {fromStore===o&&<small>Selected store</small>}
     {o.affiliate&&<small>Affiliate link</small>}
     {o.store==='CDA Gourmet'&&<small>Check pickup terms</small>}
     {o.shipping!=null&&<small>{o.shipping===0?'Free shipping':'Shipping '+dollars(Math.round(o.shipping*100))}</small>}
    </div>
    <b>{dollars(o.amount)}</b>
    <Button to={o.url} kind={top?'primary':'secondary'} target="_blank" rel={o.affiliate?'sponsored nofollow noopener':'noopener'}
     aria-label={'View '+item.model+' at '+o.store+' for '+dollars(o.amount)+' in a new tab'}
     onClick={()=>journey('store_click',{id:item.id,store:o.store})}>View offer <ArrowUpRight size={16}/></Button>
   </li>;
  })}</ul>
  <A to={machinePath(item.id)+'#stores'}>Full comparison &amp; price history →</A>
 </div>;
}

function DealRow({row,priority}){
 const {item,first,other,gap,ties,fromStore,prices,flagged,low}=row;
 const url=machinePath(item.id);
 const match=!!fromStore;
 return <article className="deal-row">
  <A className="deal-id" to={url}>
   <img loading={priority?'eager':'lazy'} src={item.image} alt="" width="104" height="104"/>
   <div><h3>{item.name}</h3><span>{item.model} · {item.type}</span></div>
  </A>
  <Price offer={first} threshold={row.threshold} caption={match?'Selected store':'Lowest price'} lowest={first.amount===low}/>
  <Price offer={other} threshold={row.threshold} caption={match?'Best alternative':'Next seller'} lowest={other.amount===low}/>
  <div className="deal-gap">
   {flagged?<span className="deal-flag"><WarningCircle size={16}/> Verify low price</span>:
    gap?<strong>{dollars(gap)} {match?(first.amount>other.amount?'higher':'lower'):'gap'}</strong>:
     <span>{ties===prices.length?'All sellers tied':ties+' tied for lowest'}</span>}
   <A to={url+'#history'} aria-label={'Price history for '+item.name}><ChartLine size={17}/>History</A>
  </div>
  <details onToggle={e=>{if(e.currentTarget.open)journey('stores_view',{id:item.id,count:prices.length})}}>
   <summary><span>{prices.length} offers<span className="sr-only"> for {item.name}</span></span><CaretDown size={16}/></summary>
   <StoreList row={row}/>
  </details>
 </article>;
}

export function Deals({snapshotAt,origin,children}){
 const [filters,setFilters]=useState({});
 const head=useRef(null);
 useEffect(()=>{
  const sync=()=>setFilters(readDealFilters(location.search));
  sync();window.addEventListener('popstate',sync);
  return ()=>window.removeEventListener('popstate',sync);
 },[]);
 function apply(values,turnPage=false){
  const clean=readDealFilters(new URLSearchParams(values));
  const url=new URL(location.href);
  dealKeys.forEach(k=>url.searchParams.delete(k));
  Object.entries(clean).forEach(([k,v])=>url.searchParams.set(k,v));
  url.hash='';
  history[turnPage?'pushState':'replaceState'](history.state,'',url);
  setFilters(clean);
  if(turnPage)requestAnimationFrame(()=>{
   head.current?.focus({preventScroll:true});head.current?.scrollIntoView({block:'start'});
  });
 }
 const inventory=dealInventory(snapshotAt?buildQuotes(snapshotAt):activeOffers());
 const {rows,page,pages,count,stores,scoped}=dealsFor(inventory,filters);
 const graph=dealsGraph(rows,origin);
 const cleanable=dealKeys.some(k=>k!=='page'&&filters[k]);
 return <div className="deal-page shell" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(graph).replaceAll('<','\\u003c')}}/>
  <Toolbar inventory={inventory} filters={filters} apply={apply}/>
  <section className="deal-results" aria-labelledby="deal-heading">
   <div className="deal-meta">
    <h2 id="deal-heading" tabIndex={-1} ref={head} aria-live="polite">
     {inventory.length?plural(rows.length,'model')+(count?' · '+plural(count,'offer')+' from '+plural(stores,'store'):''):'Prices unavailable'}
     {pages>1&&<span className="sr-only">, page {page+1} of {pages}</span>}
    </h2>
    {cleanable&&<button onClick={()=>apply({})}>Reset</button>}
    <small>US prices before tax and shipping</small>
   </div>
   <noscript>Build snapshot only. Confirm availability and price at the store. Enable JavaScript to filter offers and hide expired prices.</noscript>
   {!inventory.length?<div className="deal-empty"><h3>We’re checking store prices</h3><p>No models currently have three recent, matching offers.</p><Button to="/machines/">Browse coffee makers</Button></div>:
    !rows.length?<div className="deal-empty"><h3>No matching offers</h3><p>Try a shorter model code or a higher budget.</p><Button onClick={()=>apply({})}>Clear filters</Button></div>:
    <div className="deal-list">
     <div className="deal-columns" aria-hidden="true"><span>Coffee maker</span><span>{scoped?'Selected store':'Lowest price'}</span>
      <span>{scoped?'Best alternative':'Next seller'}</span><span>{scoped?'Selected vs. best':'Price gap'}</span><span>Compare</span></div>
     {Array.from({length:pages},(_,i)=><div className="deal-set" key={i} data-offpage={page!==i||undefined}>
      {rows.slice(i*pageSize,(i+1)*pageSize).map((r,j)=><DealRow key={r.item.id} row={r} priority={i===page&&j<4}/>)}
     </div>)}
    </div>}
   <PageBar pageSize={pageSize} page={page} pages={pages} total={rows.length} go={i=>apply({...filters,page:i?i+1:''},true)}/>
  </section>
  {children}
 </div>;
}
