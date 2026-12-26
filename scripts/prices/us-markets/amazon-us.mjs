// Optional plain browser pass, using the public delivery-location selector. No personal profile.
import {createRequire} from 'node:module';
import {gzipSync} from 'node:zlib';
import fs from 'node:fs';
import leads from './leads.json' with {type:'json'};
import targets from '../actions/targets.json' with {type:'json'};
import robotsParser from 'robots-parser';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const zip=process.argv[2]||'75201';
if(!/^[0-9]{5}$/.test(zip))throw Error('Invalid delivery area');
const dir=new URL('../../../docs/price-pilot/us-markets/us-'+zip+'-'+new Date().toISOString().replace(/[:.]/g,'-')+'/',import.meta.url);
fs.mkdirSync(dir,{recursive:true});console.log(dir.pathname);
const origin='https://www.amazon.com',robots=origin+'/robots.txt',r=await fetch(robots,{signal:AbortSignal.timeout(18000)});
const body=await r.text();if(!r.ok||!/^user-agent:/im.test(body))throw Error('Rules unavailable');
const policy=robotsParser(robots,body);
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({locale:'en-US'});
const multi=process.argv.includes('--sellers');
if(multi)await page.route(origin+'/**',route=>{
 const url=route.request().url();
 if(policy.isDisallowed(url,'BrewChoicePricePilot'))return route.abort('blockedbyclient');
 return route.continue();
});
page.setDefaultTimeout(12500);
const log=[],wait=()=>page.waitForTimeout(Math.max(3000,1000*(policy.getCrawlDelay('BrewChoicePricePilot')||0)));
const save=()=>fs.writeFileSync(new URL('Amazon.json',dir),JSON.stringify(log,null,1));
const text=async s=>(await page.locator(s).first().textContent({timeout:2200}).catch(()=>''))?.replace(/\s+/g,' ').trim().slice(0,90);
const area=()=>text('#glow-ingress-block');
async function check(){
 if(new URL(page.url()).origin!==origin||/captcha|verify you|robot check|access denied|continue shopping|security check/i.test(await page.title()+' '+(await page.locator('body').innerText()).trim().slice(0,240)))throw Error('verification');
}
try{
 for(const {variant} of targets){
 const url=leads[variant].Amazon[0];
 if(!url||!/^https:\/\/www\.amazon\.com\/dp\/[A-Z0-9]{10}$/.test(url)||policy.isDisallowed(url,'BrewChoicePricePilot'))throw Error('URL disallowed');
 await wait();const row={variant,platform:'Amazon',kind:'detail',zip,url,sent:true,at:new Date().toISOString()};log.push(row);
 try{
 const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:38000});
 if(response.status()===404){row.error='HTTP 404';continue}
 if(!response.ok())throw Error('HTTP '+response.status());
 await check();
 if(log.length===1&&!(await area()).includes(zip)){
   await page.locator('#nav-global-location-popover-link').click();
   await page.locator('#GLUXZipUpdateInput').fill(zip);
   await page.locator('#GLUXZipUpdate input[type=submit], #GLUXZipUpdate input.a-button-input').first().click();
   await page.waitForTimeout(2300);
   for(const selector of ['#GLUXConfirmClose','#GLUXConfirmClose-announce','[name="glowDoneButton"]','[data-action="GLUXConfirmAction"]']){
    const el=page.locator(selector).first();if(await el.isVisible()){await el.click();break}
   }
   await page.waitForTimeout(4000);await check();
 }
 row.region=await area();if(!row.region.includes(zip))throw Error('US destination not confirmed');
 await page.waitForTimeout(950);
 row.condition=await page.locator('#desktop_buybox input[name*="condition" i]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.value).filter(v=>/^(?:new|used|renewed|refurbished)$/i.test(v)))]);
 row.file='Amazon-'+log.length+'.gz';row.at=new Date().toISOString();
 const html=await page.evaluate(()=>{const el=document.body.cloneNode(true);el.querySelectorAll('script,style,iframe,form input:not(#ASIN)').forEach(n=>n.remove());return el.innerHTML});
 fs.writeFileSync(new URL(row.file,dir),gzipSync(html));
 console.log(variant,row.region,await text('#desktop_buybox .a-price .a-offscreen'));
 if(multi){
   const show=page.locator('#dynamic-aod-ingress-box #aod-ingress-link[role="button"]').first();
   row.panel='not shown';
   if(await show.isVisible()){
     await wait();
     await show.click({timeout:6000});
     await page.locator('#aod-offer').first().waitFor({state:'visible',timeout:12000}).catch(()=>{});
     await check();
     if(new URL(page.url()).pathname!==new URL(url).pathname)throw Error('Product changed');
     if(!((await area())||'').includes(zip))throw Error('Region changed');
     await page.waitForTimeout(800);
     const cards=page.locator('#aod-offer:visible');
     const more=page.locator('#aod-offer-list').getByRole('button',{name:/^See (?:all |\d+ (?:more )?)options? on Amazon$/i}).first();
     if(await more.isVisible()){
       await more.click({timeout:4000});
       await page.waitForTimeout(1550);
       await check();
       row.expanded=true;
     }
     for(let i=0;i<5&&await cards.count();i++){
       const before=await cards.count();
       await cards.last().scrollIntoViewIfNeeded({timeout:3000});
       await page.waitForTimeout(1400);
       if(await cards.count()===before)break;
     }
     if(new URL(page.url()).pathname!==new URL(url).pathname||!(await area()).includes(zip))throw Error('Product or region changed');
     await check();
     const offers=await page.locator('#aod-offer:visible').evaluateAll(nodes=>nodes.map(n=>{
       const text=n.innerText.replace(/\s+/g,' ').trim();
       const el=n.cloneNode(true);
       el.querySelectorAll('script,style,form,input,iframe').forEach(x=>x.remove());
       for(const a of el.querySelectorAll('*')){
          for(const attr of [...a.attributes])if(!['id','class','href'].includes(attr.name))a.removeAttribute(attr.name);
          if(a.hasAttribute('href')){
            const seller=new URL(a.href,location.href).searchParams.get('seller');
            if(seller)a.setAttribute('data-seller-id',seller);
            a.removeAttribute('href');
          }
       }
       return {text,html:el.innerHTML};
     }));
     row.panel=offers.length?'read':'empty';
     row.count=offers.length;
     row.panelAt=new Date().toISOString();
     if(offers.length){
       row.panelFile='panel-'+log.length+'.gz';
       fs.writeFileSync(new URL(row.panelFile,dir),gzipSync(JSON.stringify(offers)));
     }
     console.log('panel',row.panel,row.count);
   }
 }
 if(process.argv.includes('--sample'))break;
 }catch(e){row.error=e.message.split('\n')[0].slice(0,105);console.log(row.error,await area(),await page.title());break}
 finally{save()}
 }
}finally{await browser.close()}
