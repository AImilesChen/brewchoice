import {findMachine} from './catalog.mjs';
import {reviewThreshold} from './product-market.mjs';
import {minimumStores} from './coverage.mjs';
import {bodyRange, INCH_TO_CM} from './kitchen-fit.mjs';
import {normalizeSelection} from './finder.mjs';

export const pairPath=ids=>'/compare/'+[...ids].sort().join('-vs-')+'/';
export const comparisonUrl=ids=>'/compare/#models='+ids.join(',');
export const examplePair=['ninja-pb051','oxo-brew-8-cup'];

export function parseComparisonHash(hash){
  const params=new URLSearchParams(hash.replace(/^#/,''));
  if(!params.has('models'))return null;
  return normalizeSelection(params.get('models').split(','),findMachine);
}

export const comparisonGuides=[
  {ids:examplePair,title:'Ninja PB051 vs OXO Brew 8-Cup',
   premium:{'oxo-brew-8-cup':'The thermal carafe earns its place when two or more people drink the same coffee together. For a single travel mug, the Ninja already covers grounds up to 24 oz.'},
   description:'Compare Ninja PB051 and OXO Brew 8-Cup for a travel mug or a shared pot. Check pod sizes, filter costs, cabinet clearance and US prices.',
   verdict:'Choose the Ninja for one mug of ground coffee or a K-Cup pod. Choose the OXO if you use ground coffee and switch between a mug and a shared pot.'},
  {ids:['breville-bambino','breville-bambino-plus'],title:'Breville Bambino vs Bambino Plus',
   premium:{'breville-bambino-plus':'Daily latte drinkers get hands-free milk texturing. For straight espresso, put the difference toward a grinder.'},
   description:'Is automatic milk steaming worth the upgrade? Compare the BES450 and BES500 for lattes, grinder costs, counter space and US prices.',
   verdict:'Choose the Bambino if you prefer to steam milk by hand. The Bambino Plus can texture milk automatically. Plan for a separate grinder if you buy whole beans.'},
  {ids:['fellow-aiden','oxo-brew-8-cup'],title:'Fellow Aiden vs OXO Brew 8-Cup',
   premium:{'fellow-aiden':'Pay extra for a scheduled pot or recipes you want to repeat. The OXO covers both single mugs and shared batches with a manual start.'},
   description:'Compare Fellow Aiden and OXO Brew 8-Cup for scheduled brewing, small batches, filters and thermal carafes. Check prices and kitchen fit.',
   verdict:'Choose the Aiden if you want programmable brew profiles. The OXO suits a simpler routine that still switches between a mug and a carafe.'},
  {ids:['aeropress-original','ninja-pb051'],title:'AeroPress Original vs Ninja PB051',
   premium:{'ninja-pb051':'The Ninja heats its own water and can fill a large tumbler in one cycle. With a kettle already on the counter, a manual press keeps setup costs down.'},
   description:'Choose between the AeroPress Original and Ninja PB051 for a desk, dorm or daily commute. Compare mug sizes, setup, coffee pods and cost per cup.',
   verdict:'Choose the AeroPress for manual brewing with a kettle. Choose the Ninja PB051 to switch between pods and ground coffee.'},
];

export function knownDifference(values){
  return new Set(values.filter(value=>value!==null&&value!==undefined)).size>1;
}

const measure=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
export function dualDimensions(inches){
  return inches==null?null:measure.format(inches)+' in ('+measure.format(inches*INCH_TO_CM)+' cm)';
}

export function ownershipCost({purchase,supplies,annual,cups,years,accessories}){
  if([purchase,supplies,cups,years].some(value=>value===''||value==null))return null;
  const amounts=[purchase,supplies,annual||0,cups,years,accessories||0].map(Number);
  if(!amounts.every(value=>Number.isFinite(value)&&value>=0)||amounts[3]<=0||![1,3,5].includes(amounts[4]))return null;
  const servings=amounts[3]*365*amounts[4];
  const total=amounts[0]+amounts[1]*servings+amounts[2]*amounts[4]+amounts[5];
  if(!Number.isFinite(total)||!Number.isFinite(total/servings))return null;
  const upfront=amounts[0]+amounts[5];
  const yearly=amounts[1]*amounts[3]*365+amounts[2];
  return {total,perCup:total/servings,upfront,yearly};
}

export function breakEvenDays(first,second){
  if(!first||!second)return null;
  const extra=Math.round((second.upfront-first.upfront)*100);
  const saving=Math.round((first.yearly-second.yearly)*100);
  return extra*saving>0 ? Math.ceil(extra*365/saving) : null;
}

// The same seller, stock and variant checks run before this step as in Finder.
export function comparisonPrice(stores){
  const prices=stores.filter(s=>s.price>0).sort((a,b)=>a.price-b.price);
  if(prices.length<minimumStores)return {count:0};
  const threshold=reviewThreshold(prices);
  const quote=prices.find(s=>s.price>=threshold);
  return {quote,count:prices.length,flagged:quote!==prices[0]?prices[0]:null};
}

export function advantage(item,others){
  const width=bodyRange(item,'width');
  if(width&&others.every(other=>bodyRange(other,'width')?.min>width.max))return 'Narrower body';
  const traits=[
    ['Automatic milk texturing',m=>m.milk==='Automatic milk preparation'],
    ['Pod compatibility',m=>m.podSystem==='K-Cup'],
    ['Grinds whole beans',m=>m.grind==='Built-in grinder'],
    ['Brews a shared batch',m=>m.batch],
    ['Scheduled start',m=>m.scheduledStart],
    ['Manual milk steaming',m=>m.milk==='Steam wand'],
    ['No powered brewer needed',m=>m.voltage==='No power required'],
    ['Thermal carafe',m=>m.carafe==='Thermal'],
  ];
  return traits.find(([,matches])=>matches(item)&&!others.some(matches))?.[0];
}
