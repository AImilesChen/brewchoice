import {recommendationPrice} from './product-market.mjs';
import {dealInventory,dealsFor} from './deals.mjs';
import {directoryGraph} from './machine-directory.mjs';

// The first eight also have permanent, model-specific reading anchors.
// Editorial inputs (1–5) describe fit for the stated job, brew flexibility,
// recurring supply costs and space. Price and seller coverage are live.
export const profiles=[
 ['oxo-brew-8-cup','Best overall','Switch between one mug and a 40 oz thermal pot.',5,5,4,5],
 ['aeropress-original','Best budget pick','Press up to 10 oz by hand with water from a kettle.',5,4,5,5],
 ['ninja-pb051','Best single serve','Use a pod or brew up to 24 oz with grounds.',5,5,3,3],
 ['breville-bambino','Best first espresso machine','Learn manual steaming with a separate grinder.',5,4,4,4],
 ['cuisinart-dcc-3200nas','Best for families','Schedule a large pot and keep it warm on the plate.',5,4,4,4],
 ['breville-bambino-plus','Best for lattes','Let the wand texture milk while you prepare the cup.',5,5,4,4],
 ['oxo-compact-cold-brew','Best for cold brew','Make concentrate in a compact 24 oz brewer.',5,3,5,5],
 ['chemex-classic-6','Best pour-over','Control the pour and serve from the same glass vessel.',5,4,3,5],
 ['fellow-aiden','Best for custom recipes','Save brewing profiles and schedule a thermal pot.',5,5,4,4],
 ['breville-grind-control','Best for whole-bean drip','Grind directly into the basket for a fresh batch.',5,4,4,3],
 ['breville-barista-express','Best for grinding espresso','Grind and steam by hand at one station.',5,4,4,3],
 ['breville-luxe-brewer-thermal','Thermal drip upgrade','Carry a batch to the table in an insulated carafe.',4,4,4,2],
 ['breville-luxe-brewer-glass','Glass carafe upgrade','See how much of the pot is left at a glance.',4,4,4,2],
 ['breville-barista-touch','Touchscreen espresso','Combine a grinder with automatic milk preparation.',5,5,4,3],
 ['breville-barista-pro','Manual espresso upgrade','Adjust the grind and texture the milk yourself.',4,5,4,2],
 ['breville-barista-express-impress','Assisted tamping','Keep the portafilter in place for assisted tamping.',4,4,4,3],
 ['breville-barista-touch-impress','Guided espresso','Follow guided steps from grinding to milk.',4,5,4,2],
 ['breville-oracle-jet','Premium espresso','Automate grinding and tamping for repeat drinks.',4,5,4,2],
 ['delonghi-ecam29043sb','Bean to cup with a wand','Automate espresso and steam your milk by hand.',5,4,4,2],
 ['delonghi-ecam29084sb','One-touch milk drinks','Brew from whole beans and froth milk with the LatteCrema carafe.',5,5,4,2],
 ['oxo-8-cup-french-press','French press for two','Steep a shared batch and lift out the grounds after pouring.',5,3,5,4],
 ['yama-glass-2-cup','One small cup','Brew a short serving in an 8 oz glass press.',5,3,5,4],
 ['yama-glass-6-cup','A shared glass pot','Split a batch between two small mugs. US listings specify 25 oz.',5,3,5,3],
 ['fellow-clara-french-press','Insulated steel','Keep a 24 oz batch warm while it steeps in a double-wall press.',5,3,5,4],
].map(([id,label,why,fit,brew,cost,space],index)=>({id,label,why,fit,brew,cost,space,review:index<8}));

export const limits=[50,100,200,300,500,1000];
export function recommendationRow(row,profile=profiles.find(p=>p.id===row.item.id)){
 const price=recommendationPrice(row.prices);
 if(!price)return null;
 return {...row,profile:profile||{label:row.item.type,why:row.item.workflow},price,shared:row.prices.filter(p=>p.amount===price.amount).length};
}

export function shortlist(quotes){
 const data=dealsFor(dealInventory(quotes));
 const entries=profiles.flatMap(profile=>{
  const row=data.rows.find(r=>r.item.id===profile.id);
  if(!row)return [];
  const entry=recommendationRow(row,profile);
  return entry?[entry]:[];
 });
 // Compare price within the brewing method. A cold brewer shouldn't
 // outscore an espresso machine just because the equipment costs less.
 for(const entry of entries){
  const group=entries.filter(e=>e.item.type===entry.item.type);
  const value=Math.min(...group.map(e=>e.price.amount))/entry.price.amount;
  const {fit,brew,cost,space}=entry.profile;
  entry.score=6*fit+25*value+3*brew+3*cost+2*space+Math.min(5,entry.prices.length);
 }
 const ranked=[...entries].sort((a,b)=>b.score-a.score||a.price.amount-b.price.amount);
 const picks=[...entries.filter(e=>e.profile.review),...ranked.filter(e=>!e.profile.review)].slice(0,8);
 return {...data,ranked,picks};
}

export function underBudget(ranked,limit){
 return ranked.filter(r=>r.price.amount<limit*100);
}

// Show what the next spending band unlocks first, then include cheaper
// alternatives. Keep every qualifying model available in the expanded list.
export function budgetOrder(ranked,limit){
 const pool=underBudget(ranked,limit);
 const floor=(limits[limits.indexOf(limit)-1]||0)*100;
 const ordered=[...pool.filter(r=>r.price.amount>=floor),...pool.filter(r=>r.price.amount<floor)];
 const seen=new Set();
 const leaders=ordered.filter(({item})=>{
  if(seen.has(item.type))return false;
  seen.add(item.type);
  return true;
 }).slice(0,3);
 return [...leaders,...ordered.filter(r=>!leaders.includes(r))];
}

export function pickGraph(picks,origin){
 const title='Best Coffee Makers for Your Home';
 const graph=directoryGraph(picks,origin,{path:'/best/',label:'Best picks',title});
 const url=origin+'/best/';
 const [breadcrumb,list]=graph['@graph'];
 breadcrumb['@id']=url+'#breadcrumb';
 list['@id']=url+'#top-picks';
 const page={'@type':'CollectionPage',url,name:title,breadcrumb:{'@id':breadcrumb['@id']}};
 if(picks.length)page.mainEntity={'@id':list['@id']};
 else graph['@graph'].pop();
 graph['@graph'].push(page);
 return graph;
}
