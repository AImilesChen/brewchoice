import React,{useState,useEffect,useRef} from 'react';
import {ArrowRight,BookmarkSimple,ShareNetwork,MagnifyingGlass,Scales,Timer,Ruler,Coffee,Sliders,CalendarBlank,Drop,Wrench,FirstAid,Check} from '@phosphor-icons/react';
import {stories,handbook,utilities,topics,findResources} from './guide-library.mjs';
import {comparisonGuides,pairPath} from './compare.mjs';
import {findMachine} from './catalog.mjs';
import {A,Button} from './ui.jsx';
import './guides-directory.css';

const topicPictures=['budget-compact-espresso','finder-brewed','coffee-maker-cleaning','finder-espresso'];
const icons=[Sliders,Scales,Ruler,Coffee,Timer,CalendarBlank,Drop,Wrench,FirstAid];
const types=[
 ['Drip','cuisinart-dcc-3200nas','A pot to share','Check batch size and the warming plate.','/best/drip-coffee-makers/'],
 ['Single serve','ninja-pb051','One travel mug','Match pod and ground coffee sizes.','/best/single-serve-coffee-makers/'],
 ['Espresso','breville-bambino','Shots and lattes','Allow room for a grinder and jug.','/best/espresso-machines/'],
 ['Pour-over','chemex-classic-6','A hands-on pour','Budget for filters and a kettle.'],
 ['Cold brew','oxo-compact-cold-brew','Iced drinks','Leave space for steeping and storage.'],
 ['Manual press','aeropress-original','Home or travel','Bring hot water and a sturdy cup.'],
];

function Metadata({row,minutes}){
 return <span className="gd-meta">{minutes[row.id]} min read · Updated <time dateTime={row.updated}>{new Date(row.updated).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time></span>;
}

function GuideCard({row,minutes,featured=false}){
 return <A className="gd-card" to={row.path}>
  <img src={'/assets/'+row.image+'.webp'} alt={row.alt} width="720" height="480" loading={featured?'eager':'lazy'}/>
  <div><span className="gd-overline">{row.group}</span>
   <h3>{row.title}</h3>
   <p>{row.description}</p>
   <Metadata row={row} minutes={minutes}/>
   <b>Read guide <ArrowRight/></b>
  </div>
 </A>;
}

function Matchups({pair}){
 return <A className="gd-match" to={pairPath(pair.ids)}>
  <div>{pair.ids.map(id=>{const m=findMachine(id);return <img key={id} src={m.image} width="105" height="106" alt={m.name} loading="lazy"/>})}</div>
  <div><h3>{pair.title}</h3><p>{pair.description}</p><b>Compare models <ArrowRight/></b></div>
 </A>;
}

function GuideFinder({minutes}){
 const [query,setQuery]=useState('');
 const [topic,setTopic]=useState('');
 const [all,setAll]=useState(false);
 const result=useRef(null);
 const filtered=Boolean(topic||query.trim()||all);
 const items=findResources(query,topic);
 const reset=()=>{setTopic('');setQuery('');setAll(false)};
 function show(){
  setAll(true);
  requestAnimationFrame(()=>result.current?.focus());
 }
 return <>
  <section className="gd-intro">
   <div>
    <h1>Coffee Maker Guides</h1>
    <p>Choose the best coffee maker for your home, get the recipe right and keep your machine in good shape.</p>
    <form role="search" onSubmit={e=>{e.preventDefault();show()}}>
     <input type="search" aria-label="Search guides and tools" value={query} placeholder="Try pods or budget" maxLength="100" onChange={e=>{setQuery(e.target.value);setAll(false)}}/>
     <button type="submit" aria-label="Search"><MagnifyingGlass size={23}/></button>
    </form>
    <div className="gd-shortcuts"><A to="#buying-guide">Read the buying guide ↓</A><A to="/finder/">Try the Finder →</A></div>
   </div>
   <img src={'/assets/'+handbook.image+'.webp'} alt={handbook.alt} width="720" height="480" fetchPriority="high"/>
  </section>
  <nav aria-label="Guide topics" className="gd-topics">{topics.map((label,i)=>
   <button key={label} type="button" aria-pressed={topic===label} onClick={()=>{setTopic(topic===label?'':label);setAll(false)}}>
    <img alt="" src={'/assets/'+topicPictures[i]+'.webp'} width="64" height="64"/>{label}
   </button>)}</nav>
  <section className="gd-block gd-results" aria-label="Guide library">
   <div className="gd-heading"><h2 ref={result} tabIndex="-1" aria-live="polite">{filtered?items.length+' '+(items.length===1?'result':'results')+(topic?' in '+topic:''):'Essential coffee maker guides'}</h2>
    {filtered?<button type="button" onClick={reset}>Clear filters</button>:<button type="button" onClick={show}>All resources ({items.length}) →</button>}
   </div>
   {filtered?<div className="gd-list">
    {items.map(item=><A key={item.path} to={item.path}><small>{item.kind}</small><strong>{item.title}</strong><ArrowRight/></A>)}
    {!items.length&&<p>No matches. Clear the filters or <A to={'/search/?q='+encodeURIComponent(query)}>search the whole site</A>.</p>}
   </div>:<div className="gd-cards">{stories.map((row,i)=><GuideCard key={row.id} row={row} minutes={minutes} featured={!i}/>)}</div>}
  </section>
 </>;
}

function Directory({minutes}){
 return <>
  <GuideFinder minutes={minutes}/>
  <section className="gd-block" id="choose-style">
   <div className="gd-heading"><h2>Which type fits your morning?</h2><A to="#six-brewing-methods">See the trade-offs ↓</A></div>
   <div className="gd-types">{types.map(([title,id,who,note,url])=>{
    const m=findMachine(id);
    return <A key={id} to={url||'/machines/'+id+'/'}>
     <img src={m.image} alt={m.name} loading="lazy" width="116" height="133"/>
     <div><h3>{title} ↗</h3><strong>{who}</strong><p>{note}</p></div>
    </A>;
   })}</div>
  </section>
  <section className="gd-block">
   <div className="gd-heading"><h2>Popular coffee maker comparisons</h2><A to="/compare/">Build a comparison →</A></div>
   <div className="gd-pairs">{comparisonGuides.map(pair=><Matchups key={pair.title} pair={pair}/>)}</div>
  </section>
  <section className="gd-block">
   <div className="gd-heading"><h2>Free coffee tools</h2><A to="/tools/">All tools →</A></div>
   <div className="gd-tools">{utilities.slice(0,8).map((tool,i)=>{
    const Icon=icons[i];return <A to={tool.path} key={tool.path}><Icon size={23}/>{tool.title}</A>;
   })}</div>
  </section>
 </>;
}

function ReadingProgress(){
 const bar=useRef(null);
 useEffect(()=>{
  const article=document.querySelector('.gd-prose');
  if(!article)return;
  const contents=document.querySelector('.gd-reading aside details');
  const narrow=window.matchMedia('(max-width:1000px)');
  const syncContents=()=>{if(contents)contents.open=!narrow.matches};
  syncContents();
  narrow.addEventListener('change',syncContents);
  const links=Array.from(document.querySelectorAll('.gd-toc a[href^="#"]'));
  const sections=links.map(a=>document.getElementById(a.hash.slice(1)));
  let frame;
  function update(){
   frame=null;
   const {top,height}=article.getBoundingClientRect();
   const progress=Math.max(0,Math.min(1,(window.innerHeight-top)/height));
   bar.current.style.transform='scaleX('+progress+')';
   const active=sections.findLastIndex(section=>section&&section.getBoundingClientRect().top<window.innerHeight*.32);
   links.forEach((a,i)=>i===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  function schedule(){if(frame==null)frame=requestAnimationFrame(update)}
  const resize=new ResizeObserver(schedule);
  resize.observe(article);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  schedule();
  return ()=>{narrow.removeEventListener('change',syncContents);resize.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[]);
 return <div className="gd-progress" ref={bar} aria-hidden="true"/>;
}

function GuideActions({row,bookmarks,toggle}){
 const [link,setLink]=useState('');
 const [copied,setCopied]=useState(false);
 useEffect(()=>{
  if(!copied)return;
  const timer=setTimeout(()=>setCopied(false),2600);
  return ()=>clearTimeout(timer);
 },[copied]);
 const active=bookmarks.includes(row.id);
 async function share(){
  const url=new URL(row.path,location.origin).href;
  try{await navigator.clipboard.writeText(url);setLink('');setCopied(true)}catch{setLink(url);setCopied(false)}
 }
 return <div className="gd-interact">
  <Button kind="secondary" aria-pressed={active} onClick={()=>toggle(row.id)}><BookmarkSimple weight={active?'fill':'regular'}/>{active?'Saved':'Save guide'}</Button>
  <Button kind="secondary" onClick={share}>{copied?<Check/>:<ShareNetwork/>}{copied?'Copied':'Share'}</Button>
  {link&&<input aria-label="Guide link" readOnly value={link} onFocus={event=>event.target.select()}/>}
 </div>;
}

export function GuidesDirectory({row,minutes,bookmarks,toggle,children}){
 const landing=row===handbook;
 const nextSteps={routine:'Which brewer fits your routine?',size:'Will it fit your counter?',care:'Build your cleaning routine',cost:'What will each cup cost?',ratio:'Scale your next brew'};
 return <div className="gd">
  <ReadingProgress/>
  <nav className="gd-breadcrumb" aria-label="Breadcrumb"><A to="/">Home</A> / {landing?'Guides':<><A to="/guides/">Guides</A> / {row.title}</>}</nav>
  {landing?<Directory minutes={minutes}/>:<header className="gd-intro gd-article-head">
   <div><span className="gd-overline">{row.group}</span><h1>{row.title}</h1><p>{row.description}</p>
    <Metadata row={row} minutes={minutes}/><GuideActions {...{row,bookmarks,toggle}}/>
   </div>
   <img src={'/assets/'+row.image+'.webp'} alt={row.alt} width="720" height="480" fetchPriority="high"/>
  </header>}
  {landing&&<header className="gd-block gd-heading" id="buying-guide"><div><h2>Coffee maker buying guide</h2><Metadata row={row} minutes={minutes}/></div><GuideActions {...{row,bookmarks,toggle}}/></header>}
  {children}
  {!landing&&<section className="gd-block">
   <div className="gd-heading"><h2>More to explore</h2><A to="/guides/">All guides →</A></div>
   <div className="gd-related">{row.next.map(id=><GuideCard key={id} row={stories.find(s=>s.id===id)} minutes={minutes}/>)}
    <Matchups pair={comparisonGuides[row.pair]}/></div>
  </section>}
  <div className="gd-end"><h2>{landing?'Ready to narrow it down?':nextSteps[row.id]}</h2>
   <Button to={row.tool||'/finder/'}>{row.action||'Find my coffee maker'} <ArrowRight/></Button>
   <A to="/deals/">Check store prices →</A>
  </div>
 </div>;
}

export function SavedGuides({bookmarks,toggle}){
 const stored=[...stories,handbook].filter(g=>bookmarks.includes(g.id));
 return stored.length?<section className="gd-saved"><h2>Saved guides</h2>
  {stored.map(g=><div key={g.id}><A to={g.path}>{g.title}</A><Button kind="compact" aria-label={'Remove '+g.title} onClick={()=>toggle(g.id)}>Remove</Button></div>)}
 </section>:null;
}
