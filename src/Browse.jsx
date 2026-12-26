import {alternativePicks, fitsWidth, searchMachines} from './discovery.mjs';
import {scopedListings} from './pricing.mjs';
import {buyingNotes} from './store-directory.mjs';
import {merchantOptions} from './catalog.mjs';
import {pairPath,comparisonUrl,comparisonGuides} from './compare.mjs';
import {CostComparison} from './Compare.jsx';
import React,{useState,useEffect} from 'react';
import {bodyLabel} from './kitchen-fit.mjs';
import {ArrowRight,Check,Funnel,Heart,Info,Plus} from '@phosphor-icons/react';
import {A,Button,Empty,Label,SectionHead,StandardHead} from './ui.jsx';
import {ProductCard,MerchantLinks,machinePath,toolPath} from './cards.jsx';
import {activeOffers,brandSummaries,categories,findMachine,machines,offerUnder,slug} from './catalog.mjs';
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
 const live=activeOffers();
 const shops=[...new Set(machines.flatMap(m=>merchantOptions(m.id).map(x=>x.store)))].sort();
 const listings=m=>scopedListings(merchantOptions(m.id),store,minPrice,under);
 const count=m=>listings(m).filter(x=>x.price!=null).length;
 const price=m=>listings(m).find(x=>x.price!=null)?.price??Infinity;
 const products=searchMachines(query).filter(m=>
  (!category||m.type===category[3])&&(!brand||m.brand===brand)&&(!collection||collection.test(m))&&
  (!max||offerUnder(max,m.id,live))&&(!filter||m.type===filter)&&(!maker||m.brand===maker)&&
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
    <label>Brewing style<select value={filter} onChange={e=>update({style:e.target.value})}><option value="">All types</option>{categories.map(c=><option key={c[3]}>{c[3]}</option>)}</select></label>
    <label>Brand<select value={maker} onChange={e=>update({brand:e.target.value})}><option value="">All brands</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
    <label>Store<select value={store} onChange={e=>update({store:e.target.value,coverage:coverage==='1'?'1':''})}><option value="">All stores</option>{shops.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Price availability<select value={coverage} onChange={e=>update({coverage:e.target.value})}><option value="">All models</option><option value="1">Current price</option>{!store&&<><option value="2">2+ stores</option><option value="3">3+ stores</option></>}</select></label>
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
export function Product({item,selection,saved,onCompare,onSave}){
 const priced=merchantOptions(item.id).filter(x=>x.price!=null);
 const related=alternativePicks(item,machines,activeOffers());
 const note=buyingNotes[item.id];
 const retailer=item.retailerSource;
 const pair=note&&[item.id,note[3]];
 const fixedPair=pair&&comparisonGuides.some(g=>pairPath(g.ids)===pairPath(pair));
 const date=item.reviewedAt ?? item.checkedAt;
 return <div className="shell page">
  <A className="breadcrumb" to="/machines/">Coffee makers</A>
  <div className="product-detail shop-detail">
   {item.image?<DetailPhoto item={item}/>:<section className="product-spec-panel panel"><Label>Model details</Label><h2>Specifications</h2><p className="small">US market documentation. Confirm the exact model before you buy.</p><dl className="spec-list">{detailRows.filter(([,key])=>item[key]!=null).map(([name,key])=><div key={key}><dt>{name}</dt><dd>{specValue(item,key)}</dd></div>)}</dl></section>}
   <div className="product-summary">
    <div className="meta-row"><Label>{item.type}</Label><span className="status">Research-based overview</span></div>
    <h1>{item.name}</h1>
    {!!priced.length&&<div className="model-low"><A to="#stores">From ${priced[0].price.toFixed(2)} at {priced[0].store} · {priced.length} {priced.length===1?'seller':'sellers'} ↓</A><A to="#history">Price history ↓</A></div>}<p className="lead">{item.detail}</p>{!note&&<p className="tradeoff"><strong>What to consider</strong><br/>{item.tradeoff}</p>}
    {note&&<div className="buy-note"><strong>{note[0]}</strong><p>{note[1]}</p><p>{note[2]}</p>
      <A className="text-link" to={fixedPair?pairPath(pair):comparisonUrl(pair)}>Compare with {findMachine(note[3]).name} →</A></div>}
    <div className="actions"><Button kind="secondary" aria-pressed={selection.includes(item.id)} onClick={()=>onCompare(item.id)}>{selection.includes(item.id)?<Check size={18}/>:<Plus size={18}/>} Compare</Button>
    <Button kind="secondary" aria-pressed={saved.includes(item.id)} onClick={()=>onSave(item.id)}><Heart size={18} weight={saved.includes(item.id)?'fill':'regular'}/>{saved.includes(item.id)?'Saved':'Save'}</Button>
    {!priced.length&&<A className="text-link" to="#stores">View stores ↓</A>}
    <A className="text-link" to="#ownership">Estimate costs ↓</A></div>
    {item.dimensionNote&&<p className="small">{item.dimensionNote}</p>}
   </div>
  </div>
  <MerchantLinks item={item}/>
  <CostComparison products={[item]}/>
  <div className="detail-lower"><section>{item.image&&<><h2>Specifications</h2><dl className="spec-list">{detailRows.filter(([,key])=>item[key]!=null).map(([name,key])=><div key={key}><dt>{name}</dt><dd>{specValue(item,key)}</dd></div>)}</dl></>}
   <h2 id="sources">Sources and verification</h2>
   <p><A to={item.source} className="text-link">{item.brand} product information <ArrowRight size={16}/></A></p>
   {item.measurementSource && item.measurementSource!==item.source && <p><A className="text-link" to={item.measurementSource}>Body dimensions · {new URL(item.measurementSource).hostname}</A></p>}
   {item.alternateSource && <p><A className="text-link" to={item.alternateSource}>Other published dimensions</A></p>}
   {retailer && retailer.url!==item.source && retailer.url!==item.measurementSource && <p><A className="text-link" to={retailer.url}>{retailer.store} listing</A> · {retailer.checkedAt}</p>}
   <p>Last research update <time dateTime={date}>{date}</time>. Check the exact model, regional variant and included accessories before buying.</p></section>
   <section><h2>Before you buy</h2><p>Compare the accessories, clearance, care routine and consumables needed for the model you’re considering.</p><div className="detail-actions"><A className="text-link" to={toolPath('kitchen-fit')+'?model='+item.id}>Check the fit in your kitchen <ArrowRight size={16}/></A><A className="text-link" to={toolPath('coffee-cleaning-schedule')+'?model='+item.id}>Plan cleaning for this model <ArrowRight size={16}/></A><A className="text-link" to="/methodology/">How we choose and compare <ArrowRight size={16}/></A></div></section>
  </div>
  {related.length>0&&<section className="section related-products"><SectionHead title="Compare alternatives"/><div className="three-grid">{related.map(({item:other,reason})=><ProductCard reason={reason} key={other.id} item={other} selected={selection.includes(other.id)} onCompare={onCompare}/>)}</div></section>}
 </div>;
}
