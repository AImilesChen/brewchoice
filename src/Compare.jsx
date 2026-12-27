import React, {useEffect, useRef, useState} from 'react';
import {ArrowRight, Heart, MagnifyingGlass, Plus, X} from '@phosphor-icons/react';
import {A, Button, IconButton} from './ui.jsx';
import {machinePath} from './cards.jsx';
import {activeOffers, findMachine, merchantOptions} from './catalog.mjs';
import {comparisonGuides, comparisonUrl, examplePair, pairPath, parseComparisonHash, advantage, comparisonPrice} from './compare.mjs';
import {directoryInventory,filterDirectory,directoryTypes} from './machine-directory.mjs';
import {guidesById} from './product-guides.mjs';
import {buildQuotes} from './product-market.mjs';
import {recordedPrices} from './approved-quotes.mjs';
import {CostComparison} from './CostComparison.jsx';
import {ComparisonChart} from './ComparisonChart.jsx';
import './compare.css';

const money = value => '$'+value.toFixed(2);
const shortName = item => item.name.length>29 ? item.brand+' '+item.model : item.name;

function Photo({item,eager=false}){
  return item.image ? <img src={item.image} width="220" height="200" alt={item.name}
    loading={eager?'eager':'lazy'} decoding="async"/> : <span>Photo unavailable</span>;
}

function ModelPicker({picker,products,rows,market,onCancel,onPick}){
  const dialog=useRef(null);
  const [query,setQuery]=useState(picker.query||'');
  const [style,setStyle]=useState('');
  useEffect(()=>{
    const element=dialog.current;
    element.showModal();
    element.querySelector('input').focus();
    return ()=>element.close();
  },[]);
  const matches=filterDirectory(rows,{q:query,style})
    .filter(({item})=>picker.fresh||!products.some(product=>product.id===item.id));
  return <dialog className="compare-picker" ref={dialog} aria-labelledby="compare-picker-title" onCancel={onCancel}>
    <header><h2 id="compare-picker-title">{picker.replace?'Replace '+shortName(findMachine(picker.replace)):'Add a coffee maker'}</h2>
      <IconButton label="Close model picker" onClick={onCancel}><X size={20}/></IconButton>
    </header>
    <div className="compare-picker-fields">
      <label>Search models<input type="search" placeholder="Brand or model" value={query} onChange={event=>setQuery(event.target.value)}/></label>
      <label>Brewing style<select value={style} onChange={event=>setStyle(event.target.value)}>
        <option value="">All styles</option>
        {directoryTypes.map(value=><option key={value}>{value}</option>)}
      </select></label>
    </div>
    <p role="status">{matches.length} matching {matches.length===1?'model':'models'}</p>
    {matches.length?<ul className="compare-picker-models">{matches.map(({item})=><li key={item.id}>
      <Photo item={item}/>
      <div><strong>{item.name}</strong><p>{item.model} · {item.type}</p><b>{market[item.id].label}</b></div>
      <Button kind="secondary" aria-label={(picker.replace?'Replace with ':'Add ')+item.name}
        onClick={()=>onPick(item.id)}>{picker.replace?'Replace':'Add'}</Button>
    </li>)}</ul>:<button type="button" className="text-link" onClick={()=>{setQuery('');setStyle('')}}>Reset filters</button>}
    {!picker.fresh&&<p>Selected · {products.map(shortName).join(' / ')}</p>}
  </dialog>;
}

function ModelCard({item,price,editable,onReplace,onRemove,saved,onSave}){
  const path=machinePath(item.id);
  const {quote,count,label,flagged}=price;
  return <article className="compare-model">
    <div className="compare-model-controls">
      <IconButton label={'Save '+item.name} aria-pressed={saved} onClick={()=>onSave(item.id)}>
        <Heart size={20} weight={saved?'fill':'regular'}/>
      </IconButton>
      {editable&&<>
        <button type="button" aria-label={'Replace '+item.name} onClick={onReplace}>Replace</button>
        <IconButton label={'Remove '+item.name} onClick={onRemove}><X size={17}/></IconButton>
      </>}
    </div>
    <A className="compare-photo" to={path}><Photo item={item} eager/></A>
    <div className="compare-name">
      <small>{item.type} · {item.model}</small>
      <h2><A to={path}>{item.name}</A></h2>
    </div>
    <div className="compare-price">
      <strong>{label}</strong>
      {quote&&<p>at {quote.store}</p>}
      {flagged&&<A className="compare-flag" to={path+'#stores'}>{money(flagged.price)} · Verify seller</A>}
    </div>
    <div className="compare-model-actions">
      <Button to={quote?path+'#stores':path}>{quote?'View '+count+' prices':'View model'} <ArrowRight size={16}/></Button>
      {(quote||recordedPrices(item.id).length>0)&&<A to={path+'#history'}>Price history</A>}
    </div>
  </article>;
}

function Decision({items,market}){
  const guide=comparisonGuides.find(g=>pairPath(g.ids)===pairPath(items.map(item=>item.id)));
  const sorted=items.filter(item=>market[item.id].quote).sort((a,b)=>market[a.id].quote.price-market[b.id].quote.price);
  const low=sorted[0];
  const high=sorted.at(-1);
  const gap=sorted.length===items.length ? market[high.id].quote.price-market[low.id].quote.price : null;
  return <section id="differences" className="shell compare-decision">
    <h2>Which coffee maker should you buy?</h2>
    {guide&&<p>{guide.verdict}</p>}
    <div className="compare-choices" style={{'--columns':items.length}}>
      {items.map(item=>{
        const edge=advantage(item,items.filter(other=>other!==item));
        const cheaper=gap>0&&market[item.id].quote.price===market[low.id].quote.price;
        return <article key={item.id}>
          <h3>{shortName(item)}</h3>
          {(cheaper||edge)&&<strong>{[cheaper?'Lowest price':'',edge].filter(Boolean).join(' · ')}</strong>}
          <p>{guidesById[item.id]?.verdict||item.detail} {item.tradeoff}</p>
        </article>;
      })}
    </div>
    {gap!==null&&<div className="compare-gap">
      {gap===0?<strong>Same starting price</strong>:<>
        <strong>{items.length===2?'Is '+shortName(high)+' worth the extra '+money(gap)+'?':money(gap)+' between the lowest and highest starting prices'}</strong>
        <p>{items.length===2 ? <>{guide?.premium?.[high.id]||guidesById[high.id]?.routine||high.detail} At one drink a day for three years, the difference is {money(gap/1095)} per drink before supplies.</>
          : shortName(low)+' has the lowest starting price. Compare setup and supplies for the full picture.'}</p>
      </>}
      <A to="#ownership">Compare ownership costs ↓</A>
    </div>}
  </section>;
}

function Related({currentPath,market}){
  return <section className="shell compare-section compare-related">
    <h2>Popular coffee maker comparisons</h2>
    <div className="compare-related-grid">{comparisonGuides.filter(guide=>pairPath(guide.ids)!==currentPath).map(guide=>
      <A key={guide.title} to={pairPath(guide.ids)}>
        <div>{guide.ids.map(id=><div key={id}><Photo item={findMachine(id)}/><b>{market[id].label}</b></div>)}</div>
        <h3>{guide.title} →</h3><p>{guide.description}</p>
      </A>)}</div>
  </section>;
}

function useSmallScreen(){
  const [small,setSmall]=useState(false);
  useEffect(()=>{
    const screen=window.matchMedia('(max-width: 900px)');
    const update=()=>setSmall(screen.matches);
    update();
    screen.addEventListener('change',update);
    return ()=>screen.removeEventListener('change',update);
  },[]);
  return small;
}

export function Compare({initialPair,selection,setSelection,savedCompare,saveCompare,saved,onSave,snapshotAt,children}){
  const fixed=initialPair.length===2;
  const example=!fixed&&selection.length===0;
  const ids=fixed?initialPair:example?examplePair:selection;
  const products=ids.map(findMachine).filter(Boolean);
  const currentPath=fixed?pairPath(ids):'/compare/';
  const guide=comparisonGuides.find(item=>pairPath(item.ids)===currentPath);
  const heading=guide?.title||(fixed?products.map(shortName).join(' vs '):'Compare Coffee Makers Side by Side');
  const [picker,setPicker]=useState(null);
  const [share,setShare]=useState('');
  const [copied,setCopied]=useState(false);
  const [unit,setUnit]=useState('in');
  const [baseline,setBaseline]=useState('');
  const [challenger,setChallenger]=useState('');
  const [all,setAll]=useState(false);
  const small=useSmallScreen();
  const limited=small&&products.length>2&&!all;
  const first=products.find(m=>m.id===baseline)||products[0];
  const rivals=products.filter(m=>m!==first);
  const second=rivals.find(m=>m.id===challenger)||rivals[0];
  const visible=limited?[first,second]:products;
  const isSaved=savedCompare.join(',')===ids.join(',');
  const compared=products.length>=2;
  const now=snapshotAt??Date.now();
  const quotes=snapshotAt?buildQuotes(now):activeOffers(now);
  const rows=directoryInventory(quotes);
  const market={};
  const allIds=new Set([...ids,...rows.map(row=>row.item.id),...comparisonGuides.flatMap(g=>g.ids)]);
  for(const id of allIds){
    const price=comparisonPrice(merchantOptions(id,{now,quotes}));
    market[id]={...price,label:price.quote?money(price.quote.price):'Price unavailable'};
  }

  function change(next){
    setSelection(next);
    if(parseComparisonHash(window.location.hash)!==null){
      window.history.replaceState(window.history.state,'',next.length?comparisonUrl(next):'/compare/');
    }
    setCopied(false);
    setShare('');
    setAll(false);
    setBaseline('');
    setChallenger('');
  }

  async function shareComparison(){
    const url=new URL(fixed?currentPath:comparisonUrl(ids),window.location.origin).href;
    setShare(url);
    setCopied(false);
    try{await navigator.clipboard.writeText(url);setCopied(true);}catch{}
  }

  function pick(id){
    if(picker.fresh)change([id]);
    else if(picker.replace){
      change(ids.map(current=>current===picker.replace?id:current));
      if(limited){
        setBaseline(first.id===picker.replace?id:first.id);
        setChallenger(second.id===picker.replace?id:second.id);
      }
    }else{
      change([...ids,id]);
      setBaseline(first.id);
      setChallenger(id);
    }
    setPicker(null);
  }

  function remove(id){
    const remaining=ids.filter(current=>current!==id);
    change(remaining);
    if(limited&&remaining.length>2){
      const other=remaining.find(current=>current!==first.id&&current!==second.id);
      setBaseline(first.id===id?other:first.id);
      setChallenger(second.id===id?other:second.id);
    }
  }

  return <div className="compare-page" data-snapshot={snapshotAt||undefined}>
    <div className="shell compare-intro">
      <nav aria-label="Breadcrumb"><A to="/">Home</A> / {fixed?<><A to="/compare/">Compare</A> / {heading}</>:'Compare'}</nav>
      <h1>{heading}</h1>
      <p>{guide?.description||'Compare up to four coffee makers by price, features, size and running costs.'}</p>
    </div>
    <section className="shell compare-workspace" aria-label="Comparison builder">
      <div className="compare-toolbar">
        {fixed?<Button to={comparisonUrl(ids)}>Edit in Compare <ArrowRight size={17}/></Button>:
          <button type="button" className="model-search" disabled={products.length===4} onClick={()=>setPicker({fresh:example})}>
            {products.length===4?'4 models selected':<><MagnifyingGlass size={19}/>{example?'Search by brand or model':'Add a model'}<Plus size={17}/></>}
          </button>}
        <div className="compare-actions">
          {example&&<Button onClick={()=>change(ids)}>Use this pair</Button>}
          <Button kind="compact" disabled={!compared} onClick={()=>saveCompare(ids)}>{isSaved?'Saved':'Save'}</Button>
          <Button kind="compact" disabled={!compared} onClick={shareComparison}>Share</Button>
          {!fixed&&!example&&<Button kind="compact" onClick={()=>change([])}>Clear</Button>}
          {!fixed&&savedCompare.length>=2&&!isSaved&&<Button kind="compact" onClick={()=>change(savedCompare)}>Load saved</Button>}
        </div>
      </div>
      {share&&<div className="compare-share" role="status">
        <label>{copied?'Link copied':'Copy this comparison link'}<input value={share} readOnly onFocus={event=>event.target.select()}/></label>
      </div>}
      {example&&<nav className="compare-examples" aria-label="Example comparisons">
        <b>Example</b>{comparisonGuides.map(({ids:pair,title})=>
          <A key={title} to={pairPath(pair)}>{title}</A>)}
      </nav>}
      {small&&products.length>2&&<div className="compare-mobile">
        {!all&&<>
          <label>Keep in view<select value={first.id} onChange={event=>{
            setBaseline(event.target.value);
            if(event.target.value===second.id)setChallenger(first.id);
          }}>{products.map(m=><option key={m.id} value={m.id}>{shortName(m)}</option>)}</select></label>
          <label>Compare with<select value={second.id} onChange={event=>setChallenger(event.target.value)}>
            {rivals.map(m=><option key={m.id} value={m.id}>{shortName(m)}</option>)}
          </select></label>
        </>}
        <button type="button" className="text-link" onClick={()=>setAll(!all)}>{all?'Compare two at a time':'Show all '+ids.length+' models'}</button>
      </div>}
      <div className="compare-model-grid" style={{'--columns':Math.max(2,visible.length)}}>
        {visible.map(item=><ModelCard key={item.id} item={item} price={market[item.id]} editable={!fixed}
          onReplace={()=>setPicker({replace:item.id})} onRemove={()=>remove(item.id)}
          saved={saved.includes(item.id)} onSave={onSave}/>)}
        {!compared&&<article className="compare-add-slot">
          <Button kind="secondary" onClick={()=>setPicker({})}><Plus size={18}/> Choose a model</Button>
        </article>}
      </div>
      <div className="compare-jumps">
        <small>US prices before tax and shipping. Flagged offers excluded from estimates.</small>
        {compared&&<><A to="#differences">Verdict</A><A to="#specs">Specs</A><A to="#ownership">Costs</A></>}
        {(!fixed||guide)&&<A to="#buying-guide">Buying guide</A>}
      </div>
      {picker&&<ModelPicker picker={picker} products={products} market={market} rows={rows} onCancel={()=>setPicker(null)} onPick={pick}/>}
    </section>
    {compared&&<>
      <Decision items={visible} market={market}/>
      <ComparisonChart items={visible} market={market} unit={unit} setUnit={setUnit}/>
      <CostComparison products={visible} example={example} market={market}/>
    </>}
    <Related currentPath={currentPath} market={market}/>
    {children}
  </div>;
}
