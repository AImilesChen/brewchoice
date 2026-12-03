import assert from 'node:assert/strict';
import test from 'node:test';
import { activeOffers, findMachine, machines } from '../src/catalog.mjs';
import { findMatches, normalizeSelection } from '../src/finder.mjs';
import { routes } from '../src/routes.mjs';
import { toolConfigs } from '../src/tools.mjs';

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

test('comparison selection removes duplicate or unavailable items and allows four', () => {
 const picked=machines.slice(0,5).map(machine=>machine.id);
 assert.deepEqual(normalizeSelection([picked[0],picked[0],'removed',...picked],findMachine),picked.slice(0,4));
});

test('brew ratios, measurement conversion and total ownership use consistent units', () => {
 const ratio=toolConfigs['coffee-ratio-calculator'];
 assert.equal(ratio.calculate([20,16],0),320);
 assert.equal(ratio.calculate([320,16],1),20);
 assert.equal(toolConfigs['coffee-measurement-converter'].calculate([29.5735295625],2),1);
 assert.equal(toolConfigs['coffee-maker-tco'].calculate([200,250,25,10]),1625);
 assert.equal(toolConfigs['coffee-bean-calculator'].calculate([340,18],0),18);
});
