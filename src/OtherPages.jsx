import snapshotPrices from './approved-quotes.mjs';
import {ModelSearch,PriceBoard,searchStore} from './MarketSearch.jsx';
import {searchMachines} from './discovery.mjs';
import {journey} from './journey.mjs';
import React,{useState,useEffect} from 'react';
import {ArrowRight,BookOpen,Heart,Info,MagnifyingGlass,Tag,WarningCircle,X} from '@phosphor-icons/react';
import {A,Button,Empty,Label,StandardHead} from './ui.jsx';
import {GuideRows,ProductCard,guidePath,machinePath,toolPath} from './cards.jsx';
import {activeOffers,machines,slug} from './catalog.mjs';
import {guides,guideGroups,policyContent,temuOfferTitle} from './content.mjs';
import {activeToolGroups,toolConfigs,toolName} from './tools.mjs';
import {CalculatorPage,TimerPage} from './ToolForms.jsx';
import {KitchenFit} from './KitchenFit.jsx';
import {SavedRecipes} from './SavedRecipes.jsx';
import {BrewDoctor,GrindGuide} from './BrewGuidance.jsx';
import {CleaningSchedule,DescalingPlanner,TroubleshootingGuide} from './CareTools.jsx';
import {ToolsDirectory} from './ToolsDirectory.jsx';
import {GuidesDirectory} from './GuidesDirectory.jsx';

const interactiveTools={
 'brew-timer':TimerPage,
 'kitchen-fit':KitchenFit,
 'grind-size-guide':GrindGuide,
 'brew-doctor':BrewDoctor,
 'coffee-cleaning-schedule':CleaningSchedule,
 'descaling-planner':DescalingPlanner,
 'coffee-maker-troubleshooting':TroubleshootingGuide,
};

export function Tools({id}){
 if(Object.hasOwn(interactiveTools,id)){
  const Tool=interactiveTools[id];
  return <Tool/>;
 }
 if(id&&Object.hasOwn(toolConfigs,id))return <CalculatorPage id={id} name={toolName(id)}/>;
 if(id)return <NotFound/>;
 return <ToolsDirectory/>;
}
export function Guides({id}){
 if(!id)return <GuidesDirectory/>;
 const guide=guides.find(g=>slug(g[0])===id);
 if(guide)return <div className="shell page"><A className="breadcrumb" to="/guides/">Guides</A><div className="article-layout">
  <article><StandardHead eyebrow={guide[1]} title={guide[0]} body={guide[2]}/><div className="article-body">{guide[3].map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}</div></article>
  <aside className="article-aside panel"><Label>Keep exploring</Label><h2>Plan your next step</h2>{guide[1]==='Maintenance'?<>
   <Button to={toolPath('coffee-cleaning-schedule')}>Build a cleaning checklist <ArrowRight size={17}/></Button>
   <A className="text-link" to={toolPath('coffee-maker-troubleshooting')}>Find fault guidance <ArrowRight size={16}/></A>
  </>:<>
   <Button to={guide[1]==='Brewing'?toolPath('coffee-ratio-calculator'):'/finder/'}>{guide[1]==='Brewing'?'Calculate a ratio':'Try the Finder'} <ArrowRight size={17}/></Button>
   <A className="text-link" to="/compare/">Compare coffee makers <ArrowRight size={16}/></A>
  </>}</aside>
 </div></div>;
 const group=guideGroups.find(g=>slug(g)===id);
 return <div className="shell page"><StandardHead eyebrow="Guides" title={group?group+' guides':'Guides for choosing and using your coffee setup'} body="Start with the decision or task in front of you, from choosing a machine to understanding its care instructions."/>
  <div className="chip-row">{guideGroups.map(label=><A className="chip" key={label} to={guidePath(label)}>{label}</A>)}</div>
  <GuideRows items={group?guides.filter(g=>g[1]===group):guides}/>
 </div>;
}
export function Search({selection,onCompare}){
 const [query,setQuery]=useState('');
 const [searched,setSearched]=useState('');
 const key=searched.toLowerCase();
 const hasMatch=str=>key&&str.toLowerCase().includes(key);
 const products=searchMachines(searched);
 const store=searchStore(searched);
 useEffect(()=>{
   const q=new URLSearchParams(location.search).get('q')?.trim().slice(0,120)||'';
   setQuery(q);setSearched(q);
 },[]);
 useEffect(()=>{if(searched)journey('search',{count:products.length})},[searched]);
 const tools=activeToolGroups.flatMap(([,list])=>list).filter(([,name])=>hasMatch(name));
 const results=guides.filter(([title,,desc])=>hasMatch(title+' '+desc));
 return <div className="shell page"><StandardHead eyebrow="Search" title="Search BrewChoice" body="Find a coffee maker, tool or guide."/>
  <ModelSearch value={query} onChange={setQuery} onSearch={q=>{setSearched(q);history.replaceState(null,'',q?'?q='+encodeURIComponent(q):location.pathname)}}/>
  {!key?<p className="muted">Enter a brand, model, tool or topic to start.</p>:<><h2 className="search-results-title">Results for “{searched}”</h2>
   {!products.length&&!tools.length&&!results.length&&<Empty icon={MagnifyingGlass} title="No results found" body="Try a shorter phrase, check the spelling, or browse the catalog." action="Browse coffee makers" to="/machines/"/>}
   {products.length>0&&<p className="search-filter-link"><A className="text-link" to={store?'/machines/?store='+encodeURIComponent(store):'/machines/?q='+encodeURIComponent(searched)}>Filter {products.length} matching {products.length===1?'machine':'machines'} →</A></p>}
   {products.length>0&&<div className="three-grid">{products.map(item=><ProductCard store={store} key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div>}
   {tools.length>0&&<div className="tool-list">{tools.map(([id,name])=><A key={id} to={toolPath(id)} className="tool-list-item">{name}<ArrowRight size={17}/></A>)}</div>}
   {results.length>0&&<GuideRows items={results}/>}
  </>}
 </div>;
}
export function Saved({saved,onSave,selection,onCompare,onClear,savedCompare,onClearCompare}){
 return <div className="shell page"><StandardHead eyebrow="Saved" title="Your saved coffee makers and recipes" body="Find the models, comparison and brewing recipes you saved in this browser."><Button kind="secondary" onClick={onClear} disabled={!saved.length}>Clear saved coffee makers</Button></StandardHead>
  {!saved.length?<Empty icon={Heart} title="Your shortlist starts here" body="Save a coffee maker from its product page to find it here later." action="Explore coffee makers" to="/machines/"/>:
  <div className="three-grid">{saved.map(item=><div key={item.id}><ProductCard item={item} selected={selection.includes(item.id)} onCompare={onCompare}/><Button kind="compact" onClick={()=>onSave(item.id)}><X size={16}/> Remove from saved</Button></div>)}</div>}
  {savedCompare.length>=2&&<section className="tool-help"><h2>Saved comparison</h2><p>{savedCompare.map(id=>machines.find(m=>m.id===id)?.name).filter(Boolean).join(' · ')}</p><div className="actions bottom-actions"><Button to="/compare/#saved" kind="secondary">Open saved comparison</Button><Button kind="compact" onClick={onClearCompare}>Clear saved comparison</Button></div></section>}
  <SavedRecipes/>
 </div>;
}
export function Policy({path,config}){
 const [title,...paragraphs]=policyContent(config)[path];
 return <article className="shell page reading"><StandardHead eyebrow="About and policies" title={title}/>
  {config.effectiveDate&&['/privacy/','/terms/','/cookies/'].includes(path)&&<p className="small">Effective date: <time dateTime={config.effectiveDate}>{config.effectiveDate}</time></p>}
  {paragraphs.map(p=><p key={p}>{p}</p>)}
  {path==='/privacy/'&&<p><a className="text-link" href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy <ArrowRight size={16}/></a> · <A className="text-link" to="/cookies/">Cookie and local storage notice</A></p>}
  {['/privacy/','/cookies/'].includes(path)&&<p><a className="text-link" href="https://skimlinks.com/privacy-policies/">Skimlinks privacy policy <ArrowRight size={16}/></a></p>}
  {['/contact/','/privacy/'].includes(path)&&config.contactEmail&&<p><a className="text-link" href={'mailto:'+config.contactEmail}>{config.contactEmail}</a></p>}
 </article>;
}
export function TemuOffer(){
 return <article className="shell page reading">
  <StandardHead eyebrow="Retailer offer" title={temuOfferTitle} body="Check whether this referral offer applies to your order in the Temu app."/>
  <section className="panel" aria-labelledby="temu-promo-title">
   <h2 id="temu-promo-title">Temu promo code</h2>
   <p><strong><code>rfc246210</code></strong></p>
   <p>BrewChoice may earn a commission if you use this code and complete a qualifying purchase.</p>
   <p>Enter the code at checkout in the Temu app. Eligible shoppers may receive 30% off a qualifying order. Check whether Temu applies the discount and review the order total before paying. Eligibility and offer terms apply.</p>
  </section>
 </article>;
}
export function Offers({path}){
 const event=path.includes('black-friday')?'Black Friday':path.includes('cyber-monday')?'Cyber Monday':null;
 const active=activeOffers().filter(offer=>!event||offer.event===event);
 const preview=active.some(x=>x.pilot);
 return <div className="shell page"><StandardHead eyebrow={preview?'Local preview':'Merchant offers'} title={event?event+' coffee maker deals':'Coffee maker prices'} body={preview?'Automatically collected US prices exclude shipping and tax. Confirm details with each store.':'Compare models with at least three stores reporting stock. Confirm the latest price and availability at checkout.'}/>
  {!active.length&&!event?<section><h2>Models we track</h2><p>Prices appear only while three or more stores have recent in-stock listings. Open a model to check individual stores.</p>
   <ul>{machines.filter(m=>snapshotPrices.some(x=>x.productId===m.id)).map(m=><li key={m.id}><A to={machinePath(m.id)+'#stores'}>{m.name}</A></li>)}</ul>
  </section>:!active.length?<Empty icon={Tag} title="No verified offers to show" body="Browse the catalog to compare features while retail prices are being checked." action="Browse coffee makers" to="/machines/"/>:
   <PriceBoard active={active}/>}
 </div>;
}
export function NotFound(){return <div className="shell page"><Empty icon={WarningCircle} title="We could not find that page" body="The address may have changed. Explore the catalog or return home." action="Go home" to="/"/></div>}
