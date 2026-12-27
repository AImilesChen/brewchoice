import React,{useState,useEffect} from 'react';
import {MagnifyingGlass,Funnel,SlidersHorizontal} from '@phosphor-icons/react';
import {activeOffers} from './catalog.mjs';
import {buildQuotes} from './product-market.mjs';
import {shortlist,limits,budgetOrder} from './best-picks.mjs';
import {Pick} from './BestPicks.jsx';
import {initial,budgetState,budgetSearch,budgetRows,budgetGraph,features,sizes,sorts,styleKey} from './budget-shop.mjs';
import {readBudgetRange} from './budget-results.mjs';
import {dollars} from './pricing.mjs';
import {A,Button} from './ui.jsx';
import {BudgetComparison,BudgetUpgrades} from './BudgetComparison.jsx';
import './budget-guide.css';

const unique=values=>[...new Set(values)].sort();
const money=n=>Number.isInteger(n)?'$'+n.toLocaleString('en-US'):dollars(Math.round(n*100));
function Range({state,change}){
 const [min,setMin]=useState(state.min),[max,setMax]=useState(state.max);
 const [error,setError]=useState(false);
 function apply(event){
  event.preventDefault();
  if(!readBudgetRange({min,max})){setError(true);return;}
  change({min:min?String(+min):'',max:max?String(+max):''});
  setError(false);
 }
 return <form className="bg-range" onSubmit={apply}>
  <label>Minimum (USD)<input type="number" min="0" max="9999999" step="0.01" placeholder="0" value={min} onChange={e=>setMin(e.target.value)}/></label>
  <label>Below (USD)<input type="number" min="0.01" max="9999999" step="0.01" placeholder="Any" value={max} onChange={e=>setMax(e.target.value)}/></label>
  <Button type="submit">Apply range</Button>
  {error&&<p role="alert">Enter an upper limit greater than your minimum.</p>}
 </form>;
}

function Filters({state,change,ranked}){
 function select(key,label,choices){
  return <label>{label}<select value={state[key]} onChange={e=>change({[key]:e.target.value})}>
   <option value="">Any</option>
   {state[key]&&!Object.hasOwn(choices,state[key])&&<option value={state[key]}>{state[key]} (unavailable)</option>}
   {Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}
  </select></label>;
 }
 function checks(key,label,choices){
  const chosen=state[key];
  return <fieldset><legend>{label}</legend>{Object.entries(choices).map(([k,v])=>
   <label key={k}><input type="checkbox" checked={chosen.includes(k)} onChange={e=>change({[key]:e.target.checked?[...chosen,k]:chosen.filter(x=>x!==k)})}/>{v}</label>)}</fieldset>;
 }
 const options=values=>Object.fromEntries(unique(values).map(v=>[v,v]));
 return <div className="bg-filters">
  {select('brand','Brand',options(ranked.map(r=>r.item.brand)))}
  {select('store','Store price',options(ranked.flatMap(r=>r.prices.filter(o=>o.price>=r.threshold).map(o=>o.store))))}
  {select('coverage','Seller count',{3:'3 or more',5:'5 or more'})}
  {select('width','Maximum width',{8:'8 inches',10:'10 inches',12:'12 inches'})}
  {checks('style','Brew style',Object.fromEntries(unique(ranked.map(r=>r.item.type)).map(t=>[styleKey(t),t])))}
  {checks('size','Servings',sizes)}
  {checks('feature','Features',Object.fromEntries(Object.entries(features).map(([k,[label]])=>[k,label])))}
 </div>;
}

function BudgetBands({ranked}){
 return <section className="bp-part" id="price-levels">
  <h2>What each budget can buy</h2>
  <p>See what a higher limit adds across all styles and stores. Open a guide for the full setup cost.</p>
  <div className="bp-grid bp-three">
   {limits.map((n,index)=>{
    const floor=limits[index-1]||0;
    const all=budgetOrder(ranked,n);
    const added=all.filter(r=>r.price.amount>=floor*100);
    const row=added[0]||all.find(r=>r.item.id!==all[0]?.item.id)||all[0];
    return <article key={n} className="bp-mini">
     {row&&<img className="bp-live" loading="lazy" src={row.item.image} alt={row.item.name} width="104" height="112"/>}
     <div><h3>Under {money(n)}</h3>
      <div className="bp-live">
       <small>{all.length} {all.length===1?'model':'models'}{index>0&&all.length?' · '+added.length+' new in this tier':''}</small>
       {row&&<A to={'/machines/'+row.item.id+'/#stores'}>{row.item.name}<strong>{dollars(row.price.amount)}</strong>{row.prices.length} sellers</A>}
      </div>
      <A className="bp-link" to={'#budget-'+n}>Read the guide →</A></div>
    </article>;
   })}
  </div>
 </section>;
}

export function BudgetGuide({origin,snapshotAt,children,...actions}){
 const [state,setState]=useState(initial);
 const [panel,setPanel]=useState('');
 useEffect(()=>{
  function read(){setState(budgetState(location.search));setPanel('');}
  read();
  window.addEventListener('popstate',read);
  return ()=>window.removeEventListener('popstate',read);
 },[]);
 function change(patch,replace=false){
  const next={...state,...patch};
  const url=location.pathname+budgetSearch(next);
  if(url!==location.pathname+location.search+location.hash){
   history[replace?'replaceState':'pushState'](history.state,'',url);
  }
  setState(next);
 }
 const {ranked}=shortlist(snapshotAt?buildQuotes(snapshotAt):activeOffers());
 const results=budgetRows(ranked,state);
 const {ordered,ceiling,floor,next,previous}=results;
 const preset=limits.includes(ceiling)&&!floor;
 const range=floor?(Number.isFinite(ceiling)?money(floor)+' to below '+money(ceiling):'From '+money(floor)):Number.isFinite(ceiling)?'Under '+money(ceiling):'Any price';
 const tags=[state.brand,state.store,...state.style,...state.feature.map(k=>features[k][0]),...state.size.map(k=>sizes[k]),state.width&&state.width+' in',state.coverage&&state.coverage+'+ sellers'].filter(Boolean);
 const filtered=tags.length||state.q;
 const reset=()=>change({...initial,min:state.min,max:state.max});
 const toggle=name=>setPanel(panel===name?'':name);
 return <div className="best-picks shell bg-page" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(budgetGraph(ordered,origin))}}/>
  <header className="bg-head">
   <nav className="best-breadcrumb" aria-label="Breadcrumb"><A to="/">Home</A> / <A to="/best/">Best picks</A> / <span aria-current="page">By budget</span></nav>
   <h1>Best Coffee Makers by Budget</h1>
   <p>Compare prices and plan your setup costs.</p>
   <div className="bp-limits" role="group" aria-label="Budget presets">
    {limits.map(n=><button type="button" key={n} aria-pressed={preset&&n===ceiling} onClick={()=>{change({max:String(n),min:''});setPanel('');}}>Under {money(n)}</button>)}
    <button type="button" aria-pressed={!state.max&&!floor} onClick={()=>{change({min:'',max:''});setPanel('');}}>Any price</button>
   </div>
   <div className="bg-controls">
    <label className="bg-search"><MagnifyingGlass size={19}/><input aria-label="Search brand or model" type="search" maxLength="100" placeholder="Brand, model" value={state.q} onChange={e=>change({q:e.target.value},true)}/></label>
    <Button kind="secondary" aria-controls="bg-panel" aria-expanded={panel==='filters'} onClick={()=>toggle('filters')}><Funnel size={17}/>Filters{tags.length?' ('+tags.length+')':''}</Button>
    <Button kind="secondary" aria-controls="bg-panel" aria-expanded={panel==='range'} onClick={()=>toggle('range')}><SlidersHorizontal size={17}/>Custom range</Button>
    <select aria-label="Sort coffee makers" value={state.sort} onChange={e=>change({sort:e.target.value})}>
     <option value="">Top picks</option>{Object.entries(sorts).map(([k,v])=><option value={k} key={k}>{v}</option>)}
    </select>
   </div>
   <div id="bg-panel" hidden={!panel}>
    {panel==='range'&&<Range key={state.min+'-'+state.max} state={state} change={patch=>{change(patch);setPanel('');}}/>}
    {panel==='filters'&&<Filters state={state} ranked={ranked} change={change}/>}
   </div>
   {!!filtered&&<div className="bg-active">{tags.join(' · ')} <button type="button" onClick={reset}>Clear filters</button></div>}
  </header>
  <section id="budget-results" className="bp-live">
   <div className="bp-heading">
    <h2 aria-live="polite">{range} <span>· {ordered.length} {ordered.length===1?'model':'models'}</span></h2>
    <nav><A to="#price-levels">Guide</A>{ordered.length>0&&<A to="#side-by-side">Compare</A>}{ordered.length>0&&<A to="#cost">Costs</A>}<A to="#faq">FAQ</A></nav>
   </div>
   {ordered.length>0?<><p className="bp-stats">{state.store?'Prices at '+state.store:'US prices'} · New · Before tax and shipping</p>
    <div className="bp-grid bp-three bg-cards">{ordered.map((row,index)=><React.Fragment key={row.item.id}>
     {index===3&&<h3>More within your budget</h3>}
     <Pick row={row} index={index} budget={ceiling} {...actions}/>
    </React.Fragment>)}</div>
   </>:<div className="bg-empty">
    <h3>{ranked.length?'No matching coffee makers':'No current models with three sellers'}</h3>
    {previous&&<p>Below your minimum · <A to={'/machines/'+previous.item.id+'/'}>{previous.item.name}</A> at {money(previous.price.price)}. <button type="button" onClick={()=>change({min:''})}>Remove minimum</button></p>}
    {next&&<p>Closest above your limit · <A to={'/machines/'+next.item.id+'/'}>{next.item.name}</A> at {money(next.price.price)}. <button type="button" onClick={()=>change({max:String((next.price.amount+1)/100)})}>Include this price</button></p>}
    {!!filtered&&<Button kind="secondary" onClick={reset}>Clear filters</Button>}
    {ranked.length>0&&<Button onClick={()=>change({...initial,max:''})}>Show all budgets</Button>}
    <A to="#price-levels" className="bp-link">Explore the buying guide →</A>
   </div>}
   <p className="bp-note">New machines in stock at last check, with three or more sellers. Unusually low offers are flagged and excluded from budget matching. <A to="/methodology/">Our method</A> · <A to={preset&&ceiling<=500?'/finder/?budget='+ceiling:'/finder/'}>Try the finder</A></p>
  </section>
  <BudgetBands ranked={ranked}/>
  {ordered.length>0&&<div className="bp-live">
   <BudgetUpgrades results={results}/>
   <BudgetComparison rows={ordered}/>
  </div>}
  {children}
 </div>;
}
