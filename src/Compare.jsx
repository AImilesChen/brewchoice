import {storedOffer,readDraft,saveDraft} from './price-notes.mjs';
import {journey} from './journey.mjs';
import {directoryInventory,filterDirectory,directoryTypes} from './machine-directory.mjs';
import React, {useEffect, useRef, useState} from 'react';
import {bodyLabel,bodyRange} from './kitchen-fit.mjs';
import {ArrowRight, ImageSquare, MagnifyingGlass, Plus, X} from '@phosphor-icons/react';
import {A, Button, IconButton, SectionHead} from './ui.jsx';
import {machinePath, toolPath} from './cards.jsx';
import {findMachine, merchantOptions} from './catalog.mjs';
import {comparisonGuides, comparisonUrl, dualDimensions, examplePair, knownDifference, ownershipCost, pairPath, parseComparisonHash} from './compare.mjs';
import './compare.css';

const illustrations={
  Drip:'drip.webp', Espresso:'espresso.webp', 'Single serve':'single.webp', 'Super-automatic':'budget-bean-to-cup.webp',
};
const modelIllustrations={
  'oxo-brew-8-cup':'budget-thermal-drip.webp',
  'breville-bambino-plus':'budget-compact-espresso.webp',
  'hamilton-beach-frontfill-5-cup':'budget-basic-drip.webp',
};
const exampleFit={
  'ninja-pb051':'One quick cup at a time',
  'oxo-brew-8-cup':'A mug or a pot to share',
};
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const displaySpec=(item,key)=>item[key]??null;
function sizeLabel(item,key){
 const range=bodyRange(item,key);
 return range && range.min!==range.max?bodyLabel(item,key)+' (varies)':dualDimensions(item[key]);
}
const quickRows=[
  ['Brewing style',item=>item.type],['Coffee format',item=>item.grind],
  ['Milk system',item=>item.milk],['Body width',item=>sizeLabel(item,'width')],['Trade-off',item=>item.tradeoff],
];
const specifications=[
  ['Brewing & capacity',[
    ['Model',item=>item.model],['Brew style',item=>item.type],['Capacity',item=>displaySpec(item,'capacity')],['Water reservoir',item=>item.reservoir],['Bean hopper',item=>item.hopper],['Drinks',item=>item.drinks.join(', ')],
    ['Coffee format',item=>item.grind],['Milk system',item=>item.milk],['Tamping',item=>item.tamping],['Carafe',item=>item.carafe??(item.type==='Espresso'||item.type==='Super-automatic'?'Not applicable':null)],['Workflow',item=>item.workflow],
  ]],
  ['Size & daily care',[
    ['Body width',item=>sizeLabel(item,'width')],['Depth',item=>sizeLabel(item,'depth')],['Height',item=>sizeLabel(item,'height')],
    ['Voltage',item=>displaySpec(item,'voltage')],['Routine care',item=>displaySpec(item,'care')],
  ]],
  ['Price & sources',[['Current U.S. price',(_,offer)=>offer?.price??null]]],
];
const faqs=[
  ['What should I compare first?','Start with what you drink, how much you brew at once, and the space you have. The best coffee maker for your routine should suit the coffee format and daily cleanup you prefer.'],
  ['How do I compare pod and drip coffee makers?','Compare how many ounces you drink each day. Work out the pods or ground coffee and filters you need for the same number of servings.'],
  ['How do I tell whether a machine will fit?','Measure the available width, depth, and height. Allow extra room to open the lid, remove the carafe or water tank, and clean the machine.'],
  ['Where do the specifications come from?','We use published model information and link to the source. The exact model and voltage can vary by market.'],
];

function ModelPhoto({item,caption=false,lazy=true}){
  const [failed,setFailed]=useState([]);
  const listingPhoto=merchantOptions(item.id).find(option=>option.image&&!failed.includes(option.image.url))?.image;
  const fallback=modelIllustrations[item.id]||illustrations[item.type];
  const catalogPhoto=item.image&&!failed.includes(item.image)?item.image:null;
  const exact=listingPhoto?.url||catalogPhoto;
  const credit=listingPhoto?.credit||item.imageCredit;
  const illustration=fallback?'/assets/'+fallback:null;
  const src=exact||(illustration&&!failed.includes(illustration)?illustration:null);
  return <figure className="compare-photo">
    {src?<img src={src} alt={exact?item.name:''} width="960" height="640" loading={lazy?'lazy':undefined} decoding="async"
      onError={()=>setFailed(current=>[...current,src])}/>:
      <span className="compare-photo-empty"><ImageSquare size={25} aria-hidden="true"/><span className="sr-only">No model photo available</span></span>}
    {caption&&exact&&credit&&<figcaption>{listingPhoto?'Product photo · '+credit:credit}</figcaption>}
    {caption&&!exact&&<figcaption>{src?'Brewing style illustration':item.retailerSource?<A to={item.retailerSource.url}>See retailer photos <ArrowRight size={14} aria-hidden="true"/></A>:'Product photo unavailable'}</figcaption>}
  </figure>;
}

function ModelPicker({picker,products,onCancel,onPick}){
  const dialog=useRef(null);
  const search=useRef(null);
  const [query,setQuery]=useState('');
  const [type,setType]=useState('');
  useEffect(()=>{
    if(picker&&!dialog.current.open){
      dialog.current.showModal();
      search.current?.focus();
    }else if(!picker&&dialog.current.open)dialog.current.close();
  },[picker]);
  function resetFilters(){
    setQuery('');
    setType('');
  }
  function dismiss(event){
    event?.preventDefault();
    resetFilters();
    onCancel();
  }
  const matches=picker?filterDirectory(directoryInventory(),{q:query}).map(row=>row.item).filter(item=>!products.some(product=>product.id===item.id)&&
    (!type||item.type===type)):[];
  return <dialog className="compare-picker" ref={dialog} aria-labelledby="compare-picker-title"
    onCancel={dismiss}>
    {picker&&<>
      <header><h2 id="compare-picker-title">{picker.replace?'Replace '+findMachine(picker.replace).name:'Add a coffee maker'}</h2>
        <IconButton label="Close model picker" onClick={dismiss}><X size={20} aria-hidden="true"/></IconButton>
      </header>
      <p>Filter by brewing style, then choose a specific model.</p>
      <div className="compare-picker-fields">
        <label>Search models<input ref={search} type="search" placeholder="Brand or model" value={query} onChange={event=>setQuery(event.target.value)}/></label>
        <label>Brewing style<select value={type} onChange={event=>setType(event.target.value)}>
          <option value="">All styles</option>
          {directoryTypes.map(value=><option key={value}>{value}</option>)}
        </select></label>
      </div>
      <p className="compare-picker-count" role="status">{matches.length} matching {matches.length===1?'model':'models'}</p>
      {matches.length?<ul className="compare-picker-models">{matches.map(item=><li key={item.id}>
        <ModelPhoto item={item} caption/>
        <div><strong>{item.name}</strong><p>{item.model} · {item.type}</p></div>
        <Button kind="secondary" aria-label={(picker.replace?'Replace with ':'Add ')+item.name} onClick={()=>{resetFilters();onPick(item.id);}}>{picker.replace?'Replace':'Add'}</Button>
      </li>)}</ul>:<p>No coffee makers match these filters. Try a different model name or brewing style.</p>}
      <div className="compare-picker-current"><strong>Currently comparing · {products.length} of 4</strong>
        <ul>{products.map(item=><li key={item.id}><ModelPhoto item={item}/><span>{item.name}</span></li>)}</ul>
      </div>
    </>}
  </dialog>;
}

function ModelCard({item,index,editable,onReplace,onRemove,offer,isExample}){
  const tied=merchantOptions(item.id).filter(x=>x.price===offer?.price).length;
  return <article className="compare-model">
    <div className="compare-model-controls"><strong>Model {String.fromCharCode(65+index)}</strong>
      {editable&&<div>
        <Button kind="compact" aria-label={'Replace '+item.name} onClick={onReplace}>Replace model</Button>
        <IconButton label={'Remove '+item.name} onClick={onRemove}><X size={16} aria-hidden="true"/></IconButton>
      </div>}
    </div>
    {(item.image||offer?.image)&&<ModelPhoto item={item} caption lazy={false}/>}
    <div className="compare-model-copy">
      <p className="compare-highlight">{item.type}</p>
      <h2><A to={machinePath(item.id)}>{item.name}</A></h2>
      {isExample&&<p className="compare-fit">{exampleFit[item.id]}</p>}
      <p className="small">{item.model}</p>
      <p>{item.tradeoff}</p>
      <p>{[item.grind,item.capacity].filter(Boolean).join(' · ')}</p>
      <div className="compare-model-actions">
        <A to={machinePath(item.id)} className="text-link">View model details <ArrowRight size={16} aria-hidden="true"/></A>
        {offer?.price!=null?<><A className="text-link" to={machinePath(item.id)+'#stores'}>From {usd.format(offer.price)} at {tied>1?tied+' sellers':offer.store} · Compare stores →</A><A className="text-link" to={machinePath(item.id)+'#history'}>Price history →</A></>:merchantOptions(item.id).length>1?<A className="text-link" to={machinePath(item.id)+'#stores'}>Check {merchantOptions(item.id).length} stores →</A>:offer&&<A className="text-link" onClick={()=>journey('store_click',{id:item.id,store:offer.store})} to={offer.url} rel={offer.affiliate?'sponsored nofollow':undefined}>
          {offer.price!=null?usd.format(offer.price)+' at '+offer.store:'Check price at '+offer.store}
          <ArrowRight size={16} aria-hidden="true"/></A>}
      </div>
      {offer?.affiliate&&<p className="small">Affiliate link. We may earn a commission. <A className="text-link" to="/affiliate-disclosure/">Disclosure</A></p>}
    </div>
  </article>;
}

function ComparisonTable({products,offers,differences=false,quick=false}){
  const groups=(quick?[[null,quickRows]]:specifications).map(([section,rows])=>[section,
    rows.map(([label,read])=>[label,products.map(item=>read(item,offers[item.id]))])
      .filter(([label,values])=>(label==='Current U.S. price'||values.some(value=>value!=null && value!=='Not applicable'))&&(!differences||knownDifference(values)))]).filter(([,rows])=>rows.length>0);
  return <>
    {differences&&groups.length===0&&<p className="compare-note" role="status">No verified differences in the listed specifications.</p>}
    {products.length>2&&<p className="compare-scroll-hint">Scroll the table to see all models.</p>}
    <div className={'table-scroll compare-table'+(products.length>2?' compare-table-wide':'')} role="region" tabIndex={0}
      aria-label={quick?'Key differences':'Coffee maker specifications'}>
      <table>
        <colgroup><col className="compare-feature-col"/>{products.map(item=><col key={item.id}/>)}</colgroup>
        <thead><tr><th scope="col">Feature</th>{products.map(item=><th scope="col" key={item.id}>
          {!quick&&(item.image||offers[item.id]?.image)&&<ModelPhoto item={item}/>}
          <A to={machinePath(item.id)}>{item.name}</A>
        </th>)}</tr></thead>
        {groups.map(([section,rows])=><tbody key={section??'quick'}>
          {section&&<tr className="compare-spec-group"><th scope="rowgroup">{section}</th>{products.map(item=><td key={item.id} aria-hidden="true"/>)}</tr>}
          {rows.map(([label,values])=><tr key={label}><th scope="row">{label}</th>{values.map((value,index)=>{
            const item=products[index],offer=offers[item.id];
            return <td key={item.id} className={value==null?'compare-missing':undefined}>{label==='Current U.S. price'?
              value==null?'Price not verified':<>{usd.format(value)}<small>{offer.store}</small></>:
              value??'Not verified'}</td>;
          })}</tr>)}
        </tbody>)}
        {!quick&&<tbody><tr><th scope="row">Source</th>{products.map(item=><td key={item.id}>
          <A className="text-link" to={machinePath(item.id)+'#sources'}>Model references <ArrowRight size={15} aria-hidden="true"/></A>
          <small>Reviewed <time dateTime={item.retailerSource?.checkedAt ?? item.checkedAt}>{item.retailerSource?.checkedAt ?? item.checkedAt}</time></small>
        </td>)}</tr></tbody>}
      </table>
    </div>
  </>;
}

export function CostComparison({products,example=false}){
  const [years,setYears]=useState('3');
  const [cups,setCups]=useState('2');
  const [entries,setEntries]=useState({});
  const [ready,setReady]=useState(false);
  const [,refresh]=useState(0);
  const single=products.length===1;
  const ids=products.map(m=>m.id).join(',');
  useEffect(()=>{
    const load=()=>{
      const common=readDraft('routine');
      if(['1','3','5'].includes(common.years))setYears(common.years);
      if(typeof common.cups==='string')setCups(common.cups);
      setReady(true);
      setEntries(readDraft('costs'));
      refresh(n=>n+1);
    };
    load();
    const refreshNotes=()=>refresh(n=>n+1);
    window.addEventListener('brewchoice:notes',refreshNotes);
    window.addEventListener('pageshow',load);
    return ()=>{window.removeEventListener('brewchoice:notes',refreshNotes);window.removeEventListener('pageshow',load)};
  },[]);
  function routine(nextCups,nextYears){
    setCups(nextCups);setYears(nextYears);
    saveDraft('routine',{years:nextYears,cups:nextCups});
  }
  function edit(id,field,value){
    const updated={...entries,[id]:{...entries[id],[field]:value}};
    if(value===undefined)delete updated[id][field];
    setEntries(updated);saveDraft('costs',updated);
  }
  const fields=[['purchase','Machine price ($)'],['supplies','Supplies per cup ($)'],['accessories','Setup extras ($)'],['annual','Annual upkeep ($)']];
  const estimates=products.map(item=>{
    const stores=merchantOptions(item.id);
    const own=ready&&storedOffer(item,stores);
    const quote=stores.find(x=>x.price!==null);
    const draft=entries[item.id]??{};
    const purchase=own?own.amount/100:quote?.price;
    const source=own?'Your entry at '+own.store+(own.includesShipping?' including shipping':' before shipping'):quote?'Current item price at '+quote.store:null;
    return {purchase,source,...draft};
  });
  const costs=estimates.map(data=>ownershipCost({...data,years,cups}));
  const hasCost=costs.some(Boolean)&&!example;
  useEffect(()=>{if(hasCost)journey('cost_result',{count:products.length})},[hasCost,ids]);
  useEffect(()=>{if(!single&&!example)journey('compare',{count:products.length})},[ids,example]);
  const twoTotals=costs.length===2&&costs.every(Boolean);
  return <section id={single?undefined:"ownership"} className={'compare-section'+(single?' one-cost compare-page':'')}><div className={single?'compare-panel':'shell compare-panel'}>
    <SectionHead title={single?"What will it cost to own?":"Compare Ownership Costs"} body="Include a grinder or other one-time purchases in setup extras. Leave optional extras and upkeep blank to exclude them."/>
    <div className="compare-calculator">
      <div className="compare-cost-common">
        <label>Cups per day<input type="number" min=".01" step=".01" value={cups} onChange={event=>routine(event.target.value,years)}/></label>
        <label>Ownership period<select value={years} onChange={event=>routine(cups,event.target.value)}>
          <option value="1">1 year</option><option value="3">3 years</option><option value="5">5 years</option>
        </select></label>
      </div>
      <div className="compare-cost-grid">{products.map((item,index)=><article className="compare-cost-model" key={item.id}>
        <div className="compare-cost-title">{item.image&&<ModelPhoto item={item}/>}<h3>{item.name}</h3></div>
          {estimates[index].source&&<p className="small">
            {entries[item.id]?.purchase!=null?<button type="button" className="text-link" onClick={()=>edit(item.id,'purchase',undefined)}>Use {estimates[index].source.toLowerCase()}</button>:estimates[index].source}
          </p>}
          {!single&&<A className="text-link" to={machinePath(item.id)+'#stores'}>Compare stores →</A>}
        <div className="compare-cost-fields">{fields.map(([field,label])=><label key={field}>{label}
          <input type="number" step=".01" min="0" value={estimates[index][field]??''} onChange={e=>edit(item.id,field,e.target.value)} />
        </label>)}</div>
        <A className="text-link" to={'/tools/coffee-cost-calculator/?model='+item.id}>Calculate supplies per cup →</A>
        {costs[index]?<div className="compare-cost-result" aria-live="polite"><strong>{usd.format(costs[index].total)}</strong>
          <p>{usd.format(costs[index].perCup)} per cup over {years} {years==='1'?'year':'years'}</p></div>:
          <p className="small" aria-live="polite">{estimates[index].purchase>0?'Enter supplies per cup to estimate ownership costs.':'Enter the machine price and supplies per cup.'}</p>}
      </article>)}</div>
      <div className="compare-cost-foot">
        {twoTotals&&<strong>Difference over {years} {years==='1'?'year':'years'} · {usd.format(Math.abs(costs[0].total-costs[1].total))}</strong>}
        <p>Totals use 365 days per year. Include coffee, pods and filters only once. No tax is added.</p>
        <button type="button" className="text-link" onClick={()=>{const next={...entries};products.forEach(m=>delete next[m.id]);saveDraft('costs',next);setEntries(next);routine('2','3')}}>Reset cost inputs</button>
      </div>
    </div>
  </div></section>;
}

function CompareReading({currentPath}){
  return <>
    <section className="compare-section"><div className="shell compare-panel compare-related">
      <SectionHead title="More Coffee Maker Comparisons" body="See how specific models differ in everyday use."/>
      <div className="compare-related-grid">{comparisonGuides.filter(guide=>pairPath(guide.ids)!==currentPath).map(guide=>
        <article key={guide.title}>
          <div className="compare-related-images">{guide.ids.map(id=><ModelPhoto key={id} item={findMachine(id)} caption/>)}</div>
          <div><h3>{guide.title}</h3><p>{guide.description}</p>
            <A className="text-link" to={pairPath(guide.ids)}>See this comparison <ArrowRight size={16} aria-hidden="true"/></A></div>
        </article>)}</div>
    </div></section>
    <section className="compare-section"><div className="shell compare-panel compare-faq">
      <div><h2>Coffee Maker Comparison FAQs</h2><A className="text-link" to="/methodology/">How we choose and compare <ArrowRight size={16} aria-hidden="true"/></A></div>
      <div>{faqs.map(([title,body])=><article key={title}><h3>{title}</h3><p>{body}</p></article>)}
        <A className="text-link" to={toolPath('kitchen-fit')}>Check counter fit <ArrowRight size={16} aria-hidden="true"/></A>
      </div>
    </div></section>
  </>;
}

export function Compare({initialPair,selection,setSelection,savedCompare,saveCompare}){
  const fixed=initialPair.length===2;
  const isExample=!fixed&&selection.length===0;
  const ids=fixed?initialPair:isExample?examplePair:selection;
  const products=ids.map(findMachine).filter(Boolean);
  const currentPath=fixed?pairPath(ids):'/compare/';
  const guide=comparisonGuides.find(item=>pairPath(item.ids)===pairPath(ids));
  const offers=Object.fromEntries(products.map(item=>[item.id,merchantOptions(item.id)[0]]));
  const [picker,setPicker]=useState(null);
  const [diff,setDiff]=useState(false);
  const [share,setShare]=useState('');
  const [copied,setCopied]=useState(false);
  const isSaved=savedCompare.length===ids.length&&savedCompare.every((id,i)=>id===ids[i]);
  const compared=products.length>=2;

  function change(next){
    setSelection(next);
    if(parseComparisonHash(window.location.hash)!==null){
      window.history.replaceState(window.history.state,'',next.length?comparisonUrl(next):'/compare/');
    }
    setCopied(false);
    setShare('');
  }

  async function shareComparison(){
    const url=new URL(fixed?currentPath:comparisonUrl(ids),window.location.origin).href;
    setShare(url);
    setCopied(false);
    try{await navigator.clipboard.writeText(url);setCopied(true);}catch{}
  }

  function pick(id){
    change(picker.replace?ids.map(current=>current===picker.replace?id:current):[...ids,id]);
    setPicker(null);
  }

  return <div className="compare-page">
    <div className="shell compare-intro">
      <nav aria-label="Breadcrumb"><A to="/">Home</A><span aria-hidden="true"> / </span>{fixed?<A to="/compare/">Compare</A>:<span aria-current="page">Compare</span>}</nav>
      <h1>{fixed?guide?.title??products.map(item=>item.name).join(' vs '):'Compare Coffee Makers'}</h1>
      <p className="lead">{fixed?guide?.description??'See how these two coffee makers compare side by side.':
        'Compare up to four models by brew style, size, and what they cost to use.'}</p>
    </div>
    <section className="shell compare-workspace" aria-label="Comparison builder">
      <div className="compare-toolbar">
        <div><strong>{isExample?'Example comparison':fixed?'Model comparison':'Your comparison'}</strong>
          <p>{isExample?'Use this pair or choose your own models.':products.length+' of 4 models · U.S. specifications'}</p></div>
        <div className="compare-actions">
          {fixed?<Button kind="secondary" to={comparisonUrl(ids)}>Edit in Compare <ArrowRight size={17} aria-hidden="true"/></Button>:
            <Button kind="secondary" disabled={products.length===4} onClick={()=>setPicker({})}>
              <MagnifyingGlass size={17} aria-hidden="true"/> {products.length===4?'4 models selected':'Find or add a model'}
            </Button>}
          <Button kind="compact" disabled={!compared} onClick={()=>saveCompare(ids)}>{isSaved?'Saved':'Save'}</Button>
          <Button kind="compact" disabled={!compared} onClick={shareComparison}>Share</Button>
          {isExample&&<Button onClick={()=>change(ids)}>Use this pair <ArrowRight size={17} aria-hidden="true"/></Button>}
          {!fixed&&!isExample&&<Button kind="compact" onClick={()=>change([])}>Clear</Button>}
          {!fixed&&savedCompare.length>=2&&!isSaved&&<Button kind="compact" onClick={()=>change(savedCompare)}>Load saved</Button>}
        </div>
      </div>
      {share&&<div className="compare-share" role="status">
        <label>{copied?'Link copied':'Copy this comparison link'}<input value={share} readOnly onFocus={event=>event.target.select()}/></label>
      </div>}
      <div className="compare-model-grid">
        {products.map((item,index)=><ModelCard key={item.id} item={item} index={index} offer={offers[item.id]} editable={!fixed}
          onReplace={()=>setPicker({replace:item.id})} onRemove={()=>change(ids.filter(id=>id!==item.id))} isExample={isExample}/>)}
        {!compared&&<article className="compare-add-slot"><Plus size={28} aria-hidden="true"/><h2>Add one more coffee maker</h2>
          <Button kind="secondary" onClick={()=>setPicker({})}>Choose a model</Button></article>}
      </div>
      {!fixed&&<ModelPicker picker={picker} products={products} onCancel={()=>setPicker(null)} onPick={pick}/>}
    </section>
    {compared&&<>
      <section id="differences" className="compare-section"><div className="shell compare-panel">
        <SectionHead title="What’s Different?" body={guide?.verdict||'Start with how much you brew at once, the coffee you use, and how much work each machine needs.'}/>
        <div className="compare-decisions">{products.map(item=><article key={item.id}><ModelPhoto item={item} caption/>
          <div><h3>{item.name}</h3><p>{item.detail}</p><p><strong>Consider</strong> {item.tradeoff}</p></div>
        </article>)}</div>
        <ComparisonTable products={products} offers={offers} quick/>
      </div></section>
      <section id="specs" className="compare-section"><div className="shell compare-panel compare-specs">
        <div className="compare-spec-header">
          <SectionHead title="Full Specifications" body="Check measurements, workflow, and sources for each model."/>
          <div className="compare-switch" role="group" aria-label="Visible specifications">
            <button type="button" aria-pressed={!diff} onClick={()=>setDiff(false)}>All specs</button>
            <button type="button" aria-pressed={diff} onClick={()=>setDiff(true)}>Differences only</button>
          </div>
        </div>
        <ComparisonTable products={products} offers={offers} differences={diff}/>
        <p className="compare-note">Confirm the exact regional model and leave room to open the lid and remove the carafe or water tank.</p>
      </div></section>
      <CostComparison products={products} example={isExample}/>
    </>}
    <CompareReading currentPath={currentPath}/>
  </div>;
}
