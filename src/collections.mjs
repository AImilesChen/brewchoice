import {slug} from './catalog.mjs';

const guides=[
 ['brand','Breville','Breville coffee makers & espresso machines','Compare Breville Bambino, Barista, Oracle and drip coffee makers by grinder, milk controls, counter space and US store prices.',
 'Choose a workflow first. Then compare the price of the whole setup, including a grinder if you need one.',
 'Setup budget','Machine ($)',500,'Separate grinder ($)',180,'Accessories ($)',40,'Total upfront','Include a milk pitcher or scale only if you need to buy one. Enter zero for equipment you already have.'],
 ['brand','Ninja','Ninja coffee makers for pods and grounds','Check Ninja PB051 prices and mug sizes, compare pods with ground coffee and estimate the cost of a year of single-serve brewing.',
 'Check which refill fits your mug, what the frother does and what each cup costs.',
 'Pods or grounds?','Cups per day',2,'Cost per pod ($)',0.65,'Ground coffee per cup ($)',0.35,'Annual cost difference','Use your own refill prices. Compare similar drinks and include filter costs in the grounds figure.'],
 ['brand','OXO','OXO coffee makers for drip, French press and cold brew','Compare OXO drip, French press and cold brew prices, batch sizes and kitchen space. Work out hot coffee volume and concentrate needs.',
 'Hot coffee for breakfast or concentrate for later? Compare electric drip, a manual press and cold brew.',
 'Plan a day of coffee','Drinks',3,'Coffee per drink (fl oz)',10,'Water per part concentrate',2,'Coffee needed','Enter liquid volume before ice. The cold option assumes you dilute the concentrate with water or milk.'],
 ['brand','De’Longhi','De’Longhi coffee machines and Magnifica Evo prices','Choose a De’Longhi Magnifica by model number, milk system and drink menu. Check US variants, accessories and upkeep before comparing offers.',
 'Match the complete model code to your drinks, milk routine and maintenance budget.',
 'First-year equipment cost','Machine ($)',650,'Filter price ($)',15,'Filters per year',4,'Machine plus filters','Use the replacement schedule in the manual for your model and water. Excludes beans, milk, descaler and service.'],
 ['type','Super-automatic','Best super-automatic coffee machines for home','Choose a bean-to-cup machine by milk system, grinder, rinse routine and total cost. Estimate how quickly café savings could cover the purchase.',
 'Decide which steps to automate and how much cleaning you can take on after the last drink.',
 'Estimate break-even','Setup cost ($)',900,'Café drinks replaced per week',5,'Net saving per drink ($)',3,'Time to break even','Subtract beans, milk, water filters and cleaning supplies from the café price first. Only count drinks you would actually buy.'],
 ['type','French press','Best French presses by size and material','Find the right French press for one mug or a shared pot. Compare glass and steel, size the beaker and estimate coffee and water for your batch.',
 'Size the pot for the mugs you fill, then choose a filter, handle and beaker you will enjoy using.',
 'French press batch','Mugs',2,'Finished mug (fl oz)',10,'Water per gram of coffee',16,'Starting recipe','Allow roughly 2 g of water retained per gram of grounds. Choose a larger beaker to leave space for grounds and the plunger.'],
 ['type','Pour-over','Best pour-over coffee makers and drippers','Compare a CHEMEX with a single-cup dripper. Check filter and kettle costs, calculate a pour-over recipe and compare prices for the same brewer.',
 'Start with the vessel you want to fill and the filters you can easily replace.',
 'Plan your pour','Coffee (g)',24,'Water per gram of coffee',16,'Bloom water per gram',3,'Water to pour','The bloom is part of the total. Keep the scale running as you pour. The amount in the cup will be smaller.'],
 ['type','Cold brew','Best cold brew coffee makers by batch size','Compare cold brew concentrate and ready-to-drink pitchers. Calculate dilution, plan fridge space and check OXO Compact Cold Brew prices.',
 'Work back from the number of iced coffees you want to pour before your next batch.',
 'Dilution calculator','Drinks',4,'Liquid per drink (fl oz)',9,'Water per part concentrate',2,'Mix for the batch','Enter the volume without ice. Substitute milk for some or all of the water. Use zero for ready-to-drink coffee.']
];

export const collections=Object.fromEntries(guides.map(([field,match,title,description,intro,tool,a,x,b,y,c,z,result,hint])=>{
 const key=slug(match);
 const path=field==='brand'?'/brands/'+key+'/':'/best/'+({'super-automatic':'super-automatic-coffee-machines','french-press':'french-presses','pour-over':'pour-over-brewers','cold-brew':'cold-brew-makers'})[key]+'/';
 return [path,{key,path,name:field==='brand'?match:match==='Super-automatic'?'Bean to cup':match,field,match,title,description,intro,tool,labels:[a,b,c],defaults:[x,y,z],result,hint}];
}));

export const matchesGuide=(guide,item)=>item[guide.field]===guide.match;
const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD'});
const oz=n=>Number(n.toFixed(1))+' fl oz';
export function estimate(key,[a,b,c]){
 if([a,b,c].some(n=>!Number.isFinite(n)||n<0||n>100000))return null;
 switch(key){
  case 'breville': return a>0?money(a+b+c):null;
  case 'ninja': return a>0&&Number.isInteger(a)?money(365*a*Math.abs(b-c))+(b===c?' · Equal cost':b>c?' less with grounds':' less with pods'):null;
  case 'de-longhi': return a>0&&Number.isInteger(c)?money(a+b*c):null;
  case 'super-automatic': return a*b*c>0?Math.ceil(a/(b*c))+' weeks':null;
  case 'french-press': {
   if(!Number.isInteger(a)||!a||!b||c<=2)return null;
   const grams=a*b*29.5735/(c-2);
   return Math.round(grams)+' g coffee · '+Math.round(grams*c)+' g water';
  }
  case 'pour-over': return a*b>0&&c<=b?Math.round(a*b)+' g total · '+Math.round(a*c)+' g bloom':null;
  case 'oxo':
  case 'cold-brew': {
   if(!Number.isInteger(a)||!a||!b)return null;
   const base=a*b/(1+c);
   return (key==='oxo'?oz(a*b)+' hot or ':'')+oz(base)+' concentrate + '+oz(a*b-base)+' water';
  }
  default:return null;
 }
}
