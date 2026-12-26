import React,{useEffect,useState} from 'react';
import {recordedPrices} from './approved-quotes.mjs';
import {isPilotPreview} from './catalog.mjs';
import {dollars,priceSeries} from './pricing.mjs';

const dayLabel=day=>new Date(day+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export function useTimeline(item,active){
 const [data,setData]=useState({samples:[],unavailable:[]});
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

function Chart({points,low,high,hourly}){
 const [cursor,setCursor]=useState(null);
 const selected=points.find(p=>p.checked===cursor?.checked&&p.store===cursor?.store)??points.at(-1);
 const time=p=>Date.parse(hourly?p.checked:p.day);
 const label=p=>hourly?p.checked.slice(11,16):dayLabel(p.day);
 const start=time(points[0]),end=time(points.at(-1));
 const x=p=>end===start?384:124+524*(time(p)-start)/(end-start);
 const y=p=>high===low?75:130-110*(p.cents-low)/(high-low);
 return <figure className="trend">
  <svg viewBox="0 0 660 150" role="img" aria-label={(hourly?'Individual offers from ':'Daily lows from ')+dollars(low)+' to '+dollars(high)}>
    {(high===low?[low]:[low,high]).map(value=><text key={value} x="1" y={y({cents:value})+7} fill="currentColor" fontSize="22">{dollars(value)}</text>)}
    {[20,75,130].map(y=><path key={y} d={'M124 '+y+'h524'} stroke="#e2ded6" strokeDasharray="5 4"/>)}
    {points.map((p,i)=>{
      const prev=points[i-1];
      return <g key={p.checked+p.store} onMouseEnter={()=>setCursor(p)} onClick={()=>setCursor(p)}>
       {!hourly&&prev&&Date.parse(p.day)-Date.parse(prev.day)===86400000&&
         <line x1={x(prev)} y1={y(prev)} x2={x(p)} y2={y(p)} stroke="currentColor" strokeWidth="3"/>}
       <circle cx={x(p)} cy={y(p)} r="16" fill="transparent"/>
       <circle cx={x(p)} cy={y(p)} r={selected===p?9:points.length>80?3:7} fill={selected===p?'#9c5128':'currentColor'}><title>{p.day+' · '+p.store+' · '+dollars(p.cents)}</title></circle>
      </g>;
    })}
  </svg>
  <figcaption><span>{label(points[0])}</span><span>{points.length} {hourly?'observations':'days observed'}</span><span>{label(points.at(-1))}</span></figcaption>
  <div className="point-detail"><time>{selected.checked.slice(0,16).replace('T',' ')} UTC</time> · {selected.store} · <b>{dollars(selected.cents)}</b></div>
 </figure>;
}

export function PriceHistory({data,offers,source}){
 const [days,setDays]=useState(30);
 const hourly=days===1;
 const [store,setStore]=useState('');
 const history=source==='amazon'?[]:data.samples;
 const samples=[...history,...offers.filter(x=>x.platform==='Amazon'&&x.pilot)
   .map(x=>({store:x.store,checked:x.checkedAt,cents:Math.round(x.price*100)}))];
 const stores=[...new Set([...samples,...offers].map(x=>x.store))].sort();
 const filter=stores.includes(store)?store:'';
 const {points,low,high}=priceSeries(samples,{days,store:filter});
 const now=offers.filter(x=>!filter||filter===x.store).sort((a,b)=>a.price-b.price)[0];
 const diff=now&&low!=null?Math.round(now.price*100)-low:null;
 return <section id="history" className="market-panel">
  <div className="market-head"><h2>Price history</h2>
   <div className="periods" role="group" aria-label="History period">{[1,30,90,365].map(n=>
    <button type="button" key={n} aria-pressed={n===days} onClick={()=>setDays(n)}>{n===1?'24h':n===365?'1 year':n+' days'}</button>)}</div>
  </div>
  <div className="market-head"><p className="small">{hourly?'Individual store prices':'Daily low'} · USD · UTC · before tax and shipping</p>
   <select aria-label="History store" value={filter} onChange={e=>setStore(e.target.value)}>
    <option value="">{source==='amazon'?'All Amazon sellers':source?'All retailers':'All tracked stores'}</option>{stores.map(s=><option key={s}>{s}</option>)}
   </select>
  </div>
  {points.length?<><dl className="price-stats">
    <div><dt>Current low</dt><dd>{now?'$'+now.price.toFixed(2):'—'}</dd>{now&&<dd className="history-source">{now.store}</dd>}</div>
    <div><dt>{hourly?'Lowest price':'Lowest daily price'}</dt><dd>{dollars(low)}</dd></div>
    <div><dt>{hourly?'Highest price':'Highest daily low'}</dt><dd>{dollars(high)}</dd></div>
  </dl>
  {points.length>1?<><Chart points={points} low={low} high={high} hourly={hourly}/>
   <p className="small">{diff===0?'The current price matches the lowest observed in this period.':diff>0?dollars(diff)+' above the lowest price observed in this period.':''} {hourly?'Each dot is a store check, including repeat prices.':'Gaps indicate days without a recorded price.'}</p></>:
    <p className="first-sample">{hourly?'One price recorded in the last 24 hours. Choose a longer period to see earlier checks.':'One day recorded so far. The chart will appear when another day has a price.'}</p>}
  <details open={points.length===1}><summary>{hourly?'Store checks':'Daily observations'} ({points.length})</summary>
    <div className="day-log">{[...points].reverse().map(p=><div key={p.checked+p.store}><time title={p.checked}>{hourly?p.checked.slice(11,19):p.day}</time><span>{p.store}</span><b>{dollars(p.cents)}</b></div>)}</div>
  </details></>:<p className="first-sample">{data.error?'History is temporarily unavailable.':'No prices recorded for this selection yet.'}</p>}
 </section>;
}
