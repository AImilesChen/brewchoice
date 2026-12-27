import React,{useEffect,useState} from 'react';
import {ArrowRight,Heart,Plus,Check} from '@phosphor-icons/react';
import {activeOffers,findMachine} from './catalog.mjs';
import {buildQuotes} from './product-market.mjs';
import {dollars} from './pricing.mjs';
import {comparisonGuides,pairPath} from './compare.mjs';
import {limits,shortlist,budgetOrder,pickGraph} from './best-picks.mjs';
import {A,Button} from './ui.jsx';
import {collections} from './collections.mjs';
import './best-picks.css';

const jumps=[
 ['top-picks','Top picks'],['by-budget','By budget'],['brewing-style','By type'],
 ['by-use','By use'],['compare-picks','Compare'],['reviews','In depth'],['buying-guide','Buying guide'],['faq','FAQ']
];
const advice=[
 'For hot coffee, start with a press or a glass pour-over. Check the cost of a kettle and the right paper filters. For chilled drinks, look at a concentrate brewer.',
 'Decide whether the machine needs to heat the water. A manual brewer leaves room for a scale or a supply of beans. Check the size of your usual mug before buying a press.',
 'A programmable pot makes sense for shared breakfasts. For one travel mug, check the largest setting for grounds and the smaller limit for pods separately.',
 'A thermal pot suits people who pour at different times. For espresso, reserve some of this budget for grinding unless you already have a suitable grinder.',
 'Choose one upgrade you will use most days. A timer and recipe controls help with repeat batches. Automatic steaming helps when several people make milk drinks.',
 'Compare a machine with an integrated grinder against a compact brewer and a separate grinder. Include the space to fill the hopper and the cost of replacing either part.'
];
const types=[
 ['Drip','/best/drip-coffee-makers/',r=>r.item.type==='Drip'],
 ['Espresso','/best/espresso-machines/',r=>r.item.type==='Espresso'],
 ['Single serve','/best/single-serve-coffee-makers/',r=>r.item.type==='Single serve'],
 ['Cold brew','/best/cold-brew-makers/',r=>r.item.type==='Cold brew'],
 ['Pour-over','/best/pour-over-brewers/',r=>r.item.type==='Pour-over'],
 ['Bean to cup','/best/super-automatic-coffee-machines/',r=>r.item.type==='Super-automatic'],
 ['French press','/best/french-presses/',r=>r.item.type==='French press'],
 ['Built-in grinder','/machines/?grinder=yes',r=>r.item.grind==='Built-in grinder']
];
const routines=[
 ['Small kitchens','Measure the space above the lid as well as the width of the base. Leave room to lift the tank or slide out the basket.','/best/small-kitchens/','Check compact picks'],
 ['One person','Match the brewer to your weekday cup. A small press works for a short coffee. Check the grounds setting for a tall travel mug.','/best/single-serve-coffee-makers/','Find a single brewer'],
 ['Family breakfast','Add up everyone’s first pour in ounces, then allow for a refill. Look for a carafe you can lift and pour comfortably when full.','/best/sharing-a-pot/','Size a shared pot'],
 ['First coffee maker','Start with your usual drink, your budget and the cleaning you will actually do. Try the finder before deciding which features to pay for.','/finder/','Get a shortlist'],
 ['Shared office','A thermal pot can serve staggered breaks. For different roasts or decaf, compare the time and waste from making each cup separately.','/compare/ninja-pb051-vs-oxo-brew-8-cup/','Mug or batch?'],
 ['Daily lattes','Choose how much control you want over milk texture. Both compact Bambinos also need ground coffee and room for a pitcher.','/compare/breville-bambino-vs-breville-bambino-plus/','Compare milk wands'],
 ['Iced coffee','For a drink now, brew a stronger hot cup over ice. For several mornings, plan a batch of concentrate and allow time to steep.','/tools/cold-brew-calculator/','Plan a cold batch'],
 ['Coffee without pods','A reusable brewer lets you change beans and measure each dose. Compare the cost per mug with filters, unused coffee and cleaning included.','/tools/coffee-cost-calculator/','Estimate running costs']
];
const path=item=>'/machines/'+item.id+'/';
function Photo({item,eager=false}){
 return <img src={item.image} loading={eager?'eager':'lazy'} width="224" height="176" alt={item.name}/>;
}
function Price({row}){
 const {price,shared,flagged,low}=row;
 return <div className="bp-price">
  <strong>{dollars(price.amount)}</strong>
  <span>at {price.platform||price.store}{shared>1?' + '+(shared-1)+' more':''}</span>
  {flagged&&<span className="bp-alert">Verify lower offer · {dollars(low)}</span>}
 </div>;
}
export function Pick({row,index,selection,onCompare,saved,onSave,budget,externalReview=false}){
 const {item,profile,prices}=row;
 const selected=selection.includes(item.id),kept=saved.includes(item.id);
 const href=path(item);
 return <article className="bp-card">
  <div className="bp-label"><span>{profile.label}</span>
   <button type="button" aria-label={'Save '+item.name} aria-pressed={kept} onClick={()=>onSave(item.id)}>
    <Heart size={22} weight={kept?'fill':'regular'} aria-hidden="true"/>
   </button>
  </div>
  <A to={href}><Photo item={item} eager={index<4}/>
   <small>{item.type} · {item.model}</small><h3>{item.name}</h3>
  </A>
  <p>{profile.why}</p>
  <Price row={row}/>
  {Number.isFinite(budget)&&<span className="bg-left">{dollars(Math.round(budget*100)-row.price.amount)} below budget</span>}
  <div className="bp-cta">
   <Button to={href+'#stores'}>View {prices.length} prices <ArrowRight size={15}/></Button>
   <Button kind="secondary" aria-label={'Compare '+item.name} aria-pressed={selected} onClick={()=>onCompare(item.id)}>
     {selected?<Check size={16}/>:<Plus size={16}/>} Compare
   </Button>
  </div>
  <div className="bp-more"><A to={profile.review?(budget||externalReview?'/best/':'')+'#pick-'+item.id:href}>{profile.review?'Why this pick?':'See details'}</A><A to={href+'#history'}>Price history</A></div>
 </article>;
}
function Budget({ranked}){
 const [limit,setLimit]=useState(300);
 const [expanded,setExpanded]=useState(false);
 useEffect(()=>{
  function followLink(){
   const target=limits.find(n=>location.hash==='#budget-'+n);
   if(target){setLimit(target);setExpanded(false);}
  }
  followLink();
  window.addEventListener('hashchange',followLink);
  return ()=>window.removeEventListener('hashchange',followLink);
 },[]);
 const pool=budgetOrder(ranked,limit);
 const choices=expanded?pool:pool.slice(0,3);
 return <section id="by-budget" className="bp-part bp-budget">
  <div className="bp-heading"><h2>Best coffee makers by budget</h2><A to="/best/by-budget/">Budget guide →</A></div>
  <div className="bp-limits" role="group" aria-label="Maximum price">
   {limits.map(n=><button key={n} id={'budget-'+n} type="button" aria-pressed={n===limit} onClick={()=>{setLimit(n);setExpanded(false);}}>Under ${n}</button>)}
  </div>
  <p>{advice[limits.indexOf(limit)]}</p>
  <div className="bp-live" aria-live="polite" aria-atomic="true">
   {pool.length?<><h3>{expanded?'All qualifying picks':'Top choices'} under ${limit}</h3>
    <div className="bp-grid bp-three">{choices.map(r=><A className="bp-mini" key={r.item.id} to={path(r.item)+'#stores'}>
     <Photo item={r.item}/><div><small>{r.item.type}</small><b>{r.item.name}</b><Price row={r}/></div>
    </A>)}</div>
    {pool.length>3&&<Button kind="secondary" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
     {expanded?'Show top three':'See all '+pool.length+' under $'+limit}
    </Button>}</>:<p>No qualifying offers under ${limit}. {ranked.some(r=>r.price.amount<100000)?<button type="button" onClick={()=>setLimit(1000)}>Widen to $1,000</button>:<A to="#examples">Read the budget examples</A>}</p>}
  </div>
  <A className="bp-link" to={'/machines/?under='+limit}>Browse the catalog under ${limit} →</A>
 </section>;
}
function Matchups({ranked}){
 return <section id="compare-picks" className="bp-part">
  <div className="bp-heading"><h2>Which coffee maker is worth the extra cost?</h2><A to="/compare/">Compare your own →</A></div>
  <div className="bp-grid bp-two">{comparisonGuides.map(pair=>{
   const rows=pair.ids.map(id=>ranked.find(r=>r.item.id===id));
   const gap=rows.every(r=>r&&!r.flagged)?Math.abs(rows[0].price.amount-rows[1].price.amount):null;
   return <A className="bp-pair" to={pairPath(pair.ids)} key={pair.title}>
    <div className="bp-duo">{pair.ids.map((id,i)=><div key={id}><Photo item={findMachine(id)}/>
     <strong className="bp-live">{rows[i]?dollars(rows[i].price.amount):'See specs'}</strong></div>)}
     <span>vs{gap!==null&&<small className="bp-live">{gap?dollars(gap)+' apart':'Same price'}</small>}</span>
    </div>
    <h3>{pair.title} →</h3><p>{pair.verdict}</p>
   </A>;
  })}</div>
 </section>;
}

export function BestPicks({snapshotAt,origin,children,...actions}){
 const {rows,ranked,picks,count,stores}=shortlist(snapshotAt?buildQuotes(snapshotAt):activeOffers());
 return <div className="best-picks shell" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(pickGraph(picks,origin))}}/>
  <header className="bp-head">
   <nav className="best-breadcrumb" aria-label="Breadcrumb"><A to="/">Home</A> / <span aria-current="page">Best picks</span></nav>
   <h1>Best Coffee Makers for Your Home</h1>
   <p>Find a brewer that fits your morning, your kitchen and your budget. <A to="/finder/">Try the finder →</A></p>
   <nav aria-label="Browse recommendations">{jumps.map(([id,name])=><A key={id} to={'#'+id}>{name}</A>)}</nav>
  </header>
  <section id="top-picks" className="bp-part">
   <div className="bp-heading"><h2>Our top picks</h2><A to="/machines/">All coffee makers →</A></div>
   <div className="bp-live">
    {picks.length?<><p className="bp-stats">Selected from {rows.length} models · {count} offers across {stores} stores · US prices before tax and shipping</p>
     <div className="bp-grid">{picks.map((r,i)=><Pick key={r.item.id} row={r} index={i} {...actions}/>)}</div>
    </>:<p>No current picks meet our three-store minimum. <A to="#reviews">Read the model guides</A> or <A to="/machines/">browse specifications</A>.</p>}
   </div>
   <p className="bp-note">Based on published specs and store listings. <A to="#method">How we choose</A> · <A to="/deals/">Compare store prices</A></p>
  </section>
  <Budget ranked={ranked}/>
  <section className="bp-part" id="brewing-style">
   <h2>Choose by brewing style</h2>
   <div className="bp-grid bp-three">{types.map(([name,url,test])=>{
    const row=picks.find(test)||ranked.find(test);
    return <A to={url} key={name} className="bp-mini">
     {row&&<Photo item={row.item}/>}<div><h3>{name} →</h3>
     {row&&<div className="bp-live"><small>{row.item.name}</small><strong>{dollars(row.price.amount)}</strong></div>}</div>
    </A>;
   })}</div>
  </section>
  <section className="bp-part" id="by-use">
   <h2>What does your morning look like?</h2>
   <div className="bp-grid">{routines.map(([title,copy,url,action])=><article className="bp-routine" key={title}>
    <h3>{title}</h3><p>{copy}</p><A to={url}>{action} →</A>
   </article>)}</div>
  </section>
  <section className="bp-part" id="brands"><h2>Explore brands and brewing methods</h2>
   <nav className="bc-collection-links" aria-label="Brand and method guides">{Object.entries(collections).map(([href,g])=><A key={href} to={href}>{g.name} →</A>)}</nav>
  </section>
  <Matchups ranked={ranked}/>
  {children}
 </div>;
}
