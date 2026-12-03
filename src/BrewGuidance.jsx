import React,{useState} from 'react';
import {ArrowRight} from '@phosphor-icons/react';
import {A,Label} from './ui.jsx';
import {toolPath} from './cards.jsx';
import {brewChecks,grindMethods} from './coffee-care.mjs';
import {ToolLayout} from './ToolForms.jsx';

function BrewMethodField({value,onChange}){
 return <label>Brewing method<select value={value} onChange={event=>onChange(event.target.value)}>
  <option value="">Select a brewing method</option>
  {Object.entries(grindMethods).map(([id,method])=><option key={id} value={id}>{method.name}</option>)}
 </select></label>;
}

export function GrindGuide(){
 const [methodId,setMethod]=useState('');
 const method=grindMethods[methodId];
 return <ToolLayout id="grind-size-guide" eyebrow="Learn the basics" body="Choose your brewing method for a descriptive starting point you can compare with your grinder and brewer instructions.">
  <div className="panel calc-form"><BrewMethodField value={methodId} onChange={setMethod}/>
   <p className="small">Grinder numbers are specific to the grinder. Check the range in your grinder’s instructions.</p>
  </div>
  <section className="panel result-panel" aria-live="polite"><Label>Grind size</Label>
   <h2>{method?method.startingPoint:'Choose a brewing method'}</h2>
   {method?<>
    <p>{method.advice}</p>
    <A className="text-link" to={toolPath(method.tool)}>Check your brew ratio <ArrowRight size={16}/></A>
   </>:<p>Your starting point and adjustment tips will appear here.</p>}
  </section>
 </ToolLayout>;
}

export function BrewDoctor(){
 const [methodId,setMethod]=useState('');
 const [symptom,setSymptom]=useState('');
 const method=grindMethods[methodId];
 const checks=brewChecks[symptom];
 return <ToolLayout id="brew-doctor" eyebrow="Review your brew" body="Choose a brewing method and an issue to check your recipe, technique and equipment instructions.">
  <div className="panel calc-form"><BrewMethodField value={methodId} onChange={setMethod}/>
   <label>What changed?<select value={symptom} onChange={event=>setSymptom(event.target.value)}>
    <option value="">Select a brewing issue</option>
    {Object.entries(brewChecks).map(([id,issue])=><option key={id} value={id}>{issue.label}</option>)}
   </select></label>
   <A className="text-link" to={toolPath('coffee-maker-troubleshooting')}>Find appliance fault guidance <ArrowRight size={16}/></A>
  </div>
  <section className="panel result-panel" aria-live="polite"><Label>Recipe and technique</Label>
   <h2>{method&&checks?'Possible next checks':'Describe your brew'}</h2>
   {method&&checks?<>
    <p>{method.name} · {checks.label}</p>
    <ol className="care-checks">{checks.steps.map(step=><li key={step}>{step}</li>)}</ol>
    <p className="small">Several variables can affect the cup. These checks help you compare one change at a time.</p>
    <A className="text-link" to={toolPath(method.tool)}>Open the matching ratio calculator <ArrowRight size={16}/></A>
   </>:<p>Select both the method and the issue to see what to check.</p>}
  </section>
 </ToolLayout>;
}
