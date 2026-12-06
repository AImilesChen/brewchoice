import React, {useRef, useState} from 'react';
import {ArrowDown, ArrowRight, ArrowUpRight, Check, ImageSquare, Plus} from '@phosphor-icons/react';
import {A, Button, Empty} from './ui.jsx';
import {machinePath} from './cards.jsx';
import {findMachine, machines, merchantOptions} from './catalog.mjs';
import {comparisonUrl} from './compare.mjs';
import './buying-category.css';

const firstPageSize = 3;
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});

export function BuyingLink({to, children, ...props}){
  return <A className="buying-link" to={to} {...props}>{children}<ArrowRight size={17} aria-hidden="true"/></A>;
}

export function BuyingModelPhoto({item, thumbnail=false, featured=false, href, sponsored, preview, illustration}){
  const [failed,setFailed] = useState([]);
  const listing = merchantOptions(item.id).find(option=>option.image&&!failed.includes(option.image.url))?.image;
  const exact = [listing?.url, item.image, preview].find(src=>src&&!failed.includes(src));
  const src = exact || (!failed.includes(illustration) ? illustration : null);
  const image = src
    ? <img src={src} alt={exact&&!thumbnail?item.name:''} width={780} height={780} loading={featured?undefined:'lazy'} decoding="async"
        onError={()=>setFailed(current=>[...current,src])}/>
    : <span className="buying-photo-missing">
        <ImageSquare size={thumbnail?24:30} aria-hidden="true"/>
        {!thumbnail&&<span>Model photo unavailable</span>}
      </span>;
  if(thumbnail)return <span className="buying-table-photo">{image}
    {src&&!exact&&<small>Brewing style illustration</small>}
  </span>;
  return <figure className="buying-photo">
    {href?<A to={href} rel={sponsored} aria-label={'View '+item.name}>{image}</A>:image}
    {src&&!exact&&<figcaption>Brewing style illustration</figcaption>}
  </figure>;
}

export function CardOffer({merchant}){
  return <>
    {merchant?.price!=null&&<p className="buying-price">{usd.format(merchant.price)} at {merchant.store}</p>}
    {merchant?.affiliate&&<p className="buying-disclosure">Affiliate link. We may earn a commission.</p>}
  </>;
}

export function CompareToggle({item,selected,onCompare}){
  return <Button kind="compact" aria-pressed={selected} aria-label={'Compare '+item.name} onClick={()=>onCompare(item.id)}>
    {selected?<Check size={16} aria-hidden="true"/>:<Plus size={16} aria-hidden="true"/>}{selected?'Added':'Compare'}
  </Button>;
}

function PickCard({pick,preview,facts,selected,onCompare}){
  const {item, label, reason, note, illustration} = pick;
  const merchant = merchantOptions(item.id)[0];
  const details = machinePath(item.id);
  const sponsored = merchant?.affiliate?'sponsored nofollow':undefined;
  return <article className="buying-card buying-pick">
    <BuyingModelPhoto item={item} featured href={merchant?.url??details} sponsored={sponsored} preview={preview} illustration={illustration}/>
    <div className="buying-pick-copy">
      <p className="buying-fit">{label}</p>
      <h3>{item.name}</h3>
      <p className="buying-reason">{reason}</p>
      {facts&&<p className="buying-facts">{facts(item)}</p>}
      <p className="buying-note"><strong>Keep in mind</strong> {note??item.tradeoff}</p>
      <CardOffer merchant={merchant}/>
      <div className="buying-actions">
        {merchant
          ? onCompare
            ? <A className="buying-link" to={merchant.url} rel={sponsored}>View at {merchant.store}<ArrowUpRight size={16} aria-hidden="true"/></A>
            : <><Button to={merchant.url} rel={sponsored}>View at {merchant.store}<ArrowUpRight size={16} aria-hidden="true"/></Button>
              <BuyingLink to={details}>Model details</BuyingLink></>
          : <Button kind="secondary" to={details}>View model details<ArrowRight size={16} aria-hidden="true"/></Button>}
        {onCompare&&<CompareToggle item={item} selected={selected} onCompare={onCompare}/>}
      </div>
    </div>
  </article>;
}

export function Comparison({id, comparison, picks, photo}){
  const {title, intro, rows, note, verdict, alternate, illustration, swipe, action, headingAction, verdictLabel} = comparison;
  const titleId = id+'-compare-title';
  const swipeId = id+'-compare-swipe';
  return <section id={id+'-compare'} className="buying-section buying-compare" aria-labelledby={titleId}>
    <div className="buying-width">
      {headingAction
        ? <div className="buying-heading buying-compare-heading"><div><h2 id={titleId}>{title}</h2><p>{intro}</p></div>
          <BuyingLink to={headingAction[1]}>{headingAction[0]}</BuyingLink></div>
        : <div className="buying-heading"><h2 id={titleId}>{title}</h2><p>{intro}</p></div>}
      {swipe&&<p className="buying-swipe" id={swipeId}>{swipe}</p>}
      <div className="buying-table" role={swipe?'region':undefined} tabIndex={swipe?0:undefined}
        aria-labelledby={swipe?titleId:undefined} aria-describedby={swipe?swipeId:undefined}>
        <table role="table" aria-labelledby={titleId}>
          <thead role="rowgroup"><tr role="row">
            <th scope="col" role="columnheader" className="buying-feature-heading">Feature</th>
            {picks.map(({item,shortName,fit})=><th scope="col" role="columnheader" key={item.id}>
              <BuyingModelPhoto item={item} thumbnail preview={photo(item.id)} illustration={illustration?.(item)}/>
              <span>{shortName}</span>{fit&&<small>{fit}</small>}
            </th>)}
          </tr></thead>
          <tbody role="rowgroup">{rows.map(([label,spec,keyModel])=><tr role="row" key={label}>
            <th role="rowheader" scope="row">{label}</th>
            {picks.map(({item})=><td role="cell" key={item.id} className={item.id===keyModel?'buying-emphasis':undefined}>
              {spec(item)??'Not verified'}
            </td>)}
          </tr>)}</tbody>
        </table>
      </div>
      {verdict&&note&&<p className="buying-compare-note">{note}</p>}
      {(!headingAction||note||verdict||action)&&<div className="buying-compare-tail">
        <p>{verdict?<><strong>{verdictLabel??'Choosing between these?'}</strong> {verdict}</>:note}</p>
        <Button kind="secondary" to={action?.[1]??comparisonUrl(picks.map(({item})=>item.id))}>
          {action?.[0]??'Compare full specs'}<ArrowRight size={17} aria-hidden="true"/>
        </Button>
      </div>}
      {alternate&&<div className="buying-compare-alternate">
        <p>{alternate[0]}</p><BuyingLink to={alternate[2]}>{alternate[1]}</BuyingLink>
      </div>}
    </div>
  </section>;
}

function CatalogCard({item, highlight, selected, onCompare, preview, facts, illustration}){
  const details = machinePath(item.id);
  const merchant = merchantOptions(item.id)[0];
  const sponsored = merchant?.affiliate?'sponsored nofollow':undefined;
  const [, name, description] = highlight??[];
  return <article className="buying-card buying-catalog-card">
    <BuyingModelPhoto item={item} href={merchant?.url??details} sponsored={sponsored} preview={preview} illustration={illustration}/>
    <div className="buying-catalog-copy">
      <h3>{name??item.name}</h3>
      <p>{description??item.detail}</p>
      {facts&&<p className="buying-facts">{facts(item)}</p>}
      <CardOffer merchant={merchant}/>
      <div className="buying-actions">
        {merchant
          ? <A className="buying-link" to={merchant.url} rel={sponsored}>View at {merchant.store}<ArrowUpRight size={16} aria-hidden="true"/></A>
          : <BuyingLink to={details}>View model details</BuyingLink>}
        <CompareToggle item={item} selected={selected} onCompare={onCompare}/>
      </div>
      {merchant&&<BuyingLink to={details}>Model details</BuyingLink>}
    </div>
  </article>;
}

function CategoryCatalog({id, catalog, photo, selection, onCompare}){
  const {type, plural, title, intro, example, highlights, filterOptions, facts, illustration, footer,
    pageSize=firstPageSize} = catalog;
  const [filters,setFilters] = useState({});
  const [limit,setLimit] = useState(pageSize);
  const search = useRef(null);
  const featured = new Map(highlights.map(row=>[row[0],row]));
  const items = [
    ...highlights.map(([id])=>findMachine(id)).filter(item=>item?.type===type),
    ...machines.filter(item=>item.type===type&&!featured.has(item.id)),
  ];
  const query = filters.query?.trim().toLowerCase()??'';
  const models = items.filter(item=>
    (item.name+' '+item.model).toLowerCase().includes(query) &&
    filterOptions.every(([key,,,,matches])=>!filters[key]||matches(item,filters[key],filters)));
  const count = Math.min(limit,models.length);
  const filtering = Boolean(query)||filterOptions.some(([key])=>filters[key]);
  const titleId = id+'-catalog-title';

  function updateFilter(key,value){
    setFilters(current=>({...current,[key]:value}));
    setLimit(pageSize);
  }
  function clear(){
    setFilters({});
    setLimit(pageSize);
    search.current?.focus();
  }
  return <section className="buying-section buying-width" id={id+'-models'} aria-labelledby={titleId}>
    <div className="buying-heading"><h2 id={titleId}>{title}</h2><p>{intro}</p></div>
    <div className="buying-filter" role="group" aria-label={'Filter '+plural}>
      <label>Search by model<input ref={search} type="search" value={filters.query??''} placeholder={'e.g. '+example}
        onChange={event=>updateFilter('query',event.target.value)}/></label>
      {filterOptions.map(([key,label,initial,options])=><label key={key}>{label}
        <select value={filters[key]??''} onChange={event=>updateFilter(key,event.target.value)}>
          <option value="">{initial}</option>
          {options.map(([value,text])=><option value={value} key={value}>{text}</option>)}
        </select>
      </label>)}
    </div>
    <div className="buying-catalog-status">
      <p role="status">{models.length} {models.length===1?'model':'models'}{count>0&&' · Showing '+count}</p>
      {filtering&&models.length>0&&<button className="buying-link" type="button" onClick={clear}>Clear filters</button>}
    </div>
    {models.length>0
      ? <div className="buying-grid">
          {models.slice(0,count).map(item=><CatalogCard key={item.id} item={item} highlight={featured.get(item.id)}
            selected={selection.includes(item.id)} onCompare={onCompare} preview={photo(item.id)}
            facts={facts} illustration={illustration?.(item)}/>)}
        </div>
      : <Empty title={'No '+plural+' match'} body="Try a different filter or clear your selections to see every model." action="Clear filters" onClick={clear}/>}
    {count<models.length&&<div className="buying-load-more">
      <Button kind="secondary" onClick={()=>setLimit(current=>current+6)}>Show more {plural}<ArrowDown size={17} aria-hidden="true"/></Button>
    </div>}
    {footer}
  </section>;
}

function ChoosingGuide({id, guide}){
  const titleId = id+'-buying-title';
  const faqId = id+'-faq-title';
  return <>
    <section className="buying-section buying-guide" aria-labelledby={titleId}><div className="buying-reading">
      {guide.image
        ? <div className="buying-guide-banner">
            <div><h2 id={titleId}>{guide.title}</h2><p>{guide.intro}</p></div>
            <img src={guide.image[0]} alt={guide.image[1]} width={guide.image[2]} height={guide.image[3]} loading="lazy" decoding="async"/>
          </div>
        : <div className="buying-heading"><h2 id={titleId}>{guide.title}</h2><p>{guide.intro}</p></div>}
      {guide.topics.map(([title,body,action,link,visual])=>{
        const copy = <><h3>{title}</h3><p>{body}</p>{link&&<BuyingLink to={link}>{action}</BuyingLink>}</>;
        return <div className={'buying-guide-item'+(visual?' buying-guide-illustrated':'')} key={title}>
          {visual?<><div>{copy}</div>{visual}</>:copy}
        </div>;
      })}
      <aside className="buying-method">
        <h3>How we choose these models</h3><p>{guide.method}</p>
        <BuyingLink to="/methodology/">Read our selection method</BuyingLink>
      </aside>
    </div></section>
    <section className="buying-section buying-reading buying-faq" aria-labelledby={faqId}>
      <div className="buying-heading"><h2 id={faqId}>{guide.faqTitle}</h2></div>
      {guide.faqs.map(([title,body,action,link])=><div className="buying-faq-item" key={title}>
        <h3>{title}</h3><p>{body}</p>{link&&<BuyingLink to={link}>{action}</BuyingLink>}
      </div>)}
    </section>
  </>;
}

export function BuyingCategory({config,selection,onCompare,children}){
  const {id, breadcrumb, title, intro, pickTitle, pickIntro, picks, photo, comparison, catalog, guide,
    heroActions, pickCompare, pickFacts} = config;
  const titleId = id+'-page-title';
  const picksId = id+'-picks-title';
  const recommendations = picks.map(pick=>({...pick,item:findMachine(pick.id)})).filter(pick=>pick.item);
  return <div className={'buying-page '+id+'-buying-page'}>
    <section className="buying-hero" aria-labelledby={titleId}><div className="buying-width">
      <nav className="buying-crumb" aria-label="Breadcrumb">
        <A to="/">Home</A><span aria-hidden="true">/</span><A to="/best/">Best Picks</A>
        <span aria-hidden="true">/</span><span aria-current="page">{breadcrumb}</span>
      </nav>
      <div className="buying-hero-inner">
        <div><h1 id={titleId}>{title}</h1><p>{intro}</p></div>
        {heroActions
          ? <nav className="buying-hero-actions" aria-label="On this page">{heroActions.map(([label,to],index)=>
              <Button key={to} kind={index===0?'primary':'secondary'} to={to}>{label}<ArrowDown size={17} aria-hidden="true"/></Button>)}</nav>
          : <Button kind="secondary" to="/finder/">Try the Coffee Maker Finder<ArrowRight size={17} aria-hidden="true"/></Button>}
      </div>
    </div></section>
    <section className="buying-section buying-width buying-picks" aria-labelledby={picksId}>
      <div className="buying-heading"><h2 id={picksId}>{pickTitle}</h2>{pickIntro&&<p>{pickIntro}</p>}</div>
      <div className="buying-grid">{recommendations.map(pick=><PickCard key={pick.item.id} pick={pick}
        preview={photo(pick.item.id)} facts={pickFacts} selected={selection.includes(pick.item.id)}
        onCompare={pickCompare?onCompare:undefined}/>)}</div>
    </section>
    <Comparison id={id} comparison={comparison} picks={recommendations} photo={photo}/>
    <CategoryCatalog id={id} catalog={catalog} photo={photo} selection={selection} onCompare={onCompare}/>
    {children}
    <ChoosingGuide id={id} guide={guide}/>
  </div>;
}
