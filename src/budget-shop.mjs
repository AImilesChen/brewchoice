import {fitsWidth} from './discovery.mjs';
import {limits,budgetOrder} from './best-picks.mjs';
import {readBudgetRange} from './budget-results.mjs';
import {directoryGraph} from './machine-directory.mjs';
import {budgetGuidePath} from './shopping.mjs';
import {ownershipCost} from './compare.mjs';

export const initial={min:'',max:'300',q:'',brand:'',style:[],size:[],feature:[],store:'',width:'',coverage:'',sort:''};
export const styleKey=s=>s.toLowerCase().replaceAll(' ','-');
export const features={
 timer:['Programmable start',i=>Boolean(i.scheduledStart)],
 thermal:['Thermal carafe',i=>i.carafe==='Thermal'],
 grinder:['Built-in grinder',i=>i.grind==='Built-in grinder'],
 milk:['Automatic milk',i=>i.milk==='Automatic milk preparation']
};
export const sizes={single:'One cup',batch:'Pot or batch'};
export const sorts={price:'Price ↑',high:'Price ↓',stores:'Most sellers',name:'Name A–Z'};
const styleKeys=['drip','espresso','single-serve','pour-over','cold-brew'];
const lists={style:styleKeys,size:Object.keys(sizes),feature:Object.keys(features)};
const numberField=v=>/^(?:\d{1,7}(?:\.\d{1,2})?|\.\d{1,2})$/.test(v);
export function budgetState(search){
 const p=new URLSearchParams(search),state={...initial};
 const max=p.get('budget'),min=p.get('min')||'';
 if(max==='any'||numberField(max)){
  const range={min,max:max==='any'?'':max};
  if((!min||numberField(min))&&readBudgetRange(range))Object.assign(state,range);
 }
 for(const [k,values] of Object.entries(lists))state[k]=values.filter(v=>p.getAll(k).includes(v));
 for(const k of ['brand','store','q'])state[k]=(p.get(k)||'').slice(0,100);
 if(Object.hasOwn(sorts,p.get('sort')))state.sort=p.get('sort');
 if(['3','5'].includes(p.get('coverage')))state.coverage=p.get('coverage');
 if(['8','10','12'].includes(p.get('width')))state.width=p.get('width');
 return state;
}
export function budgetSearch(state){
 const p=new URLSearchParams();
 if(state.max!==initial.max||state.min)p.set('budget',state.max||'any');
 for(const [k,value] of Object.entries(state)){
  if(k==='max'||!value)continue;
  if(Array.isArray(value))value.forEach(x=>p.append(k,x));
  else p.set(k,value);
 }
 return p.size?'?'+p:'';
}
export function budgetRows(ranked,state){
 const {floor,ceiling}=readBudgetRange(state);
 const terms=state.q.toLowerCase().trim().split(/\s+/);
 const scoped=ranked.flatMap(row=>{
  const {item:i,prices,threshold}=row;
  const text=[i.brand,i.name,i.type,i.model].join(' ').toLowerCase();
  if(!terms.every(t=>text.includes(t)||text.replaceAll('-','').includes(t.replaceAll('-','')))||state.brand&&i.brand!==state.brand||
    state.style.length&&!state.style.includes(styleKey(i.type))||
    state.size.length&&!state.size.some(k=>i[k])||
    state.feature.some(k=>!features[k][1](i))||
    state.width&&!fitsWidth(i,+state.width)||
    prices.length<+state.coverage)return [];
  // Use a seller's own screened quote only when explicitly filtering by that seller.
  const price=state.store?prices.find(o=>o.store===state.store&&o.price>=threshold):row.price;
  return price?[state.store?{...row,price,shared:1,flagged:false}:row]:[];
 });
 const allowed=scoped.filter(r=>r.price.amount>=Math.round(floor*100)&&r.price.amount<Math.round(ceiling*100));
 const ordered=limits.includes(ceiling)?budgetOrder(allowed,ceiling):[...allowed];
 const sort={
  price:(a,b)=>a.price.amount-b.price.amount,
  high:(a,b)=>b.price.amount-a.price.amount,
  stores:(a,b)=>b.prices.length-a.prices.length,
  name:(a,b)=>a.item.name.localeCompare(b.item.name,'en')
 }[state.sort];
 if(sort)ordered.sort(sort);
 const next=scoped.filter(r=>r.price.amount>=Math.round(ceiling*100)).sort((a,b)=>a.price.amount-b.price.amount)[0];
 const previous=scoped.filter(r=>r.price.amount<Math.round(floor*100)).sort((a,b)=>b.price.amount-a.price.amount)[0];
 return {ordered,scoped,next,previous,ceiling,floor};
}

export function budgetGraph(rows,origin){
 const title='Best Coffee Makers by Budget';
 const graph=directoryGraph(rows,origin,{path:budgetGuidePath,label:'By budget',title});
 const [crumbs,list]=graph['@graph'];
 const url=origin+budgetGuidePath;
 crumbs.itemListElement[1].position=3;
 crumbs.itemListElement.splice(1,0,{'@type':'ListItem',name:'Best picks',item:origin+'/best/',position:2});
 crumbs['@id']=url+'#breadcrumb';
 const page={'@type':'CollectionPage',name:title,url,breadcrumb:{'@id':crumbs['@id']}};
 if(rows.length){
  list['@id']=url+'#budget-results';
  page.mainEntity={'@id':list['@id']};
 }else graph['@graph'].pop();
 graph['@graph'].push(page);
 return graph;
}

const pairs=[
 ['aeropress-original','ninja-pb051','Get built-in water heating and a larger serving with grounds. The press takes less storage space and travels easily.'],
 ['cuisinart-dcc-3200nas','oxo-brew-8-cup','Gain a thermal pot and a single-cup insert. Give up scheduled starts and the larger family batch.'],
 ['breville-bambino','breville-bambino-plus','Let the machine texture milk automatically. Both still need ground coffee, so allow for a grinder.'],
 ['oxo-brew-8-cup','fellow-aiden','Add scheduled brewing and repeatable profiles. The OXO takes less width and also handles a mug or a pot.'],
 ['breville-barista-express','breville-barista-touch','Move from a manual wand to automatic milk preparation and a touchscreen. Both include a grinder.'],
 ['breville-luxe-brewer-glass','breville-luxe-brewer-thermal','Take an insulated pot to the table. The glass version makes it easier to see the remaining coffee.']
];
export function upgrades(ordered,scoped,ceiling){
 const options=[];
 for(const [a,b,why] of pairs){
  const from=ordered.find(r=>r.item.id===a),to=scoped.find(r=>r.item.id===b);
  if(!from||!to||to.price.amount<=from.price.amount)continue;
  options.push({from,to,why,gap:to.price.amount-from.price.amount,over:to.price.amount>=Math.round(ceiling*100)});
 }
 return options.sort((a,b)=>Number(b.over)-Number(a.over)||a.gap-b.gap);
}

export function estimateBudget(purchase,{cups,days,years,perDrink,upkeep,grinder,extras}){
 if(![cups,days,years,perDrink,upkeep,grinder,extras].every(numberField)||
   !Number.isInteger(+cups)||+cups<1||+cups>100||!Number.isInteger(+days)||+days<1||+days>7)return null;
 const cost=ownershipCost({purchase,cups:cups*days/7,years,supplies:perDrink,annual:upkeep,accessories:+grinder+ +extras});
 return cost&&{...cost,monthly:cost.yearly/12,threeYears:cost.upfront+3*cost.yearly};
}
