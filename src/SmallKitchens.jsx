import React, {useRef, useState} from 'react';
import {ArrowDown, ArrowRight, ArrowUpRight} from '@phosphor-icons/react';
import {BuyingLink, BuyingModelPhoto, CardOffer, CompareToggle, Comparison} from './BuyingCategory.jsx';
import {A, Button} from './ui.jsx';
import {compactKitchenOrder, findMachine, merchantOptions} from './catalog.mjs';
import {guidePath, machinePath} from './cards.jsx';
import {pairPath} from './compare.mjs';
import {catalogClearance, counterFitLink, fitDimensions, formatDimension, INCH_TO_CM, positiveMeasurement} from './kitchen-fit.mjs';
import './small-kitchens.css';

const reviewPhotos = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/small-kitchens-v1/photos/*.webp',{eager:true,query:'?inline',import:'default'})
  : {};
const reviewPhotoNames = {
  'keurig-k-slim':'k-slim','oxo-brew-8-cup':'oxo-8','breville-bambino-plus':'bambino-plus',
  'fellow-aiden':'fellow','cuisinart-dcc-3200nas':'cuisinart-14','cuisinart-dcc-3400nas':'cuisinart',
};
const reviewPhoto = import.meta.env.DEV
  ? name=>reviewPhotos['../docs/ui/previews/small-kitchens-v1/photos/'+name+'.webp']
  : ()=>undefined;
const photo = id=>reviewPhoto(reviewPhotoNames[id]);
const models = compactKitchenOrder.map(findMachine).filter(Boolean);
const illustrations = {
  'keurig-k-slim':'single.webp','oxo-brew-8-cup':'budget-thermal-drip.webp',
  'breville-bambino-plus':'budget-compact-espresso.webp','cuisinart-dcc-3200nas':'budget-basic-drip.webp',
  'fellow-aiden':'budget-thermal-drip.webp','cuisinart-dcc-3400nas':'budget-thermal-drip.webp',
};
const illustration = item=>'/assets/'+illustrations[item.id];
const modelNotes = {
  'keurig-k-slim':'Raise the handle and lift out the rear water tank.',
  'oxo-brew-8-cup':'Leave room to open the lid and slide the carafe forward.',
  'breville-bambino-plus':'Leave room to lift the rear tank and turn the portafilter.',
  'fellow-aiden':'The product page and manual list different footprints. Confirm the dimensions of your exact model.',
  'cuisinart-dcc-3200nas':'Check clearance above the lid and in front of the glass carafe.',
  'cuisinart-dcc-3400nas':'Check clearance above the lid and in front of the thermal carafe.',
};
const picks = [
  ['keurig-k-slim','For a narrow counter','A slim K-Cup brewer for one mug at a time.'],
  ['oxo-brew-8-cup','For a shallow counter','Make a mug or a pot of filter coffee from a 10.5 in deep brewer.'],
  ['breville-bambino-plus','For espresso on a small counter','A compact portafilter machine with automatic milk steaming.'],
].map(([id,label,reason])=>({item:findMachine(id),label,reason,shortName:findMachine(id).name}));
const comparison = {
  title:'Compare Size and Clearance',intro:'See what fits on the counter and what needs room as you brew.',
  illustration,swipe:'Scroll across the table to see all three machines.',
  rows:[
    ...fitDimensions.map(([axis,label])=>[axis==='height'?'Body height':label,item=>item[axis]+' in']),
    ['Operating height',item=>item.openHeight?item.openHeight+' in with handle open':
      item.type==='Espresso'?'Tank removal clearance unverified':'Open-lid height unverified'],
    ['What needs room',item=>modelNotes[item.id]],
    ['What it brews',item=>item.capacity],
  ],
  verdictLabel:'Narrow counter or shallow counter?',
  verdict:'The K-Slim saves width. The OXO needs less depth.',
  action:['Compare K-Slim vs. OXO',pairPath(['keurig-k-slim','oxo-brew-8-cup'])],
};
const axisOptions = {
  width:['Counter width',[6,8,9,10,12,14,16,18]],
  depth:['Counter depth',[8,10,12,14,16,18,20,24]],
  height:['Cabinet height',[12,14,16,17,18,20,22,24]],
};
const example = {width:8,depth:12,height:16};
const number = new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const measurement = (inches,unit='in')=>number.format(inches*(unit==='cm'?INCH_TO_CM:1));

function Measurements({unit,setUnit,onSubmit,form}){
  const [fields,setFields] = useState({});
  const [error,setError] = useState('');
  const factor = unit==='cm'?INCH_TO_CM:1;
  function convertUnit(next){
    if(next===unit)return;
    const nextFactor = next==='cm'?INCH_TO_CM:1;
    setFields(current=>Object.fromEntries(Object.entries(current).map(([axis,field])=>[axis,
      field.choice==='custom'&&field.inches!==null?{...field,raw:formatDimension(field.inches*nextFactor)}:field])));
    setUnit(next);
  }
  function submit(event){
    event.preventDefault();
    const missing = fitDimensions.find(([axis])=>positiveMeasurement(fields[axis]?.inches)===null);
    if(missing){
      const [axis] = missing;
      setError('Choose or enter a positive '+axisOptions[axis][0].toLowerCase()+'.');
      const id = (fields[axis]?.choice==='custom'?'custom-':'counter-')+axis;
      form.current.elements.namedItem(id)?.focus();
      return;
    }
    setError('');
    onSubmit(Object.fromEntries(fitDimensions.map(([axis])=>[axis,fields[axis].inches])));
  }
  function useExample(){
    setFields(Object.fromEntries(fitDimensions.map(([axis])=>[axis,{choice:String(example[axis]),inches:example[axis]}])));
    setError('');
    onSubmit(example);
  }
  return <form ref={form} className="compact-measurements" onSubmit={submit} noValidate>
    <fieldset>
      <legend>Enter your available space</legend>
      <div className="compact-form-actions">
        <div className="compact-units" role="group" aria-label="Measurement units">
          {[['in','Inches'],['cm','Centimeters']].map(([key,label])=><button key={key} type="button"
            aria-label={label} aria-pressed={unit===key} onClick={()=>convertUnit(key)}>{key}</button>)}
        </div>
        <button className="compact-inline" type="button" onClick={useExample}>
          Try {fitDimensions.map(([axis])=>measurement(example[axis],unit)).join(' × ')} {unit}
        </button>
      </div>
      <div className="compact-fields">
        {fitDimensions.map(([axis])=>{
          const [label,options] = axisOptions[axis];
          const field = fields[axis];
          return <div key={axis}>
            <label htmlFor={'counter-'+axis}>{label}</label>
            <select id={'counter-'+axis} value={field?.choice??''} onChange={event=>{
              const choice = event.target.value;
              setFields(current=>({...current,[axis]:{choice,inches:choice==='custom'?null:positiveMeasurement(choice),raw:''}}));
              setError('');
            }}>
              <option value="">Choose {unit}</option>
              {options.map(value=><option value={value} key={value}>{measurement(value,unit)} {unit}</option>)}
              <option value="custom">Custom</option>
            </select>
            {field?.choice==='custom'&&<input id={'custom-'+axis} aria-label={'Custom '+label.toLowerCase()+' ('+unit+')'}
              value={field.raw} type="number" step="any" inputMode="decimal" onChange={event=>{
                const raw = event.target.value;
                const value = positiveMeasurement(raw);
                setFields(current=>({...current,[axis]:{choice:'custom',raw,inches:value===null?null:value/factor}}));
                setError('');
              }}/>}
          </div>;
        })}
      </div>
    </fieldset>
    {error&&<p className="compact-error" role="alert">{error}</p>}
    <div className="compact-submit">
      <Button type="submit">Find machines that fit <ArrowRight size={17} aria-hidden="true"/></Button>
      <A className="buying-link" to="#compact-kitchen-picks">Browse compact picks <ArrowDown size={17} aria-hidden="true"/></A>
    </div>
  </form>;
}

function Hero(props){
  return <section className="compact-kitchen-hero">
    <div className="buying-width">
      <nav className="buying-crumb" aria-label="Breadcrumb"><A to="/">Home</A><span aria-hidden="true">/</span>
        <A to="/best/">Best Picks</A><span aria-hidden="true">/</span><span aria-current="page">Small Kitchens</span></nav>
      <div className="compact-hero-grid">
        <div><h1>Best Coffee Makers for Small Kitchens</h1>
          <p className="compact-hero-copy">Compare compact coffee makers by counter width, depth, and the room you need to open and refill them.</p>
          <Measurements {...props}/>
        </div>
        <figure className="compact-scene">
          <div className="compact-scene-image">
            <img src="/assets/scene-small-kitchen.webp" alt="A coffee maker under a wall cabinet, set between the backsplash and front edge of the counter" width={900} height={600}/>
            <div className="compact-mark compact-mark-height" aria-hidden="true"><span>Cabinet height</span></div>
            <div className="compact-mark compact-mark-width" aria-hidden="true"><span>Width</span></div>
            <div className="compact-mark compact-mark-depth" aria-hidden="true"><span>Depth</span></div>
          </div>
          <figcaption>Measure the usable counter space and the height to the underside of the cabinet.</figcaption>
        </figure>
      </div>
    </div>
  </section>;
}

function CompactPick({pick,selected,onCompare}){
  const {item,label,reason} = pick;
  const merchant = merchantOptions(item.id)[0];
  const details = machinePath(item.id);
  const sponsored = merchant?.affiliate?'sponsored nofollow':undefined;
  return <article className="buying-card buying-pick">
    <BuyingModelPhoto featured item={item} preview={photo(item.id)} illustration={illustration(item)}
      href={merchant?.url??details} sponsored={sponsored}/>
    <div className="buying-pick-copy">
      <p className="buying-fit">{label}</p><h3>{item.name}</h3><p className="buying-reason">{reason}</p>
      <dl className="compact-dimensions">{fitDimensions.map(([axis,text])=><div key={axis}>
        <dt>{text}</dt><dd>{item[axis]} in</dd>
      </div>)}</dl>
      <p className="buying-note"><strong>Keep in mind</strong> {item.openHeight
        ? 'The handle reaches '+item.openHeight+' in when open. Check depth and room to refill the rear tank.'
        : modelNotes[item.id]}</p>
      <CardOffer merchant={merchant}/>
      <div className="buying-actions">
        {merchant?<A className="buying-link" rel={sponsored} to={merchant.url}>View at {merchant.store}
          <ArrowUpRight size={16} aria-hidden="true"/></A>:<BuyingLink to={details}>View model details</BuyingLink>}
        <CompareToggle item={item} selected={selected} onCompare={onCompare}/>
      </div>
    </div>
  </article>;
}

function FitDetails({fit,unit,item}){
  const classes = 'compact-fit-status '+fit.status;
  if(fit.status==='over')return <>
    <p className={classes}>Needs more room</p>
    {fit.shortfalls.map(row=><p className="compact-shortfall" key={row.label}>
      {row.label} needs {row.varies&&'at least '}{measurement(-row.best,unit)} {unit} more
    </p>)}
  </>;
  const exactGaps = fit.limits.filter(row=>!row.varies&&row.difference!==null);
  const uncertain = fit.limits.find(row=>row.varies&&row.worst<=0);
  const tight = exactGaps.some(row=>row.difference===0);
  const label = fit.status==='listed'?'Fits listed dimensions':uncertain
    ? 'Footprint varies by source':tight?'Zero clearance on a measured side':'Body fits · check operating clearance';
  return <>
    <p className={classes}>{label}</p>
    <p>{exactGaps.map(row=>measurement(row.difference,unit)+' '+unit+' '+row.label.toLowerCase()+' left').join(' · ')}</p>
    <p>{modelNotes[item.id]}</p>
  </>;
}

function ResultCard({item,fit,space,unit,selected,onCompare}){
  const merchant = merchantOptions(item.id)[0];
  const details = machinePath(item.id);
  const sponsored = merchant?.affiliate?'sponsored nofollow':undefined;
  return <article className="compact-result-card">
    <BuyingModelPhoto item={item} preview={photo(item.id)} illustration={illustration(item)}
      href={merchant?.url??details} sponsored={sponsored}/>
    <div className="compact-result-copy">
      <h4><A to={details}>{item.name}</A></h4>
      <p className="compact-model-size">{fitDimensions.map(([axis])=>{
        const base = measurement(item[axis],unit);
        const second = item.alternateFootprint?.[axis];
        return second==null?base:base+'–'+measurement(second,unit);
      }).join(' × ')} {unit} W × D × H</p>
      {fit?<FitDetails fit={fit} item={item} unit={unit}/>:<p>{item.type} · {item.capacity}</p>}
      <CardOffer merchant={merchant}/>
      <div className="compact-result-actions">
        <BuyingLink to={counterFitLink(item.id,space,unit)}>Check fit</BuyingLink>
        {merchant&&<A className="buying-link" rel={sponsored} to={merchant.url}>
          View at {merchant.store}<ArrowUpRight size={14} aria-hidden="true"/>
        </A>}
        <CompareToggle item={item} selected={selected} onCompare={onCompare}/>
      </div>
    </div>
  </article>;
}

function FitResults({space,unit,heading,onEdit,onClear,selection,onCompare}){
  const [style,setStyle] = useState('');
  const [sort,setSort] = useState('');
  const items = models.filter(item=>!style||item.type===style);
  if(sort)items.sort((a,b)=>a[sort]-b[sort]);
  const entries = items.map(item=>({item,fit:space?catalogClearance(space,item):null}));
  const groups = space?[
    ['Fits listed dimensions', entries.filter(entry=>entry.fit.status==='listed')],
    ['Check operating clearance or specifications', entries.filter(entry=>entry.fit.status==='check')],
    ['Need more room', entries.filter(entry=>entry.fit.status==='over')],
  ]:[['Browse compact models',entries]];
  const count = space?groups.map(([,group],index)=>group.length+' '+['fit listed dimensions','to check','need more room'][index]).join(' · ')
    : items.length+' compact '+(items.length===1?'machine':'machines');
  return <section className="buying-section compact-results">
    <div className="buying-width">
      <div className="buying-heading"><h2 ref={heading} id="compact-kitchen-results" tabIndex={-1}>Find What Fits Your Counter</h2>
        <p>Use your measurements to see which dimensions fit and where each machine needs more room.</p></div>
      <div className="compact-results-bar">
        <div className="compact-result-summary" role="status">
          <strong>{count}</strong>
          <p>{space?'Your space · '+fitDimensions.map(([axis])=>measurement(space[axis],unit)).join(' × ')+' '+unit+' W × D × H'
            :'Dimensions are shown as width × depth × height.'}</p>
        </div>
        <div className="compact-result-filters">
          <label>Brewing style<select value={style} onChange={event=>setStyle(event.target.value)}>
            <option value="">All styles</option><option>Single serve</option><option>Drip</option><option>Espresso</option>
          </select></label>
          <label>Sort by<select value={sort} onChange={event=>setSort(event.target.value)}>
            <option value="">Recommended</option><option value="width">Narrowest first</option><option value="depth">Shallowest first</option>
          </select></label>
          {space&&<>
            <button className="compact-inline" type="button" onClick={onEdit}>Edit measurements</button>
            <button className="compact-inline" type="button" onClick={onClear}>Clear size filter</button>
          </>}
        </div>
      </div>
      {space&&groups[2][1].length===entries.length&&<p className="compact-empty">None of these machines fit the space entered. See the shortfalls below or edit your measurements.</p>}
      {groups.map(([label,group])=>group.length>0&&<div className="compact-result-group" key={label}>
        <h3>{label}</h3><div className="compact-result-grid">
          {group.map(({item,fit})=><ResultCard key={item.id} item={item} fit={fit} space={space} unit={unit}
            selected={selection.includes(item.id)} onCompare={onCompare}/>)}
        </div>
      </div>)}
    </div>
  </section>;
}

const measuringGuide = [
  ['Measure the narrowest gap','Measure between the walls, appliances, or cabinet panels. Leave room to reach or remove any parts at the sides.'],
  ['Measure usable depth','Measure from the backsplash to the front edge of the counter. Check room behind the machine for the plug and cord and in front to remove the tray or carafe.'],
  ['Measure with the lid open','Measure from the counter to the underside of the cabinet. Compare that with the machine’s height in use, including room to lift out the tank or brew basket.'],
];
const alternatives = [
  ['Pour-over','A Hario V60 stores in a cupboard. Set it over a mug and use a separate kettle.','See the V60','/machines/hario-v60-ceramic-02/','v60','pour-over'],
  ['French press','The Fellow Clara can go away after brewing. Leave room to lift the plunger.','See the Clara','/machines/fellow-clara-french-press/','clara','press'],
  ['Refrigerator cold brew','Use fridge shelf space. Measure room to lift out a pitcher’s filter.','Browse cold brew makers','/best/cold-brew-makers/','mizudashi','cold-brew'],
];
const answers = [
  ['Does a narrow coffee maker take up less space?','Check width and depth together. The K-Slim is under 5 in wide and 15.2 in deep. The OXO Brew 8-Cup is 7 in wide and 10.5 in deep, so it can suit a shallower counter.'],
  ['Can I use a coffee maker under a low cabinet?','Compare the height from the counter to the cabinet with the brewer’s height in use. If the lid opens upward, check its fully open height and allow room to handle the basket or tank.'],
  ['How much space should I leave around the water tank?','Check the instructions for your exact model. A lift-out tank needs room above it. A side-mounted tank may need space next to the brewer so you can remove it without moving the machine.'],
  ['What if I have almost no counter space?','Put a pour-over cone or French press back in the cupboard after brewing. A cold brew pitcher can live in the fridge. Check where your kettle and other accessories will go.'],
];

function BuyingAdvice(){
  return <>
    <section className="buying-section compact-guide">
      <div className="buying-width">
        <div className="buying-heading"><h2>How to Measure Before You Buy</h2></div>
        <div className="compact-guide-grid">
          <div className="compact-guide-topics">{measuringGuide.map(([title,copy])=><article key={title}><h3>{title}</h3><p>{copy}</p></article>)}</div>
          <figure className="compact-scene">
            <div className="compact-scene-image"><img src="/assets/scene-one-cup.webp" alt="A compact brewer with a reservoir behind the cup"
              width={900} height={600} loading="lazy" decoding="async"/></div>
            <figcaption>Check room above the lid, behind the tank, and in front of the tray.</figcaption>
          </figure>
        </div>
        <div className="compact-submit">
          <Button to={counterFitLink()}>Check one machine’s fit<ArrowRight size={17} aria-hidden="true"/></Button>
          <BuyingLink to={guidePath('What to measure before buying a coffee maker')}>Read the measuring guide</BuyingLink>
        </div>
      </div>
    </section>
    <section className="buying-section compact-alternatives">
      <div className="buying-width">
        <div className="buying-heading"><h2>Brewers You Can Put Away</h2><p>For counters that need to stay clear between brews.</p></div>
        <div className="compact-alt-grid">
          {alternatives.map(([name,copy,action,href,asset,kind])=><article key={name}>
            {reviewPhoto(asset)?<img className="compact-alt-visual" src={reviewPhoto(asset)} alt="" width={150} height={110} loading="lazy"/>:
              <span className={'compact-alt-visual compact-alt-'+kind} aria-hidden="true"/>}
            <div><h3>{name}</h3><p>{copy}</p><BuyingLink to={href}>{action}</BuyingLink></div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="buying-section compact-faq">
      <div className="buying-reading">
        <aside className="buying-method"><h2>How We Choose</h2><p>We compare published U.S. model dimensions and check how each machine opens and refills. When sources differ or an operating clearance is unavailable, we show what still needs checking.</p>
          <BuyingLink to="/methodology/">Read our selection method</BuyingLink></aside>
        <div className="buying-heading"><h2>Small-Kitchen Coffee Maker FAQs</h2></div>
        {answers.map(([question,answer])=><article className="buying-faq-item" key={question}><h3>{question}</h3><p>{answer}</p></article>)}
      </div>
    </section>
  </>;
}

export function SmallKitchens({selection,onCompare}){
  const [unit,setUnit] = useState('in');
  const [space,setSpace] = useState(null);
  const form = useRef(null);
  const heading = useRef(null);
  function showResults(next){
    setSpace(next);
    heading.current?.focus({preventScroll:true});
    heading.current?.scrollIntoView({block:'start'});
  }
  function editMeasurements(){
    form.current?.elements.namedItem('counter-width')?.focus({preventScroll:true});
    form.current?.scrollIntoView({block:'center'});
  }
  return <div className="buying-page compact-kitchen-page">
    <Hero unit={unit} setUnit={setUnit} onSubmit={showResults} form={form}/>
    <section className="buying-section buying-picks buying-width" id="compact-kitchen-picks">
      <div className="buying-heading"><h2>Compact Picks by Brewing Style</h2></div>
      <div className="buying-grid">{picks.map(pick=><CompactPick key={pick.item.id} pick={pick}
        selected={selection.includes(pick.item.id)} onCompare={onCompare}/>)}</div>
    </section>
    <FitResults unit={unit} space={space} heading={heading} onEdit={editMeasurements} onClear={()=>showResults(null)}
      selection={selection} onCompare={onCompare}/>
    <Comparison id="compact-kitchen" comparison={comparison} picks={picks} photo={photo}/>
    <BuyingAdvice/>
  </div>;
}
