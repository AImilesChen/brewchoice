import {recommendationPrice} from './product-market.mjs';
import {machines,activeOffers} from './catalog.mjs';
import {compact,searchMachines,fitsWidth} from './discovery.mjs';
import {minimumStores} from './coverage.mjs';
import {guidesById} from './product-guides.mjs';
import {orderOffers} from './pricing.mjs';

// Only editorially complete models enter the storefront. Tools may still need the
// original spec sheets, even when a machine isn't in the shopping directory.
export function readyForDirectory(item){
 const guide=guidesById[item.id];
 return Boolean(item.image && item.model && item.name && item.type && item.brand &&
   item.source && item.detail && item.grind && item.workflow && guide?.verdict &&
   guide.routine && guide.limit && guide.faq?.length>=2);
}
export const directoryModels=machines.filter(readyForDirectory);
const featured=['breville-bambino','oxo-brew-8-cup','ninja-pb051','chemex-classic-6',
 'breville-bambino-plus','fellow-aiden','aeropress-original','oxo-compact-cold-brew'];
const rank=id=>featured.includes(id)?featured.indexOf(id):featured.length;
export const directoryTypes=['Espresso','Drip','Single serve','Pour-over','Cold brew','Super-automatic','French press']
 .filter(type=>directoryModels.some(m=>m.type===type));
export const filterKeys=['q','style','sort','under','minPrice','brand','store','width','batch','grinder','milk','coverage'];
export function readDirectoryFilters(search){
 const values=new URLSearchParams(search);
 const result={};
 for(const key of filterKeys){
  const value=values.get(key)?.slice(0,120);
  if(!value)continue;
  if(['width','minPrice','under','coverage'].includes(key)&&(!Number.isFinite(+value)||+value<=0))continue;
  if(key==='coverage'&&+value<=minimumStores)continue;
  if(key==='sort'&&!['price','stores','Brand A–Z'].includes(value))continue;
  result[key]=value;
 }
 return result;
}
export function directoryInventory(quotes=activeOffers()){
 const rows=directoryModels.map(item=>{
  const {prices,low}=orderOffers(quotes.filter(q=>q.productId===item.id));
  return {item,prices,low};
 }).sort((a,b)=>rank(a.item.id)-rank(b.item.id));
 const live=rows.filter(r=>r.prices.length>=minimumStores);
 // An interruption must never turn into a directory of stale prices.
 return live.length?live:rows.map(({item})=>({item,prices:[],low:null}));
}
export const directoryStores=rows=>[...new Set(rows.flatMap(row=>row.prices.map(x=>x.store)))].sort();
export function matchingStore(query,rows){
 const key=compact(query);
 if(!key||rows.some(({item})=>[item.model,item.brand,item.name].some(x=>compact(x)===key)))return '';
 const stores=directoryStores(rows);
 const exact=stores.find(s=>compact(s)===key);
 if(exact)return exact;
 const partial=stores.filter(s=>compact(s).includes(key));
 if(key.length<3||partial.length!==1)return '';
 // A prefix like "espresso" can be a brewing style as well as part of a store name.
 return searchMachines(query,rows.map(r=>r.item),()=>[]).length?'':partial[0];
}
export function filterDirectory(rows,filters,{recommend=false}={}){
 const {q='',style,brand,store,width,grinder,milk,batch,under,minPrice,sort,coverage}=filters;
 const index=new Map(rows.map(r=>[r.item.id,r]));
 const matches=searchMachines(q,rows.map(r=>r.item),item=>index.get(item.id).prices);
 const typedStore=matchingStore(q,rows);
 const results=[];
 for(const item of matches){
  if(style&&item.type!==style||brand&&item.brand!==brand||width&&!fitsWidth(item,+width)||
   grinder&&item.grind!=='Built-in grinder'||milk&&item.milk!=='Automatic milk preparation'||
   batch&&item[batch]!==true)continue;
  const {prices,low}=index.get(item.id);
  if(coverage&&prices.length<+coverage)continue;
  if(store&&typedStore&&typedStore!==store)continue;
  const seller=store||typedStore;
  const fromStore=prices.find(o=>o.store===seller);
  if(seller&&!fromStore)continue;
  const shown=fromStore||(recommend?recommendationPrice(prices):prices[0]);
  const amount=shown?.amount??low;
  if((minPrice||under)&&amount==null||minPrice&&amount<Math.round(+minPrice*100)||under&&amount>=Math.round(+under*100))continue;
  results.push({item,prices,low,amount,fromStore,shown,ties:prices.filter(o=>o.amount===amount).length});
 }
 if(sort==='price')results.sort((a,b)=>a.amount-b.amount);
 if(sort==='stores')results.sort((a,b)=>b.prices.length-a.prices.length||a.amount-b.amount);
 if(sort==='Brand A–Z')results.sort((a,b)=>a.item.name.localeCompare(b.item.name,'en'));
 return results;
}
export function directoryGraph(rows,origin,{path='/machines/',label='Coffee makers',title='Compare coffee makers'}={}){
 return {'@context':'https://schema.org','@graph':[
  {'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:origin+'/'},
    {'@type':'ListItem',position:2,name:label,item:origin+path}]},
  {'@type':'ItemList',name:title,numberOfItems:rows.length,
   itemListElement:rows.map(({item},index)=>({'@type':'ListItem',position:index+1,
    name:item.name,url:origin+'/machines/'+item.id+'/',image:origin+item.image}))}
 ]};
}
