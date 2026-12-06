import React, {useRef, useState} from 'react';
import {ArrowRight, ArrowUpRight} from '@phosphor-icons/react';
import {BuyingLink, BuyingModelPhoto, CardOffer, Comparison} from './BuyingCategory.jsx';
import {A, Button, CompareToggle} from './ui.jsx';
import {findMachine, merchantOptions} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {comparisonUrl} from './compare.mjs';
import {kitchenFitToolPath} from './kitchen-fit.mjs';
import {assessBatch, batchModels, batchModelOrder, defaultServings, planBatch, servingLimits} from './batch-capacity.mjs';
import './sharing-pot.css';

const previewImages = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/sharing-a-pot-v1/media/*.{webp,png}',{eager:true,query:'?inline',import:'default'})
  : {};
const photo = import.meta.env.DEV ? id=>previewImages['../docs/ui/previews/sharing-a-pot-v1/media/'+({
  'cuisinart-dcc-3200nas':'cuisinart-14.webp','cuisinart-dcc-3400nas':'cuisinart.webp',
  'fellow-aiden':'fellow.webp','moccamaster-cdt-grand':'cdt-grand.png','oxo-brew-8-cup':'oxo-8.webp',
  'moccamaster-kbgv-select':'moccamaster.webp','moccamaster-kbgt':'kbgt.webp',
})[id]] : ()=>undefined;

const models = batchModelOrder.map(findMachine);
const picks = [
  ['For a big breakfast','Set a start time and have a full glass pot ready when everyone sits down.',
    'The warming plate keeps heating the pot between pours.'],
  ['For a pot that travels to the table','An insulated pot suits mornings when everyone pours at a different time.',
    'The opaque carafe hides how much coffee is left.'],
  ['For one mug or a whole pot','Brew a smaller amount on weekdays and use the insulated pot when everyone is home.',
    'Use the basket and filter sized for the batch.'],
];
const fields = [
  ['people','People',[1,2,3,4,5,6,8,10]],
  ['pour','Pour per mug',[6,8,10,12,16]],
  ['mugs','Mugs each',[1,2,3]],
];
const defaultFilters = {carafe:'',schedule:'',sort:''};
const filterOptions = [
  ['carafe','Carafe',[['','Any carafe'],['Glass','Glass'],['Thermal','Thermal']]],
  ['schedule','Scheduled brew',[['','Any setting'],['timer','Timer available'],['manual','Manual start']]],
  ['sort','Sort by',[['','Recommended'],['size','Largest rated batch']]],
];

const formatter = new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
const format = number=>formatter.format(number);
const smallBatch = item=>batchModels[item.id].small??item.smallBatch??'Check the minimum in the manual';
const illustration = item=>'/assets/budget-'+(item.carafe==='Glass'?'basic':'thermal')+'-drip.webp';
const makerCups = item=>batchModels[item.id].cups+' maker cups';
const planForFields = (values,custom)=>planBatch(Object.fromEntries(fields.map(([key])=>[
  key,values[key]==='custom'?custom[key]:values[key],
])));
function ratedVolume(item){
  const {ounces,approximate} = batchModels[item.id];
  return ounces==null?'fl oz to confirm':(approximate?'≈':'')+format(ounces)+' fl oz';
}

function ServingCalculator({onSubmit,onPlanChange}){
  const [values,setValues] = useState(defaultServings);
  const [custom,setCustom] = useState({});
  const serving = planForFields(values,custom);
  const setField = (key,value,isCustom=false)=>{
    const nextValues = isCustom?values:{...values,[key]:value};
    const nextCustom = isCustom?{...custom,[key]:value}:custom;
    setValues(nextValues);
    setCustom(nextCustom);
    onPlanChange(planForFields(nextValues,nextCustom));
  };
  return <form className="share-serving" onSubmit={event=>{
    event.preventDefault();
    if(serving)onSubmit(serving);
  }}>
    <fieldset>
      <legend>How much coffee do you need?</legend>
      <div className="share-serving-fields">
        {fields.map(([key,label,options])=><div key={key}>
          <label htmlFor={'share-'+key}>{label}</label>
          <select id={'share-'+key} value={values[key]} onChange={event=>setField(key,event.target.value)}>
            {options.map(option=><option key={option} value={option}>{option}{key==='pour'?' fl oz':''}</option>)}
            {key!=='mugs'&&<option value="custom">Custom</option>}
          </select>
          {values[key]==='custom'&&<input id={'share-custom-'+key} type="number"
            aria-label={key==='pour'?'Custom pour per mug in fluid ounces':'Custom number of people'}
            inputMode={key==='pour'?'decimal':'numeric'} required {...servingLimits[key]} value={custom[key]??''}
            onChange={event=>setField(key,event.target.value,true)}/>}
        </div>)}
      </div>
    </fieldset>
    <div className="share-serving-footer">
      <div className="share-serving-estimate" aria-live="polite">
        <strong>{serving?format(serving.total):'—'} <span>fl oz</span></strong>
        <span>{serving?serving.people+(serving.people===1?' person':' people')+' × '+format(serving.pour)+' fl oz × '+
          serving.mugs+(serving.mugs===1?' mug each':' mugs each'):'Enter your serving details to calculate the total.'}</span>
      </div>
      <Button type="submit">Find machines <ArrowRight size={17} aria-hidden="true"/></Button>
    </div>
  </form>;
}

function Hero({onSubmit,onPlanChange}){
  return <section className="share-hero">
    <div className="buying-width">
      <nav className="buying-crumb" aria-label="Breadcrumb"><A to="/">Home</A><span aria-hidden="true">/</span>
        <A to="/best/">Best Picks</A><span aria-hidden="true">/</span><span aria-current="page">A Pot to Share</span></nav>
      <div className="share-hero-grid">
        <div>
          <h1>Best Coffee Makers <span>for Families</span></h1>
          <p className="share-intro">See how much coffee you need for everyone, then compare machines that can make it in one batch.</p>
          <ServingCalculator onSubmit={onSubmit} onPlanChange={onPlanChange}/>
        </div>
        <figure className="share-hero-photo">
          <img src="/assets/scene-share-a-pot.webp" width={900} height={600} alt="Drip coffee maker with a full glass carafe on a kitchen counter"/>
          <figcaption><strong>Start with the mug you use.</strong> A coffee maker’s “cup” can be smaller than your pour.</figcaption>
        </figure>
      </div>
    </div>
  </section>;
}

function BatchCard({item,pick,match,selected,onCompare}){
  const merchant = merchantOptions(item.id)[0];
  const sponsored = merchant?.affiliate?'sponsored nofollow':undefined;
  const details = machinePath(item.id);
  const actions = <div className="buying-actions">
    {merchant?<A className="buying-link" to={merchant.url} rel={sponsored}
      aria-label={pick?undefined:'Shop '+item.name+' at '+merchant.store}>
      {pick?(merchant.price==null?'Check price at ':'View at '):'Shop '}{merchant.store}<ArrowUpRight size={16} aria-hidden="true"/>
    </A>:<BuyingLink to={details}>Model details</BuyingLink>}
    <CompareToggle item={item} selected={selected} onCompare={onCompare}/>
  </div>;
  return <article className={pick?'buying-card buying-pick share-pick':'share-result-card'}>
    <BuyingModelPhoto item={item} featured={Boolean(pick)} preview={photo(item.id)} illustration={illustration(item)}
      href={merchant?.url??details} sponsored={sponsored}/>
    <div className={pick?'buying-pick-copy':'share-result-copy'}>
      {pick?<><p className="buying-fit">{pick[0]}</p><h3>{item.name}</h3><p className="buying-reason">{pick[1]}</p>
        <dl className="share-pick-specs"><div><dt>Rated batch</dt><dd>{makerCups(item)}</dd><small>{ratedVolume(item)}</small></div>
          <div><dt>Carafe</dt><dd>{item.carafe}</dd></div></dl>
        <p className="buying-note"><strong>Keep in mind</strong> {pick[2]}</p></>:<>
        <h4><A to={details}>{item.name}</A></h4>
        <p className="share-model-facts">{item.carafe} · {makerCups(item)}
          {batchModels[item.id].ounces!=null&&' · '+ratedVolume(item)}</p>
        <p>{smallBatch(item)}</p>
        {match&&<BatchMatch item={item} match={match}/>}
      </>}
      <CardOffer merchant={merchant}/>
      {pick&&actions}
    </div>
    {!pick&&actions}
  </article>;
}

function BatchMatch({item,match}){
  const {status,difference} = match;
  const gap = Math.abs(difference);
  const rounded = gap<0.1?'<0.1':format(gap);
  const amount = (batchModels[item.id].approximate&&gap>=0.1?'About ':'')+rounded+' fl oz';
  const message = {
    enough:amount+' to spare by rating',
    short:amount+' short in one batch',
    exact:'Rated for this amount · no extra',
    unverified:'Confirm the rated volume before buying.',
  }[status];
  return <p className={'share-fit '+status}>{message}</p>;
}

function Results({target, filters, setFilters, reset, heading, selection, onCompare}){
  const items = models.filter(item=>
    (!filters.carafe||item.carafe===filters.carafe)&&(!filters.schedule||Boolean(item.scheduledStart)===(filters.schedule==='timer')));
  if(filters.sort==='size')items.sort((a,b)=>(batchModels[b.id].ounces??0)-(batchModels[a.id].ounces??0));
  const entries = items.map(item=>({item,match:target?assessBatch(batchModels[item.id].ounces,target.total):null}));
  const groups = target?[
    ['Meets your target by rating',entries.filter(({match})=>match.status==='enough'||match.status==='exact')],
    ['Pour another batch',entries.filter(({match})=>match.status==='short')],
    ['Confirm rated volume',entries.filter(({match})=>match.status==='unverified')],
  ]:[['',entries]];
  const summary = target?groups.map(([,items],index)=>items.length+' '+['meet target','need another batch','to check'][index]).join(' · ')
    : items.length+' coffee '+(items.length===1?'maker':'makers');
  const firstFilter = useRef(null);
  return <section className="buying-section share-shaded" id="sharing-pot-results">
    <div className="buying-width">
      <div className="buying-heading"><h2 ref={heading} tabIndex={-1}>Find a Coffee Maker by Batch Size</h2>
        <p>Compare the amount each machine is rated to make in one batch.</p></div>
      <div className="share-filter-bar">
        <div className="share-count" role="status"><strong>{summary}</strong>
          <p>{target?'Your target · '+format(target.total)+' fl oz':'Choose a serving size above to check capacity.'}</p></div>
        <div className="share-filters">
          {filterOptions.map(([key,label,options])=><label key={key}>{label}
            <select ref={key==='carafe'?firstFilter:undefined} value={filters[key]} onChange={event=>setFilters({...filters,[key]:event.target.value})}>
              {options.map(([value,name])=><option key={value} value={value}>{name}</option>)}
            </select>
          </label>)}
          <button className="share-plain" type="button" onClick={reset}>Reset</button>
        </div>
      </div>
      {target&&items.length>0&&groups[0][1].length===0&&<p className="share-result-message">
        No rated model meets that target in one batch with these filters. Compare the shortfalls below or adjust your selections.</p>}
      {items.length===0&&<p className="share-result-message">No models match these settings.{' '}
        <button className="share-plain" type="button" onClick={()=>{setFilters(defaultFilters);firstFilter.current?.focus()}}>Clear filters</button></p>}
      {groups.map(([name,group])=>group.length>0&&<div className="share-result-group" key={name}>
        {name&&<h3>{name}</h3>}
        <div className="share-result-grid">{group.map(({item,match})=><BatchCard key={item.id} item={item} match={match}
          selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div>
      </div>)}
    </div>
  </section>;
}

function BatchComparison({plan,selection}){
  const selected = selection.map(findMachine).filter(item=>item&&Object.hasOwn(batchModels,item.id));
  const compared = selected.length>=2?selected:models.slice(0,4);
  const pour = plan?.pour??defaultServings.pour;
  const comparison = {
    title:'Compare Coffee Makers Side by Side',intro:'See the carafe, batch options, and everyday trade-offs together.',
    headingAction:['Open Compare',comparisonUrl(compared.map(item=>item.id))],
    illustration,swipe:'Swipe or scroll across to see every model.',
    rows:[
      ['Rated batch',item=>makerCups(item)+' · '+ratedVolume(item)],
      ['Estimated '+format(pour)+' fl oz pours',item=>{
        const ounces = batchModels[item.id].ounces;
        return ounces==null?'To confirm':Math.floor((ounces+1e-8)/pour)+' full pours by rating';
      }],
      ['Carafe',item=>item.carafe==='Glass'?'Glass with warming plate':'Insulated thermal carafe'],
      ['Small batches',smallBatch],
      ['Schedule a brew',item=>item.scheduledStart?'Yes':'Manual start'],
      ['Daily care',item=>batchModels[item.id].care],
    ],
  };
  return <Comparison id="sharing-pot" comparison={comparison} picks={compared.map(item=>({item,shortName:item.name}))} photo={photo}/>;
}

const carafes = [
  ['Glass','budget-basic-drip.webp','Drip machine with a full glass coffee pot','For coffee served soon after brewing.',
    'See how much is left at a glance. When the pot stays on the warming plate, the machine continues heating it.'],
  ['Thermal','budget-thermal-drip.webp','Drip machine with an insulated steel coffee pot','For family members who pour at different times.',
    'Take the insulated pot to the table. Check whether the lid comes apart and how easy it is to rinse.'],
];
const questions = [
  ['Does a 12-cup coffee maker fill 12 mugs?','Mug size determines how many you can fill. The OXO Brew 12-Cup is rated for 60 fl oz, enough on paper for six 10 fl oz pours.'],
  ['What size coffee maker do I need for four people?','If each person wants one 10 fl oz mug, plan for 40 fl oz. Two mugs each brings the total to 80 fl oz, so check whether you need to brew a second batch.'],
  ['Can I brew a smaller batch in a large coffee maker?','Some machines have a small-batch button, a half-pot mode, or a separate mug mode. Check the model’s minimum and which basket it uses for small batches.'],
  ['Should I choose a glass or thermal coffee pot?','Glass makes it easy to see how much is left. An insulated pot is handy if people pour at different times or you want to carry the coffee to the table.'],
];

function BuyingGuide({onCarafe}){
  return <>
    <section className="buying-section share-shaded">
      <div className="buying-width">
        <div className="buying-heading"><h2>Glass vs. Thermal Carafes</h2><p>Choose by when you pour the next cup.</p></div>
        <div className="share-carafes">
          {carafes.map(([kind,image,alt,headline,body])=><article key={kind}>
            <img src={'/assets/'+image} width={900} height={600} loading="lazy" decoding="async" alt={alt}/>
            <div className="share-carafe-copy"><h3>{kind} carafe</h3><p className="share-carafe-lead">{headline}</p><p>{body}</p>
              <button className="share-plain" type="button" onClick={()=>onCarafe(kind)}>
                Compare {kind.toLowerCase()}-carafe models <ArrowRight size={17} aria-hidden="true"/>
              </button>
            </div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="buying-section">
      <div className="buying-width">
        <div className="buying-heading"><h2>How Much Coffee Do You Need for a Group?</h2>
          <p>Use the volume you actually pour, then check the machine’s rated batch size.</p></div>
        <div className="share-guide-grid">
          <figure><img src="/assets/home-guides.webp" width={1440} height={960} loading="lazy" decoding="async"
            alt="Coffee from a glass pot being poured into a ceramic mug"/>
            <figcaption>Measure how much you pour into your mug on a typical morning.</figcaption></figure>
          <div className="share-volume-chart">
            <h3>How much for 10 fl oz mugs?</h3>
            <ul>{[3,4,6].map(count=><li key={count}>
              <span>{count} mugs</span><span className="share-chart-track" aria-hidden="true">
                <span style={{width:count/6*100+'%'}}/></span><strong>{count*10} fl oz</strong>
            </li>)}</ul>
            <p>If everyone wants a refill, count a second mug per person. A pot rated for exactly what you need leaves no room for extra pours.</p>
          </div>
        </div>
        <div className="share-buying-notes">
          <article><h3>12-Cup vs. 14-Cup Coffee Makers</h3>
            <p>Compare the rated volume in fluid ounces. A machine’s cup size varies by brand. If your weekday pot is smaller, check for a small-batch setting before buying a larger machine.</p>
            <BuyingLink to={kitchenFitToolPath}>Check countertop fit</BuyingLink>
          </article>
          <article><h3>How We Choose</h3>
            <p>We check rated batch size, carafe type, scheduling and small-batch settings for U.S. models. A capacity that needs confirmation is shown separately.</p>
            <BuyingLink to="/methodology/">Read our selection method</BuyingLink>
          </article>
        </div>
      </div>
    </section>
    <section className="buying-section share-shaded">
      <div className="buying-reading share-faq">
        <div className="buying-heading"><h2>Family Coffee Maker FAQs</h2></div>
        {questions.map(([question,answer])=><article className="buying-faq-item" key={question}><h3>{question}</h3><p>{answer}</p></article>)}
      </div>
    </section>
  </>;
}

export function SharingPot({selection,onCompare}){
  const [target,setTarget] = useState(null);
  const [plan,setPlan] = useState(defaultServings);
  const [filters,setFilters] = useState(defaultFilters);
  const heading = useRef(null);
  const focusResults = ()=>{
    heading.current?.focus({preventScroll:true});
    document.getElementById('sharing-pot-results')?.scrollIntoView({block:'start'});
  };
  return <div className="buying-page sharing-pot-page">
    <Hero onPlanChange={setPlan} onSubmit={value=>{setTarget(value);focusResults()}}/>
    <section className="buying-section">
      <div className="buying-width">
        <div className="buying-heading"><h2>Top Picks for a Shared Pot</h2><p>Three ways to make enough coffee for the table.</p></div>
        <div className="buying-grid">{picks.map((pick,index)=>{
          const item = models[index];
          return <BatchCard key={item.id} item={item} pick={pick} selected={selection.includes(item.id)} onCompare={onCompare}/>;
        })}</div>
      </div>
    </section>
    <Results target={target} filters={filters} setFilters={setFilters} heading={heading}
      reset={()=>{setTarget(null);setFilters(defaultFilters)}} selection={selection} onCompare={onCompare}/>
    <BatchComparison plan={target??plan} selection={selection}/>
    <BuyingGuide onCarafe={carafe=>{setFilters(current=>({...current,carafe}));focusResults()}}/>
  </div>;
}
