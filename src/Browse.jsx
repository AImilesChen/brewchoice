import {useInventory} from './Storefront.jsx';
import {fitsWidth, searchMachines} from './discovery.mjs';
import {guidesById} from './product-guides.mjs';
import {recommendationPrice,shoppingOffers,buildQuotes,priceSummary,productGraph,productIdentity} from './product-market.mjs';
import {dollars} from './pricing.mjs';
import {merchantOptions} from './catalog.mjs';
import {pairPath,comparisonUrl,comparisonGuides} from './compare.mjs';
import {CostComparison} from './CostComparison.jsx';
import React,{useState,useEffect} from 'react';
import {bodyLabel} from './kitchen-fit.mjs';
import {ArrowRight,Check,Funnel,Heart,Info,Plus} from '@phosphor-icons/react';
import {A,Button,Empty,StandardHead} from './ui.jsx';
import {ProductCard,MerchantLinks,machinePath,toolPath} from './cards.jsx';
import {activeOffers,brandSummaries,categories,findMachine,machines,slug} from './catalog.mjs';
import {budgetGuidePath} from './shopping.mjs';

export const brands=[...new Set(machines.map(item=>item.brand))].sort();
export const collections={
 'built-in-grinder':{name:'Coffee makers with a grinder',group:'Feature',test:m=>m.grind==='Built-in grinder'},
 'automatic-milk':{name:'Coffee makers with automatic milk preparation',group:'Feature',test:m=>m.milk==='Automatic milk preparation'},
 'small-kitchens':{name:'Coffee makers for small kitchens',group:'Use case',test:m=>m.width&&m.width<=9},
 'glass-brewers':{name:'Coffee makers with glass brewing vessels',group:'Material',test:m=>['bodum-chambord-34','bodum-pour-over-34','moccamaster-kbgv-select'].includes(m.id)},
};
const detailRows=[
 ['Model','model'],['Brewing style','type'],['Capacity','capacity'],['Grinder or coffee format','grind'],
 ['Water reservoir','reservoir'],['Bean hopper','hopper'],['Milk features','milk'],['Tamping','tamping'],['Workflow','workflow'],['Width','width'],['Height','height'],['Depth','depth'],['Voltage','voltage'],['Routine care','care']
];
export const specValue=(item,key)=>typeof item[key]==='number'?bodyLabel(item,key):item[key]??'Not verified';

export function Catalog({path,selection,onCompare}){
 const segment=path.split('/')[2]||'';
 const category=categories.find(c=>slug(c[0])===segment);
 const max=Number(segment.match(/^coffee-makers-under-(\d+)$/)?.[1]);
 const brand=path.startsWith('/brands/')?brands.find(b=>slug(b)===segment):null;
 const picks=path.startsWith('/best/');
 const collection=Object.hasOwn(collections,segment)?collections[segment]:null;
 const [params,setParams]=useState({});
 const [show,setShow]=useState(false);
 useEffect(()=>{
   const load=()=>setParams(Object.fromEntries(new URLSearchParams(location.search)));
   load();window.addEventListener('popstate',load);
   return ()=>window.removeEventListener('popstate',load);
 },[]);
 function update(changes){
   const next={...params,...changes};
   for(const key in next)if(!next[key])delete next[key];
   const url=new URL(location.href);
   url.search=new URLSearchParams(next);
   history.replaceState(null,'',url);
   setParams(next);
 }
 const {q:query='',style:filter='',brand:maker='',store='',width='',grinder='',milk='',batch='',minPrice='',under='',sort:order='',coverage=''}=params;
 const inventory=useInventory();
 const live=[...inventory.values()];
 const shops=[...new Set(live.flatMap(r=>r.prices.map(x=>x.store)))].sort();
 const listings=m=>shoppingOffers(inventory.get(m.id),store,minPrice,under);
 const count=m=>listings(m).filter(x=>x.price!=null).length;
 const price=m=>listings(m).find(x=>x.price!=null)?.price??Infinity;
 const products=searchMachines(query).filter(m=>inventory.has(m.id)&&
  (!category||m.type===category[3])&&(!brand||m.brand===brand)&&(!collection||collection.test(m))&&
  (!max||price(m)<max)&&(!filter||m.type===filter)&&(!maker||m.brand===maker)&&
  (!(store||minPrice||under)||listings(m).length>0)&&(!coverage||count(m)>=Number(coverage))&&
  (!width||fitsWidth(m,Number(width)))&&(!grinder||m.grind==='Built-in grinder')&&
  (!milk||m.milk==='Automatic milk preparation')&&(!batch||m[batch]===true)
 );
 if(order==='price')products.sort((a,b)=>price(a)-price(b));
 if(order==='stores')products.sort((a,b)=>count(b)-count(a)||price(a)-price(b));
 if(order==='Brand A–Z')products.sort((a,b)=>a.name.localeCompare(b.name,'en'));
 const title=category?category[0]:max?'Coffee makers under $'+max:collection?collection.name:brand?brand+' coffee makers':'Explore coffee makers';
 const intro=category?.[1] ?? brandSummaries.find(([name])=>name===brand)?.[1] ?? 'Narrow your options by brewing style, then compare the details that matter.';
 const finderPath=max?'/finder/?budget='+max:'/finder/';
 const labels={coverage:'Minimum prices',q:'Search',brand:'Brand',style:'Style',store:'Store',width:'Max width (in)',batch:'Serving',milk:'Automatic milk',grinder:'Built-in grinder',under:'Under $',minPrice:'From $'};
 const chips=Object.keys(labels).filter(key=>params[key]);
 const filtering=chips.length>0;
 const clear=()=>update(Object.fromEntries([...chips,'sort'].map(key=>[key,''])));
 return <div className="shell page">
  <A className="breadcrumb" to={max?budgetGuidePath:picks&&segment?'/best/':'/'}>{max?'By Budget':picks&&segment?'Best Picks':'Home'}</A>
  <StandardHead eyebrow={picks?'Best Picks':'Machine catalog'} title={title} body={intro}><Button to={finderPath} kind="secondary">{max?'Use this budget in the Finder':'Try the Finder'} <ArrowRight size={17}/></Button></StandardHead>
  {max>0&&<p className="notice"><Info size={20}/> Includes only current USD offers. Check the final price at the merchant.</p>}
  {segment==='small-kitchens'&&<p className="notice"><Info size={20}/> Listed body width up to 9 in. Confirm opening and refill clearance before buying.</p>}
  <div className="catalog-layout">
   <aside className={'filters '+(show?'filters-open':'')} aria-label="Filters">
    <h2><Funnel size={20}/> Filters</h2>
    <label>Model, store or use<input type="search" value={query} onChange={e=>update({q:e.target.value})} placeholder="Search models"/></label>
    <label>Brewing style<select value={filter} onChange={e=>update({style:e.target.value})}><option value="">All types</option>{categories.filter(c=>live.some(r=>r.item.type===c[3])).map(c=><option key={c[3]}>{c[3]}</option>)}</select></label>
    <label>Brand<select value={maker} onChange={e=>update({brand:e.target.value})}><option value="">All brands</option>{brands.filter(b=>live.some(r=>r.item.brand===b)).map(b=><option key={b}>{b}</option>)}</select></label>
    <label>Store<select value={store} onChange={e=>update({store:e.target.value,coverage:coverage==='1'?'1':''})}><option value="">All stores</option>{shops.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Price availability<select value={coverage} onChange={e=>update({coverage:e.target.value})}><option value="">All models</option><option value="1">Current price</option>{!store&&<><option value="4">4+ stores</option><option value="5">5+ stores</option></>}</select></label>
    <label>Serving size<select value={batch} onChange={e=>update({batch:e.target.value})}><option value="">Any size</option><option value="single">Single cup</option><option value="batch">Multiple cups</option></select></label>
    <label>Max width (in)<input type="number" min="0" step="any" value={width} onChange={e=>update({width:e.target.value})}/></label>
    <label className="option-check"><input type="checkbox" checked={!!grinder} onChange={e=>update({grinder:e.target.checked?'yes':''})}/>Built-in grinder</label>
    <label className="option-check"><input type="checkbox" checked={!!milk} onChange={e=>update({milk:e.target.checked?'yes':''})}/>Automatic milk</label>
    {live.length>0||under||minPrice?<><label>From (USD)<input type="number" min="0" value={minPrice} onChange={e=>update({minPrice:e.target.value})}/></label>
    <label>Under (USD)<input type="number" min="0" value={under} onChange={e=>update({under:e.target.value})}/></label>
    <p className="small">Price limits include verified offers only.</p></>:<A className="text-link" to={budgetGuidePath}>Shop by budget →</A>}
    <Button kind="secondary" onClick={clear}>Clear filters</Button>
   </aside>
   <section className="catalog-main">
    {filtering&&<div className="shop-chips">{chips.map(key=><button key={key} onClick={()=>update({[key]:''})}>{labels[key]} {params[key]==='yes'?'':params[key]} ×</button>)}</div>}
    <div className="results-bar"><span role="status">{products.length} coffee {products.length===1?'maker':'makers'}</span><Button className="mobile-filter" kind="compact" aria-expanded={show} onClick={()=>setShow(!show)}><Funnel size={16}/> Filters</Button><label className="sort">Sort by<select value={order} onChange={e=>update({sort:e.target.value})}><option value="">Relevance</option>{live.length>0&&<><option value="price">Lowest price</option><option value="stores">Most prices</option></>}<option>Brand A–Z</option></select></label></div>
    {products.length?<div className="three-grid catalog-grid">{products.map(item=><ProductCard store={store} minPrice={minPrice} under={under} key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div>:
     <Empty title={max?'No verified offers within this budget':'No coffee makers match these filters'} body={max?'Use the Finder to compare models for your preferences, then check the current price with the retailer.':'Try changing your filters or browse the full catalog.'} action={filtering?'Clear filters':max?'Use this budget in the Finder':'Browse all coffee makers'} to={filtering?undefined:max?finderPath:'/machines/'} onClick={filtering?clear:undefined}/>}
   </section>
  </div>
 </div>;
}
function DetailPhoto({item}){
 const dialog=React.useRef(null);
 return <div className="detail-photo">
  <button className="open-photo" type="button" aria-label={'Enlarge photo of '+item.name} onClick={()=>dialog.current.showModal()}>
   <img src={item.image} alt={item.name}/><span>Enlarge +</span>
  </button>
  <dialog className="photo-zoom" ref={dialog} aria-label={item.name} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <form method="dialog"><strong>{item.name}</strong><button type="submit">Close ×</button></form>
   <img src={item.image} alt={item.name}/>
  </dialog>
 </div>;
}
function pairLink(first,second){
 const ids=[first.id,second.id];
 return comparisonGuides.some(g=>pairPath(g.ids)===pairPath(ids))?pairPath(ids):comparisonUrl(ids);
}

function Alternatives({item,peers,quotes,now}){
 const products=[item,...peers];
 const lows=products.map(m=>recommendationPrice(priceSummary(merchantOptions(m.id,{now,quotes})).prices)?.amount);
 const rows=[['Model','model'],['Coffee','grind'],['Milk','milk'],['Tamping','tamping'],
   ['Capacity','capacity'],['Width','width'],['Workflow','workflow']];
 return <section className="pd-section" id="alternatives">
  <h2>How does the {item.name} compare?</h2>
  <div className="pd-scroll">
   <table><thead><tr><th scope="col">Coffee maker</th>{products.map(m=><th key={m.id} scope="col">
     <A to={m===item?'#overview':machinePath(m.id)}><img width="110" height="110" loading="lazy" alt="" src={m.image}/>{m.name}</A>
   </th>)}</tr></thead>
   <tbody>
    <tr className="pd-low-row"><th scope="row">Comparison price</th>{products.map((m,index)=>{
     const price=lows[index];
     const diff=price==null||lows[0]==null||!index?null:price-lows[0];
     return <td key={m.id} data-model={m.name}>{price==null?'—':<A className="pd-value" to={(m===item?'':machinePath(m.id))+'#stores'}>{dollars(price)} →</A>}
       {diff!=null&&<small>{diff===0?'Same price':dollars(Math.abs(diff))+(diff>0?' more':' less')}</small>}</td>;
    })}</tr>
    <tr><th scope="row">Best fit</th>{products.map(m=><td key={m.id} data-model={m.name}>{guidesById[m.id].verdict}</td>)}</tr>
    {rows.filter(([,key])=>new Set(products.map(m=>m[key])).size>1).map(([name,key])=>
      <tr key={key}><th scope="row">{name}</th>{products.map(m=><td key={m.id} data-model={m.name}>{m[key]==null?'—':specValue(m,key)}</td>)}</tr>)}
    <tr><th scope="row">Compare</th><td data-model={item.name}>This model</td>{peers.map(m=><td key={m.id} data-model={m.name}><A className="text-link" to={pairLink(item,m)}>Side by side →</A></td>)}</tr>
   </tbody></table>
  </div>
  <A className="text-link" to={comparisonUrl(products.map(m=>m.id))}>Compare all three models →</A>
  {comparisonGuides.filter(guide=>guide.ids.includes(item.id)).map(guide=>
    <p key={guide.title}><A className="text-link" to={pairPath(guide.ids)}>{guide.title} · Buying guide →</A></p>)}
 </section>;
}

function costAdvice(item){
 if(item.type==='French press')return 'The reusable screen keeps paper filters off the shopping list. Include a kettle and grinder only if you need them. Divide the cost of each batch by the number of mugs you pour.';
 if(item.grind==='Separate grinder')return 'Allow for an espresso grinder if you buy beans. Include a scale and any baskets or milk pitchers missing from the box. For a fair comparison with a machine that grinds for you, add that one-time cost before comparing the totals.';
 if(item.grind==='Built-in grinder')return 'The grinder is built in. Count beans, cleaning supplies and any replacement filters separately. For a useful cost per cup, divide the price of a bag by the number of drinks you actually make with it, including the beans spent adjusting the grind.';
 if(item.id==='ninja-pb051')return 'Price a week of pods separately from a week of ground coffee. Divide the cost by the number of mugs you drink, then run both figures through the calculator. A large grounds setting may use more coffee than your usual pod.';
 if(item.id==='oxo-compact-cold-brew')return 'Work out how many drinks you get after diluting a batch of concentrate. Divide the cost of the grounds by that number, then add the milk or other ingredients you use in each glass.';
 if(!item.width)return 'Budget for the filters that fit this brewer, a way to heat water and a grinder if you buy whole beans. If you already have a kettle and a scale, leave those out of your setup costs.';
 return 'Check the filter size and whether a reusable basket is included. Add the cost of paper filters, ground coffee and any descaling supplies. Divide a batch by the mugs you actually pour, especially if part of the pot usually goes to waste.';
}

function Ownership({item}){
 const ref=React.useRef(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  function reveal(){
   if(location.hash==='#ownership'){
    ref.current.open=true;
    ref.current.scrollIntoView({block:'start',behavior:'instant'});
   }
  }
  reveal();
  window.addEventListener('hashchange',reveal);
  return ()=>window.removeEventListener('hashchange',reveal);
 },[]);
 return <details className="pd-cost" id="ownership" ref={ref} onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>Estimate the cost per cup <span>Machine, supplies and upkeep</span></summary>
  {open&&<CostComparison products={[item]}/>}
 </details>;
}

function Questions({item,guide,code,upc}){
 const questions=[...guide.faq,
  ['How do I check that two offers match?',
    'Look for '+code+(upc?' or '+(upc.length===13?'EAN ':'UPC ')+upc:'')+' on the retailer’s page. Match the US version, finish and included parts. A refurbished unit or a package with extra accessories can have a similar name and a very different price.'],
  ['When should I choose the '+findMachine(guide.peers[0]).name+' instead?',
    guide.choice],
  ['Which price should I use at checkout?',
   'Compare the delivered price for your ZIP code. An offer with a higher item price can cost less after delivery. Check whether pickup is required and who handles returns. On a marketplace, confirm the seller as well as the model before placing your order.']];
 return <section className="pd-section pd-faq" id="faq">
  <h2>{item.name} FAQ</h2>
  {questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
 </section>;
}

export function Product({item,snapshotAt,origin,selection,saved,onCompare,onSave}){
 const now=snapshotAt??Date.now();
 const quotes=snapshotAt?buildQuotes(now):activeOffers(now);
 const active=merchantOptions(item.id,{now,quotes});
 const {prices,low}=priceSummary(active);
 const lead=recommendationPrice(prices);
 const ties=prices.filter(p=>p.amount===lead?.amount);
 const guide=guidesById[item.id];
 const {label,code,upc,category,categoryPath}=productIdentity(item);
 const peers=guide?.peers.map(id=>findMachine(id));
 const date=item.reviewedAt??item.checkedAt;
 const retailer=item.retailerSource;
 const selected=selection.includes(item.id);
 const favorite=saved.includes(item.id);
 const features=[guide?.variant||item.type,guide?.variant==='Integrated grinder'?null:item.grind,item.milk!=='No milk system'&&item.milk,item.width&&specValue(item,'width')+' wide'].filter(Boolean);
 const advice=guide&&<section className="market-panel pd-fit"><h2>Is the {item.name} right for you?</h2>
  <p>{guide.routine}</p><A className="text-link" to={pairLink(item,peers[0])}>Compare with {peers[0].name} →</A></section>;
 // Publish price markup only after checking expiry against the visitor’s clock.
 const schema=productGraph(item,snapshotAt?[]:prices,origin,now);
 return <article className="shell pd-page" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replaceAll('<','\\u003c')}}/>
  <nav className="pd-trail" aria-label="Breadcrumb">
   <A to="/">Home</A><A to="/machines/">Coffee makers</A>
   {category&&<A to={categoryPath}>{category}</A>}<span aria-current="page">{item.name}</span>
  </nav>
  {prices.length>0&&<noscript>Prices are a dated snapshot. Check availability and the total at the store.</noscript>}
  <div id="overview" className={'pd-hero shop-detail'+(!item.image?' pd-info':'')}>
   {item.image&&<DetailPhoto item={item}/>}
   <div>
    <h1>{label}</h1>
    <p>{guide?.verdict||item.detail}</p>
    <ul>{[...new Set(features)].map(f=><li key={f}>{f}</li>)}</ul>
    {lead&&<div className="pd-low"><b>{dollars(lead.amount)}</b><strong>{ties.length>1?'at '+ties.length+' sellers':'at '+(lead.platform||lead.store)}</strong>{low<lead.amount&&<small>Verify lower offer · {dollars(low)}</small>}</div>}
    <div className="pd-actions">
     {low!=null?<Button to="#stores">Compare {prices.length} prices ↓</Button>:<Button to="#specs">See specifications ↓</Button>}
     <Button kind="secondary" aria-pressed={selected} onClick={()=>onCompare(item.id)}>{selected?<Check size={18}/>:<Plus size={18}/>}{selected?'Added':'Compare models'}</Button>
     <button className="pd-save" aria-pressed={favorite} onClick={()=>onSave(item.id)}><Heart size={19} weight={favorite?'fill':'regular'}/>{favorite?'Saved':'Save'}</button>
    </div>
   </div>
  </div>
  <nav className="pd-jumps" aria-label="On this page">
   {(active.length>0||guide)&&<A to="#stores">{low!=null?'Compare prices':'Stores'}</A>}
   <A to="#specs">Specifications</A>{guide&&<A to="#alternatives">Alternatives</A>}
   <A to="#ownership">Cost per cup</A>{guide&&<A to="#faq">FAQ</A>}
  </nav>
  {active.length>0||guide?<MerchantLinks item={item} variant={guide?.variant} active={active} now={now} aside={advice}/>:<div id="stores"/>}
  <section className="pd-section pd-spec" id="specs">
   <div><h2>Before you buy</h2><p>{guide?.limit||item.tradeoff}</p>
    {item.care&&<p>{item.care}</p>}{item.dimensionNote&&<p>{item.dimensionNote}</p>}
    {item.width&&<A className="text-link" to={toolPath('kitchen-fit')+'?model='+item.id}>Check your counter space →</A>}
    <A className="text-link" to={toolPath('coffee-cleaning-schedule')+'?model='+item.id}>Plan your cleaning schedule →</A>
    {guide&&<div className="pd-budget"><h3>What else will you need?</h3><p>{costAdvice(item)}</p><A className="text-link" to="#ownership">Estimate your costs →</A></div>}
   </div>
   <div><h2>{item.model||item.name} specifications</h2>
    <dl>{detailRows.filter(([,key])=>key!=='care'&&item[key]!=null).map(([name,key])=><div key={key}><dt>{name}</dt><dd>{specValue(item,key)}</dd></div>)}
     {code&&code!==item.model&&<div><dt>US version</dt><dd>{code}</dd></div>}
     {upc&&<div><dt>{upc.length===13?'EAN':'UPC'}</dt><dd>{upc}</dd></div>}
    </dl>
   </div>
  </section>
  {peers&&<Alternatives item={item} peers={peers} quotes={quotes} now={now}/>}
  <Ownership item={item}/>
  {guide&&<Questions item={item} guide={guide} code={code} upc={upc}/>}
  <section id="sources" className="pd-section pd-sources">
   <h2>Sources and verification</h2>
   <p>Specifications reviewed <time dateTime={date}>{date}</time>. Store prices are checked separately.</p>
   <div><A to={item.source}>{item.brand} product information ↗</A>
    {item.measurementSource&&item.measurementSource!==item.source&&<A to={item.measurementSource}>Body dimensions ↗</A>}
    {item.alternateSource&&<A to={item.alternateSource}>Other published dimensions ↗</A>}
    {retailer&&retailer.url!==item.source&&retailer.url!==item.measurementSource&&<A to={retailer.url}>{retailer.store} listing ↗</A>}
    <A to="/methodology/">How we compare</A>
    <A to={categoryPath}>{category?'Explore '+category.toLowerCase():'Browse coffee makers'} →</A>
    <A to={budgetGuidePath}>Best coffee makers by budget →</A>
   </div>
  </section>
 </article>;
}
