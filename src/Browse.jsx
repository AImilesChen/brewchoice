import React,{useState} from 'react';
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
 'sharing-a-pot':{name:'Coffee makers for sharing a pot',group:'Use case',test:m=>m.batch},
 'glass-brewers':{name:'Coffee makers with glass brewing vessels',group:'Material',test:m=>['bodum-chambord-34','bodum-pour-over-34','moccamaster-kbgv-select'].includes(m.id)},
};
const detailRows=[
 ['Model','model'],['Brewing style','type'],['Capacity','capacity'],['Grinder or coffee format','grind'],
 ['Milk features','milk'],['Tamping','tamping'],['Workflow','workflow'],['Width','width'],['Height','height'],['Depth','depth'],['Voltage','voltage'],['Routine care','care']
];
export const specValue=(item,key)=>typeof item[key]==='number'?item[key]+' in':item[key]??'Not verified';

export function Catalog({path,selection,onCompare}){
 const segment=path.split('/')[2]||'';
 const category=categories.find(c=>slug(c[0])===segment);
 const max=Number(segment.match(/^coffee-makers-under-(\d+)$/)?.[1]);
 const brand=path.startsWith('/brands/')?brands.find(b=>slug(b)===segment):null;
 const picks=path.startsWith('/best/');
 const collection=Object.hasOwn(collections,segment)?collections[segment]:null;
 const [filter,setFilter]=useState('');
 const [maker,setMaker]=useState('');
 const [query,setQuery]=useState('');
 const [order,setOrder]=useState('Curated order');
 const [show,setShow]=useState(false);
 const live=activeOffers();
 const products=machines.filter(m=>
  (!category||m.type===category[3])&&(!brand||m.brand===brand)&&(!collection||collection.test(m))&&
  (!max||offerUnder(max,m.id,live))&&(!filter||m.type===filter)&&(!maker||m.brand===maker)&&
  (m.name+' '+m.model+' '+m.type).toLowerCase().includes(query.trim().toLowerCase())
 );
 if(order==='Brand A–Z')products.sort((a,b)=>a.name.localeCompare(b.name,'en'));
 const title=category?category[0]:max?'Coffee makers under $'+max:collection?collection.name:brand?brand+' coffee makers':'Explore coffee makers';
 const intro=category?.[1] ?? brandSummaries.find(([name])=>name===brand)?.[1] ?? 'Narrow your options by brewing style, then compare the details that matter.';
 const finderPath=max?'/finder/?budget='+max:'/finder/';
 const filtering=Boolean(filter||maker||query);
 const clear=()=>{setFilter('');setMaker('');setQuery('');};
 return <div className="shell page">
  <A className="breadcrumb" to={max?budgetGuidePath:picks&&segment?'/best/':'/'}>{max?'By Budget':picks&&segment?'Best Picks':'Home'}</A>
  <StandardHead eyebrow={picks?'Best Picks':'Machine catalog'} title={title} body={intro}><Button to={finderPath} kind="secondary">{max?'Use this budget in the Finder':'Try the Finder'} <ArrowRight size={17}/></Button></StandardHead>
  {max>0&&<p className="notice"><Info size={20}/> Includes only current verified USD offers. Check the final price at the merchant.</p>}
  {segment==='small-kitchens'&&<p className="notice"><Info size={20}/> Listed body width up to 9 in. Confirm opening and refill clearance before buying.</p>}
  <div className="catalog-layout">
   <aside className={'filters '+(show?'filters-open':'')} aria-label="Filters">
    <h2><Funnel size={20}/> Filters</h2>
    <label>Search by model<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search models"/></label>
    <label>Brewing style<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">All types</option>{categories.map(c=><option key={c[3]}>{c[3]}</option>)}</select></label>
    <label>Brand<select value={maker} onChange={e=>setMaker(e.target.value)}><option value="">All brands</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
    <Button kind="secondary" onClick={clear}>Clear filters</Button>
   </aside>
   <section className="catalog-main">
    <div className="results-bar"><span role="status">{products.length} coffee {products.length===1?'maker':'makers'}</span><Button className="mobile-filter" kind="compact" aria-expanded={show} onClick={()=>setShow(!show)}><Funnel size={16}/> Filters</Button><label className="sort">Sort by<select value={order} onChange={e=>setOrder(e.target.value)}><option>Curated order</option><option>Brand A–Z</option></select></label></div>
    {products.length?<div className="three-grid catalog-grid">{products.map(item=><ProductCard key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div>:
     <Empty title={max?'No verified offers within this budget':'No coffee makers match these filters'} body={max?'Use the Finder to compare models for your preferences, then check the current price with the retailer.':'Try changing your filters or browse the full catalog.'} action={filtering?'Clear filters':max?'Use this budget in the Finder':'Browse all coffee makers'} to={filtering?undefined:max?finderPath:'/machines/'} onClick={filtering?clear:undefined}/>}
   </section>
  </div>
 </div>;
}
export function Product({item,selection,saved,onCompare,onSave}){
 const related=machines.filter(p=>p.type===item.type&&p.id!==item.id).slice(0,3);
 const retailer=item.retailerSource;
 const date=retailer?.checkedAt ?? item.checkedAt;
 return <div className="shell page">
  <A className="breadcrumb" to="/machines/">Coffee makers</A>
  <div className="product-detail">
   {item.image?<div className="detail-photo"><img src={item.image} alt={item.name}/></div>:<section className="product-spec-panel panel"><Label>Model details</Label><h2>Specifications</h2><p className="small">US market documentation. Confirm the exact model before you buy.</p><dl className="spec-list">{detailRows.filter(([,key])=>item[key]!=null).map(([name,key])=><div key={key}><dt>{name}</dt><dd>{specValue(item,key)}</dd></div>)}</dl></section>}
   <div className="product-summary">
    <div className="meta-row"><Label>{item.type}</Label><span className="status">Research-based overview</span></div>
    <h1>{item.name}</h1><p className="lead">{item.detail}</p><p className="tradeoff"><strong>What to consider</strong><br/>{item.tradeoff}</p>
    <div className="actions"><Button kind="secondary" aria-pressed={selection.includes(item.id)} onClick={()=>onCompare(item.id)}>{selection.includes(item.id)?<Check size={18}/>:<Plus size={18}/>} Compare</Button>
    <Button kind="secondary" aria-pressed={saved.includes(item.id)} onClick={()=>onSave(item.id)}><Heart size={18} weight={saved.includes(item.id)?'fill':'regular'}/>{saved.includes(item.id)?'Saved':'Save'}</Button></div>
    <MerchantLinks item={item}/>
   </div>
  </div>
  <div className="detail-lower"><section>{item.image&&<><h2>Specifications</h2><dl className="spec-list">{detailRows.map(([name,key])=><div key={key}><dt>{name}</dt><dd>{specValue(item,key)}</dd></div>)}</dl></>}
   <h2 id="sources">Sources and verification</h2><p><A to={retailer?.url ?? item.source} className="text-link">{retailer ? retailer.store + ' product listing' : item.brand + ' product information'} <ArrowRight size={16} aria-hidden="true"/></A></p><p>Reviewed on <time dateTime={date}>{date}</time>. Check the current retailer listing for the exact model, regional variant and included accessories.</p></section>
   <section><h2>Before you buy</h2><p>Compare the accessories, clearance, care routine and consumables needed for the model you’re considering.</p><div className="detail-actions"><A className="text-link" to={toolPath('kitchen-fit')+'?model='+item.id}>Check the fit in your kitchen <ArrowRight size={16}/></A><A className="text-link" to={toolPath('coffee-cleaning-schedule')+'?model='+item.id}>Plan cleaning for this model <ArrowRight size={16}/></A><A className="text-link" to="/methodology/">How we choose and compare <ArrowRight size={16}/></A></div></section>
  </div>
  {related.length>0&&<section className="section related-products"><SectionHead title="Compare alternatives"/><div className="three-grid">{related.map(other=><ProductCard key={other.id} item={other} selected={selection.includes(other.id)} onCompare={onCompare}/>)}</div></section>}
 </div>;
}
