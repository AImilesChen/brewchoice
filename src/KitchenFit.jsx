import React,{useEffect,useState} from 'react';
import {ArrowRight,WarningCircle} from '@phosphor-icons/react';
import {A,Button,Label,StandardHead} from './ui.jsx';
import {findMachine,machines} from './catalog.mjs';
import {machinePath} from './cards.jsx';
import {fitClearance,fitDimensions,formatDimension,INCH_TO_CM,positiveMeasurement} from './kitchen-fit.mjs';

const modelOptions=[...machines].sort((a,b)=>a.name.localeCompare(b.name,'en'));

export function KitchenFit(){
 const [modelId,setModelId]=useState('');
 const [unit,setUnit]=useState('in');
 const [space,setSpace]=useState({});
 const [manual,setManual]=useState({});
 const [opening,setOpening]=useState('');
 const [result,setResult]=useState(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  const requested=new URLSearchParams(window.location.search).get('model');
  const model=findMachine(requested);
  if(model)setModelId(model.id);
 },[]);

 const model=findMachine(modelId);
 const factor=unit==='cm'?INCH_TO_CM:1;
 const listed=axis=>model?.[axis]?model[axis]*factor:null;
 const measure=axis=>listed(axis)??manual[axis]??'';
 function clearFeedback(){setResult(null);setError('');}
 function changeModel(id){setModelId(id);setManual({});clearFeedback();}
 function changeUnit(next){
  if(next===unit)return;
  const multiplier=next==='cm'?INCH_TO_CM:1/INCH_TO_CM;
  const convert=value=>positiveMeasurement(value)===null?value:formatDimension(Number(value)*multiplier);
  const convertFields=fields=>Object.fromEntries(Object.entries(fields).map(([key,value])=>[key,convert(value)]));
  setSpace(convertFields(space));setManual(convertFields(manual));setOpening(convert(opening));setUnit(next);clearFeedback();
 }
 function check(event){
  event.preventDefault();
  if(!fitDimensions.every(([axis])=>positiveMeasurement(space[axis])!==null)){
   setError('Enter a positive width, depth and height for the available space.');return;
  }
  const body=Object.fromEntries(fitDimensions.map(([axis])=>[axis,measure(axis)]));
  if(Object.values(body).some(value=>value!==''&&positiveMeasurement(value)===null)){
   setError('Enter a positive machine measurement, or leave it blank if it is unknown.');return;
  }
  const dimensions=fitClearance(space,body,opening);
  if(!dimensions){setError('Enter zero or a positive amount for extra space above the machine.');return;}
  if(dimensions.every(row=>row.difference===null)){
   setError('Choose a listed model or enter at least one machine dimension.');return;
  }
  setError('');setResult(dimensions);
 }
 function reset(){changeModel('');setSpace({});setOpening('');}

 const resultHeading=result?.some(row=>row.difference!==null&&row.difference<0)
  ? 'More space is needed'
  : result?.some(row=>row.difference===null) ? 'Some dimensions still need checking' : 'The measured dimensions fit';
 return <div className="shell page">
  <A className="breadcrumb" to="/tools/">Free tools</A>
  <StandardHead eyebrow="Choose a setup" title="Coffee Maker Kitchen Fit Checker" body="Check machine dimensions against your available space. Include the clearance you need to open lids and remove parts."/>
  <div className="calculator-grid">
   <form className="panel calc-form fit-form" onSubmit={check} noValidate>
    <label>Coffee maker<select value={modelId} onChange={e=>changeModel(e.target.value)}>
     <option value="">Enter machine dimensions manually</option>
     {modelOptions.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
    </select></label>
    {model&&<p className="small"><A className="text-link" to={machinePath(model.id)}>See model specifications <ArrowRight size={16}/></A>{fitDimensions.some(([axis])=>model[axis])?' Listed dimensions are filled in. Enter any missing measurements from the manual.':' Enter the measurements from the manual for this model.'}</p>}
    <fieldset><legend>Measurement units</legend><div className="tab-row fit-units">{[['in','Inches'],['cm','Centimeters']].map(([key,name])=><button key={key} className="chip" type="button" aria-pressed={unit===key} onClick={()=>changeUnit(key)}>{name}</button>)}</div></fieldset>
    <fieldset><legend>Available space</legend><div className="fit-fields">
     {fitDimensions.map(([axis,label])=><label key={axis}>{label} ({unit})<input aria-label={'Available '+axis+' ('+unit+')'} type="number" inputMode="decimal" step="any" value={space[axis]??''} onChange={e=>{setSpace({...space,[axis]:e.target.value});clearFeedback()}}/></label>)}
    </div></fieldset>
    <fieldset><legend>Machine dimensions</legend><div className="fit-fields">
     {fitDimensions.map(([axis,label])=><label key={axis}>{label} ({unit})<input aria-label={'Machine '+axis+' ('+unit+')'} type="number" inputMode="decimal" step="any" readOnly={listed(axis)!==null} value={listed(axis)===null?manual[axis]??'':formatDimension(listed(axis))} onChange={e=>{setManual({...manual,[axis]:e.target.value});clearFeedback()}}/></label>)}
    </div></fieldset>
    <label>Extra space above the machine ({unit})<input type="number" inputMode="decimal" step="any" placeholder="Optional" value={opening} onChange={e=>{setOpening(e.target.value);clearFeedback()}}/></label>
    {error&&<p className="error-text" role="alert"><WarningCircle size={18}/>{error}</p>}
    <div className="actions"><button type="submit" className="button primary">Check the fit <ArrowRight size={17}/></button><Button kind="secondary" onClick={reset}>Clear inputs</Button></div>
   </form>
   <section className="panel result-panel" aria-live="polite"><Label>Fit results</Label>
    <h2>{result?resultHeading:'Compare the measurements'}</h2>
    {result?<dl className="spec-list fit-results">{result.map(({axis,label,difference})=><div key={axis}><dt>{label}</dt><dd>{difference===null?'Machine dimension unverified':difference===0?'No clearance left':formatDimension(Math.abs(difference))+' '+unit+(difference<0?' more space needed':' clearance left')}</dd></div>)}</dl>:<p>Enter your available space and the machine dimensions to see the clearance for each direction.</p>}
    <p className="result-note">Check room for ventilation, cords, the carafe and any parts that slide out or lift up. Use the clearances in your model’s manual.</p>
   </section>
  </div>
 </div>;
}
