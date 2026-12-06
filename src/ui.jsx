import React from 'react';
import {ArrowRight,ArrowsLeftRight,Check,Info} from '@phosphor-icons/react';
const asset=name=>'/assets/'+name;
export function A({to,children,className='',...props}){
 return <a href={to} className={className} {...props}>{children}</a>;
}
export function Button({to,children,kind='primary',className='',...props}){
 const styles='button '+kind+' '+className;
 return to?<A to={to} className={styles} {...props}>{children}</A>:<button type="button" className={styles} {...props}>{children}</button>;
}
export function Label({children}){return <span className="eyebrow">{children}</span>}
export function IconButton({label,children,to,...props}){
 return to?<A to={to} className="icon-button" aria-label={label} {...props}>{children}</A>:<button type="button" className="icon-button" aria-label={label} {...props}>{children}</button>;
}
export function CompareToggle({item,selected,onCompare,disabled}){
 const Icon=selected?Check:ArrowsLeftRight;
 return <button className="compare-toggle" type="button" aria-label={'Compare '+item.name}
  aria-pressed={selected} disabled={disabled} onClick={()=>onCompare(item.id)}>
  <Icon size={16} weight={selected?'bold':'regular'} aria-hidden="true"/> Compare
 </button>;
}
export function StandardHead({eyebrow,title,body,children}){
 return <div className="page-head"><div>{eyebrow&&<Label>{eyebrow}</Label>}<h1>{title}</h1>{body&&<p className="lead">{body}</p>}</div>{children&&<div className="head-actions">{children}</div>}</div>;
}
export function SectionHead({title,body,action,to}){
 return <div className="section-head"><div><h2>{title}</h2>{body&&<p>{body}</p>}</div>{action&&<A to={to} className="text-link">{action}<ArrowRight size={18}/></A>}</div>;
}
export function Empty({title,body,to,action,onClick,icon:Icon=Info}){
 return <div className="empty"><Icon size={32} weight="regular"/><h2>{title}</h2><p>{body}</p>{action&&<Button to={to} onClick={onClick} kind="secondary">{action}</Button>}</div>;
}
export function Brand(){
 return <A to="/" className="brand" aria-label="BrewChoice home">
  <img src={asset('brewchoice-logo.webp')} alt="BrewChoice. Better Coffee. Better Choices." width="640" height="218"/>
 </A>;
}
