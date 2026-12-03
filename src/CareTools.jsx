import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,Plus,WarningCircle,X} from '@phosphor-icons/react';
import {A,Button,Label} from './ui.jsx';
import {guidePath} from './cards.jsx';
import {findMachine,machines} from './catalog.mjs';
import {applianceSymptoms,nextCareDate} from './coffee-care.mjs';
import {ToolLayout} from './ToolForms.jsx';

const models=[...machines].sort((a,b)=>a.name.localeCompare(b.name,'en'));
const careGuide=guidePath('How to find your machine’s care instructions');

function useModel(){
 const [modelId,setModelId]=useState('');
 useEffect(()=>{
  const id=new URLSearchParams(window.location.search).get('model');
  if(findMachine(id))setModelId(id);
 },[]);
 return [modelId,setModelId];
}

function ModelField({value,onChange}){
 return <label>Coffee maker<select value={value} onChange={event=>onChange(event.target.value)}>
  <option value="">I have my own manual or model</option>
  {models.map(model=><option key={model.id} value={model.id}>{model.name}</option>)}
 </select></label>;
}

function ManualLinks({model}){
 return <div className="care-links">
  {model&&<a href={model.source} className="text-link">{model.brand} model information <ArrowRight size={16}/></a>}
  <A to={careGuide} className="text-link">Find your model’s care instructions <ArrowRight size={16}/></A>
 </div>;
}

function CareDate({value}){
 const date=new Date(value+'T00:00:00Z');
 const label=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(date);
 return <time dateTime={value}>{label}</time>;
}

const blankTask=id=>({id,name:'',lastDate:'',interval:''});

export function CleaningSchedule(){
 const [modelId,setModelId]=useModel();
 const [tasks,setTasks]=useState([blankTask(0)]);
 const [schedule,setSchedule]=useState(null);
 const [error,setError]=useState('');
 const nextId=useRef(1);

 function changeTasks(updated){setTasks(updated);setSchedule(null);setError('');}
 function updateTask(id,key,value){changeTasks(tasks.map(task=>task.id===id?{...task,[key]:value}:task));}
 function createSchedule(event){
  event.preventDefault();
  const plan=tasks.map(task=>({...task,name:task.name.trim(),nextDate:nextCareDate(task.lastDate,task.interval)}));
  if(plan.some(task=>!task.name||!task.nextDate)){
   setSchedule(null);
   setError('Give each task a name, last-completed date and an interval in whole days from your instructions.');
   return;
  }
  setError('');setSchedule(plan.sort((a,b)=>a.nextDate.localeCompare(b.nextDate)));
 }

 return <ToolLayout id="coffee-cleaning-schedule" eyebrow="Plan care" body="Build a dated cleaning checklist from the tasks and intervals in your model’s instructions.">
  <form className="panel calc-form" onSubmit={createSchedule} noValidate>
   <ModelField value={modelId} onChange={id=>{setModelId(id);setSchedule(null);setError('');}}/>
   <p className="small">Add tasks with an interval you can express in days. Use the manual directly for tasks you do after each use or when prompted.</p>
   {tasks.map((task,index)=><fieldset className="care-task" key={task.id}><legend>Cleaning task {index+1}</legend>
    <label>Task name<input type="text" maxLength={100} value={task.name} onChange={event=>updateTask(task.id,'name',event.target.value)}/></label>
    <label>Last completed<input type="date" value={task.lastDate} onChange={event=>updateTask(task.id,'lastDate',event.target.value)}/></label>
    <label>Interval from your instructions (days)<input type="number" min="1" step="1" inputMode="numeric" value={task.interval} onChange={event=>updateTask(task.id,'interval',event.target.value)}/></label>
    {tasks.length>1&&<Button kind="compact" onClick={()=>changeTasks(tasks.filter(entry=>entry.id!==task.id))}><X size={16}/> Remove task {index+1}</Button>}
   </fieldset>)}
   {error&&<p className="error-text" role="alert"><WarningCircle size={18}/>{error}</p>}
   <div className="actions">
    <button className="button primary" type="submit">Build checklist <ArrowRight size={17}/></button>
    <Button kind="secondary" onClick={()=>{const task=blankTask(nextId.current++);changeTasks([...tasks,task]);}}><Plus size={17}/> Add task</Button>
   </div>
  </form>
  <section className="panel result-panel" aria-live="polite"><Label>Cleaning dates</Label><h2>Your cleaning checklist</h2>
   {schedule?<dl className="spec-list care-results">{schedule.map(task=><div key={task.id}><dt>{task.name}</dt><dd><CareDate value={task.nextDate}/></dd></div>)}</dl>:<p>Add the tasks and their intervals to see the next dates.</p>}
   <p className="small">Each date uses the last completion and interval you entered. Follow the cleaning steps in your manufacturer’s instructions.</p>
   <ManualLinks model={findMachine(modelId)}/>
  </section>
 </ToolLayout>;
}

export function DescalingPlanner(){
 const [modelId,setModelId]=useModel();
 const [rule,setRule]=useState('');
 const [lastDate,setLastDate]=useState('');
 const [interval,setIntervalDays]=useState('');
 const [prompted,setPrompted]=useState(false);
 const [result,setResult]=useState(null);
 const [error,setError]=useState('');
 function clearResult(){setResult(null);setError('');}
 function buildPlan(event){
  event.preventDefault();
  if(!rule){setError('Choose the descaling instruction that applies to your machine.');return;}
  if(rule==='prompt'){setError('');setResult({prompted});return;}
  const nextDate=nextCareDate(lastDate,interval);
  if(!nextDate){setError('Enter the last descaling date and a valid interval in whole days from your instructions.');return;}
  setError('');setResult({nextDate});
 }
 return <ToolLayout id="descaling-planner" eyebrow="Plan care" body="Use the descaling interval or machine prompt described in the manufacturer’s instructions for your model.">
  <form className="panel calc-form" onSubmit={buildPlan} noValidate>
   <ModelField value={modelId} onChange={id=>{setModelId(id);clearResult();}}/>
   <label>How does your manual schedule descaling?<select value={rule} onChange={event=>{setRule(event.target.value);clearResult();}}>
    <option value="">Select the instruction in your manual</option>
    <option value="interval">The manual specifies an interval in days</option>
    <option value="prompt">The manual says to follow the machine prompt</option>
   </select></label>
   {rule==='interval'&&<>
    <label>Last descaling date<input type="date" value={lastDate} onChange={event=>{setLastDate(event.target.value);clearResult();}}/></label>
    <label>Interval from your manual (days)<input type="number" min="1" step="1" inputMode="numeric" value={interval} onChange={event=>{setIntervalDays(event.target.value);clearResult();}}/></label>
   </>}
   {rule==='prompt'&&<label className="switch care-switch"><input type="checkbox" checked={prompted} onChange={event=>{setPrompted(event.target.checked);clearResult();}}/> My machine is showing a descale prompt</label>}
   {error&&<p className="error-text" role="alert"><WarningCircle size={18}/>{error}</p>}
   <div className="actions"><button type="submit" className="button primary">Show the plan <ArrowRight size={17}/></button></div>
  </form>
  <section className="panel result-panel" aria-live="polite"><Label>Descaling plan</Label>
   <h2>{result?.nextDate?'Next descaling date':result?.prompted?'Check the prompt instructions':'Follow the instructions for your model'}</h2>
   {result?.nextDate?<p className="result-number"><CareDate value={result.nextDate}/></p>:result?.prompted?<p>Look up the displayed prompt in your manual and follow the descale procedure for your model.</p>:result?<p>Check the machine again when its descale prompt appears. Use the on-machine prompt as the trigger.</p>:<p>Choose the manual’s rule. If it uses water hardness, usage or another trigger, follow that rule in the manual.</p>}
   <p className="small">Check the manual for any approved descaling product, quantity and cycle.</p>
   <ManualLinks model={findMachine(modelId)}/>
  </section>
 </ToolLayout>;
}

export function TroubleshootingGuide(){
 const [modelId,setModelId]=useModel();
 const [symptomId,setSymptomId]=useState('');
 const symptom=applianceSymptoms[symptomId];
 const model=findMachine(modelId);
 return <ToolLayout id="coffee-maker-troubleshooting" eyebrow="Find support" body="Select the symptom and find the right information to check in the manufacturer’s instructions.">
  <div className="panel calc-form">
   <ModelField value={modelId} onChange={setModelId}/>
   <label>What did you notice?<select value={symptomId} onChange={event=>setSymptomId(event.target.value)}>
    <option value="">Select a symptom</option>
    {Object.entries(applianceSymptoms).map(([id,entry])=><option key={id} value={id}>{entry.label}</option>)}
   </select></label>
  </div>
  <section className="panel result-panel" aria-live="polite"><Label>Manufacturer guidance</Label>
   <h2>{symptom?.stop?'Stop using the appliance':'Find the relevant instructions'}</h2>
   {model&&<p>{model.name} · {model.model}</p>}
   <p>{symptom?symptom.guidance:'Select a symptom to see which part of the manufacturer’s guidance to check.'}</p>
   <ManualLinks model={model}/>
  </section>
 </ToolLayout>;
}
