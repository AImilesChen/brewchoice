// Read-only trial. Only export aggregate diagnostics. Never publish the HTML.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {amazon,panelOffers,distinct,key} from './offers.mjs';
import targets from '../actions/targets.json' with {type:'json'};
const root=new URL('../../../docs/price-pilot/us-markets/',import.meta.url);
const rounds=[];
for(let i=1;i<=3;i++){
 const before=Date.now();
 const child=spawnSync(process.execPath,[fileURLToPath(new URL('./amazon-us.mjs',import.meta.url)),'75201','--sellers'],{encoding:'utf8',timeout:600000});
 const dir=child.stdout?.split(/\r?\n/)[0].split('/').filter(Boolean).at(-1);
 if(!/^us-75201-[0-9TZ-]+$/.test(dir||''))throw Error('No run directory');
 const read=file=>fs.readFileSync(new URL(dir+'/'+file,root));
 const log=fs.existsSync(new URL(dir+'/Amazon.json',root))?JSON.parse(read('Amazon.json')):[];
 const offers=[],results=log.map(row=>{
   let primary,all=[];
   if(row.file){
     primary=amazon(row,gunzipSync(read(row.file)).toString());
     all=[primary];
     if(row.panelFile)all.push(...panelOffers(row,primary,JSON.parse(gunzipSync(read(row.panelFile)))));
   }
   const kept=distinct(all);
   offers.push(...kept);
   return {variant:row.variant,reason:row.error||primary?.reason||'no page',panel:row.panel,count:kept.length};
 });
 const summary={round:i,start:new Date(before).toISOString(),elapsed:Math.round((Date.now()-before)/1000),
   requested:log.length,targets:targets.length,details:log.filter(r=>r.file).length,models:results.filter(r=>r.count).length,
   offers:offers.length,sellers:new Set(offers.map(key)).size,multi:results.filter(r=>r.count>=2).length,
   three:results.filter(r=>r.count>=3).length,results};
 rounds.push(summary);fs.writeFileSync('trial-results.json',JSON.stringify(rounds,null,2));
 console.log(JSON.stringify(summary));
 if(child.status!==0)throw Error('Runner error '+child.status+' '+child.stderr?.split('\n').find(x=>/^Error:|^.*Error: /.test(x))?.slice(0,100));
 if(log.some(x=>/verification|HTTP (403|401|429|412)/i.test(x.error||'')))break;
 if(i<3)await delay(30000);
}
if(rounds.length!==3||rounds.some(r=>r.requested!==r.targets||!r.multi))process.exitCode=1;
