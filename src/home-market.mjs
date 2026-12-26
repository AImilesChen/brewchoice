import {activeOffers, machines} from './catalog.mjs';
import {orderOffers} from './pricing.mjs';
import {minimumStores} from './coverage.mjs';
import {modelPhotos} from './model-photos.mjs';

const featuredIds = [
  'breville-bambino', 'cuisinart-dcc-3200nas', 'ninja-pb051', 'chemex-classic-6',
  'breville-barista-express', 'oxo-brew-8-cup', 'aeropress-original', 'oxo-compact-cold-brew',
];
export const routines = [
  ['breville-bambino-plus', 'Lattes at home', '/machines/?q=latte'],
  ['fellow-aiden', 'A pot to share', '/best/sharing-a-pot/'],
  ['breville-grind-control', 'Freshly ground coffee', '/machines/?grinder=yes'],
];
export const pairs = [
  ['breville-luxe-brewer-glass', 'breville-luxe-brewer-thermal', 'Glass or thermal carafe?'],
  ['breville-barista-touch', 'breville-oracle-jet', 'Which touchscreen espresso machine?'],
];
const reserved = new Set([...routines.map(([id]) => id), ...pairs.flatMap(([a,b]) => [a,b])]);
const catalog = machines.filter(m => modelPhotos.has(m.id));
const ordered = [...new Set([...featuredIds, ...catalog.map(m => m.id)])];
const names = {
  'cuisinart-dcc-3200nas': 'Cuisinart 14-Cup',
  'ninja-pb051': 'Ninja Pods & Grounds',
  'oxo-compact-cold-brew': 'OXO Compact Cold Brew',
  'fellow-aiden': 'Fellow Aiden',
};

// The static page includes the editorial picks, never prices that can go stale.
export function homeMarket(type = '', budget = '', now = Date.now(), records) {
  const active = activeOffers(now,records);
  const rows = new Map(catalog.map(item => {
    const {prices,low,high} = orderOffers(active.filter(q => q.productId === item.id));
    return [item.id, {item, name:names[item.id] || item.name, seller:prices[0]?.store,
      count:prices.length, low, high, gap:high-low}];
  }));
  const priced = ordered.map(id => rows.get(id)).filter(r => r?.count >= minimumStores);
  const pool = priced.length ? priced : ordered.map(id => rows.get(id)).filter(Boolean);
  const filtered = type || budget;
  const picks = pool.filter(r => !reserved.has(r.item.id));
  const cards = filtered
    ? pool.filter(r => (!type || r.item.type === type) && (!budget || (r.low != null && r.low < Number(budget)*100)))
    : (picks.length ? picks : pool).slice(0,8);
  const gaps = priced.filter(r => r.gap > 0 && !cards.includes(r) && !reserved.has(r.item.id))
    .sort((a,b) => b.gap-a.gap).slice(0,3);
  return {rows, cards, gaps, total:pool.length, hasPrices:priced.length > 0};
}
