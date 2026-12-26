import React,{useEffect,useState} from 'react';
import {recordedPrices} from './approved-quotes.mjs';
import {isPilotPreview} from './catalog.mjs';
import {dollars,priceSeries} from './pricing.mjs';

const dayLabel=day=>new Date(day+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export function useTimeline(item,active){
 const [data,setData]=useState(()=>({samples:recordedPrices(item.id),unavailable:[]}));
 const signature=active.map(x=>x.checkedAt).join();
 const anchor=React.useRef(false);
 useEffect(()=>{
  if(anchor.current||!signature||location.hash!=='#history')return;
  anchor.current=true;
  const target=document.getElementById('history');
  const top=target?.getBoundingClientRect().top;
  if(top>32&&top<innerHeight)target.scrollIntoView({block:'start',behavior:'instant'});
 },[signature]);
 useEffect(()=>{
  if(!isPilotPreview()){
    setData({samples:recordedPrices(item.id),unavailable:[]});
    return;
  }
  const controller=new AbortController();
  fetch('/__pilot/timeline.json?model='+encodeURIComponent(item.id),{signal:controller.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error();return r.json()})
   .then(result=>{if(!controller.signal.aborted)setData(result)})
   .catch(()=>{if(!controller.signal.aborted)setData({samples:[],unavailable:[],error:true})});
  return ()=>controller.abort();
 },[item.id,signature]);
 return data;
}

function Chart({points,low,high}){
 const [cursor,setCursor]=useState(null);
 const selected=points.find(p=>p.checked===cursor?.checked&&p.store===cursor?.store)??points.at(-1);
 const time=p=>Date.parse(p.day);
 const label=p=>dayLabel(p.day);
 const start=time(points[0]),end=time(points.at(-1));
 const x=p=>end===start?384:124+524*(time(p)-start)/(end-start);
 const y=p=>high===low?75:130-110*(p.cents-low)/(high-low);
 return <figure className="trend">
  <svg viewBox="0 0 660 150" role="img" aria-label={'Daily lows from '+dollars(low)+' to '+dollars(high)}>
    {(high===low?[low]:[low,high]).map(value=><text key={value} x="1" y={y({cents:value})+7} fill="currentColor" fontSize="22">{dollars(value)}</text>)}
    {[20,75,130].map(y=><path key={y} d={'M124 '+y+'h524'} stroke="#e2ded6" strokeDasharray="5 4"/>)}
    {points.map((p,i)=>{
      const prev=points[i-1];
      return <g key={p.checked+p.store} onMouseEnter={()=>setCursor(p)} onClick={()=>setCursor(p)}>
       {points.length>2&&prev&&Date.parse(p.day)-Date.parse(prev.day)===86400000&&
         <line x1={x(prev)} y1={y(prev)} x2={x(p)} y2={y(p)} stroke="currentColor" strokeWidth="3"/>}
       <circle cx={x(p)} cy={y(p)} r="16" fill="transparent"/>
       <circle cx={x(p)} cy={y(p)} r={selected===p?9:points.length>80?3:7} fill={selected===p?'#9c5128':'currentColor'}><title>{p.day+' · '+p.store+' · '+dollars(p.cents)}</title></circle>
      </g>;
    })}
  </svg>
  <figcaption><span>{label(points[0])}</span><span>{points.length} days observed</span><span>{label(points.at(-1))}</span></figcaption>
  <div className="point-detail"><time>{selected.day}</time> · {selected.store} · <b>{dollars(selected.cents)}</b></div>
 </figure>;
}

export function PriceHistory({data,offers,source,now,model}){
 const [range,setRange]=useState(30);
 const [store,setStore]=useState('');
 const samples=[...(source==='amazon'?[]:data.samples),...offers.filter(x=>x.platform==='Amazon'&&x.pilot)
   .map(x=>({store:x.store,checked:x.checkedAt,cents:Math.round(x.price*100)}))];
 const history=priceSeries(samples,{days:365,now}).points;
 if(!history.length)return <span id="history" hidden/>;
 const first=Date.parse(history[0].day);
 const age=Math.floor((now-first)/86400000);
 const periods=[30,...(age>=30?[90]:[]),...(age>=90?[365]:[])];
 const days=periods.includes(range)?range:30;
 const stores=[...new Set(samples.map(x=>x.store))].sort();
 const filter=stores.includes(store)?store:'';
 const {points,low,high}=priceSeries(samples,{days,store:filter,now});
 const current=offers.filter(x=>!filter||filter===x.store).sort((a,b)=>a.price-b.price)[0];
 const diff=current&&low!=null?Math.round(current.price*100)-low:null;
 return <section id="history" className="market-panel">
  <h2><span className="sr-only">{model} </span>Price history</h2>
  {history.length===1?<p>One day recorded. The chart starts with the next day of prices.</p>:<>
   <div className="market-head">
    {periods.length>1?<div className="periods" role="group" aria-label="History period">{periods.map(n=>
      <button type="button" key={n} aria-pressed={n===days} onClick={()=>setRange(n)}>{n===365?'1 year':n+' days'}</button>)}</div>:<small>Last 30 days</small>}
    <select aria-label="History store" value={filter} onChange={e=>setStore(e.target.value)}>
     <option value="">{source==='amazon'?'All Amazon sellers':source?'All retailers':'All stores'}</option>{stores.map(s=><option key={s}>{s}</option>)}
    </select>
   </div>
   {points.length>1?<><Chart points={points} low={low} high={high}/>
    <p className="small">Daily lows before tax and shipping. {diff===0?'The current price matches the period low.':diff>0?dollars(diff)+' above the period low.':''}</p>
    <details><summary>Daily observations ({points.length})</summary>
     <div className="day-log">{[...points].reverse().map(p=><div key={p.day}><time>{p.day}</time><span>{p.store}</span><b>{dollars(p.cents)}</b></div>)}</div>
    </details></>:<p>{points.length?points[0].day+' · '+dollars(low)+' at '+points[0].store:'No prices recorded for this selection.'}</p>}
  </>}
 </section>;
}
