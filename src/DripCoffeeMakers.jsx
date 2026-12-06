import React from 'react';
import {BuyingCategory} from './BuyingCategory.jsx';
import {toolPath} from './cards.jsx';
import {machines} from './catalog.mjs';
import {budgetGuidePath} from './shopping.mjs';

const recommendations = [
  {
    id:'oxo-brew-8-cup', illustration:'/assets/budget-thermal-drip.webp', shortName:'OXO Brew 8-Cup', fit:'Mug or pot', label:'A mug or a pot',
    reason:'Brew straight into a mug or switch to the thermal carafe for a full pot.',
  },
  {
    id:'cuisinart-dcc-3400nas', illustration:'/assets/budget-thermal-drip.webp', shortName:'Cuisinart 12-Cup', fit:'Scheduled brew', label:'Coffee on a schedule',
    reason:'Set a start time the night before and serve from an insulated pot in the morning.',
    note:'Check for room to open the top under a cabinet.',
  },
  {
    id:'moccamaster-kbgv-select', illustration:'/assets/drip.webp', shortName:'Moccamaster KBGV Select', fit:'Glass carafe', label:'A glass pot to share',
    reason:'Brew a half or full pot and see how much coffee is left in the glass carafe.',
    note:'Start brewing manually when you’re ready.',
  },
];

const catalogHighlights = [
  ['fellow-aiden', 'Fellow Aiden Precision', 'Thermal carafe · Adjustable brew profiles'],
  ['breville-luxe-brewer-glass', 'Breville Luxe Brewer Glass', 'Glass carafe · Programmable start'],
  ['moccamaster-kbgt', 'Moccamaster KBGT', 'Thermal carafe · 1.25 L capacity'],
];
const brands = [...new Set(machines.filter(item=>item.type==='Drip').map(item=>item.brand))].sort();

// The reference pack is available only in the local design preview. Public builds use approved model imagery.
const previewPhotos = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/drip-picks-v1/photos/*.webp',{eager:true,query:'?inline',import:'default'})
  : {};
const previewNames = {
  'oxo-brew-8-cup':'oxo-8',
  'cuisinart-dcc-3400nas':'cuisinart',
  'moccamaster-kbgv-select':'moccamaster',
  'fellow-aiden':'fellow',
  'breville-luxe-brewer-glass':'breville',
  'moccamaster-kbgt':'kbgt',
};

const guideTopics = [
  ['Thermal vs. glass carafe',
    'A thermal carafe keeps coffee warm without a heating plate. It’s useful when you pour cups over several hours. A glass carafe makes the remaining coffee easy to see and works well when you serve most of a pot soon after brewing.'],
  ['Size the brewer for your usual batch',
    'Measure your daily mug in fluid ounces. If you usually make one mug, look for a dedicated mug setting. If you share a pot on weekends, compare full carafe volume and how the machine handles a smaller weekday batch.'],
  ['Check the timer, filters, and cabinet space',
    'A scheduled start is handy when you prep the night before. Check which filters the brewer uses, how you refill the tank, and how much room you need to lift the lid or pull out the basket.',
    'Check your counter space', toolPath('kitchen-fit')],
];
const faqs = [
  ['What is the best drip coffee maker for one person?',
    'Look for a model that brews directly into a mug or has a dedicated small-batch setting. Check the smallest amount it supports before choosing by total capacity.'],
  ['Is a 12-cup coffee maker big enough for four people?',
    'Compare the carafe volume in fluid ounces with four of your usual mugs. A “cup” on the machine can be smaller than the mug you actually use.'],
  ['What should I check on a budget drip coffee maker?',
    'Check the smallest batch, filter type, and whether it has the timer you need. Include filters and coffee in the ongoing cost, then confirm the current price with the retailer.',
    'Explore coffee makers by budget', budgetGuidePath],
];

function startType(item){
  if(item.scheduledStart===false)return 'Manual start';
  if(item.scheduledStart===true)return 'Programmable';
  return item.scheduledStart;
}

const comparisonRows = [
  ['Small-batch option', item=>item.single?'One mug':item.smallBatch, 'oxo-brew-8-cup'],
  ['Rated capacity', item=>item.capacity?.replace(' manufacturer','').replace(' glass carafe','')],
  ['Carafe type', item=>item.warmingPlate&&item.carafe==='Glass'?'Glass and warming plate':item.carafe, 'moccamaster-kbgv-select'],
  ['Scheduled start', startType, 'cuisinart-dcc-3400nas'],
  ['Width × depth × height', item=>[item.width,item.depth,item.height].every(Number.isFinite)
    ? [item.width,item.depth,item.height].join(' × ')+' in' : null],
];

const sizeMatches = {
  mug:item=>item.single&&!item.pod,
  small:item=>Boolean(item.smallBatch),
  pot:item=>item.batch,
};

const config = {
  id:'drip',
  breadcrumb:'Drip Coffee Makers',
  title:'Best Drip Coffee Makers',
  intro:'Compare drip brewers for one mug, a shared pot, or coffee on a schedule.',
  pickTitle:'Top Picks by Brewing Routine',
  picks:recommendations,
  photo:id=>previewPhotos['../docs/ui/previews/drip-picks-v1/photos/'+previewNames[id]+'.webp'],
  comparison:{
    title:'Compare the Three Picks',
    intro:'See how much each machine brews, when it starts, and what fits your counter.',
    rows:comparisonRows,
    note:'Cup ratings follow each manufacturer. To compare serving sizes, check fluid ounces and measure your usual mug.',
  },
  catalog:{
    type:'Drip', plural:'drip coffee makers', title:'Browse All Drip Coffee Makers',
    intro:'Narrow the list by the pot you want, the amount you brew, or a model you already have in mind.',
    example:'Fellow Aiden', highlights:catalogHighlights,
    filterOptions:[
      ['carafe','Carafe type','Any carafe',[['Thermal','Thermal'],['Glass','Glass']],(item,value)=>item.carafe===value],
      ['size','Batch size','Any batch size',[['mug','One mug'],['small','Small batch'],['pot','Full pot']],(item,value)=>sizeMatches[value](item)],
      ['start','Scheduled start','Any setting',[['programmed','Programmable'],['manual','Manual start']],(item,value)=>value==='manual'?item.scheduledStart===false:Boolean(item.scheduledStart)],
      ['brand','Brand','All brands',brands.map(brand=>[brand,brand]),(item,value)=>item.brand===value],
    ],
  },
  guide:{
    title:'How to Choose a Drip Coffee Maker',
    intro:'Start with how much you drink and when you drink it. Then check what the machine needs on your counter.',
    image:['/assets/home-guides.webp','A glass carafe pouring drip coffee into a mug',1440,960],
    topics:guideTopics,
    method:'We compare documented U.S. model specifications, including brew size, carafe, controls, and dimensions. Our picks highlight different routines and the trade-offs that come with them.',
    faqTitle:'Drip Coffee Maker FAQs',
    faqs,
  },
};

export function DripCoffeeMakers(props){
  return <BuyingCategory config={config} {...props}/>;
}
