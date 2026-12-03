import React,{useEffect,useState} from 'react';
import {ArrowRight,X} from '@phosphor-icons/react';
import {A,Button} from './ui.jsx';
import {toolPath} from './cards.jsx';
import {readRecipes,removeRecipe} from './recipes.mjs';
import {toolConfigs,toolName} from './tools.mjs';

export function SavedRecipes(){
 const [recipes,setRecipes]=useState([]);
 const [message,setMessage]=useState('');
 useEffect(()=>{
  try{setRecipes(readRecipes(window.localStorage));}
  catch{setMessage('This browser does not allow saved recipes.');}
 },[]);
 function remove(id){
  try{setRecipes(removeRecipe(window.localStorage,id));setMessage('Recipe removed.');}
  catch{setMessage('This browser did not allow the recipe to be removed.');}
 }
 return <section className="tool-help" id="recipes"><h2>Saved brewing recipes</h2>
  {message&&<p role="status" className="small">{message}</p>}
  {!recipes.length?<><p>Use a brewing calculator and save its result to find the recipe here.</p><A className="text-link" to={toolPath('coffee-ratio-calculator')}>Open Coffee Ratio Calculator <ArrowRight size={16}/></A></>:
   <ul className="saved-recipes">{recipes.map(({id,toolId,mode,values})=>{
    const config=toolConfigs[toolId];
    const fields=mode&&config.alternate?config.alternate:config.fields;
    const name=toolName(toolId);
    return <li className="panel" key={id}>
     <h3>{name}</h3>
     <dl className="spec-list">{fields.map(([label,unit],index)=><div key={label}><dt>{label}</dt><dd>{unit==='1 : R'?'1 : '+values[index]:values[index]+' '+unit}</dd></div>)}</dl>
     <p><strong>{config.labels[mode]}</strong> · {new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(config.calculate(values,mode))} {config.unit}</p>
     <div className="actions"><Button kind="secondary" to={toolPath(toolId)+'#recipe='+id} aria-label={'Open recipe in '+name}>Open recipe <ArrowRight size={16}/></Button><Button kind="compact" onClick={()=>remove(id)} aria-label={'Remove saved recipe from '+name}><X size={16}/> Remove recipe</Button></div>
    </li>
   })}</ul>}
 </section>;
}
