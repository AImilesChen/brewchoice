import {findMachine} from './catalog.mjs';
import {normalizeSelection} from './finder.mjs';
import {INCH_TO_CM} from './kitchen-fit.mjs';

export const pairPath=ids=>'/compare/'+[...ids].sort().join('-vs-')+'/';
export const comparisonUrl=ids=>'/compare/#models='+ids.join(',');
export const examplePair=['keurig-k-slim','oxo-brew-8-cup'];

export function parseComparisonHash(hash){
  const params=new URLSearchParams(hash.replace(/^#/,''));
  if(!params.has('models'))return null;
  return normalizeSelection(params.get('models').split(','),findMachine);
}

export const comparisonGuides=[
  {ids:examplePair,title:'Keurig K-Slim vs OXO Brew 8-Cup',
   description:'Compare K-Cup pods and ground coffee, one serving or a full carafe, and the supplies each brewer uses.',
   verdict:'Choose the K-Slim for one pod-brewed cup at a time. Choose the OXO if you use ground coffee and switch between a mug and a shared pot.'},
  {ids:['breville-bambino','breville-bambino-plus'],title:'Breville Bambino vs Bambino Plus',
   description:'Compare manual and automatic milk texturing on two compact espresso machines.',
   verdict:'Choose the Bambino if you prefer to steam milk by hand. The Bambino Plus can texture milk automatically. Plan for a separate grinder if you buy whole beans.'},
  {ids:['fellow-aiden','oxo-brew-8-cup'],title:'Fellow Aiden vs OXO Brew 8-Cup',
   description:'Compare two thermal-carafe drip coffee makers by brew controls, serving size and capacity.',
   verdict:'Choose the Aiden if you want programmable brew profiles. The OXO suits a simpler routine that still switches between a mug and a carafe.'},
  {ids:['keurig-k-elite','keurig-k-slim'],title:'Keurig K-Slim vs K-Elite',
   description:'See how two Keurig pod brewers differ in serving sizes and counter space.',
   verdict:'Choose the K-Slim if counter width is your main concern. Choose the K-Elite if you want more serving sizes, including a 4 fl oz option.'},
];

export function knownDifference(values){
  return new Set(values.filter(value=>value!==null&&value!==undefined)).size>1;
}

const measure=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
export function dualDimensions(inches){
  return inches==null?null:measure.format(inches)+' in ('+measure.format(inches*INCH_TO_CM)+' cm)';
}

export function ownershipCost({purchase,supplies,annual,cups,years}){
  if([purchase,supplies,cups,years].some(value=>value===''||value==null))return null;
  const amounts=[purchase,supplies,annual||0,cups,years].map(Number);
  if(!amounts.every(value=>Number.isFinite(value)&&value>=0)||amounts[3]<=0||![1,3,5].includes(amounts[4]))return null;
  const servings=amounts[3]*365*amounts[4];
  const total=amounts[0]+amounts[1]*servings+amounts[2]*amounts[4];
  return Number.isFinite(total)?{total,perCup:total/servings}:null;
}
