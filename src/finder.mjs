import {machines,activeOffers} from './catalog.mjs';
import {catalogClearance} from './kitchen-fit.mjs';
import {lowestQuotes} from './budget-results.mjs';
export const weights={workflow:4,capacity:3,secondDrink:2,cleaning:2,cost:1};
export const questions=[
 ['What would you like to make?','Choose the drink you want to make most often.',['Brewed coffee','Espresso','Milk-based espresso drinks','Cold brew','Not sure yet']],
 ['What is your budget for the coffee maker?','Prices are in USD. If there is no current verified price, we will ask you to check it with the store.',['Under $50','Under $100','Under $200','Under $300','Under $500','I have not decided']],
 ['How much do you usually make at once?','Think about one brewing session.',['One serving','Two servings','A pot to share','No preference']],
 ['How many people will use it?','Think about who will use the machine regularly.',['Just me','Two people','Three or more','Not sure']],
 ['How involved would you like to be?','Choose the amount of preparation and control that suits you.',['Mostly automatic','Some hands-on steps','Hands-on control','No preference']],
 ['What is your grinder setup?','Pick an option if you want us to check compatibility.',['I want a built-in grinder','I have a separate grinder','I use ground coffee','I use capsules','Not sure']],
 ['What do you need for milk drinks?','Choose the milk preparation you want, if any.',['Automatic milk preparation','A steam wand','I use a separate frother','I do not need milk features','Not sure']],
 ['How much routine cleaning are you comfortable with?','Compare the tasks each model requires.',['Prefer fewer daily tasks','Comfortable with regular steps','No preference']],
 ['How much space do you have?','This checks published body width. Leave room for opening and refilling.',['Up to 6 inches wide','Up to 10 inches wide','No width limit','I do not have measurements']],
 ['How important are ongoing costs?','Capsules, ground coffee and filters can have different costs.',['A high priority','Worth considering','Not a deciding factor']],
];

// Only explicitly selected requirements can move a model out of the main list.
export function matchGroups(answers, {
 catalog=machines, live=activeOffers(), dimensions={}, secondDrink,
 requireServing=false, requireAutomatic=false, podSystem='', market='US'
}={}) {
 const [drink,budget,servings,people,workflow,grinder,milk,cleaning,space,cost]=answers;
 const ceiling=Number(budget?.match(/\d+(?:\.\d+)?/)?.[0])||null;
 const primary=questions[0][2].slice(0,4).includes(drink)?drink:null;
 const limits={width:Number(space?.match(/\d+/)?.[0]),...dimensions};
 const axes=['width','depth','height'].filter(k=>Number.isFinite(limits[k])&&limits[k]>0);
 const milkType=milk==='A steam wand'?'Steam wand':milk==='Automatic milk preparation'?milk:null;
 const espresso=primary==='Espresso'||primary==='Milk-based espresso drinks';
 const quotes=lowestQuotes(live.filter(q=>(q.market??'US')===market));
 const matched=[],pending=[],excluded=[];
 for(const item of catalog){
  const reasons=[],checks=[],failures=[];
  let score=0;
  function requireFact(value,description){
   if(value==null)checks.push(description+' needs verification.');
   else if(!value)failures.push('Missing requirement — '+description);
   else reasons.push(description);
  }
  function prefer(key,label){score+=weights[key];reasons.push(label)}
  if(primary)requireFact(item.drinks?.includes(primary),'Supports '+primary.toLowerCase());
  if(requireAutomatic){
   if(espresso)requireFact(item.type==='Super-automatic','Automatic bean-to-cup espresso');
   else requireFact(item.workflow==='Mostly automatic','Automatic brewing');
  }
  if(milkType)requireFact(item.milk===milkType,milkType);
  const podsOnly=item.grind==='K-Cup pods';
  if(grinder==='I want a built-in grinder')requireFact(item.grind==='Built-in grinder','Built-in grinder');
  if(grinder==='I use ground coffee'){
   const acceptsGround=item.grind?.includes('Ground coffee')||item.groundCompatible;
   requireFact(podsOnly?false:acceptsGround,'Ground coffee compatibility');
  }
  if(grinder==='I use capsules'){
   const compatible=podsOnly||item.pod===true;
   const system=podsOnly?'K-Cup':item.podSystem;
   const matchesSystem=!podSystem?true:system?system===podSystem:null;
   requireFact(compatible?matchesSystem:false,podSystem?podSystem+' compatibility':'Pods or capsules');
  }
  const portion=servings==='No preference'&&people==='Three or more'?'A pot to share':servings;
  const capacity={
   'A pot to share':item.batch,
   'One serving':item.single,
   'Two servings':item.batch||item.double,
   'A mug or a pot':item.single===false||item.batch===false?false:item.single&&item.batch
  };
  if(requireServing&&servings!=='No preference')requireFact(capacity[portion],'Serving size');
  else if(capacity[portion])prefer('capacity','Fits your usual serving size.');
  if(!requireAutomatic&&workflow&&workflow===item.workflow)prefer('workflow','Matches your preferred brewing workflow.');
  if(secondDrink&&secondDrink!==primary&&item.drinks.includes(secondDrink))prefer('secondDrink','Also supports '+secondDrink.toLowerCase()+'.');
  if(cleaning==='Prefer fewer daily tasks'&&item.simpleCare)prefer('cleaning','Simple everyday care.');
  // No per-cup cost bonus without comparable cost evidence.
  if(cost==='A high priority'&&item.verifiedLowCost===true)prefer('cost','Lower verified cost per serving.');
  if(axes.length){
   const fit=catalogClearance(limits,item);
   if(item.alternateFootprint){
    const fits=body=>axes.every(axis=>body[axis]==null || body[axis]<=limits[axis]+1e-8);
    if(!fits(item)&&!fits({...item,...item.alternateFootprint})&&!fit.shortfalls.length)
     failures.push('Neither listed configuration fits');
   }
   for(const row of fit.limits){
    if(!axes.includes(row.axis))continue;
    if(row.best<0)failures.push(row.label+' exceeds your limit');
    else if(row.best==null||row.worst<0)checks.push(row.label+(row.varies?' depends on configuration.':' not verified.'));
    else reasons.push(row.label+' fits your limit.');
   }
  }
  const quote=quotes.get(item.id);
  if(ceiling){
   if(!quote)checks.push('Budget match unverified. Check the current store price.');
   else if(quote.price>=ceiling)failures.push('At or above budget');
   else reasons.push('Verified price below your limit.');
  }
  const completeness=['width','depth','height','capacity','care'].filter(key=>item[key]!=null).length;
  const result={...item,score,completeness,reasons,checks,failures,quote,verifiedPrice:quote?.price??null};
  if(failures.length)excluded.push(result);
  else if(checks.length)pending.push(result);
  else matched.push(result);
 }
 const rank=(a,b)=>b.score-a.score||b.completeness-a.completeness||a.id.localeCompare(b.id,'en');
 return {matched:matched.sort(rank),pending:pending.sort(rank),excluded};
}

export function findMatches(answers,options={}){
 return matchGroups(answers,options).matched.slice(0,options.limit??3);
}
export const normalizeSelection=(ids,allowed)=>Array.from(new Set(Array.isArray(ids)?ids:[])).filter(id=>typeof id==='string'&&allowed(id)).slice(0,4);
