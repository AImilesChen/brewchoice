import {comparableOffers,inCatalog} from '../../src/coverage.mjs';
import {isRetail} from '../../src/retail.mjs';
import {timeline} from './timeline.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {refresh,current,snapshot} from './run.mjs';
import {summary,reviewQueue} from './jobs.mjs';
import {models as inventory} from './listings.mjs';
const models=inventory.filter(m=>inCatalog(m.productId));
import {findMachine} from '../../src/catalog.mjs';

const root=fileURLToPath(new URL('../../dist/',import.meta.url));
const watching=process.argv.includes('--watch');
const interval=5*60000;
const host='127.0.0.1:4492';
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
 '.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.jpg':'image/jpeg','.json':'application/json'};
async function read(){
 return readFile(snapshot,'utf8').then(JSON.parse).catch(e=>{
  if(e.code!=='ENOENT')throw e;
  return {rows:[],savedAt:null};
 });
}
let nextAt=null,running=false;
async function schedule(){
 const data=await read();
 const delay=Math.max(0,Math.min(interval,Date.parse(data.savedAt)+interval-Date.now())||0);
 nextAt=Date.now()+delay;
 setTimeout(async function tick(){
  running=true;
  try{await refresh("auto")}catch(error){console.error(error.message)}
  finally{
   running=false;
   nextAt=Date.now()+interval;
   setTimeout(tick,interval);
  }
 },delay);
}
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const stamp=t=>t?new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}):'等待首次采集';
function modelReport(rows){
 const groups=Map.groupBy(rows,x=>x.key);
 return `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>BrewChoice 新型号复核</title><style>body{max-width:820px;margin:4vw auto;padding:0 16px;background:#faf9f6;color:#223933;font:16px/1.6 system-ui}a{color:#086451}article{background:white;border:1px solid #dde4dc;padding:16px;margin:12px 0;border-radius:12px}h2{font-size:17px;margin:0}small{display:block;color:#50625c}</style>
 <a href="/__pilot/">← 返回报价</a><h1>新型号待复核 · ${groups.size} 组</h1>
 <p>按条码或品牌和型号分组。需核实具体版本、规格和销售地区。未进入正式目录，也不参与比价。</p>
 ${[...groups].map(([key,list])=>'<article><h2>'+escape(list[0].brand)+' · '+escape(key)+'</h2>'+list.map(x=>'<p>'+escape(x.name)+'</p><a rel="noreferrer" href="'+escape(x.page)+'">'+escape(x.store)+'</a><small>发现于 '+stamp(x.checkedAt)+' · '+escape(x.model||'待核实型号')+'</small>').join('')+'</article>').join('')}</html>`;
}
function report({savedAt,rows,prices}){
 const stats=summary(rows.filter(row=>inCatalog(row.productId)));
 const displayed=comparableOffers(prices);
 const groups=models.map(m=>prices.filter(x=>x.productId===m.productId));
 const table=models.map(({productId,variant},i)=>{
  const group=groups[i];
  const other=rows.filter(x=>x.productId===productId&&!group.includes(x)&&isRetail(x.page));
  const diff=group.length>1?Math.round(group.at(-1).price*100)-Math.round(group[0].price*100):null;
  return `<tr><td><a href="/machines/${productId}/#stores">${escape(findMachine(productId).name)}</a><small>${escape(variant)}</small></td>
  <td>${group.map(x=>'<div><b>$'+x.price.toFixed(2)+'</b> <a rel="noreferrer" href="'+escape(x.url)+'">'+escape(x.store)+'</a>'+(x.store==='CDA Gourmet'?' · 注意到店自提':'')+(x.source==='sitemap'?' · 目录发现':x.source==='search'?' · 搜索补充':' · 已有链接')+'<small>采集 '+stamp(x.checkedAt)+' · 有效至 '+stamp(x.expiresAt)+'</small></div>').join('')||'暂无有效报价'}
  ${[...new Map(other.filter(x=>x.reason==='exact variant unconfirmed'||x.status==='unavailable').map(x=>[x.store,x])).values()].map(x=>'<small>'+escape(x.store)+' · '+(x.status==='unavailable'?'暂无在售确认':'具体版本待核实')+'</small>').join('')}
  ${other.length?'<details><summary>未计入 '+other.length+' 条</summary>'+other.map(x=>'<small>'+escape(x.store)+' · '+escape(x.reason||'已过期或重复')+'</small>').join('')+'</details>':''}</td>
  <td>${diff===null?'—':diff?'$'+(diff/100).toFixed(2):'同价'}</td></tr>`;
 }).join('');
 return `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta http-equiv="refresh" content="60"><title>BrewChoice 自动采价</title>
 <style>body{max-width:960px;margin:4vw auto;padding:0 14px;font:16px/1.55 system-ui;color:#223933;background:#faf9f6}a,b{color:#086451}h1{font-size:clamp(22px,4vw,32px)}table{background:white;width:100%;border-collapse:collapse}td,th{text-align:left;vertical-align:top;border-bottom:1px solid #dde4dc;padding:14px}th{background:#204c41;color:white}small,summary,p{display:block;color:#50625c;font-size:14px}summary{display:list-item;cursor:pointer}div{margin-bottom:6px}td:last-child{white-space:nowrap} @media(max-width:600px){body{font-size:14px}td,th{padding:7px}small{font-size:12px;overflow-wrap:anywhere}td:first-child{width:30%}}</style>
 <h1>BrewChoice · 自动采价测试</h1>
 <p><a href="/__pilot/models/">查看待复核的新型号</a>　比价页展示 ${new Set(displayed.map(row=>row.productId)).size} 款，共 ${displayed.length} 条报价</p>
 <strong>${models.length} 款跟踪中 · ${prices.length} 条在售报价 · ${stats.comparable} 款有多家报价 · ${stats.all.models-stats.comparable} 款仅一家 · ${models.length-stats.all.models} 款暂无报价</strong>
 <p>共 ${stats.all.stores} 家商家 · 目录自动发现 ${stats.automatic.stores} 家、${stats.automatic.prices} 条报价（含重合） · 目录新增 ${stats.extra.prices} 个商家与型号组合</p>
 <p>目录新商家 · ${escape(stats.newStores.join("、")||"暂无")}　搜索补充 · ${stats.search.prices} 条报价　<a href="/__pilot/history.json">价格变动记录</a></p>
 <p>只统计电商零售渠道的在售新品，缺货和品牌官网不计入。美国商品页标价，美元，不含运费和税。点击型号查看购买链接。仅供本机测试，未验证商家信誉及实际配送。</p>
 <p>北京时间 · 最近更新 ${stamp(savedAt)} · ${watching?(running?'正在刷新':'下次检查 '+stamp(nextAt)):'定时刷新未启用'}</p>
 <table><thead><tr><th>型号</th><th>商家报价（从低到高）</th><th>价差</th></tr></thead><tbody>${table}</tbody></table></html>`;
}
const server=createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 function send(code,body='',type='text/plain'){res.writeHead(code,{'Content-Type':type});res.end(body)}
 if(req.headers.host!==host||!['GET','HEAD'].includes(req.method))return send(403);
 try{
  const path=decodeURIComponent(new URL(req.url,'http://'+host).pathname);
  if(path==='/__pilot/models/'){
   const {openLocal}=await import('./local.mjs');
   const db=await openLocal();
   try{return send(200,modelReport(await reviewQueue(db)),types['.html'])}finally{db.close()}
  }
  if(path==='/__pilot/timeline.json'){
   const id=new URL(req.url,'http://'+host).searchParams.get('model');
   const {openLocal}=await import('./local.mjs');
   const db=await openLocal();
   try{return send(200,JSON.stringify(await timeline(db,id)),types['.json'])}finally{db.close()}
  }
  if(path==='/__pilot/history.json'){
   const {openLocal}=await import('./local.mjs');
   const db=await openLocal();
   try{return send(200,JSON.stringify(db.prepare('SELECT product,store,price_history.checked,cents FROM price_history JOIN observations USING(page) ORDER BY price_history.checked DESC LIMIT 500').all().results),types['.json'])}finally{db.close()}
  }
  if(path==='/__pilot/prices.json'||path==='/__pilot/'){
   const data=await read();
   const prices=current(data.rows).filter(row=>inCatalog(row.productId));
   return path.endsWith('.json')?send(200,JSON.stringify({savedAt:data.savedAt,prices:comparableOffers(prices)}),types['.json']):
    send(200,report({...data,prices}),types['.html']);
  }
  if(/[\\:\0]/.test(path)||path.includes('..'))return send(400);
  const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
  if(!file.startsWith(resolve(root)+sep))return send(403);
  send(200,await readFile(file),types[extname(file)]||'application/octet-stream');
 }catch(error){send(error.code==='ENOENT'?404:500)}
});
await readFile(resolve(root,'index.html'));
server.listen(4492,'127.0.0.1',()=>{
 console.log('http://'+host+'/__pilot/');
 if(watching)schedule().catch(e=>{console.error(e);server.close()});
});
