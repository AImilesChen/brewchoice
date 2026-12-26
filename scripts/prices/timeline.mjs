import {listings,models} from './listings.mjs';
import {allowed,hosts} from './discover.mjs';

// Public projection for the local preview. Never return raw response data or failed URLs.
export async function timeline(db,product,now=Date.now()){
 const m=models.find(x=>x.productId===product);
 if(!m)return {samples:[],unavailable:[]};
 const rows=(await db.prepare('SELECT data FROM observations WHERE product=?').bind(product).all()).results.map(x=>JSON.parse(x.data));
 const accepted=rows.filter(x=>x.variant===m.variant&&x.status!=='excluded'&&(
   listings.some(y=>y.productId===product&&y.store===x.store&&y.url===x.page)||
   (allowed({...x,url:x.page})&&hosts.includes(new URL(x.page).hostname))));
 const pages=new Map(accepted.map(x=>[x.page,x.store]));
 const since=new Date(now-365*86400000).toISOString();
 const result=await db.prepare(`SELECT s.page,s.checked,s.cents FROM price_samples s
   JOIN observations o ON o.page=s.page WHERE o.product=? AND s.checked>=? ORDER BY s.checked`).bind(product,since).all();
 const samples=result.results.filter(x=>pages.has(x.page)).map(x=>({store:pages.get(x.page),checked:x.checked,cents:x.cents}));
 const unavailable=[...new Map(accepted.filter(x=>x.status==='unavailable'&&x.reason==='outofstock'&&
   Date.parse(x.checkedAt)<=now&&now-Date.parse(x.checkedAt)<21600000).map(x=>[x.store,{store:x.store,checked:x.checkedAt}])).values()];
 return {samples,unavailable};
}
