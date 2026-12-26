import React,{useEffect,useState} from 'react';
import {compareNotes,readDraft,saveDraft,noteNames} from './price-notes.mjs';
import {journey} from './journey.mjs';

const money=cents=>'$'+(cents/100).toFixed(2);
export function PriceNotes({item,stores}){
  const key='notes-'+item.id;
  const [notes,setNotes]=useState({});
  const [blocked,setBlocked]=useState(false);
  const names=noteNames(stores);
  useEffect(()=>{setNotes(readDraft(key))},[key]);
  const {ranked,delivered,spread}=compareNotes(names.map(store=>({store,...notes[store]})));
  function change(next){
    setNotes(next);
    setBlocked(!saveDraft(key,Object.keys(next).length?next:null));
    window.dispatchEvent(new Event('brewchoice:notes'));
  }
  function edit(store,field,value){
    change({...notes,[store]:{...notes[store],[field]:value}});
  }
  return <details className="price-notes">
    <summary>Add your own prices (optional)</summary>
    <p className="small">Use the same version of {item.model}. Enter 0 for free shipping. Your notes stay in this tab.</p>
    <div className="note-row" aria-hidden="true"><span>Store</span><span>Price ($)</span><span>Shipping ($)</span></div>
    {names.map(store=><div className="note-row" key={store}>
      <strong>{store}</strong>
      {['price','shipping'].map(field=><input type="number" min={field==='price'?'.01':'0'} step=".01" inputMode="decimal"
        aria-label={store+' '+field} key={field} value={notes[store]?.[field]??''}
        placeholder={field==='price'?'Price':'Unknown'} onChange={e=>edit(store,field,e.target.value)}/>)}
    </div>)}
    <p className="invalid-money" role="alert">Use positive prices and nonnegative shipping with up to two decimals.</p>
    <label className="note-budget">My budget ($)<input type="number" min=".01" step=".01" value={notes.budget??''}
      placeholder="Optional" onChange={e=>change({...notes,budget:e.target.value})}/></label>
    <div className="price-verdict" role="status">
      {!ranked.length?'Enter prices from at least two stores to see the difference.':<>
        <strong>{ranked[0].store} · {money(ranked[0].amount)}</strong>
        <p>{spread===null?'One price entered.':spread===0?'All entered prices match.':
          money(spread)+' between the lowest and highest of '+ranked.length+' prices.'}</p>
        <p>{delivered?'Includes shipping, before tax.':'Item prices only. Some shipping costs are unknown.'}</p>
        {Number(notes.budget)>0&&<p>{ranked[0].amount<Number(notes.budget)*100?'Under':'At or above'} your budget on this basis.</p>}
        {!blocked&&<a className="text-link" href="#ownership" onClick={()=>journey('notes_to_cost')}>See your cost of ownership ↓</a>}
      </>}
    </div>
    {blocked&&<p role="alert">Tab storage unavailable. Copy your price into the calculator below.</p>}
    <button type="button" className="text-link" onClick={()=>change({})}>Clear my prices</button>
  </details>;
}
