import React,{useState} from 'react';
import {ArrowRight,ArrowsLeftRight,Check,Funnel,Heart,Info,Plus,X} from '@phosphor-icons/react';
import {A,Button,Empty,Label,SectionHead,StandardHead} from './ui.jsx';
import {ProductCard,MerchantLinks,machinePath,toolPath} from './cards.jsx';
import {activeOffers,brandSummaries,budgetTiers,categories,findMachine,machines,offerUnder,slug} from './catalog.mjs';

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
 ['Milk features','milk'],['Workflow','workflow'],['Width','width'],['Height','height'],['Depth','depth'],['Voltage','voltage'],['Routine care','care']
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
 const title=category?category[0]:max?'Coffee makers under $'+max:collection?collection.name:brand?brand+' coffee makers':picks?'Find coffee maker picks for your priorities':'Explore coffee makers';
 const intro=category?.[1] ?? brandSummaries.find(([name])=>name===brand)?.[1] ?? 'Narrow your options by brewing style, then compare the details that matter.';
 const clear=()=>{setFilter('');setMaker('');setQuery('');};
 return <div className="shell page">
  <A className="breadcrumb" to={picks&&segment?'/best/':'/'}>{picks&&segment?'Best Picks':'Home'}</A>
  <StandardHead eyebrow={picks?'Best Picks':'Machine catalog'} title={title} body={intro}><Button to="/finder/" kind="secondary">Try the Finder <ArrowRight size={17}/></Button></StandardHead>
  {picks&&!segment&&<div className="collection-groups">
   <div><h2>Browse by brewing style</h2><div className="chip-row">{categories.map(([name])=><A className="chip" key={name} to={'/best/'+slug(name)+'/'}>{name}</A>)}</div></div>
   <div><h2>Browse by features and needs</h2><div className="chip-row">{Object.entries(collections).map(([id,item])=><A className="chip" key={id} to={'/best/'+id+'/'}>{item.name}</A>)}</div></div>
   {live.length>0&&<div><h2>Browse by budget</h2><div className="chip-row">{budgetTiers.map(b=><A className="chip" key={b} to={'/best/coffee-makers-under-'+b+'/'}>Under ${b}</A>)}</div></div>}
  </div>}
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
     <Empty title={max?'No verified offers within this budget':'No coffee makers match these filters'} body={max?'Use the catalog to compare models and check prices with merchants.':'Try changing your filters or browse the full catalog.'} action={filter||maker||query?'Clear filters':'Browse all coffee makers'} to={filter||maker||query?undefined:'/machines/'} onClick={filter||maker||query?clear:undefined}/>}
   </section>
  </div>
 </div>;
}
export function Product({item,selection,saved,onCompare,onSave}){
 const related=machines.filter(p=>p.type===item.type&&p.id!==item.id).slice(0,3);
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
   <h2>Sources and verification</h2><p><a href={item.source} className="text-link">{item.brand} product information <ArrowRight size={16}/></a></p><p>Checked on <time dateTime={item.checkedAt}>{item.checkedAt}</time>. Check the current manufacturer information for regional variants or updated specifications.</p></section>
   <section><h2>Before you buy</h2><p>Compare the accessories, clearance, care routine and consumables needed for the model you’re considering.</p><div className="detail-actions"><A className="text-link" to={toolPath('kitchen-fit')+'?model='+item.id}>Check the fit in your kitchen <ArrowRight size={16}/></A><A className="text-link" to={toolPath('coffee-cleaning-schedule')+'?model='+item.id}>Plan cleaning for this model <ArrowRight size={16}/></A><A className="text-link" to="/methodology/">How we choose and compare <ArrowRight size={16}/></A></div></section>
  </div>
  {related.length>0&&<section className="section related-products"><SectionHead title="Compare alternatives"/><div className="three-grid">{related.map(other=><ProductCard key={other.id} item={other} selected={selection.includes(other.id)} onCompare={onCompare}/>)}</div></section>}
 </div>;
}
export function compareCost(price,annual,years){
 const values=[price,annual,years];
 if(values.some(value=>value===''||value==null))return null;
 const nums=values.map(Number);
 const total=nums[0]+nums[1]*nums[2];
 return nums.every(Number.isFinite)&&nums[0]>=0&&nums[1]>=0&&nums[2]>0&&Number.isFinite(total)?total:null;
}
function CostCompare({products}){
 const [years,setYears]=useState('5');
 const [entries,setEntries]=useState({});
 const change=(id,field,value)=>setEntries(all=>({...all,[id]:{...all[id],[field]:value}}));
 return <section className="section ownership"><SectionHead title="Estimate ownership cost" body="Enter your purchase price and annual consumables, maintenance and energy. Use the same assumptions for each model."/>
  <label className="years-field">Years<select value={years} onChange={e=>setYears(e.target.value)}><option>1</option><option>3</option><option>5</option></select></label>
  <div className="ownership-grid">{products.map(item=>{
   const data=entries[item.id]||{};
   const result=compareCost(data.purchase,data.annual,years);
   return <div className="panel cost-inputs" key={item.id}><h3>{item.name}</h3>
     <label>Purchase price (USD)<input type="number" step=".01" min="0" value={data.purchase??''} onChange={e=>change(item.id,'purchase',e.target.value)}/></label>
     <label>Annual running costs (USD)<input type="number" step=".01" min="0" value={data.annual??''} onChange={e=>change(item.id,'annual',e.target.value)}/></label>
     <p aria-live="polite">{result===null?'Enter both costs to see an estimate.':new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(result)+' over '+years+' year'+(years==='1'?'':'s')}</p>
   </div>;
  })}</div></section>;
}
export function Compare({initialPair,selection,setSelection,savedCompare,saveCompare}){
 const [pair,setPair]=useState(initialPair);
 const [diff,setDiff]=useState(false);
 const [next,setNext]=useState('');
 const ids=initialPair.length?pair:selection;
 const products=ids.map(findMachine).filter(Boolean);
 const available=machines.filter(m=>!ids.includes(m.id));
 const rows=detailRows.filter(([,field])=>!diff||new Set(products.map(p=>specValue(p,field))).size>1);
 const change=updated=>{if(initialPair.length)setPair(updated);setSelection(updated);setNext('')};
 return <div className="shell page">
  <StandardHead eyebrow="Compare" title={initialPair.length&&products.length===2?products.map(p=>p.name).join(' vs '):'Compare coffee makers side by side'} body="Put two to four models side by side to see how their features and trade-offs compare."/>
  <div className="compare-controls">
   <label>Add a coffee maker<select value={next} onChange={e=>setNext(e.target.value)}><option value="">Choose a coffee maker</option>{available.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
   <Button kind="secondary" disabled={!next||ids.length>=4} onClick={()=>change([...ids,next])}><Plus size={18}/> Add to compare</Button>
   {ids.length>0&&<Button kind="compact" onClick={()=>change([])}>Clear comparison</Button>}
   {savedCompare.length>=2&&<Button kind="compact" onClick={()=>change(savedCompare)}>Load saved comparison</Button>}
  </div>
  <div className="chip-row selected-row">{products.map(m=><button key={m.id} className="chip" type="button" onClick={()=>change(ids.filter(id=>id!==m.id))} aria-label={'Remove '+m.name}>{m.name}<X size={15}/></button>)}</div>
  {ids.length===4&&<p className="small">Remove or replace a model to add another.</p>}
  {products.length<2?<Empty icon={ArrowsLeftRight} title={products.length===1?'Add one more coffee maker':'Choose at least two coffee makers'} body="Select models above or add them as you browse the catalog." action="Browse coffee makers" to="/machines/"/>:
  <>
   <div className="section-head compare-bar"><div><h2>Specifications</h2><p className="small table-hint">Swipe or scroll to see more models.</p></div><label className="switch"><input type="checkbox" checked={diff} onChange={e=>setDiff(e.target.checked)}/> Show differences only</label></div>
   <div className="table-scroll" tabIndex="0" role="region" aria-label="Coffee maker comparison table"><table>
    <thead><tr><th scope="col">Feature</th>{products.map(m=><th scope="col" key={m.id}><A to={machinePath(m.id)}>{m.name}</A>
     <span className="small">{m.model}</span><label className="sr-only" htmlFor={'replace-'+m.id}>Replace {m.name}</label>
     <select id={'replace-'+m.id} value="" onChange={e=>{if(e.target.value)change(ids.map(id=>id===m.id?e.target.value:id))}}><option value="">Replace model</option>{available.map(other=><option key={other.id} value={other.id}>{other.name}</option>)}</select>
    </th>)}</tr></thead>
    <tbody>{rows.map(([label,key])=><tr key={key}><th scope="row">{label}</th>{products.map(p=><td key={p.id}>{specValue(p,key)}</td>)}</tr>)}
     <tr><th scope="row">Source</th>{products.map(p=><td key={p.id}><a href={p.source} className="text-link">Manufacturer <ArrowRight size={16}/></a></td>)}</tr>
    </tbody></table></div>
   <div className="actions bottom-actions"><Button kind="secondary" onClick={()=>saveCompare(ids)}>{ids.join()===savedCompare.join()?'Comparison saved':'Save comparison'}</Button></div>
   <section className="section"><SectionHead title="Which fits your routine?"/><div className="ownership-grid">{products.map(m=><div className="panel" key={m.id}><h3>{m.name}</h3><p>{m.detail}</p><p className="small">{m.tradeoff}</p></div>)}</div></section>
   <CostCompare products={products}/>
  </>}
 </div>;
}
