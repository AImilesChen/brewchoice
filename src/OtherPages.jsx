import React,{useState} from 'react';
import {ArrowRight,BookOpen,Calculator,Heart,Info,MagnifyingGlass,Tag,WarningCircle,X} from '@phosphor-icons/react';
import {A,Button,Empty,Label,StandardHead} from './ui.jsx';
import {GuideRows,ProductCard,guidePath,machinePath,toolPath} from './cards.jsx';
import {activeOffers,machines,slug} from './catalog.mjs';
import {guides,guideGroups,policyContent} from './content.mjs';
import {activeToolGroups,toolConfigs,toolName} from './tools.mjs';
import {CalculatorPage,TimerPage} from './ToolForms.jsx';
import {KitchenFit} from './KitchenFit.jsx';
import {SavedRecipes} from './SavedRecipes.jsx';
import {BrewDoctor,GrindGuide} from './BrewGuidance.jsx';
import {CleaningSchedule,DescalingPlanner,TroubleshootingGuide} from './CareTools.jsx';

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
 return <div className="shell page"><StandardHead eyebrow="Free coffee tools" title="Free tools for choosing, brewing and caring for your setup" body="Start with the task in front of you. Each tool explains what its result includes."/>
  <div className="tools-pinned"><A className="simple-card" to="/finder/"><Calculator size={25}/><h3>Coffee Maker Finder</h3><p>Match a coffee maker to the way you like to brew.</p><span className="text-link">Start the Finder <ArrowRight size={17}/></span></A><A className="simple-card" to="/compare/"><h3>Compare coffee makers</h3><p>See differences in features and daily use at a glance.</p><span className="text-link">Compare models <ArrowRight size={17}/></span></A></div>
  {activeToolGroups.map(([group,tools])=><section className="tool-group" key={group}><h2>{group}</h2><div className="tool-list">{tools.map(([key,title])=><A className="tool-list-item" key={key} to={toolPath(key)}>{title}<ArrowRight size={17}/></A>)}</div></section>)}
 </div>;
}
export function Guides({id}){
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
 const products=machines.filter(m=>hasMatch([m.name,m.model,m.type,m.detail].join(' ')));
 const tools=activeToolGroups.flatMap(([,list])=>list).filter(([,name])=>hasMatch(name));
 const results=guides.filter(([title,,desc])=>hasMatch(title+' '+desc));
 return <div className="shell page"><StandardHead eyebrow="Search" title="Search BrewChoice" body="Find a coffee maker, tool or guide."/>
  <form className="search-form" onSubmit={e=>{e.preventDefault();setSearched(query.trim())}}>
   <label>Search coffee makers, tools and guides<input type="search" placeholder="Try a brand, model or coffee question" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <button className="button primary" type="submit"><MagnifyingGlass size={18}/> Search</button>
  </form>
  {!key?<p className="muted">Enter a brand, model, tool or topic to start.</p>:<><h2 className="search-results-title">Results for “{searched}”</h2>
   {!products.length&&!tools.length&&!results.length&&<Empty icon={MagnifyingGlass} title="No results found" body="Try a shorter phrase, check the spelling, or browse the catalog." action="Browse coffee makers" to="/machines/"/>}
   {products.length>0&&<div className="three-grid">{products.map(item=><ProductCard key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div>}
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
  {['/contact/','/privacy/'].includes(path)&&config.contactEmail&&<p><a className="text-link" href={'mailto:'+config.contactEmail}>{config.contactEmail}</a></p>}
 </article>;
}
export function Offers({path}){
 const event=path.includes('black-friday')?'Black Friday':path.includes('cyber-monday')?'Cyber Monday':null;
 const active=activeOffers().filter(offer=>!event||offer.event===event);
 return <div className="shell page"><StandardHead eyebrow="Merchant offers" title={event?event+' coffee maker deals':'Coffee maker deals'} body="Compare current verified offers, then confirm purchase details with the merchant."/>
  {!active.length?<Empty icon={Tag} title="No verified offers to show" body="You can still compare coffee makers and check the current price at the manufacturer." action="Browse coffee makers" to="/machines/"/>:
   <div className="three-grid">{active.map(item=>{const model=machines.find(m=>m.id===item.productId);return <article key={item.url} className="simple-card"><Label>{item.store}</Label><h3><A to={machinePath(model.id)}>{model.name}</A></h3><p>{new Intl.NumberFormat('en-US',{style:'currency',currency:item.currency}).format(item.price)}{item.stock?' · '+item.stock:''}</p><p className="small">Checked {item.checkedAt.slice(0,10)}</p>{item.affiliate&&<p className="small">We may earn a commission through this link.</p>}<Button to={item.url} rel={item.affiliate?'sponsored nofollow':undefined}>View at {item.store} <ArrowRight size={16}/></Button></article>})}</div>}
 </div>;
}
export function NotFound(){return <div className="shell page"><Empty icon={WarningCircle} title="We could not find that page" body="The address may have changed. Explore the catalog or return home." action="Go home" to="/"/></div>}
