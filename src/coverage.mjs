// A delisted model can still have historical observations. Never reassign them to a replacement.
const retired=new Set(['delonghi-eletta-explore','keurig-k-elite',
 'cuisinart-dgb-400nas','keurig-k-slim','ninja-ce251','ninja-cfp101']);
export const inCatalog=id=>!retired.has(id);
export const minimumStores=3;
export const sellerKey=row=>(row.sellerId||row.store).trim().toLowerCase().replace(/[’']/g,'');

// Apply after freshness, condition, stock and exact variant validation, before shopper filters.
export function comparableOffers(rows){
 const latest=new Map();
 for(const row of rows){
  if(!inCatalog(row.productId))continue;
  const key=JSON.stringify([row.productId,row.variant||'']);
  if(!latest.has(key))latest.set(key,new Map());
  const sellers=latest.get(key),seller=sellerKey(row);
  const last=sellers.get(seller);
  if(seller&&(!last||Date.parse(last.checkedAt)<Date.parse(row.checkedAt)))sellers.set(seller,row);
 }
 return [...latest.values()].filter(group=>group.size>=minimumStores).flatMap(group=>[...group.values()]);
}
