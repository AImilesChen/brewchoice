import {findMachine} from './catalog.mjs';
import {saveDraft,readDraft} from './price-notes.mjs';
import React,{useEffect,useState} from 'react';
import {ArrowRight,WarningCircle,Timer} from '@phosphor-icons/react';
import {A,Button,Label,StandardHead} from './ui.jsx';
import {toolConfigs,toolName} from './tools.mjs';
import {readRecipes,recipeToolIds,saveRecipe} from './recipes.mjs';
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
export function ToolLayout({id,eyebrow,body,children}){
 return <div className="shell page">
  <A className="breadcrumb" to="/tools/">Free tools</A>
  <StandardHead eyebrow={eyebrow} title={toolName(id)} body={body}/>
  <div className="calculator-grid">{children}</div>
 </div>;
}
export function CalculatorPage({id,name,config=toolConfigs[id]}){
 const [mode,setMode]=useState(0);
 const fields=mode&&config.alternate?config.alternate:config.fields;
 const [values,setValues]=useState([]);
 const [costModel,setCostModel]=useState(null);
 useEffect(()=>{if(id==='coffee-cost-calculator')setCostModel(findMachine(new URLSearchParams(location.search).get('model')))},[id]);
 const [result,setResult]=useState(null);
 const [error,setError]=useState('');
 const [savedRecipe,setSavedRecipe]=useState('');
 const [saveMessage,setSaveMessage]=useState('');
 const canSave=recipeToolIds.has(id);
 useEffect(()=>{
  if(!canSave)return;
  const requested=new URLSearchParams(window.location.hash.slice(1)).get('recipe');
  if(!requested)return;
  try{
   const saved=readRecipes(window.localStorage).find(recipe=>recipe.id===requested&&recipe.toolId===id);
   if(saved){
    setMode(saved.mode);setValues(saved.values.map(String));setResult(config.calculate(saved.values,saved.mode));
    setSavedRecipe(saved.id);setSaveMessage('Saved recipe loaded.');
   }else setSaveMessage('This recipe is no longer saved in this browser.');
  }catch{setSaveMessage('This browser does not allow saved recipes.');}
 },[id,config,canSave]);
 function clearSavedStatus(){setSavedRecipe('');setSaveMessage('');}
 function reset(next=mode){setMode(next);setValues([]);setResult(null);setError('');clearSavedStatus();}
 function saveResult(){
  try{
   const saved=saveRecipe(window.localStorage,{id:window.crypto.randomUUID(),toolId:id,mode,values:values.map(Number)});
   if(!saved)throw new Error('Invalid recipe');
   setSavedRecipe(saved.id);setSaveMessage('Recipe saved in this browser.');
  }catch{setSaveMessage('This browser did not allow the recipe to be saved.');}
 }
 function calculate(e){
 e.preventDefault();
 const input=fields.map((_,i)=>values[i]??'');
 const index=fields.findIndex(([, , ,min],i)=>input[i].trim()===''||!Number.isFinite(Number(input[i]))||(min===0?Number(input[i])<0:Number(input[i])<=0));
 if(index>=0){setError('Enter a valid '+fields[index][0].toLowerCase()+'.');setResult(null);return;}
 const value=config.calculate(input.map(Number),mode);
 if(!Number.isFinite(value)){setError('Try smaller, valid values.');setResult(null);return;}
 setError('');setResult(value);
 }
 return <div className="shell page"><A className="breadcrumb" to="/tools/">Free tools</A><StandardHead eyebrow="Coffee tools" title={name} body={config.desc}/>
 <div className="calculator-grid"><form className="calc-form panel" onSubmit={calculate} noValidate>{config.modes&&<div className="tab-row" aria-label="Calculation mode">{config.modes.map((label,i)=><button key={label} type="button" aria-pressed={mode===i} className="chip" onClick={()=>reset(i)}>{label}</button>)}</div>}
 {fields.map(([label,unit,example],i)=><label key={label}>{label}<span className="input-unit"><input type="number" inputMode="decimal" step="any" placeholder={example==null?undefined:'e.g. '+example} value={values[i]??''} onChange={e=>{const updated=[...values];updated[i]=e.target.value;setValues(updated);setResult(null);setError('');clearSavedStatus()}}/>{unit&&<span>{unit}</span>}</span></label>)}
 {error&&<p className="error-text" role="alert"><WarningCircle size={18}/>{error}</p>}<div className="actions"><button className="button primary" type="submit">Calculate <ArrowRight size={17}/></button><Button kind="secondary" onClick={()=>reset()}>Clear inputs</Button></div></form>
 <section className="result-panel panel" aria-live="polite"><Label>Result</Label><h2>{config.labels[mode]||config.labels[0]}</h2>{result===null?<p>Enter your values to see a result.</p>:<p className="result-number">{fmt(result)} <span>{config.units?.[mode]||config.unit}</span></p>}<p className="result-note">{config.note}</p>
 {costModel&&result!==null&&<Button kind="secondary" onClick={()=>{
   const draft=readDraft('costs');
   draft[costModel.id]={...draft[costModel.id],supplies:result.toFixed(2)};
   if(!saveDraft('costs',draft)){setError('Storage unavailable. Copy the cost per cup manually.');return;}
   if(document.referrer.startsWith(location.origin+'/compare/')||document.referrer.startsWith(location.origin+'/machines/'+costModel.id+'/'))history.back();
   else location.assign('/machines/'+costModel.id+'/#ownership');
 }}>Use for {costModel.name}</Button>}
 {canSave&&result!==null&&<div className="actions">{savedRecipe?<Button kind="secondary" to="/saved/#recipes">View saved recipes <ArrowRight size={17}/></Button>:<Button kind="secondary" onClick={saveResult}>Save recipe</Button>}</div>}
 {saveMessage&&<p className="small">{saveMessage}</p>}</section></div>
 <section className="tool-help"><h2>How to use this tool</h2><p>Enter the amounts you want to compare and check the units. Change an input and calculate again to see how the result changes.</p><A className="text-link" to="/tools/">Explore related tools <ArrowRight size={17}/></A></section></div>;
}
export function TimerPage(){
 const [minutes,setMinutes]=useState('4');
 const [seconds,setSeconds]=useState('0');
 const [remaining,setRemaining]=useState(null);
 const [end,setEnd]=useState(null);
 const [error,setError]=useState('');
 useEffect(()=>{if(!end)return;const tick=()=>{const left=Math.max(0,Math.ceil((end-Date.now())/1000));setRemaining(left);if(left===0)setEnd(null)};tick();const job=setInterval(tick,200);return()=>clearInterval(job);},[end]);
 function start(){const length=Number(minutes)*60+Number(seconds);if(!Number.isInteger(length)||!Number.isInteger(Number(minutes))||!Number.isInteger(Number(seconds))||Number(minutes)<0||Number(seconds)<0||Number(seconds)>59||length<=0||length>86400){setError('Enter a duration up to 24 hours, with seconds from 0 to 59.');return;}setError('');setRemaining(length);setEnd(Date.now()+length*1000);}
 const clock=remaining===null?'00:00':String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');
 return <div className="shell page"><A className="breadcrumb" to="/tools/">Free tools</A><StandardHead eyebrow="Brew and measure" title="Coffee Brew Timer" body="Set a timer for the recipe you are following."/><div className="calculator-grid"><div className="panel calc-form"><label>Minutes<input type="number" min="0" value={minutes} disabled={remaining!==null} onChange={e=>setMinutes(e.target.value)}/></label><label>Seconds<input type="number" min="0" max="59" value={seconds} disabled={remaining!==null} onChange={e=>setSeconds(e.target.value)}/></label>{error&&<p role="alert" className="error-text">{error}</p>}<div className="actions">{end?<Button onClick={()=>setEnd(null)}>Pause</Button>:remaining>0?<Button onClick={()=>setEnd(Date.now()+remaining*1000)}>Resume</Button>:<Button onClick={start}><Timer size={18}/> Start timer</Button>}<Button kind="secondary" onClick={()=>{setEnd(null);setRemaining(null);setError('')}}>Reset</Button></div></div><section className="panel result-panel"><Label>{end?'Timer running':remaining===0?'Time is up':remaining===null?'Ready to start':'Timer paused'}</Label><p className="result-number" role="timer">{clock}</p><p className="result-note">Keep the timer visible if timing is important. Background tabs can affect browser timing.</p></section></div></div>;
}
