import {directoryGraph,directoryInventory,directoryStores,filterDirectory} from './machine-directory.mjs';
import {minimumStores} from './coverage.mjs';
import {reviewThreshold} from './product-market.mjs';

export const budgets=['50','100','200','300','500'];
export const dealKeys=['q','brand','style','store','under','sort','page','grinder'];
export const pageSize=6;

export function readDealFilters(search){
 const values=new URLSearchParams(search);
 const filters={};
 for(const key of dealKeys){
  const v=values.get(key)?.slice(0,120);
  if(!v)continue;
  if(key==='under'&&!budgets.includes(v))continue;
  if(key==='grinder'&&v!=='yes')continue;
  if(key==='sort'&&!['gap','stores'].includes(v))continue;
  if(key==='page'&&(!Number.isSafeInteger(+v)||+v<2))continue;
  filters[key]=v;
 }
 return filters;
}

// Input has already passed activeOffers (identity, stock, seller deduplication,
// freshness and coverage). Never use the directory's specs-only fallback here.
export function dealInventory(quotes){
 return directoryInventory(quotes).filter(r=>r.prices.length>=minimumStores);
}

export function dealsFor(inventory,filters={}){
 const rows=filterDirectory(inventory,filters).map(row=>{
  const {prices,fromStore}=row;
  const first=fromStore||prices[0];
  const other=prices.find(x=>x!==first);
  const threshold=reviewThreshold(prices);
  const flagged=prices[0].price<threshold;
  return {...row,first,other,threshold,flagged,gap:Math.abs(first.amount-other.amount)};
 });
 // Never promote an unconfirmed outlier as the biggest saving.
 rows.sort((a,b)=>{
  if(filters.sort==='gap')return Number(a.flagged)-Number(b.flagged)||
   (!a.flagged&&b.gap-a.gap)||a.amount-b.amount;
  if(filters.sort==='stores')return b.prices.length-a.prices.length||a.amount-b.amount;
  return a.amount-b.amount;
 });
 const pages=Math.ceil(rows.length/pageSize);
 const page=Math.max(0,Math.min(pages,Number(filters.page)||1)-1);
 return {rows,pages,page,scoped:!!rows[0]?.fromStore,
  count:rows.reduce((total,r)=>total+r.prices.length,0),
  stores:directoryStores(rows).length};
}

export function dealsGraph(rows,origin){
 const graph=directoryGraph(rows,origin,{path:'/deals/',label:'Coffee maker deals',title:'Coffee maker prices by model'});
 if(!rows.length)graph['@graph'].pop();
 return graph;
}
