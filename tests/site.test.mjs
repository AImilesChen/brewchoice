import assert from 'node:assert/strict';
import test from 'node:test';
import { activeOffers, findMachine, machines, merchantOptions } from '../src/catalog.mjs';
import { findMatches, normalizeSelection } from '../src/finder.mjs';
import { comparisonUrl, knownDifference, ownershipCost, parseComparisonHash } from '../src/compare.mjs';
import { routes } from '../src/routes.mjs';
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
 const slim=catalogClearance(counter,findMachine('keurig-k-slim'));
 assert.equal(slim.status,'over');
 assert.deepEqual(slim.shortfalls.map(({label,best})=>[label,Number(best.toFixed(2))]),[['Depth',-3.2],['Handle open',-1.28]]);
 assert.equal(catalogClearance(counter,findMachine('oxo-brew-8-cup')).status,'check');
 const aiden=catalogClearance({width:9,depth:9.1,height:16},findMachine('fellow-aiden'));
 assert.equal(aiden.status,'check');
 assert.equal(aiden.shortfalls.length,0);
 assert.ok(aiden.limits.filter(row=>row.varies).every(row=>row.best>0&&row.worst<0));
 assert.equal(catalogClearance({width:8,depth:18,height:20},findMachine('keurig-k-slim')).status,'listed');
 const link=new URL(counterFitLink('keurig-k-slim',counter,'cm'),'https://brewchoice.cc');
 assert.equal(link.searchParams.get('model'),'keurig-k-slim');
 assert.deepEqual(readCounterFitHandoff(link.hash),{unit:'cm',space:{width:'20.32',depth:'30.48',height:'40.64'}});
 assert.deepEqual(readCounterFitHandoff(''),{unit:'in',space:{}});
});

test('catalog models have unique routable IDs and manufacturer references', () => {
 assert.ok(machines.length>=50);
 assert.equal(new Set(routes).size,routes.length);
 for (const machine of machines) {
  assert.ok(routes.includes('machines/'+machine.id));
  assert.ok(machine.model && machine.checkedAt);
  assert.equal(new URL(machine.source).protocol,'https:');
 }
});

test('only approved, current offers from named catalog models can be displayed', () => {
 const now=Date.parse('2026-12-03T15:00:00Z');
 const offer={productId:'keurig-k-slim',approved:true,url:'https://shop.example/product',currency:'USD',price:99,checkedAt:'2026-12-03',expiresAt:'2026-12-04'};
 assert.deepEqual(activeOffers(now,[offer]),[offer]);
 assert.deepEqual(activeOffers(now,[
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
 const kSlim=findMachine('keurig-k-slim');
 const oxo=findMachine('oxo-brew-8-cup');
 const dualBrew=findMachine('ninja-cfp307');
 const answers=['Brewed coffee','Under $100','One serving','Just me','Mostly automatic','I use capsules','Not sure','No preference','Up to 6 inches wide','Not a deciding factor'];
 const catalog=[kSlim,oxo,dualBrew];
 const unpriced=findMatches(answers,{catalog,live:[]});
 assert.deepEqual(unpriced.map(item=>item.id),[kSlim.id]);
 assert.match(unpriced[0].checks[0],/Budget match unverified/);
 assert.deepEqual(findMatches(answers,{catalog,live:[{productId:kSlim.id,price:100}]}),[]);
 const widerAnswers=answers.slice();
 widerAnswers[8]='No width limit';
 assert.deepEqual(findMatches(widerAnswers,{catalog,live:[]}).map(item=>item.id).sort(),[kSlim.id,dualBrew.id]);
});

test('Finder checks each measured dimension and ranks a secondary drink as a preference', () => {
 const aiden=findMachine('fellow-aiden');
 const dualBrew=findMachine('ninja-gp161');
 const oxo=findMachine('oxo-brew-8-cup');
 const catalog=[aiden,dualBrew,oxo];
 const answers=['Brewed coffee','Under $199.50'];
 const config={catalog,live:[],secondDrink:'Cold brew'};
 assert.equal(findMatches(answers,config)[0].id,dualBrew.id);
 assert.deepEqual(findMatches(answers,{...config,dimensions:{depth:9,height:12}}).map(item=>item.id),[aiden.id]);
 assert.deepEqual(findMatches(answers,{...config,dimensions:{height:11}}),[]);
 assert.deepEqual(findMatches(answers,{catalog:[aiden],live:[{productId:aiden.id,price:199.25}]}).map(item=>item.id),[aiden.id]);
});

test('comparison selection removes duplicate or unavailable items and allows four', () => {
 const picked=machines.slice(0,5).map(machine=>machine.id);
 assert.deepEqual(normalizeSelection([picked[0],picked[0],'removed',...picked],findMachine),picked.slice(0,4));
});

test('shared comparisons restore the selected models and discard invalid or duplicate IDs', () => {
 const models=['keurig-k-slim','oxo-brew-8-cup','breville-bambino'];
 assert.deepEqual(parseComparisonHash(comparisonUrl(models).split('/').at(-1)),models);
 assert.deepEqual(parseComparisonHash('#models=keurig-k-slim,invalid,keurig-k-slim,oxo-brew-8-cup'),models.slice(0,2));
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
 const productId='keurig-k-slim';
 const link={productId,merchantId:'retailer',store:'Retailer',url:'https://shop.example/product',affiliate:true,approved:true,checkedAt:'2026-12-01'};
 const quote={...link,price:89.99,currency:'USD',stock:'In stock',expiresAt:'2026-12-04'};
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
 const productId='keurig-k-slim';
 const link={productId,merchantId:'shop-us',store:'Example Shop',url:'https://shop.example/k-slim',approved:true,checkedAt:'2026-12-03',
  image:{url,approved:true,expiresAt:'2026-12-06'}};
 const quote={...link,price:89.99,currency:'USD',expiresAt:'2026-12-06',image:{url:'https://shop.example/other.jpg',approved:false}};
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
  ['keurig-k-slim','https://www.walmart.com/ip/371060295'],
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
