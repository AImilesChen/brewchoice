import React, {useEffect, useState} from 'react';
import {merchantOptions} from './catalog.mjs';
import {comparisonPrice, ownershipCost, breakEvenDays} from './compare.mjs';
import {readDraft, saveDraft, storedOffer} from './price-notes.mjs';
import {journey} from './journey.mjs';
import {A} from './ui.jsx';

const presets = {Grounds:'0.30', Beans:'0.35', Pods:'0.65'};
const fields = [
  ['purchase','Machine price ($)'], ['supplies','Supplies per cup ($)'],
  ['accessories','Setup extras ($)'], ['annual','Annual upkeep ($)']
];
const money = value => '$'+value.toFixed(2);

function estimate(item, stores, price, draft, ready) {
  const own = ready && storedOffer(item,stores);
  const source = own ? 'Your entry at '+own.store+(own.includesShipping?' with shipping':' before shipping')
    : price.quote?.store;
  const format = item.pod ? 'Pods' : item.grind==='Built-in grinder' || item.type==='Espresso' ? 'Beans' : 'Grounds';
  const selected=draft?.format??format;
  return {
    source, purchase:own ? own.amount/100 : price.quote?.price,
    supplies:presets[format], ...draft,
    format:draft?.supplies!=null&&draft.supplies!==presets[selected]?'Custom':selected
  };
}

function CostChart({products,costs,years}) {
  const complete = costs.every(Boolean);
  const high = Math.max(...costs.map(cost=>cost?.total || 0));
  const low = complete ? Math.min(...costs.map(cost=>cost.total)) : null;
  const [base] = products;
  return <div className="cost-chart" aria-live="polite">
    {products.map((item,index)=>{
      const cost = costs[index];
      if(!cost)return <p key={item.id}>{item.name} · Check the machine price, cups and supply costs below.</p>;
      const days = breakEvenDays(costs[0],cost);
      const difference = low===null ? null : Math.round((cost.total-low)*100);
      return <article key={item.id}>
        <div className="cost-label"><strong>{item.name}</strong>
          <b>{money(cost.total)}</b>
        </div>
        <div className="cost-track" aria-hidden="true"><div style={{width:(high?cost.total/high*100:0)+'%'}}>
          <span style={{width:(cost.total?cost.upfront/cost.total*100:0)+'%'}}/>
        </div></div>
        <p>{money(cost.perCup)} per cup · Running costs {money(cost.yearly/365)}/day · {money(cost.yearly/12)}/month · {money(cost.yearly)}/year</p>
        {difference!==null && Math.round((high-low)*100)>0 && <strong>{difference===0?'Lowest estimated total':money(difference/100)+' above the lowest total'}</strong>}
        {index>0 && costs[0] && <p>{days
          ? 'Break-even with '+base.name+' in about '+days+' days'+(days>365*Number(years)?' (after this period)':'')+'.'
          : 'No crossover with '+base.name+' at these rates.'}</p>}
      </article>;
    })}
  </div>;
}

export function CostComparison({products,example=false,market}){
  const [years,setYears]=useState('3');
  const [cups,setCups]=useState('2');
  const [entries,setEntries]=useState({});
  const [ready,setReady]=useState(false);
  const [,refresh]=useState(0);
  const single=products.length===1;
  const ids=products.map(m=>m.id).join(',');
  useEffect(()=>{
    function load(){
      const routine=readDraft('routine');
      if(['1','3','5'].includes(routine.years))setYears(routine.years);
      if(typeof routine.cups==='string')setCups(routine.cups);
      setEntries(readDraft('costs'));
      setReady(true);
    }
    load();
    const refreshNotes=()=>refresh(n=>n+1);
    window.addEventListener('brewchoice:notes',refreshNotes);
    window.addEventListener('pageshow',load);
    return ()=>{
      window.removeEventListener('brewchoice:notes',refreshNotes);
      window.removeEventListener('pageshow',load);
    };
  },[]);
  function routine(nextCups,nextYears){
    setCups(nextCups);
    setYears(nextYears);
    saveDraft('routine',{years:nextYears,cups:nextCups});
  }
  function edit(id,patch){
    const next={...entries};
    if(!id){
      products.forEach(item=>delete next[item.id]);
      routine('2','3');
    }else{
      const draft={...next[id],...patch};
      for(const field of Object.keys(draft))if(draft[field]===undefined)delete draft[field];
      next[id]=draft;
    }
    setEntries(next);
    saveDraft('costs',next);
  }
  const estimates=products.map(item=>{
    const stores=merchantOptions(item.id);
    return estimate(item,stores,market?.[item.id]??comparisonPrice(stores),entries[item.id],ready);
  });
  const costs=estimates.map(data=>ownershipCost({...data,years,cups}));
  const hasCost=ready&&costs.some(Boolean)&&!example;
  useEffect(()=>{if(hasCost)journey('cost_result',{count:products.length})},[hasCost,ids]);
  useEffect(()=>{if(!single&&!example)journey('compare',{count:products.length})},[ids,example]);
  return <section id={single?undefined:'ownership'} className={single?'one-cost compare-page':'compare-section'}>
    <div className={single?'compare-panel':'shell compare-panel'}>
      <h2>{single?'What will it cost to own?':'Which coffee maker costs less to own?'}</h2>
      <div className="compare-calculator">
        <div className="compare-cost-common">
          <label>Cups per day<input type="number" min=".01" step=".01" value={cups} onChange={event=>routine(event.target.value,years)}/></label>
          <label>Ownership period<select value={years} onChange={event=>routine(cups,event.target.value)}>
            <option value="1">1 year</option><option value="3">3 years</option><option value="5">5 years</option>
          </select></label>
        </div>
        <p className="small">Illustrative supplies per drink, including filters where needed. Grounds $0.30, beans $0.35, pods $0.65. Adjust to your own recipe below.</p>
        <div className="cost-legend"><span>Machine &amp; setup</span><span>Supplies &amp; upkeep</span></div>
        <CostChart products={products} costs={costs} years={years}/>
        <details className="cost-options" open={single||estimates.some(row=>row.purchase==null)||undefined}>
          <summary>Adjust prices, coffee and upkeep</summary>
          <div className="compare-cost-grid">{products.map((item,index)=>{
            const data=estimates[index];
            return <article className="compare-cost-model" key={item.id}>
              <h3>{item.name}</h3>
              {data.source&&<p className="small">{entries[item.id]?.purchase!=null?
                <button type="button" className="text-link" onClick={()=>edit(item.id,{purchase:undefined})}>Use price from {data.source}</button>:data.source}</p>}
              <div className="compare-cost-fields">
                <label>Coffee per drink<select value={data.format} onChange={event=>{
                  const format=event.target.value;
                  edit(item.id,{format,supplies:presets[format]});
                }}>
                  {Object.entries(presets).filter(([key])=>key!=='Pods'||item.pod).map(([key,value])=>
                    <option value={key} key={key}>{key} · ${value}</option>)}
                  <option value="Custom" disabled>Custom</option>
                </select></label>
                {fields.map(([field,label])=><label key={field}>{label}
                  <input type="number" step=".01" min="0" value={data[field]??''}
                    onChange={event=>edit(item.id,{[field]:event.target.value,...(field==='supplies'?{format:'Custom'}:{})})}/>
                </label>)}
              </div>
              <A className="text-link" to={'/tools/coffee-cost-calculator/?model='+item.id}>Calculate supplies per cup →</A>
            </article>;
          })}</div>
        </details>
        <div className="compare-cost-foot">
          <p>Totals include the machine, extras and 365 days of supplies plus upkeep per year. Add a grinder under extras if needed. Tax and power excluded.</p>
          <button type="button" className="text-link" onClick={()=>edit(null)}>Reset cost inputs</button>
        </div>
      </div>
    </div>
  </section>;
}
