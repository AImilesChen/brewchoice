import React,{useState} from 'react';
import {comparisonUrl} from './compare.mjs';
import {upgrades,estimateBudget} from './budget-shop.mjs';
import {dollars} from './pricing.mjs';
import {A,Button} from './ui.jsx';

const url=r=>'/machines/'+r.item.id+'/';
const ids=rows=>rows.map(r=>r.item.id);
const money=value=>'$'+value.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function Model({row}){
 return <A className="bg-product" to={url(row)+'#stores'}>
  <img loading="lazy" src={row.item.image} alt="" width="82" height="84"/>
  <span>{row.item.name}<strong>{dollars(row.price.amount)}</strong></span>
 </A>;
}
export function BudgetUpgrades({results}){
 const pairs=upgrades(results.ordered,results.scoped,results.ceiling);
 if(!pairs.length)return null;
 return <section id="upgrades" className="bp-part">
  <div className="bp-heading"><h2>Is it worth spending more?</h2><A to="#value">How to value an upgrade →</A></div>
  <div className="bp-grid bp-two">
   {pairs.map(({from,to,why,gap,over})=><article key={to.item.id} className="bp-pair">
    <div className="bg-delta"><strong>+{dollars(gap)}</strong> {over?'Outside your budget':'Within budget'}</div>
    <div className="bg-split"><Model row={from}/><Model row={to}/></div>
    <p>{why}</p><A className="bp-link" to={comparisonUrl(ids([from,to]))}>Compare the pair →</A>
   </article>)}
  </div>
 </section>;
}

const inputs=[['perDrink','Coffee, milk & filter per drink'],['grinder','Grinder to buy'],['extras','Other setup costs'],['upkeep','Yearly care']];
const starter={perDrink:'0.35',grinder:'0',extras:'0',upkeep:'0'};
const common={cups:'1',days:'7',years:'3'};
function Input({label,value,change,max}){
 return <label>{label}<input type="number" min={max?1:0} max={max||9999999} step={max?1:'0.01'} value={value} onChange={e=>change(e.target.value)}/></label>;
}
function Summary({cost,years}){
 if(!cost)return <p role="alert">Use positive whole cups and days, and enter a non-negative amount for each cost.</p>;
 return <dl>
  {[['Upfront',cost.upfront],['Monthly supplies & care',cost.monthly],['Annual supplies & care',cost.yearly],
   ['Three-year total',cost.threeYears],...(years==='3'?[]:[[years+'-year total',cost.total]]),['All-in per drink',cost.perCup]
  ].map(([name,n])=><div key={name}><dt>{name}</dt><dd>{money(n)}</dd></div>)}
 </dl>;
}
export function BudgetComparison({rows}){
 const [chosen,setChosen]=useState([]);
 const [usage,setUsage]=useState(common);
 const [settings,setSettings]=useState({});
 const a=rows.find(r=>r.item.id===chosen[0])||rows[0];
 const b=rows.find(r=>r!==a&&r.item.id===chosen[1])||
  rows.find(r=>r!==a&&r.item.type===a.item.type)||rows.find(r=>r!==a);
 const pair=b?[a,b]:[a];
 function choose(index,id){
  const next=ids(pair);
  next[index]=id;
  setChosen(next);
 }
 const costs=pair.map(r=>estimateBudget(r.price.price,{...usage,...(settings[r.item.id]||starter)}));
 const diff=costs.every(Boolean)&&b?Math.round((costs[0].total-costs[1].total)*100):null;
 return <>
  <section className="bp-part" id="side-by-side">
   <div className="bp-heading"><h2>{b?'Compare within your budget':'Your budget match'}</h2>
    {b&&<A to={comparisonUrl(ids(pair))}>Full comparison →</A>}
   </div>
   <div className="bg-table" role="table" aria-label="Coffee maker features and prices">
    <div className="bg-tr" role="row"><b role="columnheader">Model</b>{pair.map((r,index)=><div role="columnheader" key={r.item.id}>
     <select aria-label={'Choose model '+(index+1)} value={r.item.id} onChange={e=>choose(index,e.target.value)}>
      {rows.filter(o=>o!==pair[1-index]).map(o=><option key={o.item.id} value={o.item.id}>{o.item.name}</option>)}
     </select><Model row={r}/>
    </div>)}</div>
    {[
     ['Store',r=>r.price.store],['Sellers',r=>r.prices.length],['Brew style',r=>r.item.type],
     ['Capacity',r=>r.item.capacity||'Check specifications'],['Coffee',r=>r.item.grind],['Milk',r=>r.item.milk],
     ['Width',r=>r.item.width?Math.max(r.item.width,r.item.alternateFootprint?.width||0)+' in':'Check dimensions'],
     ['Best fit',r=>r.profile.why],['Running cost',(_,i)=>costs[i]?money(costs[i].yearly)+'/year':'Check inputs']
    ].map(([title,value])=><div className="bg-tr" role="row" key={title}><b role="rowheader">{title}</b>{pair.map((r,i)=><span role="cell" key={r.item.id}>{value(r,i)}</span>)}</div>)}
   </div>
   <p className="bp-note">Running costs use the inputs below. <A to="#cost">Adjust costs ↓</A></p>
  </section>
  <section id="cost" className="bp-part bg-cost">
   <div className="bp-heading"><h2>What will your coffee really cost?</h2>
    <button type="button" onClick={()=>{setSettings({});setUsage(common);}}>Reset estimates</button>
   </div>
   <p>Machine prices come from the comparison above. Replace the example costs in USD with your own. Use zero for gear you already own.</p>
   <div className="bg-use">
    <Input label="Drinks per day" max={100} value={usage.cups} change={cups=>setUsage({...usage,cups})}/>
    <Input label="Days per week" max={7} value={usage.days} change={days=>setUsage({...usage,days})}/>
    <label>Ownership<select value={usage.years} onChange={e=>setUsage({...usage,years:e.target.value})}>{[1,3,5].map(n=><option key={n} value={n}>{n} year{n>1?'s':''}</option>)}</select></label>
   </div>
   <div className="bg-split">{pair.map((r,index)=>{
    const id=r.item.id;
    const fields=settings[id]||starter;
    return <article key={id}>
     <h3>{r.item.name} · {dollars(r.price.amount)}</h3>
     <div className="bg-inputs">{inputs.map(([key,label])=><Input key={key} label={label} value={fields[key]} change={value=>setSettings({...settings,[id]:{...fields,[key]:value}})}/>)}</div>
     <Summary cost={costs[index]} years={usage.years}/>
    </article>;
   })}</div>
   {diff!==null&&<p className="bg-saving" role="status">{diff===0?'The estimated totals match.':pair[diff>0?1:0].item.name+' costs '+dollars(Math.abs(diff))+' less over '+usage.years+(usage.years==='1'?' year.':' years.')}</p>}
   <p className="bp-note">Annual use assumes 365 days scaled by your weekly schedule. Taxes, shipping and energy are excluded. <A to="/tools/coffee-cost-calculator/">Estimate your cost per cup →</A></p>
  </section>
 </>;
}
