export const dollars = cents => '$'+(cents/100).toFixed(2);
export const cents = n => Math.round(n*100);

// Restrict to the selected seller before applying any price threshold.
export function scopedListings(entries, store='', min='', under=''){
  return entries.filter(x=>(!store||store===x.store)&&
    (!min||(x.price!=null&&x.price>=Number(min)))&&(!under||(x.price!=null&&x.price<Number(under))));
}
export function orderOffers(entries,order='item'){
  const shipping=order==='total';
  const prices=entries.filter(x=>x.price!=null&&(!shipping||x.shipping!=null))
    .map(x=>({...x,amount:cents(x.price)+(shipping?cents(x.shipping):0)}));
  const low=prices.length?Math.min(...prices.map(x=>x.amount)):null;
  const high=prices.length?Math.max(...prices.map(x=>x.amount)):null;
  const byName=(a,b)=>a.store.localeCompare(b.store,'en');
  prices.sort((a,b)=>order==='store'?byName(a,b):order==='latest'?Date.parse(b.checkedAt)-Date.parse(a.checkedAt):a.amount-b.amount||byName(a,b));
  return {prices,low,high};
}

export function priceSeries(samples,{days=30,store='',now=Date.now()}={}){
  const today=Date.parse(new Date(now).toISOString().slice(0,10)+'T00:00:00Z');
  const first=days===1?now-86400000:today-(days-1)*86400000;
  const dates=new Map();
  for(const x of samples){
    const time=Date.parse(x.checked);
    if(!x.store||(store&&x.store!==store)||!Number.isSafeInteger(x.cents)||x.cents<=0||
      !Number.isFinite(time)||time<first||time>now)continue;
    const day=new Date(time).toISOString().slice(0,10);
    if(days===1){
      dates.set(x.checked+'|'+x.store,{...x,day});
      continue;
    }
    const old=dates.get(day);
    if(!old||x.cents<old.cents||(x.cents===old.cents&&x.checked>old.checked))dates.set(day,{...x,day});
  }
  const points=[...dates.values()].sort((a,b)=>a.checked.localeCompare(b.checked));
  const values=points.map(p=>p.cents);
  return {points,low:points.length?Math.min(...values):null,high:points.length?Math.max(...values):null};
}

export function rankedMatches(items,order){
  const cost=x=>x.verifiedPrice??Infinity;
  const priced=x=>Number(x.verifiedPrice!=null);
  return [...items].sort((a,b)=>{
    if(order==='lowest')return cost(a)-cost(b)||b.score-a.score;
    if(order==='stores')return b.storeCount-a.storeCount||cost(a)-cost(b)||b.score-a.score;
    return b.score-a.score||priced(b)-priced(a)||cost(a)-cost(b);
  });
}
