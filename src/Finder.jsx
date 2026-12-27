import React,{useState,useEffect,useRef} from 'react';
import {ArrowRight,ArrowLeft,CheckCircle,Heart,SlidersHorizontal,CaretDown,WarningCircle} from '@phosphor-icons/react';
import {A,Button,CompareToggle} from './ui.jsx';
import {activeOffers,budgetTiers} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {buildQuotes} from './product-market.mjs';
import {INCH_TO_CM,bodyRange} from './kitchen-fit.mjs';
import {journey} from './journey.mjs';
import {finderInventory,selectMachines,alternatives,initialProfile,changeDrink,drinks,drinkLabel,
 primary,isEspresso,axes,measure} from './finder-selection.mjs';
import './finder.css';

const steps=['Drink','Routine','Budget'];
const titles=['What do you drink most often?','How do you like to brew?','What’s your machine budget?'];
const sizeLabels={single:'One mug',double:'Two servings',pot:'A pot to share',both:'Mug and pot',flex:'Prefer both'};
const methodLabels={easy:'Prefer fewer steps',auto:'Automatic only',manual:'Manual only'};
const matchReason=(m,p)=>m.benefits[0]||(
 p.milk==='auto'?'Automatic milk texturing':p.milk==='wand'?'Steam wand for milk drinks':
 p.format==='pods'?'Accepts K-Cup pods':p.format==='built'?'Grinds whole beans':
 p.method==='auto'?'Automatic brewing':p.method==='manual'?'Hands-on brewing':
 p.size==='pot'?'Makes a batch to share':p.size==='both'?'Brews a mug or a pot':
 p.size==='single'?(isEspresso(primary(p))?'Makes a single shot':'Brews one mug'):
 p.size==='double'?(isEspresso(primary(p))?'Makes a double shot':'Makes two servings'):
 primary(p)==='latte'?'Espresso for milk drinks':primary(p)==='cold-brew'?'Cold brew at home':m.workflow
);
const money=n=>'$'+Number(n).toFixed(2);
const unit=p=>p.cm?'cm':'in';
const dimension=(n,p)=>measure(n,p.cm)+' '+unit(p);
const cap=p=>(p.inclusive?'Up to $':'Under $')+p.budget;
const label=s=>s[0].toUpperCase()+s.slice(1);
const count=(n,word)=>n+' '+word+(n===1?'':'s');

function Choices({title,name,items,value,change,photos=false}){
 return <fieldset className={'fq-options'+(photos?' fq-photos':'')}>
  <legend className={photos?'sr-only':undefined}>{title}</legend>
  <div>{items.map(([key,text,note])=><label key={key} className="fq-option">
   <input type="radio" name={name} aria-label={text} value={key} checked={(value||'')===key} onChange={()=>change(key)}/>
   {photos&&key!=='not-sure'&&<img src={'/assets/finder-'+key+'.webp'} alt="" decoding="async" width="512" height="512"/>}
   <span><strong>{text}</strong>{note&&<small>{note}</small>}</span>
  </label>)}</div>
 </fieldset>;
}

function Drink({p,set,update}){
 const tips=['Hot filter coffee','A concentrated shot','Espresso with milk','Steeped cold'];
 return <>
  <Choices title="Main drink" name="drink" photos value={p.drink} change={v=>set(changeDrink(p,v))}
   items={drinks.map((id,i)=>[id,drinkLabel(id),tips[i]])}/>
  {p.drink&&p.drink!=='not-sure'&&<details className="fq-second" open={!!p.second||undefined}>
   <summary>{p.second?'Also enjoy '+drinkLabel(p.second):'+ Add a second drink'}</summary>
   <label>Second drink (optional)
    <select value={p.second||''} onChange={e=>update('second',e.target.value)}>
     <option value="">No second drink</option>
     {drinks.slice(0,4).filter(d=>d!==p.drink).map(d=><option key={d} value={d}>{drinkLabel(d)}</option>)}
    </select>
   </label><p>This preference can move a match up the list.</p>
  </details>}
 </>;
}

function Routine({p,set,update}){
 const drink=primary(p),espresso=isEspresso(drink),cold=drink==='cold-brew';
 const choose=(name,title,items)=><Choices key={name} name={name} title={title}
  items={[...items,['','No preference']]} value={p[name]} change={v=>update(name,v)}/>;
 return <div className="fq-fields">
  {p.drink==='not-sure'&&<Choices title="Which sounds best?" name="explore" value={p.explore}
    change={v=>set({...p,explore:v,size:'',format:'',milk:'',method:''})}
    items={[['brewed','Hot coffee'],['latte','A milky coffee'],['cold-brew','Cold brew'],['','Show different styles']]}/>}
  {drink&&choose('size',espresso?'How many shots at a time?':cold?'How much do you brew ahead?':'How much do you brew at once?',
   espresso?[['single','Single shot'],['double','Double shot']]:cold?[['pot','A batch to share']]:
   [['single','One mug'],['double','Two servings'],['pot','A pot to share'],['both','Must do both','A single mug and a pot'],['flex','Prefer both']])}
  {choose('method',espresso?'How much help do you want?':'How involved do you want to be?',
   espresso?[['easy','Prefer fewer steps'],['manual','Hands-on control','Manual workflow only'],['auto','Bean-to-cup only','Fully automatic']]:
    [['auto','Automatic only','Let the brewer handle it'],['manual','Manual only','I’ll do the brewing'],['easy','Prefer fewer steps']])}
  {drink==='latte'&&<Milk p={p} update={update}/>}
  {cold&&<p>Cold brew steeps for hours. Select automatic only if you want an automated brew cycle.</p>}
 </div>;
}
function Milk({p,update}){
 return <Choices name="milk" title="Milk preparation" value={p.milk} change={v=>update('milk',v)}
  items={[['auto','Automatic milk'],['wand','Manual steam wand'],['separate','I have a frother'],['','No preference']]}/>;
}
function Advanced({p,update}){
 const espresso=isEspresso(primary(p));
 return <details className="fq-more" open={p.measure||undefined}>
  <summary><SlidersHorizontal size={20}/> Space, equipment & preferences <CaretDown size={17}/></summary>
  <div className="fq-fields">
   <div className="fq-between"><strong>Available counter space</strong>
    <select aria-label="Measurement units" value={unit(p)} onChange={e=>update('cm',e.target.value==='cm')}>
     <option value="in">Inches</option><option value="cm">Centimeters</option>
    </select></div>
   <div className="fq-measures">{axes.map(k=><label key={k}>Max {k} ({unit(p)})
    <input type="number" step="any" inputMode="decimal" min="0.00001" placeholder="Optional"
     value={p[k]?(p[k].cm===!!p.cm?p[k].raw:measure(p[k].inches,p.cm)):''}
     onChange={e=>update(k,e.target.value?{raw:e.target.value,cm:!!p.cm,inches:+e.target.value/(p.cm?INCH_TO_CM:1)}:null)}/>
   </label>)}</div>
   <p>Enter only what you’ve measured. Leave room for the lid and water tank. <A to="/tools/kitchen-fit/">Check clearance →</A></p>
   <Choices title={espresso?'Grinder setup':'Coffee format'} name="format" value={p.format} change={v=>update('format',v)}
    items={[['built','Built-in grinder required'],...(espresso?[['separate','I have a grinder']]:[['grounds','Ground coffee'],['pods','K-Cup pods']]),['','No preference']]}/>
   {primary(p)==='espresso'&&<Milk p={p} update={update}/>}
   {['preferGrinder','compact','clean'].map((key,i)=><label key={key} className="fq-check">
    <input type="checkbox" checked={!!p[key]} onChange={e=>update(key,e.target.checked)}/>
    {['Prefer a built-in grinder','Prefer a narrow body (8 inches or less)','Prefer less daily cleanup'][i]}</label>)}
   <p>Preferences affect ranking only. <A to="/tools/coffee-cost-calculator/">Compare ongoing coffee costs →</A></p>
  </div>
 </details>;
}
function Budget({p,set,update}){
 return <>
  <div className="fq-tiers" role="group" aria-label="Budget presets">
   {[...budgetTiers,''].map(v=><Button key={v} kind="secondary" aria-pressed={!p.inclusive&&String(v)===(p.budget||'')}
    onClick={()=>set({...p,budget:String(v),inclusive:false})}>{v?'Under $'+v:'No limit'}</Button>)}
  </div>
  <label className="fq-amount">Custom maximum, inclusive (USD)
   <input type="number" min="0.01" max="100000000" step="0.01" inputMode="decimal" placeholder="Up to $"
    value={p.inclusive?p.budget:''} onChange={e=>set({...p,budget:e.target.value,inclusive:!!e.target.value})}/>
  </label>
  <p className="fq-note">US machine prices before tax, shipping and accessories. Unusually low offers don’t qualify on their own.</p>
  <Advanced p={p} update={update}/>
 </>;
}

function Feedback({inventory,rows,p}){
 if(!inventory.length)return <p className="fq-live" role="status">No current prices. Check back after the next update.</p>;
 const examples=rows.slice(0,3);
 const fix=!rows.length&&alternatives(inventory,p)[0];
 const field={format:'coffee format',size:'serving size',milk:'milk preparation',method:'brew method'};
 return <div className="fq-live">
  {examples.length>0&&<div aria-hidden="true">{examples.map(m=><img key={m.id} src={m.image} alt="" width="48" height="48"/>)}</div>}
  <span role="status" aria-atomic="true">{rows.length?<>
   <strong>{count(rows.length,'model')} {p.drink?'matched':'available'}</strong> · From {money(Math.min(...rows.map(m=>m.verifiedPrice)))}
  </>:'No exact matches. '+(fix?'Review your '+(field[fix.key]||fix.key)+'.':'Try another combination.')}</span>
 </div>;
}


function Suggestions({inventory,p,edit}){
 const options=alternatives(inventory,p);
 const fields={format:'coffee format',milk:'milk preparation',method:'brewing method',size:'serving size',budget:'budget'};
 return <div className="fq-suggest">
  {!options.length&&<p>More than one requirement may be limiting the selection. Review your drink and routine or <A to="/machines/">browse coffee makers</A>.</p>}
  {options.map(({key,count:n,item,limit,extra})=><div key={key}>
   <p>{axes.includes(key)?extra>0?<>{item.name} needs <b>{dimension(limit,p)} of {key}</b>, {dimension(extra,p)} more than you entered. Check your space before changing this limit.</>:
    <>We can’t confirm the {key} of {item.name} for your space.</>:
    key==='budget'?<>The least expensive match outside your budget is <b>{item.name} at {money(item.verifiedPrice)}</b>.</>:
    <>Without the {fields[key]} requirement, {count(n,'model')} would qualify, including {item.name}.</>}</p>
   <Button kind="compact" onClick={()=>edit(['method','size'].includes(key)||key==='milk'&&primary(p)==='latte'?1:2,axes.includes(key)||['milk','format'].includes(key))}>
    Review {fields[key]||key} <ArrowRight size={15}/></Button>
  </div>)}
 </div>;
}

function spanSize(m,p){
 const range=bodyRange(m,'width');
 return range?dimension(range.max,p)+' wide':'';
}
function ResultCard({m,tag,p,selection,onCompare,saved,onSave}){
 const path=machinePath(m.id);
 const facts=[spanSize(m,p),m.milk!=='No milk system'&&m.milk,m.grind].filter(Boolean);
 const specific=[matchReason(m,p),...m.benefits.slice(1)];
 return <article className="fq-card">
  <A className="fq-image" to={path} aria-label={'Details for '+m.name}><img src={m.image} alt={m.name}/></A>
  <div className="fq-name"><span>{tag}</span><h3><A to={path}>{m.name}</A></h3><p>{m.model} · {m.type}</p></div>
  <div className="fq-buy">
   <div><strong>{money(m.verifiedPrice)}</strong><p>at {m.quote.store}</p></div>
   <Button to={path+'#stores'} onClick={()=>journey('finder_prices',{id:m.id})}>View {count(m.storeCount,'price')} <ArrowRight size={17}/></Button>
  </div>
  <div className="fq-why">
   <p>{m.detail}</p>
   <ul>{[...new Set([...specific,...facts])].slice(0,4).map(s=><li key={s}><CheckCircle size={17} aria-hidden="true"/>{s}</li>)}</ul>
   <p><b>Consider</b> {m.tradeoff}</p>
   {m.flagged&&<p className="fq-alert">A lower offer of {money(m.flagged.price)} needs a price check.</p>}
  </div>
  <div className="fq-actions">
   <button type="button" aria-pressed={saved.includes(m.id)} aria-label={'Save '+m.name} onClick={()=>onSave(m.id)}>
    <Heart size={17} weight={saved.includes(m.id)?'fill':'regular'}/>{saved.includes(m.id)?'Saved':'Save'}</button>
   <CompareToggle item={m} selected={selection.includes(m.id)} onCompare={onCompare}/>
   <A to={path+'#history'}>Price history →</A>
  </div>
 </article>;
}
function Differences({items,p}){
 const rows=[
  ['Price used',m=>money(m.verifiedPrice)],['Store',m=>m.quote.store],['Listed prices',m=>m.storeCount],
  ['Why it fits',m=>matchReason(m,p)],
  ['Type',m=>m.type],['Coffee setup',m=>m.grind],['Milk',m=>m.milk],
  ['Body width',m=>spanSize(m,p)||'Not listed'],['Capacity',m=>m.capacity||'Not listed'],
  ['Care',m=>m.care||'See manufacturer instructions'],['Trade-off',m=>m.tradeoff]
 ];
 return <section className="fq-diffs"><h2>Compare your top choices</h2>
  <div tabIndex={0} role="region" aria-label="Coffee maker comparison">
   <table><thead><tr><th scope="col">Feature</th>{items.map(m=><th key={m.id} scope="col">
    <A to={machinePath(m.id)}><img loading="lazy" src={m.image} alt=""/>{m.name}</A>
   </th>)}</tr></thead><tbody>
    {rows.map(([key,value])=><tr key={key}><th scope="row">{key}</th>{items.map(m=><td key={m.id}>
     {key==='Price used'?<A to={machinePath(m.id)+'#stores'}>{value(m)} →</A>:value(m)}
    </td>)}</tr>)}
   </tbody></table>
  </div>
 </section>;
}

function Results({inventory,p,rows,warnings,exploring,edit,reset,sort,setSort,...props}){
 const espresso=isEspresso(primary(p));
 const summary=[drinkLabel(primary(p))||'Explore styles',p.second&&drinkLabel(p.second),
  espresso&&p.size?(p.size==='single'?'Single shot':'Double shot'):sizeLabels[p.size],methodLabels[p.method],
  p.budget?cap(p):'Any budget',...axes.filter(k=>p[k]).map(k=>label(k)+' ≤ '+dimension(p[k].inches,p)),
  ({built:'Built-in grinder',pods:'K-Cup',grounds:'Ground coffee',separate:'Own grinder'})[p.format],
  ({auto:'Auto milk',wand:'Steam wand',separate:'Own frother'})[p.milk]].filter(Boolean);
 const top=rows.slice(0,3);
 function tag(m,i){
  if(exploring)return 'Explore · '+m.type;
  if(!i){
   if(sort==='lowest')return 'Lowest qualifying price';
   if(sort==='stores')return 'Most store prices';
   return m.score>0&&m.score>rows[1]?.score?'Best match':rows.length===1?'Your match':'Top pick';
  }
  if(m.verifiedPrice<rows[0].verifiedPrice&&m.verifiedPrice===Math.min(...rows.map(x=>x.verifiedPrice)))return 'Lower price';
  return 'Alternative';
 }
 const card=(m,i)=><ResultCard key={m.id} m={m} tag={tag(m,i)} p={p} {...props}/>;
 return <div className="fq-results">
  <div className="fq-between"><h1 tabIndex={-1}>{!inventory.length?'Prices unavailable':!rows.length?'No exact matches':exploring?'Explore coffee makers':'Your coffee maker matches'}</h1>
    <button onClick={reset}>Start over</button></div>
  <div className="fq-between fq-summary"><p>{summary.join(' · ')}</p>
   <details><summary><SlidersHorizontal size={16}/> Edit answers</summary>
    <div>{[...steps,'Space & equipment'].map((name,i)=><button key={name} onClick={()=>edit(Math.min(i,2),i===3)}>{name}</button>)}</div>
   </details>
  </div>
  {!inventory.length?<p>We don’t have enough current US offers. <A to="/machines/">Browse machine specifications →</A></p>:
   !rows.length?<Suggestions inventory={inventory} p={p} edit={edit}/>:<>
    <div className="fq-between fq-sort">
     <p role="status">{count(rows.length,'model')} · US prices before tax & shipping</p>
     {rows.length>1&&<select aria-label="Rank by" value={sort} onChange={e=>setSort(e.target.value)}>
      <option value="fit">{exploring?'Explore styles':'Best fit'}</option>
      <option value="lowest">Lowest price</option><option value="stores">Most stores</option>
     </select>}
    </div>
    <div className="fq-top">{card(top[0],0)}</div>
    {top.length>1&&<div className="fq-pair">{top.slice(1).map((m,i)=>card(m,i+1))}</div>}
   </>}
  {warnings.map(m=><div className="fq-alert" key={m.id}><WarningCircle size={21}/><p>
   <b>{m.name} · Check price</b> The {money(m.flagged.price)} offer from {m.flagged.store} is unusually low.
   The next qualifying price is {money(m.verifiedPrice)}, outside your budget. <A to={machinePath(m.id)+'#stores'}>Check offers →</A></p></div>)}
  {rows.length>3&&<details className="fq-more"><summary>See {rows.length-3} more models <CaretDown size={18}/></summary>
   <div className="fq-pair">{rows.slice(3).map((m,i)=>card(m,i+3))}</div></details>}
  {top.length>1&&<Differences items={top} p={p}/>}
  <div className="fq-links"><A to="/machines/">All coffee makers →</A><A to="/deals/">Compare store prices →</A>
   <A to="/tools/coffee-cost-calculator/">Calculate cost per cup →</A></div>
 </div>;
}


export function Finder({snapshotAt,children,...props}){
 const [p,set]=useState({});
 const [step,move]=useState(0);
 const [previous,remember]=useState(null);
 const [sort,setSort]=useState('fit');
 const [error,showError]=useState(false);
 const panel=useRef(null),moving=useRef(false);
 const inventory=finderInventory(snapshotAt?buildQuotes(snapshotAt):activeOffers());
 const result=selectMachines(inventory,p,sort);
 useEffect(()=>{
  const saved=history.state?.finderV2;
  if(saved&&drinks.includes(saved.profile?.drink)){
   set(saved.profile);setSort(saved.sort);move(3);
  }else set(initialProfile(location.search));
 },[]);
 useEffect(()=>{
  if(step===3)history.replaceState({...history.state,finderV2:{profile:p,sort}},'');
  if(moving.current){
   moving.current=false;
   panel.current.querySelector(step===3?'h1':'#fq-step')?.focus({preventScroll:true});
   panel.current.scrollIntoView({behavior:'instant',block:'start'});
  }
 },[step,p,sort]);
 function go(n){moving.current=true;showError(false);move(n)}
 function update(key,value){set({...p,[key]:value})}
 function edit(n,advanced=false){remember(p);set({...p,measure:advanced});go(n)}
 function reset(){
  history.replaceState({...history.state,finderV2:null},'','/finder/');
  remember(null);set({});setSort('fit');go(0);
 }
 function submit(e){
  e.preventDefault();
  if(!step&&!p.drink){
   showError(true);panel.current.querySelector('input[name="drink"]').focus();return;
  }
  if(!previous&&!step)journey('finder_start');
  if(!previous&&step===2)journey('finder_complete');
  go(previous?3:step+1);remember(null);
 }
 return <div className="fq" data-snapshot={snapshotAt||undefined}>
  <div ref={panel} className="fq-shell">
  {step===3?<Results {...props} {...result} p={p} inventory={inventory} sort={sort} setSort={setSort} edit={edit} reset={reset}/>:<>
   <header className="fq-head">
    <p><A to="/">Home</A> / Coffee Maker Finder</p>
    <h1 tabIndex={-1}>Find the Best Coffee Maker for Your Routine</h1>
    <p>Answer three quick questions. See what fits and compare US store prices.</p>
   </header>
   <form className="fq-quiz" onSubmit={submit} aria-labelledby="fq-step" key={step}>
    <ol>{steps.map((name,i)=><li key={name} aria-current={i===step?'step':undefined} className={i<=step?'on':''}>
     <span>{i+1}</span>{name}</li>)}</ol>
    <h2 id="fq-step" tabIndex={-1}>{titles[step]}</h2>
    {step===0?<Drink p={p} set={value=>{set(value);showError(false)}} update={update}/>:
     step===1?<Routine p={p} set={set} update={update}/>:<Budget p={p} set={set} update={update}/>}
    {error&&<p role="alert">Select a drink or choose “Not sure yet”.</p>}
    <div className="fq-bottom">
     <Feedback inventory={inventory} rows={result.rows} p={p}/>
     <div className="fq-nav">
      {previous?<Button kind="secondary" onClick={()=>{set(previous);remember(null);go(3)}}>Cancel</Button>:
       step>0&&<Button kind="secondary" onClick={()=>go(step-1)}><ArrowLeft size={16}/> Back</Button>}
      <button className="button primary" type="submit">{previous?'Update matches':step===2?'Show my matches':'Next'} <ArrowRight size={18}/></button>
     </div>
    </div>
    {step===2&&inventory.length>0&&!result.rows.length&&<p className="fq-note">Show matches to review specific limits and prices.</p>}
    <noscript>Enable JavaScript for personalized matches or <a href="/machines/">browse all models</a>.</noscript>
   </form>
  </>}
  </div>
  {step===0&&!previous&&children}
 </div>;
}
