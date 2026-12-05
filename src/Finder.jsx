import React,{useEffect,useRef,useState} from 'react';
import {ArrowRight,ArrowLeft,WarningCircle} from '@phosphor-icons/react';
import {A,Button,Empty,Label,StandardHead} from './ui.jsx';
import {ProductCard} from './cards.jsx';
import {budgetTiers} from './catalog.mjs';
import {questions,findMatches} from './finder.mjs';
const asset=name=>'/assets/'+name;
export function Finder({selection,onCompare}){
 const [step,setStep]=useState(-1);
 const [answers,setAnswers]=useState([]);
 const [tried,setTried]=useState(false);
 const titleRef=useRef(null);
 const isResult=step===questions.length;
 useEffect(()=>{
  const budget=Number(new URLSearchParams(window.location.search).get('budget'));
  if(budgetTiers.includes(budget))setAnswers([undefined,'Under $'+budget]);
 },[]);
 useEffect(()=>{ if(step>=0)titleRef.current?.focus(); },[step]);
 function changeStep(next){setTried(false);setStep(next);}
 if(step<0)return <section className="shell page finder-intro"><div><Label>Coffee Maker Finder</Label><h1>Find a coffee maker for your routine</h1><p className="lead">Tell us what you want to make and what matters to you. We’ll narrow down products in our database and explain the matches.</p><Button onClick={()=>changeStep(0)}>Start the Finder <ArrowRight size={18}/></Button><p className="small">Free to use. Recommendations cover the products in our database.</p></div><img src={asset('hero.webp')} alt="Espresso machine on a bright kitchen counter"/></section>;
 if(isResult){
 const results=findMatches(answers);
 return <div className="shell page"><StandardHead eyebrow="Coffee Maker Finder" title="Coffee makers to consider" body="Review why each option matches, then compare the trade-offs. Check merchant prices and product versions before buying."><Button kind="secondary" onClick={()=>changeStep(0)}>Change my answers</Button></StandardHead>
 {results.length?<div className="three-grid">{results.map(item=><ProductCard key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare} reason={item.reasons.join(' ')}/>)}</div>:<Empty title="No matches for these requirements" body="No products we cover meet all your required choices. Check your drink, equipment or space requirements." action="Review my answers" onClick={()=>changeStep(0)}/>}
 <div className="actions bottom-actions"><Button to={selection.length>=2?'/compare/':'/machines/'} kind="secondary">{selection.length>=2?'Compare selected models':'Browse coffee makers'}<ArrowRight size={16}/></Button></div></div>;
 }
 const [title,desc,options]=questions[step];
 function next(event){event.preventDefault();if(!answers[step]){setTried(true);return;}changeStep(step+1);}
 return <div className="shell page finder-frame"><div className="finder-top"><Label>Coffee Maker Finder</Label><span>Question {step+1} of {questions.length}</span></div><progress max={questions.length} value={step+1} aria-label="Question progress"/>
 <form className="question-panel" onSubmit={next}><h1 tabIndex="-1" ref={titleRef}>{title}</h1><p className="lead">{desc}</p>
 <fieldset><legend className="sr-only">{title}</legend>{options.map(option=><label key={option} className={'option '+(answers[step]===option?'chosen':'')}><input type="radio" aria-invalid={tried||undefined} aria-describedby={tried?'finder-error':undefined} name={'question-'+step} checked={answers[step]===option} value={option} onChange={()=>{const updated=[...answers];updated[step]=option;setAnswers(updated);setTried(false)}}/><span>{option}</span></label>)}</fieldset>
 {tried&&<p id="finder-error" role="alert" className="error-text"><WarningCircle size={18}/> Choose an option to continue.</p>}
 <div className="question-actions"><Button kind="secondary" onClick={()=>changeStep(step-1)}><ArrowLeft size={18}/> Back</Button><button className="button primary" type="submit">{step===questions.length-1?'Show my matches':'Next'} <ArrowRight size={18}/></button></div></form></div>;
}
