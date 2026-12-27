import {dealInventory} from './deals.mjs';
import {reviewThreshold} from './product-market.mjs';
import {matchGroups,questions} from './finder.mjs';
import {rankedMatches,cents} from './pricing.mjs';
import {bodyRange,INCH_TO_CM} from './kitchen-fit.mjs';

export const drinks=['brewed','espresso','latte','cold-brew','not-sure'];
export const labels=['Brewed coffee','Espresso','Latte & cappuccino','Cold brew','Not sure yet'];
export const drinkLabel=id=>labels[drinks.indexOf(id)];
const drinkName=id=>questions[0][2][drinks.indexOf(id)];
export const axes=['width','depth','height'];
export const isEspresso=id=>id==='espresso'||id==='latte';
export const profiles={
 solo:{drink:'brewed',size:'single'}, family:{drink:'brewed',size:'pot'},
 milk:{drink:'latte'}, compact:{drink:'brewed',measure:true,compact:true}, cold:{drink:'cold-brew'}
};
export function initialProfile(params){
 const query=new URLSearchParams(params);
 const preset=Object.hasOwn(profiles,query.get('routine'))?profiles[query.get('routine')]:{};
 const budget=query.get('budget');
 return {...preset,...(['50','100','200','300','500'].includes(budget)?{budget}:{})};
}
export function changeDrink(p,drink){
 if(p.drink===drink)return p;
 // A different branch must never inherit invisible capsule, milk or batch constraints.
 const {size,method,format,milk,explore,second,...common}=p;
 return {...common,drink,second:drink==='not-sure'||drink===second?'':second};
}
export const primary=p=>p.drink==='not-sure'?p.explore:p.drink;
export const measure=(inches,cm)=>Number((inches*(cm?INCH_TO_CM:1)).toFixed(5));
export const dimensions=p=>Object.fromEntries(axes.filter(k=>p[k]?.inches>0).map(k=>[k,p[k].inches]));
const sizes={single:'One serving',double:'Two servings',pot:'A pot to share',both:'A mug or a pot'};
const formats={built:'I want a built-in grinder',grounds:'I use ground coffee',pods:'I use capsules'};
const milks={auto:'Automatic milk preparation',wand:'A steam wand'};

// Profile scores rank only qualified models. Unknown facts never earn a bonus.
function preferences(m,p){
 const priorities=[
  [30,p.method==='easy',m.workflow==='Mostly automatic'||m.workflow==='Some hands-on steps','Fewer manual steps'],
  [25,p.size==='flex',m.single&&m.batch,'Brews a mug or a pot'],
  [20,p.preferGrinder,m.grind==='Built-in grinder','Grinds whole beans'],
  [10,p.clean,m.simpleCare,'Simple daily cleanup'],
  [10,p.second,m.drinks.includes(drinkName(p.second)),'Also makes '+drinkLabel(p.second)],
  [5,p.compact,m.width>0&&bodyRange(m,'width').max<=8,'At most 8 inches wide']
 ];
 const hits=priorities.filter(([,enabled,ok])=>enabled&&ok);
 return {score:hits.reduce((s,[weight])=>s+weight,0),benefits:hits.map(x=>x[3])};
}
export function finderInventory(quotes){
 return dealInventory(quotes).map(({item,prices})=>{
  const threshold=reviewThreshold(prices);
  const quote=prices.find(x=>x.price>=threshold);
  return {...item,quote,verifiedPrice:quote.price,storeCount:prices.length,
    flagged:prices[0]!==quote?prices[0]:null};
 });
}
function evaluate(inventory,p){
 const drink=primary(p);
 const size=sizes[p.size];
 const answers=[drinkName(drink),'',size,'','',formats[p.format],milks[p.milk]];
 const {matched}=matchGroups(answers,{catalog:inventory,live:inventory.map(m=>m.quote),
  dimensions:dimensions(p),requireServing:!!size,requireAutomatic:p.method==='auto',
  podSystem:p.format==='pods'?'K-Cup':''});
 const qualified=matched.filter(m=>p.method!=='manual'||m.workflow==='Hands-on control');
 const within=price=>!p.budget||(p.inclusive?cents(price)<=cents(+p.budget):cents(price)<cents(+p.budget));
 const rows=[],warnings=[];
 for(const m of qualified){
  if(within(m.verifiedPrice))rows.push({...m,...preferences(m,p)});
  else if(m.flagged&&within(m.flagged.price))warnings.push(m);
 }
 return {rows,warnings};
}
export function selectMachines(inventory,p,sort='fit'){
 const {rows,warnings}=evaluate(inventory,p);
 const ranked=rankedMatches(rows,sort);
 const exploring=!primary(p)&&sort==='fit';
 if(exploring){
  const seen=new Set(),first=[],rest=[];
  for(const m of ranked){
   const family=m.type==='Cold brew'?'cold':m.drinks.includes('Espresso')?'espresso':'coffee';
   (seen.has(family)?rest:first).push(m);
   seen.add(family);
  }
  return {rows:[...first,...rest],warnings,exploring};
 }
 return {rows:ranked,warnings,exploring};
}

// Test one constraint at a time. Never relax a measurement silently.
export function alternatives(inventory,p){
 const options=[];
 for(const key of [...axes,'budget','method','size','format','milk']){
  if(!p[key])continue;
  const {rows}=evaluate(inventory,{...p,[key]:undefined});
  if(!rows.length)continue;
  const measured=axes.includes(key);
  const bound=m=>bodyRange(m,key)?.max??Infinity;
  const best=rows.sort((a,b)=>(measured?bound(a)-bound(b):0)||a.verifiedPrice-b.verifiedPrice)[0];
  const limit=measured?bound(best):null;
  options.push({key,count:rows.length,item:best,limit,
   extra:measured&&Number.isFinite(limit)?limit-p[key].inches:null});
 }
 return options;
}
