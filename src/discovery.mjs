import {models,upcs} from './identifiers.mjs';
import {machines, merchantOptions} from './catalog.mjs';
import {bodyRange} from './kitchen-fit.mjs';
import {buyingNotes} from './store-directory.mjs';

export const compact = value => String(value ?? '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
export function fitsWidth(item,limit) {
  const width=bodyRange(item,'width');
  return !!width && width.max <= limit;
}

function uses(item) {
  return [
    ...item.drinks,
    fitsWidth(item,9) && 'small kitchen compact narrow counter',
    item.drinks.includes('Milk-based espresso drinks') && 'latte cappuccino',
    item.batch && 'family group carafe pot',
    item.single && 'one cup single serve',
    item.scheduledStart && 'programmable timer',
    item.grind, item.milk==='No milk system' ? '' : item.milk
  ].filter(Boolean);
}

export function searchMachines(query, catalog=machines, listings=item=>merchantOptions(item.id)) {
  const raw=query.trim();
  if(!raw) return [...catalog];
  const key=compact(raw);
  if(!key)return [];
  const words=raw.split(/\s+/).map(compact).filter(Boolean);
  return catalog.map(item=>{
    const stores=listings(item).map(row=>row.store);
    const variant=buyingNotes[item.id]?.[0]?.split(' · ')[0];
    const exact=models.find(m=>m.productId===item.id)?.variant;
    const barcode=upcs[exact];
    const primary=[item.model,variant,exact,exact==='BDC650BSS'&&'BDC650BSSUSC',barcode,barcode&&'0'+barcode,item.id,item.name,item.brand,item.type,...stores].filter(Boolean).map(compact);
    const fields=[...primary,...uses(item).map(compact),compact(item.detail)];
    const score=[item.model,exact,barcode,item.name].filter(Boolean).some(x=>compact(x)===key)?5:primary.includes(key)?4:primary.some(x=>x.includes(key))?3:
      fields.some(x=>x.includes(key))?2:words.every(w=>fields.some(x=>x.includes(w)))?1:0;
    return {item,score};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score).map(x=>x.item);
}

export function alternativePicks(item, catalog=machines, quotes=[]) {
  const price=id=>Math.min(...quotes.filter(q=>q.productId===id).map(q=>q.price));
  const reference=price(item.id);
  return catalog.filter(m=>m.id!==item.id && m.type===item.type &&
    item.drinks.every(d=>m.drinks.includes(d)) &&
    (item.grind!=='Built-in grinder'||m.grind===item.grind))
    .map(m=>{
      const common=['milk','grind','batch','single','scheduledStart','workflow'].filter(k=>item[k]!=null&&m[k]===item[k]).length;
      const diff=reference-price(m.id);
      const saving=Number.isFinite(diff)&&diff>0?diff:0;
      const score=common+(buyingNotes[item.id]?.[3]===m.id?5:0)+(saving?3:0);
      const change=['milk','grind','capacity','workflow'].find(k=>m[k]&&m[k]!==item[k]);
      return {item:m,score,reason:(saving?'$'+saving.toFixed(2)+' less before shipping. ':'')+
        (change?m[change]+' compared with '+item[change]+'.':m.tradeoff)};
    }).sort((a,b)=>b.score-a.score).slice(0,2);
}
