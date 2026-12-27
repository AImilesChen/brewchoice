import {Collection} from './Collection.jsx';
import {collections} from './collections.mjs';
import {Storefront} from './Storefront.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowsLeftRight,CaretDown,Heart,List,MagnifyingGlass,X} from '@phosphor-icons/react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/dm-sans';
import './brewchoice.css';
import './site.css';
import './shopping.css';
import './market.css';
import './pick-cards.css';
import './product-photos.css';
import './product-detail.css';
import {Home} from './Home.jsx';
import {BestPicks} from './BestPicks.jsx';
import {BudgetGuide} from './BudgetGuide.jsx';
import {DripCoffeeMakers} from './DripCoffeeMakers.jsx';
import {EspressoMachines} from './EspressoMachines.jsx';
import {SingleServeCoffeeMakers} from './SingleServeCoffeeMakers.jsx';
import {SmallKitchens} from './SmallKitchens.jsx';
import {SharingPot} from './SharingPot.jsx';
import {sharingPotPath} from './batch-capacity.mjs';
import {A,Brand,Button,IconButton,Label} from './ui.jsx';
import {MachineDirectory} from './MachineDirectory.jsx';
import {Deals} from './Deals.jsx';
import {Catalog,Product} from './Browse.jsx';
import {Compare} from './Compare.jsx';
import {Finder} from './Finder.jsx';
import {Guides,NotFound,Offers,Policy,Saved,Search,TemuOffer,Tools} from './OtherPages.jsx';
import {activeOffers,compactKitchenPath,dripGuidePath,espressoGuidePath,findMachine,singleServeGuidePath,offers,priceExpiry,activateQuotes,isPilotPreview,replacePilotQuotes} from './catalog.mjs';
import {parsePair} from './cards.jsx';
import {policyRoutes,temuOfferPath} from './content.mjs';
import {guidePages} from './guide-library.mjs';
import {normalizeSelection} from './finder.mjs';
import {budgetGuidePath} from './shopping.mjs';
import {parseComparisonHash} from './compare.mjs';
import {AffiliatePreferences, affiliatePilotPath} from './AffiliatePreferences.jsx';
import {AnalyticsPreferences} from './AnalyticsPreferences.jsx';

const browseLinks=[
 ['All coffee makers','/machines/'],
 ['Best picks','/best/'],
 ['Shop by budget',budgetGuidePath],
 ['Brands & brewing methods','/best/#brands'],
 ['Tools','/tools/'],
];
const primaryLinks=[
 ['Compare prices','/deals/'],
 ['Compare models','/compare/'],
 ['Finder','/finder/'],
 ['Guides','/guides/'],
];

function Header({path,saved}){
 const [open,setOpen]=useState(false);
 const header=useRef(null);
 const browse=useRef(null);
 const menuButton=useRef(null);

 useEffect(()=>{
  function closeOutside(event){
   if(browse.current?.open&&!browse.current.contains(event.target))browse.current.open=false;
   if(!header.current?.contains(event.target))setOpen(false);
  }
  document.addEventListener('pointerdown',closeOutside);
  return ()=>document.removeEventListener('pointerdown',closeOutside);
 },[]);

 function current(to){
  if(path===to)return 'page';
  if(path.startsWith(to)&&!(path===budgetGuidePath&&to==='/best/'))return 'location';
 }

 function renderLinks(items,onClick){
  return items.map(([label,to])=><A key={to} to={to} aria-current={current(to)} onClick={onClick}>{label}</A>);
 }

 function closeOnEscape(event){
  if(event.key!=='Escape')return;
  if(browse.current?.open){
   browse.current.open=false;
   browse.current.querySelector('summary').focus();
  }else if(open){
   setOpen(false);
   menuButton.current?.focus();
  }
 }

 return <header className="header" ref={header} onKeyDown={closeOnEscape}>
  <div className="shell masthead">
   <Brand/>
   <nav className="desktop-nav" aria-label="Main navigation">
    <details className="browse-menu" ref={browse}
     onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))event.currentTarget.open=false}}>
     <summary>Coffee makers <CaretDown size={16} aria-hidden="true"/></summary>
     <div>{renderLinks(browseLinks,()=>{browse.current.open=false})}</div>
    </details>
    {renderLinks(primaryLinks)}
   </nav>
   <div className="header-actions">
    <IconButton label={saved?saved+' saved item'+(saved===1?'':'s'):'Saved items'} to="/saved/" aria-current={current('/saved/')}>
     <Heart size={23} weight={saved?'fill':'regular'} aria-hidden="true"/><span className="header-saved">Saved</span>
     {saved>0&&<span className="count">{saved}</span>}
    </IconButton>
    <IconButton label="Search BrewChoice" to="/search/" aria-current={current('/search/')}><MagnifyingGlass size={24} aria-hidden="true"/></IconButton>
    <div className="mobile-control">
     <IconButton ref={menuButton} label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={()=>setOpen(value=>!value)}>
      {open?<X size={24} aria-hidden="true"/>:<List size={24} aria-hidden="true"/>}
     </IconButton>
    </div>
   </div>
  </div>
  <nav id="mobile-nav" className="shell mobile-nav" aria-label="Mobile navigation" hidden={!open}>
   {renderLinks([...primaryLinks,...browseLinks],()=>setOpen(false))}
  </nav>
 </header>;
}
function Footer({home,year}){
 return <footer className={home?"footer bc-footer":"footer"}><div className="shell footer-grid">
  <div><Brand/><p>{home?<>Find the right coffee maker.<br/>Compare prices across stores.</>:'Coffee maker information, comparisons and free tools for your next decision.'}</p></div>
  <div><strong>Explore</strong>{home&&<A to="/deals/">Compare prices</A>}<A to="/best/">Best Picks</A><A to="/finder/">Finder</A><A to="/compare/">Compare</A><A to={budgetGuidePath}>By Budget</A><A to="/tools/">Free tools</A></div>
  <div><strong>About</strong><A to="/about/">About BrewChoice</A><A to="/methodology/">How we choose</A><A to="/contact/">Contact</A><A to="/guides/">Guides</A></div>
  <div><strong>Policies</strong><A to="/affiliate-disclosure/">Affiliate Disclosure</A><A to="/privacy/">Privacy Policy</A><A to="/terms/">Terms of Use</A><A to="/cookies/">Cookie Notice</A><A to="/purchasing-and-returns/">Buying and Returns</A></div>
 </div><div className="shell footer-end"><span>{home?"© "+year+" BrewChoice":"BrewChoice"}</span><span>Written in English with an initial focus on US-market products.</span></div></footer>;
}
const selectionKey='brewchoice-compare';
const guideKey='brewchoice-saved-guides';
const savedKey='brewchoice-saved';
const savedCompareKey='brewchoice-saved-comparison';
function readIds(key){
 try{
  const stored=JSON.parse(window.localStorage.getItem(key)||'[]');
  return Array.isArray(stored)?[...new Set(stored.filter(id=>typeof id==='string'&&findMachine(id)))]:[];
 }catch{return []}
}
function storeIds(key,ids){
 try{if(ids.length)window.localStorage.setItem(key,JSON.stringify(ids));else window.localStorage.removeItem(key);return true;}
 catch{return false;}
}

export default function App({path,config,children}){
 // Re-evaluate quotes at expiry and on browser history restores without resetting the form.
 const [refreshCount,refreshOffers]=useState(0);
 useEffect(()=>{
  activateQuotes();
  const pilot=isPilotPreview();
  if(!offers.length&&!pilot)return;
  let timer,poll,stopped=false;
  async function sync(){
   let rows=[];
   try{
    const res=await fetch('/__pilot/prices.json',{cache:'no-store',signal:AbortSignal.timeout(8000)});
    if(res.ok)rows=(await res.json()).prices;
   }catch{/* An unavailable local feed must not leave old prices visible. */}
   if(stopped)return;
   replacePilotQuotes(rows);
   refresh();
   poll=setTimeout(sync,60000);
  }
  function refresh(){
   clearTimeout(timer);
   const now=Date.now();
   const next=Math.min(...offers.flatMap(q=>[Date.parse(q.checkedAt),priceExpiry(q)]).filter(t=>t>now));
   if(Number.isFinite(next))timer=setTimeout(refresh,Math.min(next-now+5,2147483647));
   refreshOffers(n=>n+1);
  }
  refresh();
  if(pilot)sync();
  window.addEventListener('pageshow',refresh);
  document.addEventListener('visibilitychange',refresh);
  return ()=>{
   stopped=true;
   clearTimeout(poll);
   clearTimeout(timer);
   window.removeEventListener('pageshow',refresh);
   document.removeEventListener('visibilitychange',refresh);
  };
 },[]);
 const [selection,setSelected]=useState([]);
 const [bookmarks,setBookmarks]=useState([]);
 const [saved,setSaved]=useState([]);
 const [savedCompare,setSavedCompare]=useState([]);
 const [dialog,setDialog]=useState(false);
 const [message,setMessage]=useState('');
 const modal=useRef(null);
 useEffect(()=>{
  const comparison=normalizeSelection(readIds(savedCompareKey),findMachine);
  function loadComparisonLink(){
   if(path!=='/compare/')return false;
   const savedLink=window.location.hash==='#saved';
   const models=savedLink?normalizeSelection(readIds(savedCompareKey),findMachine):parseComparisonHash(window.location.hash);
   if(savedLink&&models.length<2)return false;
   if(models===null)return false;
   setSelected(models);
   storeIds(selectionKey,models);
   if(savedLink){
    setSavedCompare(models);
    window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
   }
   return true;
  }
  if(!loadComparisonLink())setSelected(normalizeSelection(readIds(selectionKey),findMachine));
  setSaved(readIds(savedKey));
  setSavedCompare(comparison);
  if(path==='/compare/'){
   window.addEventListener('hashchange',loadComparisonLink);
   return ()=>window.removeEventListener('hashchange',loadComparisonLink);
  }
 },[path]);
 useEffect(()=>{if(dialog&&!modal.current?.open)modal.current?.showModal();else if(!dialog&&modal.current?.open)modal.current.close();},[dialog]);
 function setSelection(items){
  const ids=normalizeSelection(items,findMachine);
  const savedOk=storeIds(selectionKey,ids);
  setMessage(savedOk?'':'Browser storage is unavailable.');
  setSelected(ids);
 }
 function onCompare(id){
  if(selection.includes(id))setSelection(selection.filter(x=>x!==id));
  else if(selection.length<4)setSelection([...selection,id]);
  else setMessage('Remove or replace a model before adding another.');
 }
 function onSave(id){
  const ids=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];
  if(!storeIds(savedKey,ids)){setMessage('Browser storage is unavailable.');return;}
  setSaved(ids);setMessage('');
 }
 function saveCompare(ids){
  const choices=normalizeSelection(ids,findMachine);
  if(choices.length<2)return;
  if(!storeIds(savedCompareKey,choices)){setMessage('Browser storage is unavailable.');return;}
  setSavedCompare(choices);setMessage('Comparison saved in this browser.');
 }
 function clearList(key,update){
  if(storeIds(key,[])){update([]);setMessage('');}
  else setMessage('Browser storage is unavailable.');
 }
 useEffect(()=>{
  function loadBookmarks(){
   try{
    const data=JSON.parse(localStorage.getItem(guideKey)||'[]');
    setBookmarks(guidePages.map(g=>g.id).filter(id=>Array.isArray(data)&&data.includes(id)));
   }catch{setBookmarks([])}
  }
  loadBookmarks();
  window.addEventListener('storage',loadBookmarks);
  window.addEventListener('pageshow',loadBookmarks);
  return ()=>{window.removeEventListener('storage',loadBookmarks);window.removeEventListener('pageshow',loadBookmarks)};
 },[]);
 function toggle(id){
  const next=bookmarks.includes(id)?bookmarks.filter(v=>v!==id):[...bookmarks,id];
  if(!storeIds(guideKey,next)){setMessage('Browser storage is unavailable.');return;}
  setBookmarks(next);setMessage('');
 }
 const segment=path.split('/')[2]||'';
 const item=path.startsWith('/machines/')?findMachine(segment):null;
 const pair=path.startsWith('/compare/')?parsePair(segment,findMachine):[];
 let content;
 if(path==='/')content=<Home saved={saved} onSave={onSave}/>;
 else if(path==='/best/')content=<BestPicks snapshotAt={refreshCount===0?config.priceSnapshotAt:null} origin={config.origin} selection={selection} onCompare={onCompare} saved={saved} onSave={onSave}>{children}</BestPicks>;
 else if(collections[path])content=<Collection path={path} origin={config.origin} snapshotAt={refreshCount===0?config.priceSnapshotAt:null} selection={selection} onCompare={onCompare} saved={saved} onSave={onSave}>{children}</Collection>;
 else if(path===budgetGuidePath)content=<BudgetGuide snapshotAt={refreshCount===0?config.priceSnapshotAt:null} origin={config.origin} selection={selection} onCompare={onCompare} saved={saved} onSave={onSave}>{children}</BudgetGuide>;
 else if(path===dripGuidePath)content=<DripCoffeeMakers selection={selection} onCompare={onCompare}/>;
 else if(path===espressoGuidePath)content=<EspressoMachines selection={selection} onCompare={onCompare}/>;
 else if(path===singleServeGuidePath)content=<SingleServeCoffeeMakers selection={selection} onCompare={onCompare}/>;
 else if(path===compactKitchenPath)content=<SmallKitchens selection={selection} onCompare={onCompare}/>;
 else if(path===sharingPotPath)content=<SharingPot selection={selection} onCompare={onCompare}/>;
 else if(path==='/machines/')content=<MachineDirectory snapshotAt={refreshCount===0?config.priceSnapshotAt:null} origin={config.origin} selection={selection} onCompare={onCompare}/>;
 else if(path.startsWith('/best/')||path.startsWith('/brands/'))content=<Catalog path={path} selection={selection} onCompare={onCompare}/>;
 else if(item)content=<Product snapshotAt={refreshCount===0?config.priceSnapshotAt:null} origin={config.origin} item={item} selection={selection} saved={saved} onCompare={onCompare} onSave={onSave}/>;
 else if(path==='/finder/')content=<Finder snapshotAt={refreshCount===0?config.priceSnapshotAt:null} selection={selection} saved={saved} onCompare={onCompare} onSave={onSave}>{children}</Finder>;
 else if(path==='/compare/'||pair.length===2)content=<Compare initialPair={pair} selection={selection} setSelection={setSelection}
  saved={saved} onSave={onSave} snapshotAt={refreshCount===0?config.priceSnapshotAt:null}
  savedCompare={savedCompare} saveCompare={saveCompare}>{children}</Compare>;
 else if(path.startsWith('/tools/'))content=<Tools id={segment}/>;
 else if(path===temuOfferPath)content=<TemuOffer/>;
 else if(path==='/deals/')content=<Deals snapshotAt={refreshCount===0?config.priceSnapshotAt:null} origin={config.origin}>{children}</Deals>;
 else if(path.startsWith('/deals/'))content=<Offers path={path}/>;
 else if(path.startsWith('/guides/'))content=<Guides id={segment} minutes={config.guideMinutes} bookmarks={bookmarks} toggle={toggle}>{children}</Guides>;
 else if(path==='/search/')content=<Search selection={selection} onCompare={onCompare}/>;
 else if(path==='/saved/')content=<Saved bookmarks={bookmarks} toggle={toggle} saved={saved.map(findMachine).filter(Boolean)} selection={selection} onCompare={onCompare} onSave={onSave} onClear={()=>setDialog(true)} savedCompare={savedCompare} onClearCompare={()=>clearList(savedCompareKey,setSavedCompare)}/>;
 else if(policyRoutes.some(id=>'/'+id+'/'===path))content=<Policy path={path} config={config}/>;
 else content=<NotFound/>;
 return <Storefront snapshotAt={refreshCount===0?config.priceSnapshotAt:null}>
  <a className="skip-link" href="#main">Skip to main content</a><Header path={path} saved={saved.length+bookmarks.length}/>
  <main id="main" tabIndex="-1">{message&&<p className="shell notice" role="status">{message}</p>}{content}
   {(path===affiliatePilotPath||path==='/cookies/')&&<AffiliatePreferences path={path}/>}
   <AnalyticsPreferences settings={path==='/cookies/'}/>
  </main><Footer year={config.year} home={!!collections[path]||path==='/'||path===budgetGuidePath||path==='/best/'||path.startsWith('/machines/')||path==='/deals/'||path==='/finder/'}/>
  {selection.length>0&&!path.startsWith('/compare/')&&<aside className="compare-tray" aria-label="Comparison shortlist">
    <ArrowsLeftRight className="compare-tray-icon" size={18} aria-hidden="true"/>
    <div className="compare-tray-status" role="status"><strong>{selection.length} selected</strong>
      {selection.length<2&&<span>Add one more to compare</span>}</div>
    {selection.length>=2&&<Button to="/compare/">Compare {selection.length} models<ArrowRight size={15} aria-hidden="true"/></Button>}
    <IconButton label="Clear comparison" onClick={()=>setSelection([])}><X size={17} aria-hidden="true"/></IconButton>
  </aside>}
  <dialog ref={modal} aria-labelledby="dialog-title" onClose={()=>setDialog(false)}><div className="dialog-top"><Label>Saved items</Label><IconButton label="Close dialog" onClick={()=>setDialog(false)}><X size={21}/></IconButton></div>
   <h2 id="dialog-title">Clear saved coffee makers?</h2><p>This removes the shortlist saved in this browser.</p><div className="actions"><Button onClick={()=>{clearList(savedKey,setSaved);setDialog(false)}}>Clear saved items</Button><Button kind="secondary" onClick={()=>setDialog(false)}>Keep saved items</Button></div>
  </dialog>
 </Storefront>;
}
