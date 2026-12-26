import {inCatalog,minimumStores} from '../../src/coverage.mjs';
import {listings,models} from './listings.mjs';
import {hosts,allowed,discover,merchants} from './discover.mjs';
import {modelLink} from './new-models.mjs';
import {current,observation} from './quotes.mjs';
import {collect} from './read.mjs';

const hour=3600000,day=hour*24;
const blocked=reason=>/403|401|412|disallow|long crawl delay/.test(reason||'');
const fixed=new Map(listings.map(x=>[x.url,x]));
const key=x=>x.productId+'|'+x.store;
const domain=x=>new URL(x).hostname;
const previousTime=row=>Date.parse(row?.checkedAt)||0;
export async function state(db){
 const rows=(await db.prepare('SELECT data FROM observations ORDER BY checked').all()).results.map(x=>JSON.parse(x.data));
 const scans=(await db.prepare('SELECT * FROM scans').all()).results;
 return {rows,scans};
}
export async function reviewQueue(db){
 const rows=await db.prepare('SELECT data FROM model_candidates ORDER BY checked DESC LIMIT 500').all();
 return rows.results.map(r=>JSON.parse(r.data)).filter(r=>r.status==='review'&&modelLink(r.page));
}
export async function recordModels(db,entries){
 const writes=[];
 for(const row of entries){
  if(!URL.canParse(row.page)||!modelLink(row.page)||row.status!=='review'||!Number.isFinite(Date.parse(row.checkedAt)))continue;
  const url=new URL(row.page);
  if(url.protocol!=='https:'||url.port||url.username||url.password||!Object.hasOwn(merchants,url.hostname)||merchants[url.hostname]!==row.store)continue;
  writes.push(db.prepare(`INSERT INTO model_candidates(page,identity_key,checked,data) VALUES(?,?,?,?)
   ON CONFLICT(page) DO UPDATE SET identity_key=excluded.identity_key,checked=excluded.checked,data=excluded.data
   WHERE excluded.checked>model_candidates.checked`).bind(row.page,row.key,row.checkedAt,JSON.stringify(row)));
 }
 if(writes.length)await db.batch(writes);
}
export async function record(db,entries,log=null,full=true){
 const writes=[];
 for(const entry of entries){
  const row={...entry};
  if(row.source&&row.status==='matched')row.tracked=true;
  const old=await db.prepare('SELECT checked,last_good FROM observations WHERE page=?').bind(row.page).first();
  if(old&&old.checked>=row.checkedAt)continue;
  const cents=Math.round(row.price*100);
  if(row.status==='matched'&&(!Number.isSafeInteger(cents)||cents<1||
     (old?.last_good&&Math.abs(cents-old.last_good)>old.last_good*.4))){
   row.status='review';row.reason='price anomaly';
  }
  const good=row.status==='matched';
  writes.push(db.prepare(`INSERT INTO observations(page,product,store,checked,data,last_good) VALUES(?,?,?,?,?,?)
   ON CONFLICT(page) DO UPDATE SET checked=excluded.checked,data=excluded.data,last_good=COALESCE(excluded.last_good,observations.last_good)
   WHERE excluded.checked>observations.checked`).bind(row.page,row.productId,row.store,row.checkedAt,JSON.stringify(row),good?cents:null));
  if(good)writes.push(db.prepare('INSERT OR IGNORE INTO price_samples(page,checked,cents) VALUES(?,?,?)').bind(row.page,row.checkedAt,cents));
  if(good&&old?.last_good!==cents)writes.push(db.prepare('INSERT OR IGNORE INTO price_history VALUES(?,?,?)').bind(row.page,row.checkedAt,cents));
 }
 if(log)writes.push(db.prepare(`INSERT INTO scans VALUES(?,?,?,?,?) ON CONFLICT(host) DO UPDATE SET
   scanned=excluded.scanned,full_scan=COALESCE(excluded.full_scan,scans.full_scan),pages=excluded.pages,errors=excluded.errors
   WHERE excluded.scanned>scans.scanned`).bind(log.host,log.checkedAt,full?log.checkedAt:null,log.pages,JSON.stringify(log.errors)));
 if(writes.length)await db.batch(writes);
}
export function plan({rows,scans},now,mode){
 const live=current(rows,now);
 const tracked=models.filter(m=>inCatalog(m.productId));
 const thin=tracked.filter(m=>live.filter(r=>r.productId===m.productId).length<minimumStores);
 const tasks=new Map();
 function task(host){
  if(!tasks.has(host))tasks.set(host,{host,links:[],targets:[],priority:Infinity});
  return tasks.get(host);
 }
 const byPage=new Map(rows.map(r=>[r.page,r]));
 const paused=new Set(rows.filter(r=>/403|401|412/.test(r.reason)||(/429/.test(r.reason)&&now-previousTime(r)<day)).map(x=>domain(x.page)));
 const managed=new Map(listings.map(x=>[key(x),x]));
 for(const r of rows){
  const item={productId:r.productId,variant:r.variant,store:r.store,url:r.page,source:r.source};
  if(['sitemap','search'].includes(r.source)&&allowed(item)&&!fixed.has(r.page)&&
    hosts.includes(domain(r.page))&&(r.status==='matched'||r.status==='unavailable'||r.tracked)&&!managed.has(key(r)))managed.set(key(r),item);
 }
 if(mode!=='discover')for(const item of managed.values()){
  if(!inCatalog(item.productId))continue;
  const host=domain(item.url),before=byPage.get(item.url);
  if(paused.has(host)||blocked(before?.reason)||blocked(scans.find(s=>s.host===host)?.errors))continue;
  const age=now-previousTime(before);
  const wait=before?.status==='unreachable'?day:before?.status==='unavailable'?7*day:mode==='refresh'?300000:6*hour;
  if(age<wait)continue;
  const job=task(host);
  job.links.push(item);
  job.priority=Math.min(job.priority,previousTime(before)+wait);
 }
 if(mode!=='refresh')for(const host of hosts){
  const scan=scans.find(x=>x.host===host);
  if(paused.has(host)||blocked(scan?.errors))continue;
  const last=Date.parse(scan?.scanned)||0;
  const full=mode==='discover'||now-(Date.parse(scan?.full_scan)||0)>=30*day;
  if(now-last<(/429/.test(scan?.errors)?day:mode==='discover'?hour:7*day))continue;
  if(!full&&!thin.length)continue;
  const job=task(host);
  job.full=full;
  job.targets=full?[...thin,...tracked.filter(m=>!thin.includes(m))]:thin;
  job.priority=Math.min(job.priority,last+7*day);
 }
 return [...tasks.values()].sort((a,b)=>a.priority-b.priority);
}
export async function tick(db,{mode='auto',limit=2,now=Date.now(),scan=discover,read=collect,hints=[],progress=()=>{}}={}){
 const owner=crypto.randomUUID();
 const acquired=await db.prepare(`INSERT INTO locks VALUES('tick',?,?) ON CONFLICT(job)
   DO UPDATE SET until_ms=excluded.until_ms,owner=excluded.owner WHERE locks.until_ms<=?`).bind(now+15*60000,owner,now).run();
 if(!acquired.meta.changes)return false;
 try{
  const tasks=plan(await state(db),now,mode).slice(0,limit);
  async function worker(){
   while(tasks.length){
    const task=tasks.shift();
    const log=task.targets.length?await scan(task.host,task.targets,undefined,hints,task.full):null;
    const rows=[...(log?.rows||[])];
    const stop=log&&[...log.errors,...rows.map(x=>x.reason)].some(x=>/403|412|429|401/.test(x));
    const due=task.links.filter(item=>!rows.some(x=>x.page===item.url));
    if(!stop&&due.length)await read(due,(item,response)=>rows.push(observation({...item,tracked:true},response)));
    if(log?.candidates?.length)await recordModels(db,log.candidates);
    await record(db,rows,log,task.full);
    progress(task.host,rows);
   }
  }
  const completed=await Promise.allSettled(Array.from({length:Math.min(4,tasks.length)},worker));
  const failure=completed.find(x=>x.status==='rejected');
  if(failure)throw failure.reason;
  return true;
 }finally{await db.prepare('DELETE FROM locks WHERE owner=?').bind(owner).run()}
}
export function summary(rows,now=Date.now()){
 const all=current(rows,now);
 const baseline=new Set(listings.map(key));
 const stores=new Set(listings.map(x=>x.store));
 const search=current(rows.filter(x=>x.source==='search'),now);
 const auto=current(rows.filter(x=>x.source==='sitemap'),now);
 const extra=auto.filter(x=>!baseline.has(key(x)));
 const counts=rows=>({prices:rows.length,stores:new Set(rows.map(x=>x.store)).size,models:new Set(rows.map(x=>x.productId)).size});
 return {all:counts(all),search:counts(search),automatic:counts(auto),extra:counts(extra),newStores:[...new Set(extra.filter(x=>!stores.has(x.store)).map(x=>x.store))],
  triple:models.filter(m=>all.filter(x=>x.productId===m.productId).length>=3).length,
  comparable:models.filter(m=>all.filter(x=>x.productId===m.productId).length>=2).length};
}
