import {departments,retailPages} from './departments.mjs';
import {isRetail} from '../../src/retail.mjs';
import {models} from './listings.mjs';
import {searchSeeds} from './search-seeds.mjs';
import {modelLink,sampleModels} from './new-models.mjs';
import {openHost} from './read.mjs';
import {extract} from './extract.mjs';

// Only store origins, no product paths. An outbound request must stay on the registered origin.
export const merchants={
 'southernseason.com':'Southern Season','cookswarehouse.com':"Cook's Warehouse",
 'factoryhardwarestore.com':'Factory Hardware Store','www.zoro.com':'Zoro','www.staples.com':'Staples',
 'gillespie.coffee':'Gillespie Coffee','barsonist.com':'Barsonist',
 'commonhousefly.com':'Common Housefly','davecca.com':'Da Vecca',
 'cookcave.com':'CookCave','houseofkeacher.com':'House of Keacher',
 'dealorakitchen.com':'Dealora Kitchen','jumboindustrial.com':'Jumbo Industrial','verdi.com':'Verdi',
 'supplyhomemart.mybigcommerce.com':'Supply Home Mart','lowestcostmattress.com':'Lowest Cost Mattress Warehouse',
 'ironhousecoffeesupply.com':'Iron House Coffee Supply','fromwhere.com':'FromWhere',
 'www.lewisdrug.com':'Lewis Drug','mozeve.com':'Mozeve','www.restockit.com':'ReStockIt',
 'www.officecrave.com':'Office Crave','www.zoolie.com':'Zoolie',
 'pleasanthillgrain.com':'Pleasant Hill Grain','iveylumber.com':'Ivey Lumber',
 'home-and-kitchent.mybigcommerce.com':'Home and Kitchen',
 'coffeebros.com':'Coffee Bros.', 'espressooutlet.com':'Espresso Outlet',
 'freeformcoffee.com':'FreeForm Coffee','shopkitchenclique.com':'Kitchen Clique',
 'savorista.com':'Savorista','moabrew.com':'MoaBrew','nationalhardwaregroup.com':'National Hardware Group',
 'prima-coffee.com':'Prima Coffee',
 'www.premiumhomesource.com':'Premium Home Source','www.flumers.com':'Flumers',
 'luxbrewcoffee.com':'Lux Brew Coffee','cdagourmet.com':'CDA Gourmet',
 'megamartcenter.com':'Mega Mart Center','mykitchenproducts.com':'My Kitchen Products',
 'goodsstores.com':'Goods Store','swiftsly.com':'Swiftsly','homesmartcamera.com':'Home Smart Camera',
 'www.scheels.com':'Scheels','www.dkhardware.com':'DK Hardware',
 'www.jamaicabeachhardware.com':'Jamaica Beach Hardware','www.guyslumber.com':'Guys Lumber',
 'store.homehardwarefl.com':'Home Hardware FL','www.rcwilley.com':'RC Willey',

 'clivecoffee.com':'Clive Coffee','www.chriscoffee.com':'Chris Coffee',
 'www.artizancoffee.com':'Artizan Coffee','www.espressocoffeeshop.com':'Espresso Coffee Shop',
 'www.espressozone.com':'Espresso Zone','www.espressoplanet.com':'Espresso Planet',
 'www.voltagerestaurantsupply.com':'Voltage Coffee Supply',
 'www.coffeebeancorral.com':'Coffee Bean Corral',
 'www.jlhufford.com':'JL Hufford','www.kitchen-universe.com':'Kitchen Universe',

 'www.espressomachineexperts.com':'Espresso Machine Experts',

 'www.lacolombe.com':'La Colombe','www.stumptowncoffee.com':'Stumptown Coffee',
 'counterculturecoffee.com':'Counter Culture Coffee','www.drinktrade.com':'Trade Coffee',
 'onyxcoffeelab.com':'Onyx Coffee Lab',
 'www.vervecoffee.com':'Verve Coffee',
 'www.intelligentsia.com':'Intelligentsia',
 'www.sfcoffee.com':'San Francisco Bay Coffee','www.sweetmarias.com':'Sweet Maria’s',
 'www.coffeeprojectnyshop.com':'Coffee Project NY',
 'www.coffeewholesaleusa.com':'Coffee Wholesale USA',
 'www.kitchenkaboodle.com':'Kitchen Kaboodle',
 'www.kitchenalamode.com':'Kitchen a la Mode','www.cooksofcrocushill.com':'Cooks of Crocus Hill',
 'www.kitchenandcompany.com':'Kitchen & Company','www.chefsarsenal.com':'Chefs Arsenal',
 'www.kitchenstore.com':'Kitchen Store',
};
// Retain evidence for previously scanned referral pages without scheduling more sweeps.
const referrals=new Set(['cookcave.com','lowestcostmattress.com','ironhousecoffeesupply.com','fromwhere.com','luxbrewcoffee.com']);
export const hosts=Object.keys(merchants).filter(host=>!referrals.has(host)&&isRetail('https://'+host));
const names={
 'breville-oracle-jet':/oraclejet|bes985bss|021614812995/,
 'breville-grind-control':/grindcontrol|bdc650bss|021614054982/,
 'breville-bambino':/bambino(?!plus|pro)/,
 'breville-bambino-plus':/bambinoplus|bes500/,
 'breville-barista-express':/baristaexpress(?!impress)|bes870/,
 'delonghi-eletta-explore':/elettaexplore|ecam45086/,
 'keurig-k-slim':/(?:keurig.*kslim|kslim.*(?:coffee|brewer|kcup)|611247385777)/,
 'keurig-k-elite':/(?:keurig.*kelite|kelite.*(?:coffee|brewer|kcup)|611247369449)/,
 'ninja-cfp101':/cfp101|622356603898|ninjadualbrew|ninja12cupsblacksilvercoldbrewhotcoffeemaker/,
 'fellow-aiden':/aiden(?:precision|coffee|brewer)|fellowaiden/,
 'oxo-brew-8-cup':/oxo.*8cup|8cup.*oxo|719812093796/,
 'cuisinart-dcc-3200nas':/dcc3200|cuisinart.*14cup|14cup.*programmable.*coffee|086279244376/,
 'ninja-ce251':/ninja12cupsblackcoffeemaker|ninja.*ce251|622356559225/,
 'ninja-pb051':/ninja24ozblacksingleservecoffeemaker|ninja.*pb051(?![a-z0-9])|622356602020/,
 'breville-barista-touch':/baristatouch(?!impress)|bes880/,
 'breville-barista-pro':/baristapro(?!scale)|bes878/,
 'breville-barista-express-impress':/baristaexpressimpress|bes876/,
 'breville-barista-touch-impress':/baristatouchimpress|bes881/,
 'cuisinart-dgb-400nas':/dgb400nas|cuisinart.*grindandbrew12cup|cuisinart12cupsblackgrindandbrewcoffeemaker|086279244505/,
 'breville-luxe-brewer-glass':/luxe.*brew.*glass|bdc415bss|021614814654/,
 'breville-luxe-brewer-thermal':/luxe.*brew.*therm|bdc465bss|021614814579/,
 'chemex-classic-6':/chemex.*(?:6|six)cup|028068001012/,
 'aeropress-original':/aeropress.*original|085276000824/,
 'oxo-compact-cold-brew':/oxo(?:brew)?compactcoldbrew|oxo.*coldbrewcompact|719812685311/
};
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
export function identify(url,targets=models){
 const u=new URL(url);
 let path;
 try{path=decodeURIComponent(u.pathname).replace(/-to-carafe-/ig,'-').replace(/(oxo-brew-8-cup-coffee-maker-sca-certified)-thermal-carafe$/i,'$1')}catch{return []}
 if(/\/(blogs?|articles|news|collections\/[^/]+$|pages|reviews?|search|manuals?|support|events)\//i.test(path)||
 /(?:^|[-/])(?:used|renewed|refurbished|open-box|parts?|spare|filters?|bundle|carafe|replacement|manual|comparison|repair|accessories|cover|descaler|gasket|vs)(?:[-/.]|$)/i.test(path))return [];
 const key=norm(path);
 if(/pb051[a-z0-9]/i.test(path)||key.includes("baristaprocoffeescale"))return [];
 if(/frenchpress|foodprocessor|coffeegrinder|replacement|coffeemakerdial|waterfilter|portafilter|cleaningkit|bambinoplusaccessory|cbc8500|dualbrewxl/.test(key))return [];
 return targets.filter(m=>key.includes(norm(m.variant))||names[m.productId]?.test(key));
}
function urls(xml,origin,index){
 const kind=index?'sitemap':'url';
 const matches=xml.matchAll(new RegExp('<'+kind+'(?:\\s[^>]*)?>\\s*<loc>\\s*([^<]+?)\\s*</loc>','gi'));
 const found=[];
 for(const [,raw] of matches){
  try{
   const u=new URL(raw.replaceAll('&amp;','&'));
   if(u.origin===origin&&!u.username&&!u.password&&u.href.length<750&&!u.hash)found.push(u.href);
  }catch{}
 }
 return found;
}
export function allowed(item){
 if(!item||!URL.canParse(item.url))return false;
 const u=new URL(item.url);
 return hosts.includes(u.hostname)&&u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&Object.hasOwn(merchants,u.hostname)&&
   merchants[u.hostname]===item.store&&identify(item.url).some(m=>m.productId===item.productId&&m.variant===item.variant);
}
export function select(host,links,targets=models){
 const found=new Map();
 const priority=new Map(targets.map((m,i)=>[m.productId,i]));
 for(const link of links){
  if(!URL.canParse(link))continue;
  const u=new URL(link);
  if(u.href.length>750||u.hash||u.hostname!==host||u.protocol!=='https:'||u.username||u.password||u.port)continue;
  if(u.pathname.startsWith('/products/'))u.searchParams.set('country','US');
  for(const m of identify(u.href,targets)){
   const item={...m,url:u.href,store:merchants[host]};
   const key=m.productId;
   const rank=(norm(u.pathname).includes(norm(m.variant))?1000:0)+
     (m.variant.includes('BSS')&&/brushed-stainless-steel/.test(u.pathname)?200:0)-u.pathname.length;
   if(!found.has(key)||found.get(key).rank<rank)found.set(key,{item,rank});
  }
 }
 return [...found.values()].map(v=>v.item).sort((a,b)=>priority.get(a.productId)-priority.get(b.productId)).slice(0,12);
}
// Rotate through large product indexes without increasing the per-store request cap.
export function productMaps(children,week){
 const sorted=[...children].sort((a,b)=>Number(/product/i.test(b))-Number(/product/i.test(a)));
 const products=sorted.filter(link=>/sitemap[_-]products?[_\d.-]/i.test(new URL(link).pathname));
 const pool=products.length>=3?products:sorted;
 if(pool.length<=3)return pool;
 const start=(week*3)%pool.length;
 return Array.from({length:3},(_,i)=>pool[(start+i)%pool.length]);
}
export async function discover(host,targets=models,open=openHost,hints=[],full=targets.length===models.length){
 if(!hosts.includes(host))throw Error('Unregistered origin');
 const origin='https://'+host;
 const client=await open(origin);
 const catalog=departments[host];
 const maps=catalog?catalog.map(path=>origin+path):client.maps.filter(x=>URL.canParse(x)&&new URL(x).origin===origin&&/sitemap.*\.xml(?:\?|$)/i.test(x));
 if(!maps.length)maps.push(origin+'/sitemap.xml');
 const log={host,store:merchants[host],modelLinks:[],pages:0,errors:[],rows:[],checkedAt:new Date().toISOString()};
 const candidates=new Set(),seen=new Set();
 while(maps.length&&seen.size<4){
  const url=maps.shift();
  if(seen.has(url))continue;
  seen.add(url);
  const r=await client.read(url);
  if(r.error){log.errors.push(r.error);if(/403|412|429|401/.test(r.error))break;continue}
  if(!catalog&&/<sitemapindex[\s>]/i.test(r.body)){
   const children=urls(r.body,origin,true).filter(x=>!/blog|page[s_.]|category|collection|image|video|article|news|post[-_]/i.test(x));
   maps.unshift(...productMaps(children,Math.floor(Date.parse(log.checkedAt)/604800000)));
  }else{
   const pages=catalog?retailPages(r.body,origin):urls(r.body,origin,false);
   log.pages+=pages.length;
   if(!pages.length)log.errors.push('No readable product URLs');
   for(const page of pages){
    if(identify(page,targets).length)candidates.add(page);
    else if(log.modelLinks.length<150&&modelLink(page))log.modelLinks.push(page);
   }
  }
 }
 const indexed=targets.length?select(host,candidates,targets):[];
 const supplemental=select(host,[...searchSeeds,...hints],targets).filter(x=>!indexed.some(y=>x.productId===y.productId));
 for(const item of [...indexed,...supplemental]){
  const r=await client.read(item.url);
  let result;
  try{result=extract(item,r)}catch{result={status:'review',reason:'malformed product data'}}
  log.rows.push({...item,page:item.url,directory:catalog&&indexed.includes(item)?'category':undefined,source:indexed.includes(item)?'sitemap':'search',checkedAt:r.checkedAt||new Date().toISOString(),...result});
  if(/401|403|412|429/.test(r.error||""))break;
 }
 if(full)log.candidates=await sampleModels(log,client);
 return log;
}
