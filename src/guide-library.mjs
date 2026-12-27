import {slug, compactKitchenPath} from './catalog.mjs';
import {sharingPotPath} from './batch-capacity.mjs';
import {comparisonGuides,pairPath} from './compare.mjs';
import {budgetGuidePath} from './shopping.mjs';

export const handbook={
 id:'index',path:'/guides/',image:'home-guides',alt:'Fresh drip coffee being poured into a mug',
 title:'Coffee Maker Guides',seo:'Coffee Maker Buying Guide & Brewing Tips',
 description:'Learn how to choose the best coffee maker for your home. Compare brew methods, size and running costs, then get practical brewing and cleaning advice.',
 updated:'2026-12-26',
};
export const stories=[
 {id:'routine',group:'Buying',title:'How to choose a coffee maker for your routine',
  seo:'How to Choose a Coffee Maker for Your Daily Routine',
  description:'Build a shortlist around your usual drink. Work through weekday timing, serving sizes, grinder choices and the cleanup each machine needs.',
  image:'budget-brewers',alt:'Different coffee makers arranged side by side',updated:'2026-12-26',
  keywords:'best home beginners coffee pods single serve drip K cup family espresso breville bambino ninja PB051 OXO 8 cup latte cappuccino types',
  next:['size','cost'],tool:'/finder/',action:'Find my coffee maker',pair:0},
 {id:'size',group:'Buying',title:'What to measure before buying a coffee maker',
  seo:'Coffee Maker Dimensions and Cabinet Clearance Guide',
  description:'Measure counter depth, lid clearance, water tank access and travel mug height. Use a paper template to check a coffee maker before you order.',
  image:'scene-small-kitchen',alt:'A coffee maker below kitchen cabinets',updated:'2026-12-26',
  keywords:'small kitchen counter space width ninja PB051 OXO 8 cup height inches travel mug fit shallow under cabinets compact',
  next:['routine','care'],tool:'/tools/kitchen-fit/',action:'Check my kitchen fit',pair:2},
 {id:'cost',group:'Buying',title:'What to include in your coffee cost estimate',
  seo:'Coffee Cost Per Cup and Ownership Cost Guide',
  description:'Work out what a cup costs with beans, pods or ground coffee. Include filters, milk, equipment and upkeep in a realistic home coffee budget.',
  image:'single-serve-pods-and-grounds',alt:'Coffee pods and ground coffee for single servings',updated:'2026-12-26',
  keywords:'budget savings cheap price under 100 200 300 pod vs beans K cup grinder espresso how much spend',
  next:['routine','ratio'],tool:'/tools/coffee-cost-calculator/',action:'Calculate my cost per cup',pair:3},
 {id:'care',group:'Maintenance',title:'How to find your machine’s care instructions',
  seo:'How to Clean and Descale a Coffee Maker by Model',
  description:'Find the manual for your exact coffee maker and tell a cleaning reminder from a descaling alert. Plan care for the carafe, basket and milk system.',
  image:'coffee-maker-cleaning',alt:'Coffee maker and removable brew basket beside a sink',updated:'2026-12-26',
  keywords:'coffee maker clean cleaning descale descaling maintenance mineral limescale slow troubleshooting light blinking manual OXO Breville Bambino',
  next:['ratio','size'],tool:'/tools/coffee-cleaning-schedule/',action:'Plan cleaning',pair:1},
 {id:'ratio',group:'Brewing',title:'How to read a coffee-to-water ratio',
  seo:'Coffee-to-Water Ratio Guide With Gram Charts',
  description:'Calculate coffee and water in grams for a mug or a carafe. Follow worked examples for drip, pour-over, espresso yield and iced drinks.',
  image:'home-tools',alt:'A pour-over coffee setup with kettle and scale',updated:'2026-12-26',
  keywords:'brew brewing how much coffee per cup bitter weak strong taste sour grams tablespoon grinder drip 1 16',
  next:['cost','care'],tool:'/tools/coffee-ratio-calculator/',action:'Calculate a brew ratio',pair:3},
].map(row=>({...row,path:'/guides/'+slug(row.title)+'/'}));
export const guidePages=[handbook,...stories];
export const guideByPath=new Map(guidePages.map(row=>[row.path,row]));
export const topics=['Buying','Brewing','Cleaning','Troubleshooting'];
export const utilities=[
 ['Buying','Coffee Maker Finder','/finder/','quiz best home recommendations beginners'],
 ['Buying','Cost per cup','/tools/coffee-cost-calculator/','price coffee budget beans pods savings'],
 ['Buying','Kitchen fit','/tools/kitchen-fit/','small kitchen dimensions space cabinets'],
 ['Brewing','Coffee ratio','/tools/coffee-ratio-calculator/','water grams dose'],
 ['Brewing','Grind size','/tools/grind-size-guide/','grinder coarse fine'],
 ['Cleaning','Cleaning schedule','/tools/coffee-cleaning-schedule/','clean maintenance care'],
 ['Cleaning','Descaling planner','/tools/descaling-planner/','descale scale hard water'],
 ['Troubleshooting','Machine problems','/tools/coffee-maker-troubleshooting/','troubleshooting blocked slow leak water light cleaning'],
 ['Troubleshooting','Fix the taste','/tools/brew-doctor/','coffee bitter sour weak watery burnt strong taste'],
].map(([topic,title,path,keywords])=>({topic,title,path,keywords,kind:'Tool'}));

const library=[
 ...stories.map(row=>({...row,topic:row.group==='Maintenance'?'Cleaning':row.group,kind:'Guide'})),
 ...utilities,
 ...comparisonGuides.map(pair=>({title:pair.title,path:pairPath(pair.ids),keywords:pair.description,kind:'Comparison',topic:'Buying'})),
 ...[
  ['Coffee makers by budget',budgetGuidePath,'coffee maker under 100 200 300 500 affordable price deals cheap'],
  ['Small kitchen picks',compactKitchenPath,'small space compact cabinets'],
  ['Coffee makers for families',sharingPotPath,'large batches carafe shared pot'],
  ['Drip coffee makers','/best/drip-coffee-makers/','filter coffee'],
  ['Single-serve coffee makers','/best/single-serve-coffee-makers/','pods K cup one mug'],
  ['Espresso machines','/best/espresso-machines/','latte grinder milk steam'],
 ].map(([title,path,keywords])=>({title,path,keywords,kind:'Picks',topic:'Buying'})),
];
const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\btastes?\b/g,'taste').replace(/\bmakers\b/g,'maker');
const searchIndex=library.map(item=>({item,terms:normalize([item.title,item.topic,item.description,item.keywords,item.kind].join(' ')).split(' ')}));
export function findResources(query,topic=''){
 const terms=normalize(query).split(' ').filter(t=>t&&!['a','the','is','my','to','for','of','do','does','how','why','i','and','with','on'].includes(t));
 if(query.trim()&&!terms.length)return [];
 return searchIndex.filter(({item,terms:index})=>(!topic||item.topic===topic)
  &&terms.every(t=>index.some(word=>word.startsWith(t))))
  .map(({item})=>item);
}
