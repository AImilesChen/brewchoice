import assert from 'node:assert/strict';
import test from 'node:test';
import {searchMachines, alternativePicks, fitsWidth} from '../src/discovery.mjs';
import {compareNotes} from '../src/price-notes.mjs';
import {buyingNotes, additionalListings} from '../src/store-directory.mjs';
import {searchPages,structuredDataByPath} from '../src/seo.mjs';
import {readFileSync} from 'node:fs';
import {profiles,shortlist,budgetOrder,pickGraph} from '../src/best-picks.mjs';
import {budgetState,budgetSearch,budgetRows,budgetGraph,upgrades,estimateBudget} from '../src/budget-shop.mjs';

const pickOffers=(productId,...amounts)=>amounts.map((price,i)=>({productId,price,store:'Store '+i}));
test('budget results screen price outliers, missing sellers and other prices for the same model',()=>{
 const {ranked}=shortlist([...pickOffers('breville-bambino',269.95,299,315),
  ...pickOffers('ninja-pb051',80.99,129.99,130),...pickOffers('breville-bambino-plus',499.95,501,502),
  ...pickOffers('oxo-brew-8-cup',100,150)]);
 const results=query=>budgetRows(ranked,budgetState(query));
 assert.equal(results('?budget=129.99').ordered.length,0);
 assert.equal(results('?budget=100&store=Store+0').ordered.length,0);
 const query='?min=290&budget=320';
 assert.equal(results(query).ordered.length,0);
 assert.equal(results(query).previous.price.price,269.95);
 assert.equal(results(query).next.price.price,499.95);
 assert.deepEqual(results(query+'&store=Store+1').ordered.map(r=>r.price.price),[299]);
 assert.deepEqual(results('?budget=500&style=espresso&feature=milk').ordered.map(r=>r.item.id),['breville-bambino-plus']);
 assert.deepEqual(results('?budget=any&sort=high').ordered.map(r=>r.price.price),[499.95,269.95,129.99]);
 const {ordered,scoped,ceiling}=results('?budget=300&style=espresso');
 assert.deepEqual(upgrades(ordered,scoped,ceiling).map(r=>[r.gap,r.over]),[[23000,true]]);
 const graph=budgetGraph(ordered,'https://brewchoice.cc')['@graph'];
 assert.deepEqual(graph[0].itemListElement.map(n=>n.position),[1,2,3]);
 assert.deepEqual(graph[1].itemListElement.map(n=>n.name),ordered.map(r=>r.item.name));
 assert.ok(!budgetGraph([],'https://brewchoice.cc')['@graph'].some(n=>n['@type']==='ItemList'));
});
test('budget links preserve custom limits and multi-select filters, ignoring invalid values',()=>{
 const state=budgetState('?budget=any&min=115.95&style=drip&style=espresso&width=8&store=Store+2&feature=timer&sort=high&q=Breville');
 assert.deepEqual(budgetState(budgetSearch(state)),state);
 assert.deepEqual(budgetState('?min=301&budget=300&style=wrong&feature=none&sort=unknown'),budgetState(''));
});
test('budget cost estimates separate one-time equipment from running costs',()=>{
 const usage={perDrink:'0.70',cups:'1',days:'7',years:'3',grinder:'0',extras:'0',upkeep:'0'};
 assert.equal(estimateBudget(99,usage).total,865.5);
 assert.equal(estimateBudget(199,{...usage,perDrink:'0.35'}).total,582.25);
 const cost=estimateBudget(99,{...usage,years:'5',grinder:'75',extras:'10',upkeep:'12'});
 assert.equal(cost.upfront,184);
 assert.equal(cost.threeYears,184+3*(255.5+12));
 for(const invalid of [{days:'8'},{cups:'0'},{years:'2'},{grinder:'-1'},{extras:''}])
  assert.equal(estimateBudget(99,{...usage,...invalid}),null);
});
test('best picks replace lost coverage without transferring the editorial review or its anchor',()=>{
 const [first,...rest]=profiles.slice(0,9);
 const data=shortlist([...pickOffers(first.id,30,32),...rest.flatMap(p=>pickOffers(p.id,40,42,44))]);
 assert.equal(data.picks.length,8);
 assert.ok(data.picks.every(r=>r.item.id!==first.id&&r.profile.id===r.item.id));
 assert.equal(data.picks.at(-1).profile.review,false);
 const graph=pickGraph(data.picks,'https://brewchoice.cc')['@graph'];
 assert.deepEqual(graph.find(n=>n['@type']==='ItemList').itemListElement.map(n=>n.name),data.picks.map(r=>r.item.name));
 const empty=shortlist([]);
 assert.equal(empty.picks.length,0);
 assert.ok(!pickGraph(empty.picks,'https://brewchoice.cc')['@graph'].some(n=>n['@type']==='ItemList'));
});
test('best budget picks use strict limits, screen suspicious offers and keep cheaper options',()=>{
 const {ranked}=shortlist([...pickOffers('ninja-pb051',55,100,100),...pickOffers('aeropress-original',40,42,43)]);
 const ninja=ranked.find(r=>r.item.id==='ninja-pb051');
 assert.equal(ninja.flagged,true);
 assert.equal(ninja.price.amount,10000);
 assert.equal(ninja.shared,2);
 assert.deepEqual(budgetOrder(ranked,100).map(r=>r.item.id),['aeropress-original']);
 assert.deepEqual(budgetOrder(ranked,200).map(r=>r.item.id),['ninja-pb051','aeropress-original']);
});
test('every featured review has a distinct model image, source and buying advice',()=>{
 const featured=profiles.filter(p=>p.review);
 assert.equal(featured.length,8);
 assert.equal(new Set(featured.map(p=>findMachine(p.id).image)).size,featured.length);
 for(const {id} of featured){
  assert.ok(findMachine(id).source);
  const body=readFileSync(new URL('../src/best-reading/'+id+'.md',import.meta.url),'utf8');
  assert.match(body,/^#### /m);
  assert.ok(body.includes('/machines/')||body.includes('/compare/'));
 }
});

test('model, merchant and routine searches use the same catalog without conflating versions',()=>{
 for(const [q,id] of [['PB051','ninja-pb051'],['BES 870 XL','breville-barista-express'],
    ['Target OXO','oxo-brew-8-cup'],['DCC3200NAS','cuisinart-dcc-3200nas'],['BES500BSS1BUS1','breville-bambino-plus']]){
   assert.equal(searchMachines(q)[0]?.id,id);
 }
 assert.ok(searchMachines('delonghi').length>0);
 assert.ok(searchMachines('latte').some(x=>x.id==='breville-bambino-plus'));
 assert.ok(searchMachines('small kitchen').every(m=>fitsWidth(m,9)));
 assert.equal(searchMachines('BES870XL123').length,0);
 assert.equal(fitsWidth({width:8,alternateFootprint:{width:10}},9),false);
});

test('all ten buying notes have real comparison targets and store links have no sample prices',()=>{
 assert.equal(Object.keys(buyingNotes).length,10);
 const now=Date.parse('2026-12-27');
 for(const [id,note] of Object.entries(buyingNotes)){
   assert.ok(findMachine(id)&&findMachine(note[3]));
   const options=merchantOptions(id,{now,quotes:[]});
   assert.equal(new Set(options.map(x=>x.store)).size,options.length);
 }
 for(const link of additionalListings){
   assert.ok(findMachine(link.productId)&&link.reference&&link.url.startsWith('https://'));
   assert.equal(link.price,undefined);
 }
 assert.ok(machines.filter(m=>merchantOptions(m.id,{now,quotes:[]}).length>=2).length>=6);
 for(const id of ['breville-barista-express','breville-bambino','breville-luxe-brewer-glass']){
   assert.ok(searchPages.has('/machines/'+id+'/'));
 }
});

test('compare like for like in cents, including free shipping only when explicit',()=>{
 const a={store:'A',price:'299',shipping:'20'};
 const b={store:'B',price:'309.00',shipping:'0'};
 const paid=compareNotes([a,b,{store:'C'}]);
 assert.equal(paid.ranked[0].store,'B');
 assert.equal(paid.spread,1000);
 assert.equal(paid.delivered,true);
 const missing=compareNotes([{...a,shipping:''},b]);
 assert.equal(missing.ranked[0].store,'A');
 assert.equal(missing.delivered,false);
 assert.equal(compareNotes([a]).spread,null);
 assert.equal(compareNotes([{price:0},{price:-1},{price:'9.999'}]).ranked.length,0);
 assert.equal(compareNotes([{price:'9.95'},{price:'10'}]).spread,5);
});

test('setup extras are charged once and missing price never becomes free',()=>{
 const data={purchase:300,accessories:50,supplies:.5,cups:2,years:1,annual:20};
 assert.equal(ownershipCost(data).total,735);
 assert.equal(ownershipCost({...data,years:3}).total,1505);
 assert.equal(ownershipCost({...data,purchase:''}),null);
 assert.equal(ownershipCost({...data,accessories:-1}),null);
});

test('a comparison never promises savings without prices on both models',()=>{
 const item=findMachine('breville-barista-express');
 const picks=alternativePicks(item,machines,[{productId:item.id,price:499}]);
 assert.ok(picks.length>0 && picks.length<=2);
 assert.ok(picks.every(p=>p.item.grind==='Built-in grinder'&&!p.reason.includes('less before shipping')));
});
import { validOffers, findTrackedMachine, findMachine, machines, merchantOptions } from '../src/catalog.mjs';
import { matchGroups, findMatches, normalizeSelection } from '../src/finder.mjs';
import { comparisonUrl, knownDifference, ownershipCost, parseComparisonHash, comparisonPrice, breakEvenDays, comparisonGuides, pairPath } from '../src/compare.mjs';

test('comparison prices separate outliers and require at least three sellers',()=>{
 const rows=[{price:135},{price:80.99},{price:129.99},{store:'No price'}];
 const result=comparisonPrice(rows);
 assert.equal(result.quote.price,129.99);
 assert.equal(result.count,3);
 assert.equal(result.flagged.price,80.99);
 assert.equal(comparisonPrice(rows.slice(1)).quote,undefined);
 assert.equal(comparisonPrice([{price:10},{price:10},{price:11}]).flagged,null);
});

test('cost crossover accounts for setup and upkeep in either comparison order',()=>{
 const routine={cups:2,years:3};
 const pods=ownershipCost({...routine,purchase:100,supplies:.65});
 const drip=ownershipCost({...routine,purchase:170,accessories:20,supplies:.30});
 assert.equal(drip.upfront,190);
 assert.equal(drip.yearly,219);
 assert.equal(breakEvenDays(pods,drip),129);
 assert.equal(breakEvenDays(drip,pods),129);
 assert.equal(breakEvenDays(pods,{...drip,yearly:pods.yearly}),null);
 assert.equal(breakEvenDays(pods,null),null);
 assert.equal(ownershipCost({...routine,purchase:100,supplies:.3,cups:0}),null);
 assert.equal(ownershipCost({...routine,purchase:100,supplies:.3,annual:12}).yearly,231);
});

test('hub and editorial comparisons have distinct guides and matching structured data',()=>{
 const paths=['/compare/',...comparisonGuides.map(guide=>pairPath(guide.ids))];
 const articles=new Set();
 for(const path of paths){
  const slug=path.split('/')[2]||'index';
  const copy=readFileSync(new URL('../src/comparison-guides/'+slug+'.md',import.meta.url),'utf8');
  articles.add(copy);
  assert.ok(searchPages.has(path));
  const graph=structuredDataByPath.get(path)['@graph'];
  assert.ok(graph.find(item=>item['@type']==='WebPage').url.endsWith(path));
  const list=graph.find(item=>item['@type']==='ItemList');
  assert.equal(list.itemListElement.length,slug==='index'?comparisonGuides.length:2);
  assert.ok(copy.includes('<details><summary>'));
 }
 assert.equal(articles.size,paths.length);
});
import { routes } from '../src/routes.mjs';
import {stories,handbook,guidePages,findResources,topics} from '../src/guide-library.mjs';

test('guide search spans article, comparison, tool and shopping pages with independent topic filters',()=>{
 const resources=findResources('');
 assert.equal(resources.length,new Set(resources.map(item=>item.path)).size);
 for(const item of resources)assert.ok(routes.includes(item.path.slice(1,-1)),item.path);
 for(const type of topics){
  const subset=findResources('',type);
  assert.ok(subset.length&&subset.every(item=>item.topic===type));
 }
 for(const [query,kind] of [['coffee maker under $100','Picks'],['why does my coffee taste bitter','Tool'],['PB051','Comparison'],['how to clean my coffee maker','Guide']]){
  assert.ok(findResources(query).some(item=>item.kind===kind),query);
 }
 assert.deepEqual(findResources('ninja','Cleaning'),[]);
 assert.deepEqual(findResources('?!'),[]);
 assert.deepEqual(findResources('doesnotexist'),[]);
});

test('guide addresses stay stable and point to distinct indexable articles',()=>{
 assert.deepEqual(stories.map(g=>g.path).sort(),[
  '/guides/how-to-choose-a-coffee-maker-for-your-routine/',
  '/guides/how-to-find-your-machine-s-care-instructions/',
  '/guides/how-to-read-a-coffee-to-water-ratio/',
  '/guides/what-to-include-in-your-coffee-cost-estimate/',
  '/guides/what-to-measure-before-buying-a-coffee-maker/',
 ]);
 assert.equal(new Set(guidePages.map(row=>row.seo)).size,6);
 for(const row of guidePages){
  assert.deepEqual(searchPages.get(row.path),[row.seo,row.description]);
  const [trail,page]=structuredDataByPath.get(row.path)['@graph'];
  assert.equal(trail.itemListElement.at(-1).item,'https://brewchoice.cc'+row.path);
  assert.equal(page.url,trail.itemListElement.at(-1).item);
  if(row===handbook){
   assert.equal(page['@type'],'CollectionPage');
   assert.deepEqual(page.mainEntity.itemListElement.map(item=>item.url),stories.map(g=>'https://brewchoice.cc'+g.path));
  }else{
   assert.equal(page['@type'],'Article');
   assert.ok(row.next.every(id=>id!==row.id&&stories.some(s=>s.id===id)));
  }
 }
});

test('guide reading sections, FAQs, illustrations and in-text links are available in the static sources',()=>{
 for(const row of guidePages){
  const doc=readFileSync(new URL('../src/guide-library/'+row.id+'.md',import.meta.url),'utf8');
  assert.ok((doc.match(/^## /gm)||[]).length>=6,row.id);
  assert.ok((doc.match(/<details><summary>/g)||[]).length>=(row===handbook?16:6),row.id);
  if(row===handbook)assert.match(doc,/^## Six brewing methods$/m);
  for(const [,path] of doc.matchAll(/\]\(\/(.*?)\/\)/g))assert.ok(routes.includes(path),path);
  assert.ok(readFileSync(new URL('../public/assets/'+row.image+'.webp',import.meta.url)).length);
 }
});
import { toolConfigs } from '../src/tools.mjs';
import { nextCareDate } from '../src/coffee-care.mjs';
import { catalogClearance, counterFitLink, fitClearance, INCH_TO_CM, readCounterFitHandoff } from '../src/kitchen-fit.mjs';
import { normalizeRecipe, readRecipes, removeRecipe, saveRecipe } from '../src/recipes.mjs';
import { groupBudgetResults, readBudgetRange } from '../src/budget-results.mjs';
import { assessBatch, batchModels, batchModelOrder, planBatch, sharingPotPath } from '../src/batch-capacity.mjs';

test('shared coffee pots classify exact fits, second batches and unverified capacities', () => {
 const plan=planBatch({people:'4',pour:'10',mugs:'1'});
 assert.equal(plan.total,40);
 assert.equal(planBatch({people:6,pour:'9.5',mugs:2}).total,114);
 for(const input of [{people:2.5,pour:10,mugs:1},{people:2,pour:'',mugs:1},{people:2,pour:1.25,mugs:1}]) {
  assert.equal(planBatch(input),null);
 }
 const oxo=batchModels['oxo-brew-8-cup'];
 const grand=batchModels['moccamaster-cdt-grand'];
 assert.deepEqual(assessBatch(oxo.ounces,plan.total),{status:'exact',difference:0});
 assert.deepEqual(assessBatch(oxo.ounces,50),{status:'short',difference:-10});
 assert.deepEqual(assessBatch(grand.ounces,50),{status:'enough',difference:10});
 assert.equal(assessBatch(batchModels['cuisinart-dcc-3400nas'].ounces,40).status,'unverified');
 assert(batchModelOrder.every(id=>findMachine(id)?.type==='Drip'));
 assert(routes.includes(sharingPotPath.slice(1,-1)));
});

test('compact kitchen matching distinguishes measured shortfalls and unverified clearance', () => {
 const counter={width:8,depth:12,height:16};
 const slim=catalogClearance(counter,findTrackedMachine('keurig-k-slim'));
 assert.equal(slim.status,'over');
 assert.deepEqual(slim.shortfalls.map(({label,best})=>[label,Number(best.toFixed(2))]),[['Depth',-3.2],['Handle open',-1.28]]);
 assert.equal(catalogClearance(counter,findMachine('oxo-brew-8-cup')).status,'check');
 const aiden=catalogClearance({width:9,depth:9.1,height:16},findMachine('fellow-aiden'));
 assert.equal(aiden.status,'check');
 assert.equal(aiden.shortfalls.length,0);
 assert.ok(aiden.limits.filter(row=>row.varies).every(row=>row.best>0&&row.worst<0));
 assert.equal(catalogClearance({width:8,depth:18,height:20},findTrackedMachine('keurig-k-slim')).status,'listed');
 const link=new URL(counterFitLink('ninja-pb051',counter,'cm'),'https://brewchoice.cc');
 assert.equal(link.searchParams.get('model'),'ninja-pb051');
 assert.deepEqual(readCounterFitHandoff(link.hash),{unit:'cm',space:{width:'20.32',depth:'30.48',height:'40.64'}});
 assert.deepEqual(readCounterFitHandoff(''),{unit:'in',space:{}});
});

test('catalog models have unique routable IDs and manufacturer references', () => {
 assert.ok(machines.length>=49);
 assert.equal(new Set(routes).size,routes.length);
 for (const machine of machines) {
  assert.ok(routes.includes('machines/'+machine.id));
  assert.ok(machine.model && machine.checkedAt);
  assert.equal(new URL(machine.source).protocol,'https:');
 }
});

test('only approved, current offers from named catalog models can be displayed', () => {
 const now=Date.parse('2026-12-03T15:00:00Z');
 const offer={store:'Store',productId:'ninja-pb051',approved:true,url:'https://shop.example/product',currency:'USD',price:99,checkedAt:'2026-12-03',expiresAt:'2026-12-04'};
 assert.deepEqual(validOffers(now,[offer]),[offer]);
 assert.deepEqual(validOffers(now,[
  {...offer,approved:false}, {...offer,productId:'missing'}, {...offer,url:'https://'},
  {...offer,url:'https://person:pass@shop.example/product'}, {...offer,expiresAt:'2026-12-03'},
  {...offer,price:null}, {...offer,checkedAt:'2026-12-04'},
 ]),[]);
});

test('budget ranges separate verified matches, known prices outside the range, and examples', () => {
 const [drip, espresso, pods] = machines;
 const preferred = {productId:drip.id, price:55};
 const range = readBudgetRange({min:'50', max:'100'});
 assert.deepEqual(groupBudgetResults([drip, espresso, pods], [
  {productId:drip.id, price:45}, {productId:drip.id, price:59}, preferred,
  {productId:espresso.id, price:100},
 ], range), {verified:[{item:drip, quote:preferred}], examples:[{item:pods, quote:null}]});
 assert.deepEqual(readBudgetRange({min:'', max:''}), {floor:0, ceiling:Infinity});
 assert.equal(readBudgetRange({min:'100', max:'100'}), null);
});

test('Finder requires known width and handles capsules and unverified budgets', () => {
 const kSlim=findTrackedMachine('keurig-k-slim');
 const oxo=findMachine('oxo-brew-8-cup');
 const dualBrew=findMachine('ninja-cfp307');
 const answers=['Brewed coffee','Under $100','One serving','Just me','Mostly automatic','I use capsules','Not sure','No preference','Up to 6 inches wide','Not a deciding factor'];
 const catalog=[kSlim,oxo,dualBrew];
 const {pending:unpriced,matched}=matchGroups(answers,{catalog,live:[]});
 assert.deepEqual(matched,[]);
 assert.deepEqual(unpriced.map(item=>item.id),[kSlim.id]);
 assert.match(unpriced[0].checks[0],/Budget match unverified/);
 assert.deepEqual(findMatches(answers,{catalog,live:[{productId:kSlim.id,price:100}]}),[]);
 const widerAnswers=answers.slice();
 widerAnswers[8]='No width limit';
 assert.deepEqual(matchGroups(widerAnswers,{catalog,live:[]}).pending.map(item=>item.id).sort(),[kSlim.id,dualBrew.id]);
});

test('Finder checks each measured dimension and ranks a secondary drink as a preference', () => {
 const aiden=findMachine('fellow-aiden');
 const dualBrew=findMachine('ninja-gp161');
 const oxo=findMachine('oxo-brew-8-cup');
 const catalog=[aiden,dualBrew,oxo];
 const answers=['Brewed coffee',''];
 const config={catalog,live:[],secondDrink:'Cold brew'};
 assert.equal(findMatches(answers,config)[0].id,dualBrew.id);
 assert.deepEqual(matchGroups(answers,{...config,dimensions:{depth:9,height:12}}).pending.map(item=>item.id),[aiden.id]);
 assert.deepEqual(findMatches(answers,{...config,dimensions:{height:11}}),[]);
 assert.deepEqual(findMatches(['Brewed coffee','Under $199.50'],{catalog:[aiden],live:[{productId:aiden.id,price:199.25}]}).map(item=>item.id),[aiden.id]);
});

test('comparison selection removes duplicate or unavailable items and allows four', () => {
 const picked=machines.slice(0,5).map(machine=>machine.id);
 assert.deepEqual(normalizeSelection([picked[0],picked[0],'removed',...picked],findMachine),picked.slice(0,4));
});

test('shared comparisons restore the selected models and discard invalid or duplicate IDs', () => {
 const models=['ninja-pb051','oxo-brew-8-cup','breville-bambino'];
 assert.deepEqual(parseComparisonHash(comparisonUrl(models).split('/').at(-1)),models);
 assert.deepEqual(parseComparisonHash('#models=ninja-pb051,invalid,ninja-pb051,oxo-brew-8-cup'),models.slice(0,2));
 assert.equal(parseComparisonHash('#saved'),null);
});

test('comparison differences require two known values, and costs use the same daily routine', () => {
 assert.equal(knownDifference([5,null,5]),false);
 assert.equal(knownDifference([5,7,null]),true);
 const estimate=ownershipCost({purchase:'120',supplies:'0.48',annual:'15',cups:'2',years:'3'});
 assert.equal(estimate.total.toFixed(2),'1216.20');
 assert.equal(ownershipCost({purchase:'120',supplies:'',annual:'15',cups:'2',years:'3'}),null);
});

test('brew ratios, measurement conversion and total ownership use consistent units', () => {
 const ratio=toolConfigs['coffee-ratio-calculator'];
 assert.equal(ratio.calculate([20,16],0),320);
 assert.equal(ratio.calculate([320,16],1),20);
 assert.equal(toolConfigs['coffee-measurement-converter'].calculate([29.5735295625],2),1);
 assert.equal(toolConfigs['coffee-maker-tco'].calculate([200,250,25,10]),1625);
 assert.equal(toolConfigs['coffee-bean-calculator'].calculate([340,18],0),18);
});

test('kitchen fit reports each dimension independently and applies opening allowance to height only', () => {
 const available={width:12,depth:18,height:16};
 const machine={width:10,depth:'',height:15};
 const result=fitClearance(available,machine,2);
 assert.deepEqual(result.map(row=>row.difference),[2,null,-1]);
 assert.deepEqual(fitClearance(available,machine,0).map(row=>row.difference),[2,null,1]);
 assert.equal(fitClearance(available,machine,-1),null);
 assert.equal(fitClearance(available,machine,'not a measurement'),null);
 const metric=fitClearance({height:16*INCH_TO_CM},{height:15*INCH_TO_CM},INCH_TO_CM);
 assert.equal(metric.find(row=>row.axis==='height').difference,0);
});

test('brew recipes persist, deduplicate, preserve the calculation mode and can be cleared', () => {
 const map=new Map();
 const storage={getItem:key=>map.get(key),setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
 const recipe={id:'00000000-0000-4000-8000-000000000001',toolId:'cold-brew-calculator',mode:1,values:[120,1.5]};
 const duplicate={...recipe,id:'00000000-0000-4000-8000-000000000002'};
 const alternative={...duplicate,mode:0};
 assert.deepEqual(saveRecipe(storage,recipe),recipe);
 assert.deepEqual(saveRecipe(storage,duplicate),recipe);
 assert.deepEqual(saveRecipe(storage,alternative),alternative);
 assert.deepEqual(readRecipes(storage),[alternative,recipe]);
 assert.equal(toolConfigs[recipe.toolId].calculate(recipe.values,recipe.mode),180);
 for(const invalid of [{...recipe,mode:2},{...recipe,values:[0,2]},{...recipe,values:[1e308,2]},{...recipe,toolId:'annual-coffee-cost'}]){
  assert.equal(normalizeRecipe(invalid),null);
 }
 assert.deepEqual(removeRecipe(storage,recipe.id),[alternative]);
 assert.deepEqual(removeRecipe(storage,alternative.id),[]);
 assert.equal(map.size,0);
});

test('care schedules add calendar days across leap years and reject invalid input', () => {
 assert.equal(nextCareDate('2024-02-28',1),'2024-02-29');
 assert.equal(nextCareDate('2024-02-28','2'),'2024-03-01');
 assert.equal(nextCareDate('2026-03-07',2),'2026-03-09');
 assert.equal(nextCareDate('2026-12-31',1),'2027-01-01');
 assert.equal(nextCareDate('2026-02-30',1),null);
 for(const interval of ['',0,-1,'1.5',1e100])assert.equal(nextCareDate('2026-12-03',interval),null);
});

test('label-based caffeine follows the labeled serving and supports fractional servings', () => {
 const estimate=toolConfigs['caffeine-estimate'];
 assert.equal(estimate.calculate([80,1.5]),120);
 assert.equal(estimate.calculate([0,1]),0);
 assert.ok(routes.includes('tools/caffeine-estimate'));
 assert.ok(routes.includes('tools/coffee-maker-troubleshooting'));
 assert.ok(!routes.includes('tools/grinder-finder'));
});

test('approved merchant links survive a quote expiry without exposing the old price or stock', () => {
 const productId='ninja-pb051';
 const link={productId,merchantId:'retailer',store:'Retailer',url:'https://shop.example/product',affiliate:true,approved:true,checkedAt:'2026-12-01'};
 const quote={...link,price:89.99,currency:'USD',stock:'In stock',checkedAt:'2026-12-03',expiresAt:'2026-12-04'};
 const links=[{...link,stock:'Stale',price:99},{...link,merchantId:'other',url:'https://example.net/other',approved:false}];
 const active=merchantOptions(productId,{links,quotes:[quote],now:Date.parse('2026-12-03')});
 assert.deepEqual(active,[quote]);
 const expired=merchantOptions(productId,{links,quotes:[quote],now:Date.parse('2026-12-05')});
 assert.deepEqual(expired,[{store:link.store,url:link.url,affiliate:true,price:null}]);
 const rejected=merchantOptions(productId,{quotes:[],links:[{...link,url:'https:shop.example/product'},{...link,expiresAt:'2026-12-02'}],now:Date.parse('2026-12-03')});
 assert.deepEqual(rejected,[]);
});

test('comparison photos use an approved image from the exact active merchant listing', () => {
 const now=Date.parse('2026-12-05');
 const url='https://shop.example/k-slim.jpg';
 const productId='ninja-pb051';
 const link={productId,merchantId:'shop-us',store:'Example Shop',url:'https://shop.example/k-slim',approved:true,checkedAt:'2026-12-03',
  image:{url,approved:true,expiresAt:'2026-12-06'}};
 const quote={...link,price:89.99,currency:'USD',checkedAt:'2026-12-05',expiresAt:'2026-12-06',image:{url:'https://shop.example/other.jpg',approved:false}};
 const [item]=merchantOptions(productId,{now,quotes:[quote],links:[link]});
 assert.equal(item.price,89.99);
 assert.deepEqual(item.image,{url,credit:'Example Shop'});
 assert.equal(merchantOptions('oxo-brew-8-cup',{now,quotes:[],links:[link]}).length,0);
 assert.equal(merchantOptions(productId,{now,quotes:[quote],links:[]})[0].image,undefined);
 for(const image of [{...link.image,url:'http://shop.example/k-slim.jpg'},{...link.image,expiresAt:'2026-12-04'}]){
  assert.equal(merchantOptions(productId,{now,quotes:[],links:[{...link,image}]})[0].image,undefined);
 }
 assert.deepEqual(merchantOptions(productId,{now,quotes:[],links:[{...link,approved:false}]}),[]);
});

test('featured machines have exact retailer links without a quoted price or affiliate attribution', () => {
 const now=Date.parse('2026-12-05');
 const retailers=[
  ['oxo-brew-8-cup','https://www.target.com/p/-/A-80188204'],
  ['breville-bambino-plus','https://www.bestbuy.com/product/sku/6302559'],
  ['breville-barista-express','https://www.target.com/p/-/A-88306830'],
 ];
 for(const [productId,url] of retailers){
  const listing=merchantOptions(productId,{now})[0];
  assert.equal(listing.url,url);
  assert.equal(listing.price,null);
  assert.equal(listing.affiliate,false);
  assert.equal(findMachine(productId).retailerSource.url,url);
  assert.notEqual(listing.url,findMachine(productId).source);
 }
});

test('Finder separates unknowns, exact budget boundaries and verified failures before sorting',()=>{
 const base=findMachine('oxo-brew-8-cup');
 const catalog=[49,50,450,null,45].map((price,i)=>({...base,id:String(i),width:[7,6,9,6,null][i],price}));
 const live=catalog.filter(x=>x.price).map(x=>({productId:x.id,price:x.price}));
 const group=(cap,width)=>matchGroups(['Brewed coffee',cap],{catalog,live,dimensions:{width}});
 const ids=rows=>rows.map(x=>x.id).sort();
 assert.deepEqual(ids(group('Under $50').matched),['0','4']);
 assert.deepEqual(ids(group('Under $500').matched),['0','1','2','4']);
 assert.deepEqual(ids(group('Under $500',6).matched),['1']);
 assert.deepEqual(ids(group('Under $500',6).pending),['3','4']);
 assert.deepEqual(ids(group('',6).matched),['1','3']);
 assert.deepEqual(ids(group('Under $45',6).pending),['3']);
 assert.deepEqual(ids(group('Under $50',15.24/2.54).excluded),['0','1','2']);
});

test('Unpriced espresso machines stay out of budget recommendations and return when the budget is cleared',()=>{
 const choices=['Espresso','Under $50','One serving',null,'Mostly automatic'];
 const config={live:[],dimensions:{width:36},requireAutomatic:true};
 const r=matchGroups(choices,config);
 assert.equal(r.matched.length,0);
 const visible=machines.filter(m=>m.type==='Super-automatic');
 assert.equal(visible.length,5);
 assert.equal(r.pending.length,visible.length);
 assert.ok(!r.pending.some(m=>m.id==='delonghi-eletta-explore'));
 assert.ok(r.pending.every(x=>x.type==='Super-automatic'));
 assert.equal(matchGroups(['Espresso',''],config).matched.filter(x=>x.type==='Super-automatic').length,visible.length);
 assert.equal(findMatches(['Espresso',''],config).length,3);
 assert.ok(!matchGroups(['Espresso','',null,null,null,null,'Automatic milk preparation'],config).matched.some(x=>x.milk==='Steam wand'));
});

test('Required portions and pod systems are independent from ranking and commissions',()=>{
 const a=['Brewed coffee','','A pot to share',null,null,'I use capsules'];
 const k=findMachine('ninja-pb051'),n=findMachine('ninja-cfn801');
 const test={catalog:[k,n],live:[],podSystem:'K-Cup'};
 assert.deepEqual(findMatches(a,test).map(x=>x.id),[k.id]);
 assert.deepEqual(findMatches(a,{...test,requireServing:true}),[]);
 assert.deepEqual(findMatches(a,{...test,podSystem:'Nespresso Original'}).map(x=>x.id),[n.id]);
 const before=findMatches(['Espresso'],{live:[]}).map(x=>x.id);
 assert.deepEqual(findMatches(['Espresso'],{catalog:[...machines].reverse(),live:[{productId:before[2],price:10,affiliate:true}]}).map(x=>x.id),before);
});

test('Offers are limited to current new US stock, capped at one day and sorted by the displayed price',()=>{
 const productId='ninja-pb051',now=Date.parse('2026-12-12T12:00Z');
 const quote={productId,store:'A',approved:true,price:79,currency:'USD',url:'https://shop.example/test',checkedAt:'2026-12-12',expiresAt:'2026-12-16'};
 const b={...quote,store:'B',price:45,url:'https://shop.example/sale'};
 assert.equal(merchantOptions(productId,{quotes:[quote,b],links:[],now})[0].url,b.url);
 assert.deepEqual(validOffers(now+86400000,[quote]),[]);
 for(const change of [{model:'another model'},{stock:'Out of stock'},{condition:'used'},{bundle:true},{market:'CA'},{currency:'EUR'},{store:''}]){
  assert.deepEqual(validOffers(now,[{...quote,...change}]),[]);
 }
 assert.equal(matchGroups(['Brewed coffee','Under $60'],{catalog:[findMachine(productId)],live:[quote,b]}).matched[0].quote.url,b.url);
});

test('Reviewed machine measurements have evidence and the exact Golden Pine size remains unknown',()=>{
 for(const m of machines.filter(x=>x.measurementSource)){
  assert.ok([m.width,m.depth,m.height].every(n=>n>0));
  assert.ok(m.reviewedAt && m.measurementSource.startsWith('https://'));
 }
 assert.equal(findMachine('ninja-pb051gn2').width,undefined);
 assert.equal(findTrackedMachine('delonghi-eletta-explore').model,'ECAM45086S EX:4');
 assert.ok(findMachine('delonghi-ecam33080sxb').drinks.includes('Cold brew'));
});

test('Conflicting dimensions are not mixed into a fictitious smaller configuration',()=>{
 const model={...findMachine('fellow-aiden'),width:8,depth:11,alternateFootprint:{width:11,depth:8}};
 const check=dimensions=>matchGroups([],{catalog:[model],dimensions,live:[]});
 assert.equal(check({width:9}).pending.length,1);
 assert.equal(check({width:9,depth:9}).excluded.length,1);
 assert.equal(check({width:11,depth:11}).matched.length,1);
});

import {collections,estimate,matchesGuide} from '../src/collections.mjs';
import {dealInventory,dealsFor} from '../src/deals.mjs';
import {filterDirectory} from '../src/machine-directory.mjs';
import {recommendationRow} from '../src/best-picks.mjs';
import {shoppingOffers} from '../src/product-market.mjs';

test('brand and method guides have unique copy, metadata, FAQs and usable examples',()=>{
 const pages=Object.values(collections);
 assert.equal(pages.length,8);
 assert.equal(new Set(pages.map(p=>p.title)).size,8);
 for(const g of pages){
  assert(routes.includes(g.path.slice(1,-1)));
  assert.deepEqual(searchPages.get(g.path),[g.title,g.description]);
  const copy=readFileSync(new URL('../src/collection-reading/'+g.key+'.md',import.meta.url),'utf8');
  assert(copy.split(/\s+/).length>1000);
  assert(copy.includes('id="faq"'));
  assert(estimate(g.key,g.defaults));
  assert.equal(estimate(g.key,[NaN,1,1]),null);
 }
});

test('calculator examples distinguish finished volume, water and packaging',()=>{
 assert.equal(estimate('cold-brew',[4,9,2]),'12 fl oz concentrate + 24 fl oz water');
 assert.equal(estimate('pour-over',[24,16,3]),'384 g total · 72 g bloom');
 assert.equal(estimate('pour-over',[24,16,17]),null);
 assert.equal(estimate('french-press',[2,10,16]),'42 g coffee · 676 g water');
 assert.equal(estimate('french-press',[1,10,2]),null);
 assert.equal(estimate('super-automatic',[900,5,3]),'60 weeks');
 assert.equal(estimate('super-automatic',[900,0,3]),null);
 assert.equal(estimate('ninja',[2,0.65,0.35]),'$219.00 less with grounds');
 assert.equal(estimate('breville',[500,180,40]),'$720.00');
 assert.equal(estimate('de-longhi',[650,15,4]),'$710.00');
});

test('shopping guides exclude incomplete models and keep review lows separate from recommendations',()=>{
 const data=dealInventory([...pickOffers('ninja-pb051',80.99,129.99,135),
  ...pickOffers('ninja-pb051gn2',100,120,130),...pickOffers('oxo-brew-8-cup',99,105)]);
 assert.deepEqual(data.map(r=>r.item.id),['ninja-pb051']);
 assert.equal(dealInventory([]).length,0);
 const row=recommendationRow(dealsFor(data).rows[0]);
 assert(matchesGuide(collections['/brands/ninja/'],row.item));
 assert(!matchesGuide(collections['/best/cold-brew-makers/'],row.item));
 assert.equal(row.price.amount,12999);
 assert.equal(row.low,8099);
 assert.equal(shoppingOffers(row)[0],row.price);
 assert.equal(shoppingOffers(row,'','','100').length,0);
 assert.equal(shoppingOffers(row,'Store 0')[0].amount,8099);
 assert.equal(filterDirectory(data,{under:'100'},{recommend:true}).length,0);
 assert.equal(filterDirectory(data,{under:'100'})[0].amount,8099);
});
