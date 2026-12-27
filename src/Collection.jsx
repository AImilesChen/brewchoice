import React,{useState} from 'react';
import {A} from './ui.jsx';
import {Pick} from './BestPicks.jsx';
import {dollars} from './pricing.mjs';
import {comparisonUrl} from './compare.mjs';
import {useInventory} from './Storefront.jsx';
import {collections,estimate,matchesGuide} from './collections.mjs';
import './collections.css';

function Planner({guide:g,rows}){
 const [inputs,setInputs]=useState(g.defaults.map(String));
 const output=estimate(g.key,inputs.map(s=>s.trim()?Number(s):NaN));
 return <section id="planner" className="bc-planner">
  <div className="bp-heading"><h2>{g.tool}</h2>
   <button type="button" className="bp-link" onClick={()=>setInputs(g.defaults.map(String))}>Reset example</button>
  </div>
  {rows.length>0&&['de-longhi','super-automatic'].includes(g.key)&&
   <div className="bc-controls bc-model-cost" role="group" aria-label="Use a listed machine price">
    {rows.map(({item,price})=><button type="button" key={item.id}
      onClick={()=>setInputs(([_,b,c])=>[(price.amount/100).toFixed(2),b,c])}>
      Use {item.model} · {dollars(price.amount)}
    </button>)}
   </div>}
  <div className="bc-fields">{g.labels.map((label,i)=><label key={label}>{label}
   <input type="number" step="any" inputMode="decimal" min="0" max="100000" value={inputs[i]}
    onChange={e=>setInputs(inputs.map((s,n)=>i===n?e.target.value:s))}/>
  </label>)}<output aria-live="polite">{g.result}<strong>{output??'Check the amounts'}</strong></output></div>
  <p>{g.hint}</p>
 </section>;
}

function Shelf({rows,...actions}){
 const [style,setStyle]=useState('');
 const [sort,setSort]=useState('price');
 const styles=[...new Set(rows.map(r=>r.item.type))];
 const active=styles.includes(style)?style:'';
 const visible=rows.filter(row=>!active||row.item.type===active)
  .sort((a,b)=>(sort==='stores'?b.prices.length-a.prices.length:0)||a.price.amount-b.price.amount);
 const pair=rows.length===2?comparisonUrl(visible.map(row=>row.item.id)):null;
 return <section className="bp-live bc-shelf" id="models">
  <div className="bp-heading">
   <h2 aria-live="polite">{visible.length===1?'Featured model':visible.length+' models'}</h2>
   {rows.length>2&&<div className="bc-controls">
    {styles.length>1&&<select aria-label="Brewing method" value={active} onChange={e=>setStyle(e.target.value)}>
     <option value="">All methods</option>{styles.map(v=><option key={v}>{v}</option>)}
    </select>}
    <select aria-label="Sort models" value={sort} onChange={e=>setSort(e.target.value)}>
     <option value="price">Lowest price</option><option value="stores">Most offers</option>
    </select>
   </div>}
   {pair&&<A to={pair}>Compare both models →</A>}
  </div>
  <p className="bp-note">New models · 3+ sellers · US prices before tax and shipping</p>
  <div className={'bp-grid bc-cards'+(visible.length===1?' bc-solo':visible.length===2?' bp-two':'')}>
   {visible.map((row,i)=><Pick key={row.item.id} row={row} index={i} {...actions} externalReview/>)}
  </div>
 </section>;
}

const upgrades=[
 ['breville-bambino','breville-bambino-plus','Automatic milk texturing','Both need ground coffee. Compare the extra cost of automatic steaming against how often you make milk drinks.'],
 ['breville-barista-express','breville-barista-express-impress','Assisted tamping','Both grind beans. The Impress helps prepare the dose and tamp it before you move the portafilter.'],
 ['breville-luxe-brewer-glass','breville-luxe-brewer-thermal','An insulated pot','Compare a visible fill level with the freedom to take a thermal pot to the breakfast table.']
];
function UpgradePairs({rows}){
 const pairs=upgrades.map(([a,b,title,copy])=>[rows.find(r=>r.item.id===a),rows.find(r=>r.item.id===b),title,copy]).filter(([a,b])=>a&&b);
 if(!pairs.length)return null;
 return <section className="bp-part bp-live" id="upgrades"><h2>What does the upgrade cost?</h2>
  <div className="bp-grid bp-three">{pairs.map(([a,b,title,copy])=>{
   const gap=b.price.amount-a.price.amount;
   return <A key={title} className="bp-pair" to={comparisonUrl([a.item.id,b.item.id])}>
    <div className="bp-duo">{[a,b].map(({item,price})=><div key={item.id}>
     <img alt={item.name} src={item.image} loading="lazy" width="120" height="100"/>
     <small>{item.model}</small><strong>{dollars(price.amount)}</strong>
    </div>)}<span>vs<small>{!gap?'Same price':dollars(Math.abs(gap))+(gap>0?' more':' less')}</small></span></div>
    <h3>{title} →</h3><p>{copy}</p>
   </A>;
  })}</div>
 </section>;
}

const alternatives={
 'french-press':[['aeropress-original','One mug with a paper filter'],['chemex-classic-6','A clearer shared batch']],
 'de-longhi':[['breville-barista-express','Built-in grinding with manual steaming'],['breville-bambino-plus','Automatic milk with separate grinding']],
 'super-automatic':[['breville-barista-touch-impress','Assisted tamping and milk'],['breville-oracle-jet','Guided portafilter workflow']]
};
function OtherMethods({guide,inventory}){
 const options=alternatives[guide.key]?.filter(([id])=>inventory.has(id));
 if(!options?.length)return null;
 return <section className="bp-part bp-live">
  <h2>{guide.key==='french-press'?'Other manual methods':'Hands-on espresso alternatives'}</h2>
  <p className="bp-note">{guide.key==='french-press'?'These brewers use a different filter and technique.':'These Breville machines still require you to handle a portafilter.'}</p>
  <div className="bp-grid bp-two">{options.map(([id,label])=>{
   const {item,price,prices}=inventory.get(id);
   return <A key={id} className="bp-mini" to={'/machines/'+id+'/#stores'}>
    <img src={item.image} alt={item.name} loading="lazy" width="120" height="100"/>
    <div><h3>{item.name} →</h3><small>{label}</small>
     <strong>{dollars(price.amount)}</strong><small>at {price.platform||price.store} · {prices.length} prices</small></div>
   </A>;
  })}</div>
 </section>;
}

function schema(g,rows,origin){
 const graph=[
  {'@type':'CollectionPage',name:g.title,description:g.description,url:origin+g.path},
  {'@type':'BreadcrumbList',itemListElement:[['Home','/'],['Best picks','/best/'],[g.name,g.path]].map(([name,path],i)=>({
   '@type':'ListItem',name,position:i+1,item:origin+path
  }))}
 ];
 if(rows.length)graph.push({'@type':'ItemList',name:g.name,numberOfItems:rows.length,itemListElement:rows.map(({item},i)=>({
  '@type':'ListItem',position:i+1,name:item.name,url:origin+'/machines/'+item.id+'/'
 }))});
 return {'@context':'https://schema.org','@graph':graph};
}

export function Collection({path,snapshotAt,origin,children,...actions}){
 const guide=collections[path];
 const inventory=useInventory();
 const rows=[...inventory.values()].filter(r=>matchesGuide(guide,r.item)).sort((a,b)=>a.price.amount-b.price.amount);
 return <div className="best-picks shell bc-collection" data-snapshot={snapshotAt||undefined}>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema(guide,rows,origin))}}/>
  <header className="bp-head">
   <nav className="best-breadcrumb" aria-label="Breadcrumb"><A to="/">Home</A> / <A to="/best/">Best picks</A> / <span aria-current="page">{guide.name}</span></nav>
   <h1>{guide.title}</h1><p>{guide.intro}</p>
   <nav aria-label="On this page">
    {rows.length>0&&<A className="bp-live" to="#models">Models & prices</A>}
    {guide.key==="breville"&&upgrades.some(([a,b])=>inventory.has(a)&&inventory.has(b))&&<A className="bp-live" to="#upgrades">Upgrade costs</A>}
    <A to="#planner">{guide.tool}</A><A to="#guide">Buying guide</A><A to="#faq">FAQ</A>
   </nav>
  </header>
  {rows.length?<Shelf rows={rows} {...actions}/>:<p className="bc-coverage">No model in this guide currently has three qualifying US offers. <A to="/deals/">See other coffee makers →</A></p>}
  {guide.key==="breville"&&<UpgradePairs rows={rows}/>}
  <Planner guide={guide} rows={rows}/>
  {!rows.length&&<OtherMethods guide={guide} inventory={inventory}/>}
  {children}
 </div>;
}
