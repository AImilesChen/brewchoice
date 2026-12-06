import React, {useRef, useState} from 'react';
import {ArrowDown, ArrowRight, ArrowUpRight, Check, ImageSquare, Plus} from '@phosphor-icons/react';
import {A, Button, Empty} from './ui.jsx';
import {machinePath, toolPath} from './cards.jsx';
import {findMachine, machines, merchantOptions} from './catalog.mjs';
import {comparisonUrl} from './compare.mjs';
import {budgetGuidePath} from './shopping.mjs';
import './drip-coffee-makers.css';

const recommendations = [
  {
    id:'oxo-brew-8-cup', shortName:'OXO Brew 8-Cup', fit:'Mug or pot', label:'A mug or a pot',
    reason:'Brew straight into a mug or switch to the thermal carafe for a full pot.',
  },
  {
    id:'cuisinart-dcc-3400nas', shortName:'Cuisinart 12-Cup', fit:'Scheduled brew', label:'Coffee on a schedule',
    reason:'Set a start time the night before and serve from an insulated pot in the morning.',
    note:'Check for room to open the top under a cabinet.',
  },
  {
    id:'moccamaster-kbgv-select', shortName:'Moccamaster KBGV Select', fit:'Glass carafe', label:'A glass pot to share',
    reason:'Brew a half or full pot and see how much coffee is left in the glass carafe.',
    note:'Start brewing manually when you’re ready.',
  },
].map(pick=>({...pick, item:findMachine(pick.id)})).filter(pick=>pick.item);

const catalogHighlights = [
  ['fellow-aiden', 'Fellow Aiden Precision', 'Thermal carafe · Adjustable brew profiles'],
  ['breville-luxe-brewer-glass', 'Breville Luxe Brewer Glass', 'Glass carafe · Programmable start'],
  ['moccamaster-kbgt', 'Moccamaster KBGT', 'Thermal carafe · 1.25 L capacity'],
];
const catalogHighlightById = new Map(catalogHighlights.map(row=>[row[0],row]));
const dripCatalog = [
  ...catalogHighlights.map(([id])=>findMachine(id)).filter(Boolean),
  ...machines.filter(item=>item.type==='Drip'&&!catalogHighlightById.has(item.id)),
];
const brands = [...new Set(dripCatalog.map(item=>item.brand))].sort();
const emptyFilters = {query:'',carafe:'',size:'',start:'',brand:''};
const firstPageSize = 3;
const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});

// The reference pack is available only in the local design preview. Public builds use approved model imagery.
const previewPhotos = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/drip-picks-v1/photos/*.webp',{eager:true,query:'?inline',import:'default'})
  : {};
const previewNames = {
  'oxo-brew-8-cup':'oxo-8',
  'cuisinart-dcc-3400nas':'cuisinart',
  'moccamaster-kbgv-select':'moccamaster',
  'fellow-aiden':'fellow',
  'breville-luxe-brewer-glass':'breville',
  'moccamaster-kbgt':'kbgt',
};

const guideTopics = [
  ['Thermal vs. glass carafe',
    'A thermal carafe keeps coffee warm without a heating plate. It’s useful when you pour cups over several hours. A glass carafe makes the remaining coffee easy to see and works well when you serve most of a pot soon after brewing.'],
  ['Size the brewer for your usual batch',
    'Measure your daily mug in fluid ounces. If you usually make one mug, look for a dedicated mug setting. If you share a pot on weekends, compare full carafe volume and how the machine handles a smaller weekday batch.'],
  ['Check the timer, filters, and cabinet space',
    'A scheduled start is handy when you prep the night before. Check which filters the brewer uses, how you refill the tank, and how much room you need to lift the lid or pull out the basket.',
    'Check your counter space', toolPath('kitchen-fit')],
];
const faqs = [
  ['What is the best drip coffee maker for one person?',
    'Look for a model that brews directly into a mug or has a dedicated small-batch setting. Check the smallest amount it supports before choosing by total capacity.'],
  ['Is a 12-cup coffee maker big enough for four people?',
    'Compare the carafe volume in fluid ounces with four of your usual mugs. A “cup” on the machine can be smaller than the mug you actually use.'],
  ['What should I check on a budget drip coffee maker?',
    'Check the smallest batch, filter type, and whether it has the timer you need. Include filters and coffee in the ongoing cost, then confirm the current price with the retailer.',
    'Explore coffee makers by budget', budgetGuidePath],
];

function TextLink({to, children, ...props}){
  return <A className="drip-link" to={to} {...props}>{children}<ArrowRight size={17} aria-hidden="true"/></A>;
}

function ModelPhoto({item, thumbnail=false, featured=false, href, affiliate=false}){
  const [failed,setFailed] = useState([]);
  const listing = merchantOptions(item.id).find(option=>option.image&&!failed.includes(option.image.url))?.image;
  const preview = previewPhotos['../docs/ui/previews/drip-picks-v1/photos/'+previewNames[item.id]+'.webp'];
  const exact = [listing?.url, item.image, preview].find(src=>src&&!failed.includes(src));
  const illustration = item.carafe==='Glass' ? '/assets/drip.webp' : '/assets/budget-thermal-drip.webp';
  const src = exact || (featured&&!thumbnail&&!failed.includes(illustration) ? illustration : null);
  const image = src
    ? <img src={src} alt={exact&&!thumbnail?item.name:''} width={780} height={780} loading={featured?undefined:'lazy'} decoding="async"
        onError={()=>setFailed(current=>[...current,src])}/>
    : <span className="drip-photo-missing">
        <ImageSquare size={thumbnail?24:30} aria-hidden="true"/>
        {!thumbnail&&<span>Model photo unavailable</span>}
      </span>;
  if(thumbnail)return <span className="drip-table-photo" aria-hidden="true">{image}</span>;
  return <figure className="drip-photo">
    {href?<A to={href} rel={affiliate?'sponsored nofollow':undefined} aria-label={'View '+item.name}>{image}</A>:image}
    {src&&!exact&&<figcaption>Brewing style illustration</figcaption>}
  </figure>;
}

function priceLine(merchant){
  return merchant?.price!=null ? usd.format(merchant.price) : null;
}

function PickCard({pick}){
  const {item, label, reason, note} = pick;
  const merchant = merchantOptions(item.id)[0];
  const details = machinePath(item.id);
  const price = priceLine(merchant);
  const affiliate = merchant?.affiliate===true;
  return <article className="drip-card drip-pick">
    <ModelPhoto item={item} featured href={merchant?.url??details} affiliate={affiliate}/>
    <div className="drip-pick-copy">
      <p className="drip-fit">{label}</p>
      <h3>{item.name}</h3>
      <p className="drip-reason">{reason}</p>
      <p className="drip-note"><strong>Keep in mind</strong> {note??item.tradeoff}</p>
      {price&&<p className="drip-price">{price} at {merchant.store}</p>}
      {affiliate&&<p className="drip-disclosure">Affiliate link. We may earn a commission.</p>}
      <div className="drip-actions">
        {merchant
          ? <><Button to={merchant.url} rel={affiliate?'sponsored nofollow':undefined}>View at {merchant.store}<ArrowUpRight size={16} aria-hidden="true"/></Button>
              <TextLink to={details}>Model details</TextLink></>
          : <Button kind="secondary" to={details}>View model details<ArrowRight size={16} aria-hidden="true"/></Button>}
      </div>
    </div>
  </article>;
}

function startType(item){
  if(item.scheduledStart===false)return 'Manual start';
  if(item.scheduledStart===true)return 'Programmable';
  return item.scheduledStart;
}

const comparisonRows = [
  ['Small-batch option', item=>item.single?'One mug':item.smallBatch, 'oxo-brew-8-cup'],
  ['Rated capacity', item=>item.capacity?.replace(' manufacturer','').replace(' glass carafe','')],
  ['Carafe type', item=>item.warmingPlate&&item.carafe==='Glass'?'Glass and warming plate':item.carafe, 'moccamaster-kbgv-select'],
  ['Scheduled start', startType, 'cuisinart-dcc-3400nas'],
  ['Width × depth × height', item=>[item.width,item.depth,item.height].every(Number.isFinite)
    ? [item.width,item.depth,item.height].join(' × ')+' in' : null],
];

function Comparison(){
  return <section className="drip-section drip-compare" aria-labelledby="drip-compare-title">
    <div className="drip-width">
      <div className="drip-heading"><h2 id="drip-compare-title">Compare the Three Picks</h2>
        <p>See how much each machine brews, when it starts, and what fits your counter.</p></div>
      <div className="drip-table">
        <table role="table" aria-labelledby="drip-compare-title">
          <thead role="rowgroup"><tr role="row">
            <th scope="col" role="columnheader" className="drip-feature-heading">Feature</th>
            {recommendations.map(({item,shortName,fit})=><th scope="col" role="columnheader" key={item.id}>
              <ModelPhoto item={item} thumbnail/><span>{shortName}</span><small>{fit}</small>
            </th>)}
          </tr></thead>
          <tbody role="rowgroup">{comparisonRows.map(([label,spec,keyModel])=><tr role="row" key={label}>
            <th role="rowheader" scope="row">{label}</th>
            {recommendations.map(({item})=><td role="cell" key={item.id} className={item.id===keyModel?'drip-emphasis':undefined}>
              {spec(item)??'Not verified'}
            </td>)}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="drip-compare-tail">
        <p>Cup ratings follow each manufacturer. To compare serving sizes, check fluid ounces and measure your usual mug.</p>
        <Button kind="secondary" to={comparisonUrl(recommendations.map(({item})=>item.id))}>Compare full specs<ArrowRight size={17} aria-hidden="true"/></Button>
      </div>
    </div>
  </section>;
}

const filterOptions = [
  ['carafe','Carafe type','Any carafe',[['Thermal','Thermal'],['Glass','Glass']]],
  ['size','Batch size','Any batch size',[['mug','One mug'],['small','Small batch'],['pot','Full pot']]],
  ['start','Scheduled start','Any setting',[['programmed','Programmable'],['manual','Manual start']]],
  ['brand','Brand','All brands',brands.map(brand=>[brand,brand])],
];
const sizeMatches = {
  mug:item=>item.single&&!item.pod,
  small:item=>Boolean(item.smallBatch),
  pot:item=>item.batch,
};

function matchesFilters(item,{query,carafe,size,start,brand}){
  return (item.name+' '+item.model).toLowerCase().includes(query.trim().toLowerCase()) &&
    (!carafe || item.carafe===carafe) &&
    (!size || sizeMatches[size](item)) &&
    (!start || (start==='manual'?item.scheduledStart===false:Boolean(item.scheduledStart))) &&
    (!brand || item.brand===brand);
}

function CatalogCard({item,selected,onCompare}){
  const details = machinePath(item.id);
  const merchant = merchantOptions(item.id)[0];
  const affiliate = merchant?.affiliate===true;
  const [, name, description] = catalogHighlightById.get(item.id)??[];
  const price = priceLine(merchant);
  return <article className="drip-card drip-catalog-card">
    <ModelPhoto item={item} href={merchant?.url??details} affiliate={affiliate}/>
    <div className="drip-catalog-copy">
      <h3>{name??item.name}</h3>
      <p>{description??item.detail}</p>
      {price&&<p className="drip-price">{price} at {merchant.store}</p>}
      {affiliate&&<p className="drip-disclosure">Affiliate link. We may earn a commission.</p>}
      <div className="drip-actions">
        {merchant
          ? <A className="drip-link" to={merchant.url} rel={affiliate?'sponsored nofollow':undefined}>View at {merchant.store}<ArrowUpRight size={16} aria-hidden="true"/></A>
          : <TextLink to={details}>View model details</TextLink>}
        <Button kind="compact" aria-pressed={selected} aria-label={'Compare '+item.name} onClick={()=>onCompare(item.id)}>
          {selected?<Check size={16} aria-hidden="true"/>:<Plus size={16} aria-hidden="true"/>}{selected?'Added':'Compare'}
        </Button>
      </div>
      {merchant&&<TextLink to={details}>Model details</TextLink>}
    </div>
  </article>;
}

function DripCatalog({selection,onCompare}){
  const [filters,setFilters] = useState(emptyFilters);
  const [limit,setLimit] = useState(firstPageSize);
  const search = useRef(null);
  const models = dripCatalog.filter(item=>matchesFilters(item,filters));
  const count = Math.min(limit,models.length);
  const filtering = Object.entries(filters).some(([key,value])=>key==='query'?value.trim():value);
  function updateFilter(key,value){
    setFilters(current=>({...current,[key]:value}));
    setLimit(firstPageSize);
  }
  function clear(){
    setFilters(emptyFilters);
    setLimit(firstPageSize);
    search.current?.focus();
  }
  return <section className="drip-section drip-width" id="drip-models" aria-labelledby="drip-catalog-title">
    <div className="drip-heading"><h2 id="drip-catalog-title">Browse All Drip Coffee Makers</h2>
      <p>Narrow the list by the pot you want, the amount you brew, or a model you already have in mind.</p></div>
    <div className="drip-filter" role="group" aria-label="Filter drip coffee makers">
      <label>Search by model<input ref={search} type="search" value={filters.query} placeholder="e.g. Fellow Aiden"
        onChange={event=>updateFilter('query',event.target.value)}/></label>
      {filterOptions.map(([key,label,initial,options])=><label key={key}>{label}
        <select value={filters[key]} onChange={event=>updateFilter(key,event.target.value)}>
          <option value="">{initial}</option>
          {options.map(([value,text])=><option value={value} key={value}>{text}</option>)}
        </select>
      </label>)}
    </div>
    <div className="drip-catalog-status">
      <p role="status">{models.length} {models.length===1?'model':'models'}{count>0&&' · Showing '+count}</p>
      {filtering&&models.length>0&&<button className="drip-link" type="button" onClick={clear}>Clear filters</button>}
    </div>
    {models.length>0
      ? <div className="drip-grid">
          {models.slice(0,count).map(item=><CatalogCard key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}
        </div>
      : <Empty title="No drip coffee makers match" body="Try a different filter or clear your selections to see every model." action="Clear filters" onClick={clear}/>}
    {count<models.length&&<div className="drip-load-more">
      <Button kind="secondary" onClick={()=>setLimit(current=>current+6)}>Show more drip coffee makers<ArrowDown size={17} aria-hidden="true"/></Button>
    </div>}
  </section>;
}

function ChoosingGuide(){
  return <>
    <section className="drip-section drip-guide" aria-labelledby="drip-buying-title"><div className="drip-reading">
      <div className="drip-guide-banner">
        <div><h2 id="drip-buying-title">How to Choose a Drip Coffee Maker</h2>
          <p>Start with how much you drink and when you drink it. Then check what the machine needs on your counter.</p></div>
        <img src="/assets/home-guides.webp" alt="A glass carafe pouring drip coffee into a mug" width="1440" height="960" loading="lazy" decoding="async"/>
      </div>
      {guideTopics.map(([title,body,action,link])=><div className="drip-guide-item" key={title}>
        <h3>{title}</h3><p>{body}</p>{link&&<TextLink to={link}>{action}</TextLink>}
      </div>)}
      <aside className="drip-method">
        <h3>How we choose these models</h3>
        <p>We compare documented U.S. model specifications, including brew size, carafe, controls, and dimensions. Our picks highlight different routines and the trade-offs that come with them.</p>
        <TextLink to="/methodology/">Read our selection method</TextLink>
      </aside>
    </div></section>
    <section className="drip-section drip-reading drip-faq" aria-labelledby="drip-faq-title">
      <div className="drip-heading"><h2 id="drip-faq-title">Drip Coffee Maker FAQs</h2></div>
      {faqs.map(([title,body,action,link])=><div className="drip-faq-item" key={title}>
        <h3>{title}</h3><p>{body}</p>{link&&<TextLink to={link}>{action}</TextLink>}
      </div>)}
    </section>
  </>;
}

export function DripCoffeeMakers({selection,onCompare}){
  return <div className="drip-page">
    <section className="drip-hero" aria-labelledby="drip-page-title"><div className="drip-width">
      <nav className="drip-crumb" aria-label="Breadcrumb">
        <A to="/">Home</A><span aria-hidden="true">/</span><A to="/best/">Best Picks</A>
        <span aria-hidden="true">/</span><span aria-current="page">Drip Coffee Makers</span>
      </nav>
      <div className="drip-hero-inner">
        <div><h1 id="drip-page-title">Best Drip Coffee Makers</h1>
          <p>Compare drip brewers for one mug, a shared pot, or coffee on a schedule.</p></div>
        <Button kind="secondary" to="/finder/">Try the Coffee Maker Finder<ArrowRight size={17} aria-hidden="true"/></Button>
      </div>
    </div></section>
    <section className="drip-section drip-width drip-picks" aria-labelledby="drip-picks-title">
      <div className="drip-heading"><h2 id="drip-picks-title">Top Picks by Brewing Routine</h2></div>
      <div className="drip-grid">{recommendations.map(pick=><PickCard key={pick.item.id} pick={pick}/>)}</div>
    </section>
    <Comparison/>
    <DripCatalog selection={selection} onCompare={onCompare}/>
    <ChoosingGuide/>
  </div>;
}
