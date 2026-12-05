import {machines,activeOffers} from './catalog.mjs';
export const weights={drink:25,budget:20,workflow:15,features:15,capacity:10,cost:5,cleaning:5,space:5};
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

export function findMatches(answers,{catalog=machines,live=activeOffers(),limit=5,dimensions={},secondDrink}={}){
 const [drink,budget,servings,people,workflow,grinder,milk,cleaning,space,cost]=answers;
 const budgetUsd=Number(budget?.match(/\d+(?:\.\d+)?/)?.[0])||null;
 const maxWidth=Number(space?.match(/\d+/)?.[0])||null;
 const desiredDrink=questions[0][2].slice(0,4).includes(drink)?drink:null;
 const preferredDrink=questions[0][2].slice(0,4).includes(secondDrink)&&secondDrink!==desiredDrink?secondDrink:null;
 const sizeLimits=Object.entries({width:maxWidth,depth:null,height:null,...dimensions})
  .filter(([,max])=>Number.isFinite(max)&&max>0);
 const requiredMilk=milk==='A steam wand'?'Steam wand':milk==='Automatic milk preparation'?milk:null;
 return catalog.flatMap(item=>{
  const needsPods=item.grind==='K-Cup pods';
  if(desiredDrink&&!item.drinks.includes(desiredDrink))return [];
  if(sizeLimits.some(([axis,max])=>!item[axis]||item[axis]>max))return [];
  if(requiredMilk&&item.milk!==requiredMilk)return [];
  if(grinder==='I want a built-in grinder'&&item.grind!=='Built-in grinder')return [];
  if(grinder==='I use capsules'&&!needsPods&&!item.pod)return [];
  if(grinder==='I use ground coffee'&&needsPods)return [];
  const prices=live.filter(x=>x.productId===item.id).map(x=>x.price);
  const verifiedPrice=prices.length?Math.min(...prices):null;
  if(budgetUsd&&verifiedPrice!==null&&verifiedPrice>=budgetUsd)return [];
  const reasons=[],checks=[];
  let score=0;
  const add=(criterion,reason)=>{score+=weights[criterion];reasons.push(reason)};
  if(desiredDrink)add('drink','Supports '+desiredDrink.toLowerCase()+'.');
  if(preferredDrink&&item.drinks.includes(preferredDrink)){
   score+=weights.drink/5;
   reasons.push('Also supports '+preferredDrink.toLowerCase()+'.');
  }
  if(budgetUsd&&verifiedPrice!==null)add('budget','A current offer fits your USD budget.');
  if(budgetUsd&&verifiedPrice===null)checks.push('Budget match unverified. Check the current store price.');
  if(workflow===item.workflow)add('workflow','Matches your preferred brewing workflow.');
  if(requiredMilk||grinder==='I use capsules'||grinder==='I want a built-in grinder'||(grinder==='I have a separate grinder'&&!needsPods&&item.grind!=='Built-in grinder'))add('features','Matches your equipment or milk preference.');
  const wantsBatch=servings==='A pot to share'||(servings==='No preference'&&people==='Three or more');
  if((wantsBatch&&item.batch)||(servings==='One serving'&&item.single)||(servings==='Two servings'&&(item.double||item.batch))||(servings==='A mug or a pot'&&item.single&&item.batch))add('capacity','Fits how much you want to make.');
  if(cleaning==='Prefer fewer daily tasks'&&item.simpleCare)add('cleaning','Uses a straightforward brewing and cleaning routine.');
  if(sizeLimits.length)add('space','Published '+sizeLimits.map(([axis])=>axis).join(', ')+' fits your limits. Confirm opening and refill clearance before buying.');
  if(cost==='A high priority'&&!needsPods)add('cost','Uses ground coffee or beans without requiring capsules.');
  return [{...item,score,reasons,checks,verifiedPrice}];
 }).sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name,'en')).slice(0,limit);
}
export const normalizeSelection=(ids,allowed)=>Array.from(new Set(Array.isArray(ids)?ids:[])).filter(id=>typeof id==='string'&&allowed(id)).slice(0,4);
