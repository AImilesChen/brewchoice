import {modelPhotos} from './model-photos.mjs';
import {isRetail} from './retail.mjs';
import {applyModelReview} from './model-reviews.mjs';
import approvedQuotes from './approved-quotes.mjs';
const checkedAt = '2026-12-03';
const breville = model => 'https://www.breville.com/en-us/product/'+model.toLowerCase();
const moccamaster = model => 'https://us.moccamaster.com/products/'+model;
const fellow = model => 'https://fellowproducts.com/products/'+model;
const oxo = model => 'https://www.oxo.com/'+model+'.html';
const cuisinart = (page, model) => `https://www.cuisinart.com/${page}/${model}.html`;
const ninja = (page, model) => `https://www.sharkninja.com/${page}/${model}.html`;
const ninjaDrip = 'https://www.sharkninja.com/kitchen/beverage-machines/coffee-makers/drip-coffee-makers';
const ninjaPods = 'https://www.sharkninja.com/kitchen/beverage-machines/coffee-makers/pods-grounds';
const delonghiMagnifica = 'https://www.delonghi.com/en-us/c/coffee-e-espresso/coffee-machines/automatic-espresso-machines/magnifica';
const harioMizudashi = 'https://www.hario-usa.com/products/mizudashi-cold-brew-coffee-pot';
const reviewedRetailerListings = {
 'oxo-brew-8-cup': {merchantId:'target-us', store:'Target', url:'https://www.target.com/p/-/A-80188204', checkedAt:'2026-12-05'},
 'breville-bambino-plus': {merchantId:'best-buy-us', store:'Best Buy', url:'https://www.bestbuy.com/product/sku/6302559', checkedAt:'2026-12-05'},
 'breville-barista-express': {merchantId:'target-us', store:'Target', url:'https://www.target.com/p/-/A-88306830', checkedAt:'2026-12-05'},
 'breville-barista-touch-impress': {merchantId:'abt-us', store:'Abt', url:'https://www.abt.com/Breville-Espresso-Machine-the-Barista-Touch-Impress-in-Stainless-Steel-BES881BSS/p/206039.html', checkedAt:'2026-12-05'},
 'keurig-k-slim': {merchantId:'walmart-us', store:'Walmart', url:'https://www.walmart.com/ip/371060295', checkedAt:'2026-12-05'},
 'keurig-k-elite': {merchantId:'target-us', store:'Target', url:'https://www.target.com/p/-/A-53205904', checkedAt:'2026-12-05'},
 'moccamaster-cup-one': {merchantId:'crate-barrel-us', store:'Crate & Barrel', url:'https://www.crateandbarrel.com/moccamaster-cup-one-single-serve-polished-silver-coffee-maker/s272863', checkedAt:'2026-12-05'},
 'ninja-pb051gn2': {merchantId:'sharkninja-us', store:'Ninja', url:ninja('ninja-single-serve-coffee-maker-in-golden-pine','PB051GN2'), checkedAt:'2026-12-05'},
 'fellow-aiden': {merchantId:'fellow-us', store:'Fellow', url:fellow('aiden-precision-coffee-maker'), checkedAt:'2026-12-06'},
 'cuisinart-dcc-3200nas': {merchantId:'cuisinart-us', store:'Cuisinart', url:cuisinart('14-cup-programmable-coffee-maker','DCC-3200NAS'), checkedAt:'2026-12-06'},
 'cuisinart-dcc-3400nas': {merchantId:'cuisinart-us', store:'Cuisinart', url:cuisinart('programmable-thermal-coffee-maker-12-cup','DCC-3400NAS'), checkedAt:'2026-12-06'},
 'moccamaster-cdt-grand': {merchantId:'moccamaster-us', store:'Moccamaster', url:'https://us.moccamaster.com/collections/cafe-office-brewers/products/cdt', checkedAt:'2026-12-06'},
};

export const categories = [
 ['Drip coffee makers','Compare carafe capacity, filter type and the smallest batch each brewer can make.','drip','Drip'],
 ['Espresso machines','Compare built-in grinders, automatic milk features and the work each machine leaves to you.','espresso','Espresso'],
 ['Single-serve coffee makers','Compare serving sizes and check which machines take pods, ground coffee or both.','single','Single serve'],
 ['Super-automatic coffee machines','Compare automated brewing and milk features.','','Super-automatic'],
 ['Cold brew makers','Find a brewer for your batch size.','','Cold brew'],
 ['Pour-over brewers','Explore a more hands-on routine.','','Pour-over'],
 ['French presses','Compare capacity, materials and cleanup.','','French press'],
];
export const dripGuidePath = '/best/drip-coffee-makers/';
export const espressoGuidePath = '/best/espresso-machines/';
export const singleServeGuidePath = '/best/single-serve-coffee-makers/';
export const compactKitchenPath = '/best/small-kitchens/';
export const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const brandSummaries = [
 ['Breville','Compare compact Bambino espresso machines and Barista models with built-in grinders.'],
 ['De’Longhi','Compare Magnifica bean-to-cup models by drink options and milk system.'],
 ['OXO','Compare drip and cold brew options for different serving sizes.'],
 ['Ninja','Compare drip and DualBrew models that can make a pot, a pod serving or both.'],
];
const brewed=['Brewed coffee'];
const espresso=['Espresso','Milk-based espresso drinks'];
const cold=['Cold brew'];
const auto='Mostly automatic', hands='Hands-on control', steps='Some hands-on steps';
const built='Built-in grinder', separate='Separate grinder', manual='Steam wand', milkAuto='Automatic milk preparation';
function record(brand, name, id, type, source, detail, tradeoff, specs){
 return Object.freeze(applyModelReview({id,brand,name:brand+' '+name,type,source,checkedAt,retailerSource:reviewedRetailerListings[id],detail,tradeoff,region:'US market listing',drinks:brewed, workflow:auto, grind:'Ground coffee', milk:'No milk system', batch:false, simpleCare:null, ...specs}));
}
export const allMachineSpecs = [
 record('OXO','Brew 8-Cup','oxo-brew-8-cup','Drip',oxo('8-cup-coffee-maker'),'Brew a mug or a thermal carafe from the same drip machine.','Use the basket that matches the amount you want to brew.',{scheduledStart:false,model:'8718800',carafe:'Thermal',capacity:'Up to 8 manufacturer cups',width:7,depth:10.5,height:13.5,batch:true,single:true,simpleCare:true,care:'Cleaning mode; check the instruction manual for descaling.'}),
// Bambino Plus stainless model dimensions: Target listing A-89311859.
 record('Breville','Bambino Plus','breville-bambino-plus','Espresso',breville('BES500'),'A compact portafilter machine with hands-free milk texturing.','Budget for a separate grinder if you use whole beans.',{tamping:'Hand tamping',width:7.6,depth:12.5,height:12.2,model:'BES500',drinks:espresso, workflow:steps,grind:separate,milk:milkAuto,capacity:'Single or double shot; 64 fl oz tank',single:true,double:true,voltage:'110–120 V',care:'Clean the portafilter and steam wand as directed.'}),
 record('AeroPress','Original','aeropress-original','Single serve','https://aeropress.com/products/aeropress-coffee-maker','Steep ground coffee and press it through a filter into a sturdy mug.','Heat water separately. This manual press makes one serving at a time.',{model:'Original',capacity:'Up to 10 fl oz',single:true,workflow:hands,voltage:'No power required',care:'Eject the puck and rinse the press.',singleBrew:{groundsSizes:[10],fillEachTime:true,paperFilter:true,manual:true},checkedAt:'2026-12-26'}),
 record('Chemex','Six Cup Classic','chemex-classic-6','Pour-over','https://chemexcoffeemaker.com/collections/coffeemakers/products/six-cup-classic-chemex','Pour water by hand through a paper filter into the glass carafe.','Each rated cup is 5 fl oz. Allow for the cost of filters and a kettle.',{model:'CM-6A',capacity:'30 fl oz',batch:true,workflow:hands,carafe:'Glass',voltage:'No power required',checkedAt:'2026-12-26'}),
 record('Keurig','K-Slim','keurig-k-slim','Single serve','https://www.keurig.com/Coffee-Makers/K-Slim%E2%84%A2-Single-Serve-Coffee-Maker/p/K-Slim-Single-Serve-Coffee-Maker','A slim capsule brewer with three serving sizes and a removable tank.','Each brew is one serving; check capsule costs for your routine.',{model:'K-Slim',grind:'K-Cup pods',capacity:'8, 10 or 12 fl oz per serving',width:4.76,depth:15.2,height:12.14,openHeight:17.28,single:true,simpleCare:true,care:'Remove the used pod.',
  singleBrew:{podSizes:[8,10,12],reusableFilter:true,tankOz:46,mugClearance:'Up to 7 in with drip tray removed'}}),
// Fellow's US product page and BR01AAUS manual publish different body dimensions.
 record('Fellow','Aiden Precision Coffee Maker','fellow-aiden','Drip',fellow('aiden-precision-coffee-maker'),'An automatic drip machine with brew profiles and a thermal carafe.','Requires ground coffee and the appropriate basket and filters.',{scheduledStart:true,model:'Aiden',carafe:'Thermal',capacity:'1.5 L; up to 10 manufacturer cups',width:8.94,depth:8.94,height:12,alternateFootprint:{width:9.02,depth:9.33},voltage:'110–120 V',batch:true,single:true,care:'Removable water tank and filter basket.'}),
 record('Moccamaster','KBGV Select','moccamaster-kbgv-select','Drip',moccamaster('kbgv'),'A glass-carafe drip brewer with a half- or full-pot selector.','Choose a separate grinder and allow space for the carafe.',{carafe:'Glass',warmingPlate:true,smallBatch:'Half carafe',scheduledStart:false,model:'KBGV Select',capacity:'1.25 L glass carafe',width:12.75,depth:6.5,height:14,voltage:'120 V',batch:true,simpleCare:true}),
 record('Moccamaster','KBT','moccamaster-kbt','Drip',moccamaster('kbt'),'A drip brewer with a thermal carafe and a manually controlled brew basket.','The basket flow control adds a manual step.',{smallBatch:'Half carafe',scheduledStart:false,model:'KBT',carafe:'Thermal',capacity:'1.25 L thermal carafe',width:11.5,depth:6.75,height:15.25,voltage:'120 V',batch:true,workflow:steps}),
 record('Moccamaster','Cup-One','moccamaster-cup-one','Single serve',moccamaster('cup-one'),'A filter brewer that makes one cup from ground coffee.','Brew another cycle if you need more than a single cup.',{model:'Cup-One',capacity:'One 10 fl oz cup',width:10.25,depth:6.5,height:11.75,voltage:'120 V',single:true,simpleCare:true,care:'Discard the paper filter and rinse the brew basket.',
  singleBrew:{groundsSizes:[10],fillEachTime:true,paperFilter:true}}),
 record('OXO','Brew 9-Cup','oxo-brew-9-cup','Drip',oxo('shop/coffee-beverage/coffee-tea/coffee-makers-grinders/barista-brain-9-cup-coffee-maker'),'Set the cup count for a carafe batch of drip coffee.','The two-cup minimum may not suit very small servings.',{smallBatch:'2-cup minimum',model:'Brew 9-Cup',capacity:'2–9 manufacturer cups',batch:true,voltage:'120 V, 60 Hz'}),
 record('Breville','Bambino','breville-bambino','Espresso',breville('BES450'),'A portafilter machine for espresso and manual milk steaming.','Grinding and milk steaming are separate steps.',{tamping:'Hand tamping',model:'BES450',drinks:espresso,workflow:hands,grind:separate,milk:manual,capacity:'Single or double shot',single:true,double:true,care:'Follow the manual for steam wand and portafilter care.'}),
 record('Breville','Barista Express','breville-barista-express','Espresso',breville('BES870'),'A portafilter machine with an integrated grinder and manual milk texturing.','Dialing in, tamping and milk steaming remain hands-on.',{tamping:'Hand tamping',width:12.5,depth:13.8,height:15.9,model:'BES870XL',drinks:espresso,workflow:hands,grind:built,milk:manual,capacity:'Single or double shot; 67 fl oz tank',single:true,double:true,voltage:'110–120 V'}),
 record('Breville','Barista Pro','breville-barista-pro','Espresso',breville('BES878'),'An integrated grinder and display guide a manual espresso workflow.','You still handle puck preparation and milk steaming.',{tamping:'Hand tamping',model:'BES878',drinks:espresso,workflow:hands,grind:built,milk:manual,capacity:'Single or double shot',single:true,double:true}),
 record('Breville','Barista Touch','breville-barista-touch','Espresso',breville('BES880'),'A touchscreen portafilter machine with integrated grinding and automatic milk texturing.','You still move the portafilter and prepare the coffee puck.',{tamping:'Hand tamping',model:'BES880',drinks:espresso,workflow:steps,grind:built,milk:milkAuto,capacity:'Single or double shot',single:true,double:true}),
 record('Keurig','K-Elite','keurig-k-elite','Single serve','https://www.keurig.com/Single-Serve-Coffee-Makers/K-Elite%C2%AE-Single-Serve-Coffee-Maker/p/K-Elite-Single-Serve-Coffee-Maker','A capsule brewer with five serving sizes and a 75 fl oz reservoir.','The iced setting brews over ice and does not make steeped cold brew.',{model:'K-Elite',grind:'K-Cup pods',capacity:'4, 6, 8, 10 or 12 fl oz per serving',width:9.9,depth:12.7,height:13.1,single:true,simpleCare:true,care:'Remove the used pod.',
  singleBrew:{podSizes:[4,6,8,10,12],reusableFilter:true,tankOz:75,mugClearance:'Up to 7.2 in'}}),
 record('De’Longhi','Magnifica Start','delonghi-magnifica-start','Super-automatic','https://www.delonghi.com/en-us/p/magnifica-start-magnifica-start-espresso-machine--black/ECAM22022B.html','Grinds beans and brews espresso, coffee or an Americano at the touch of a control.','This version uses a manual milk frother.',{model:'ECAM22022B',drinks:[...espresso,'Brewed coffee'],grind:built,milk:manual,capacity:'60.87 fl oz water tank',single:true,voltage:'120 V'}),
 record('De’Longhi','Eletta Explore','delonghi-eletta-explore','Super-automatic','https://www.delonghi.com/en-us/e/eletta-explore-espresso-machine','An automatic bean-to-cup machine with hot and cold milk systems and a cold brew program.','Check which drink programs and carafes come with the exact regional model.',{model:'Eletta Explore Cold Brew model',drinks:[...espresso,...cold],grind:built,milk:milkAuto,single:true}),
 record('OXO','Brew Compact Cold Brew','oxo-compact-cold-brew','Cold brew',oxo('shop/coffee-beverage/coffee-tea/coffee-makers-grinders/compact-cold-brew'),'A nested brewer for making cold brew concentrate.','It produces concentrate and needs separate steeping and draining time.',{model:'11237500',drinks:cold,capacity:'24 fl oz brew container',workflow:hands,batch:true,voltage:'No power required',care:'Reusable mesh filter; follow the brewer manual.'}),
 record('Yama','Glass 2-Cup French Press','yama-glass-2-cup','French press','https://www.espressoparts.com/products/yama-glass-2-cup-coffee-tea-french-press-8oz','An 8 oz glass press for a small serving of coffee or tea.','Allow for liquid left in the grounds before choosing a mug.',{model:'YAM0292C',capacity:'8 fl oz',carafe:'Borosilicate glass',single:true,workflow:hands,voltage:'No power required',checkedAt:'2026-12-27'}),
 record('Yama','Glass 6-Cup French Press','yama-glass-6-cup','French press','https://www.espressoparts.com/products/yama-glass-6-cup-coffee-tea-french-press-25oz','A glass immersion brewer for sharing a batch of coffee or loose-leaf tea.','Check the 25 oz retail specification before planning a full pot.',{model:'YAM0296C',capacity:'25 fl oz (US listings)',carafe:'Borosilicate glass',batch:true,workflow:hands,voltage:'No power required',checkedAt:'2026-12-27'}),
 record('Fellow','Clara French Press','fellow-clara-french-press','French press',fellow('clara-french-press'),'A manual press with an insulated body and fill lines.','Needs a kettle and manual brewing and cleanup.',{model:'1212MBLA48',carafe:'Insulated stainless steel',capacity:'24 fl oz',width:4.53,depth:6.69,height:7.87,batch:true,workflow:hands,voltage:'No power required'}),
 record('Bodum','Chambord 34 oz','bodum-chambord-34','French press','https://www.bodum.com/us/en/1928-16us4-chambord','A glass French press with a metal frame and reusable filter.','The glass beaker can break and the brew is manual.',{model:'1928-16US4',capacity:'34 fl oz',width:6.69,depth:4.21,height:9.65,batch:true,workflow:hands,voltage:'No power required'}),
 record('OXO','8-Cup French Press','oxo-8-cup-french-press','French press',oxo('8-cup-french-press-with-grounds-lifter'),'A manual press with an insert that lifts spent grounds out of the carafe.','Plan separate water heating and follow the care instructions.',{model:'11294500',capacity:'32 fl oz',batch:true,workflow:hands,voltage:'No power required'}),
 record('Bodum','Pour Over 34 oz','bodum-pour-over-34','Pour-over','https://www.bodum.com/us/en/11571-109us-pour-over','A glass pour-over brewer with a reusable metal filter.','Requires a kettle and hands-on pouring.',{model:'11571-109US',capacity:'34 fl oz',width:6.42,depth:5.51,height:7.95,batch:true,workflow:hands,voltage:'No power required'}),
 record('Hario','V60 Ceramic 02','hario-v60-ceramic-02','Pour-over','https://www.hario-usa.com/products/v60-coffee-dripper-02-ceramic','A ceramic cone for controlling the pouring rate by hand.','Allow for a compatible filter, kettle and serving vessel.',{model:'VDC-02 series',capacity:'1–4 manufacturer cups',width:5.51,depth:4.72,height:4.02,single:true,workflow:hands,voltage:'No power required'}),
 record('Hario','V60 Plastic 02','hario-v60-plastic-02','Pour-over','https://www.hario-usa.com/products/v60-plastic-coffee-dripper-02','A plastic V60 cone for manual filter coffee.','You need a compatible filter and a separate vessel.',{model:'V60 Plastic 02',capacity:'1–4 manufacturer cups',width:5.39,depth:4.57,height:4.02,single:true,workflow:hands,voltage:'No power required'}),
 record('Hario','V60 Metal 02','hario-v60-metal-02','Pour-over','https://www.hario-usa.com/products/v60-metal-coffee-dripper-02','A metal V60 for manual pour-over brewing.','You control the water amount, pouring and timing.',{model:'V60 Metal 02',capacity:'02 size',width:5.71,depth:4.72,height:3.54,single:true,workflow:hands,voltage:'No power required'}),
 record('Cuisinart','14-Cup Programmable','cuisinart-dcc-3200nas','Drip',cuisinart('14-cup-programmable-coffee-maker','DCC-3200NAS'),'Brew a large pot on a schedule with a glass carafe.','The glass carafe uses a warming plate.',{smallBatch:'1–4 cup setting',scheduledStart:'Up to 24 hours ahead',model:'DCC-3200NAS',capacity:'14 manufacturer cups',width:9,depth:7.75,height:14,batch:true,carafe:'Glass'}),
 record('Cuisinart','12-Cup Programmable Thermal','cuisinart-dcc-3400nas','Drip',cuisinart('programmable-thermal-coffee-maker-12-cup','DCC-3400NAS'),'Set a brew time and strength, then serve from an insulated carafe.','Plan for a separate grinder if you use whole beans.',{smallBatch:'1–4 cup setting',scheduledStart:'Up to 24 hours ahead',model:'DCC-3400NAS',capacity:'12 manufacturer cups',width:7.75,depth:9,height:14.25,batch:true,carafe:'Thermal'}),
 record('Hamilton Beach','FrontFill 5-Cup','hamilton-beach-frontfill-5-cup','Drip','https://hamiltonbeach.com/5-cup-compact-coffee-maker-with-programmable-clock-and-glass-carafe-46111','A compact drip coffee maker with front access for water and coffee, plus a programmable start.','Its small glass carafe suits short batches. Check the capacity if you often brew for several people.',{scheduledStart:true,model:'46111',capacity:'Up to 5 manufacturer cups',batch:true,carafe:'Glass',checkedAt:'2026-12-04'}),
 record('Cuisinart','Automatic Grind & Brew 12-Cup','cuisinart-dgb-400nas','Drip',cuisinart('automatic-grind-brew-12-cup-coffee-maker','DGB-400NAS'),'The integrated blade grinder handles whole beans, with an option to use preground coffee.','The grinder adds parts to clean between uses.',{model:'DGB-400NAS',capacity:'12 manufacturer cups',width:9.98,depth:8.13,height:15.5,batch:true,grind:built,carafe:'Glass'}),
 record('Breville','Luxe Brewer Glass','breville-luxe-brewer-glass','Drip',breville('BDC415'),'Brew with a choice of filter baskets and serve from a glass carafe.','Check clearance for the carafe and filter basket.',{scheduledStart:'Up to 24 hours ahead',single:true,model:'BDC415',drinks:[...brewed,...cold],batch:true,carafe:'Glass'}),
 record('Breville','Luxe Brewer Thermal','breville-luxe-brewer-thermal','Drip',breville('BDC465'),'An insulated-carafe brewer with adjustable settings and a cold brew program.','Match the filter basket to the quantity you brew.',{scheduledStart:'Up to 24 hours ahead',single:true,model:'BDC465',drinks:[...brewed,...cold],capacity:'60 fl oz water tank',batch:true,voltage:'120 V',carafe:'Thermal'}),
 record('Breville','Grind Control','breville-grind-control','Drip',breville('BDC650'),'An automatic drip brewer with an integrated grinder and options for a cup or carafe.','The grinder and brew basket add routine cleanup.',{model:'BDC650',batch:true,single:true,grind:built,carafe:'Thermal'}),
 record('Breville','Barista Express Impress','breville-barista-express-impress','Espresso',breville('BES876'),'A portafilter machine with assisted tamping and manual steaming.','You still move the portafilter and steam milk by hand.',{tamping:'Assisted tamping',model:'BES876',drinks:espresso,workflow:steps,grind:built,milk:manual,single:true}),
 record('Breville','Barista Touch Impress','breville-barista-touch-impress','Espresso',breville('BES881'),'On-screen guidance helps with espresso preparation and automatic milk texturing.','The portafilter still needs to be moved and cleaned.',{tamping:'Assisted tamping',width:14.2,depth:13.4,height:16.3,model:'BES881',drinks:espresso,workflow:steps,grind:built,milk:milkAuto,single:true}),
 record('Breville','Oracle Jet','breville-oracle-jet','Espresso',breville('BES985'),'Automated puck preparation and milk texturing in a portafilter machine.','Move the portafilter between stations.',{tamping:'Automatic tamping',model:'BES985',drinks:espresso,workflow:steps,grind:built,milk:milkAuto,single:true}),
 record('Breville','Oracle Touch','breville-oracle-touch','Espresso',breville('BES990'),'A dual-boiler portafilter machine with guided recipes and automated preparation steps.','It takes more counter space than a compact portafilter machine.',{tamping:'Automatic tamping',model:'BES990',drinks:espresso,workflow:steps,grind:built,milk:milkAuto,single:true}),
 record('Ninja','12-Cup Programmable Brewer','ninja-ce251','Drip','https://www.target.com/p/-/A-76618536','Set up a full pot of ground coffee for the morning or brew a smaller batch.','Choose a pod brewer instead if you prefer individual capsules.',{model:'CE251',batch:true,scheduledStart:true,capacity:'12 manufacturer cups',carafe:'Glass',checkedAt:'2026-12-26'}),
 record('Ninja','Pods & Grounds Single-Serve Black','ninja-pb051','Single serve','https://www.sharkninja.com/ninja-single-serve-pods-grounds-specialty-coffee-maker-black/PB051.html','Brew a pod or use your own grounds in this black single-serve brewer.','The largest 24 oz serving requires grounds.',{model:'PB051',width:7.36,depth:15.08,height:16.14,podSystem:'K-Cup',care:'Remove the pod or empty and rinse the grounds basket.',singleBrew:{podSizes:[6,8,10,12],groundsSizes:[6,8,10,12,14,18,24],tankOz:56},single:true,pod:true,grind:'Ground coffee and K-Cup-style pods',milk:'Fold-away frother',capacity:'Up to 24 fl oz with grounds',checkedAt:'2026-12-26'}),
 record('Ninja','Specialty Coffee Maker','ninja-cm401','Drip',ninja('ninja-specialty-coffee-maker-with-glass-carafe','CM401'),'Brew several sizes with ground coffee and use a fold-away frother for milk drinks.','The concentrated coffee setting is designed for brewed coffee drinks.',{model:'CM401',capacity:'50 fl oz glass carafe',width:11.14,depth:13.9,height:17.4,voltage:'120 V',batch:true,single:true,carafe:'Glass',milk:'Separate frother attachment'}),
 record('Ninja','DualBrew Pro','ninja-cfp307','Drip',ninja('ninja-dualbrew-pro-specialty-coffee-system','CFP307'),'Brew a carafe with ground coffee or switch to a pod for a single serving.','Keep the grounds basket and pod adapter on hand for the two formats.',{model:'CFP307',capacity:'12 manufacturer cups with grounds',width:11.42,depth:13.19,height:16.93,voltage:'120 V',batch:true,single:true,pod:true,grind:'Ground coffee and pods',carafe:'Glass',milk:'Separate frother attachment'}),
 record('Ninja','Prestige DualBrew','ninja-cfn801','Drip',ninjaPods,'A brewer that combines a ground-coffee system with an espresso capsule system.','Confirm the capsule format before buying supplies.',{model:'CFN801',drinks:[...brewed,...espresso],batch:true,single:true,pod:true,grind:'Ground coffee and espresso capsules',milk:'Separate frother attachment',sourceKind:'catalog'}),
 record('Ninja','Pods & Grounds Single-Serve','ninja-pb051gn2','Single serve',reviewedRetailerListings['ninja-pb051gn2'].url,'A single-serving brewer for pods or ground coffee, with a frother for milk.','Larger brew sizes are available in grounds mode.',{model:'PB051GN2',single:true,pod:true,grind:'Ground coffee and K-Cup-style pods',milk:'Fold-away frother',
  capacity:'6–12 fl oz with pods; 6–24 fl oz with grounds',care:'Remove the used pod or rinse the grounds filter.',
  singleBrew:{podSizes:[6,8,10,12],groundsSizes:[6,8,10,12,14,18,24],tankOz:56,mugClearance:'Up to 8 in'}}),
 record('Ninja','DualBrew','ninja-cfp101','Drip',ninjaPods,'Switch between pod servings and ground-coffee batches.','Check which adapters are included in the retailer’s package.',{model:'CFP101',batch:true,single:true,pod:true,grind:'Ground coffee and pods',sourceKind:'catalog'}),
 record('Ninja','DualBrew Grounds & Pods','ninja-gp161','Drip',ninjaPods,'Choose between ground coffee and pods, with a cold brew option.','Select the grounds or pod setup before brewing.',{model:'GP161',drinks:[...brewed,...cold],batch:true,single:true,pod:true,grind:'Ground coffee and pods',sourceKind:'catalog'}),
 record('Ninja','FreshBrew 14-Cup','ninja-ce451','Drip',ninjaDrip,'A large glass-carafe brewer with scheduled brewing.','A full carafe suits shared pots and takes more space to serve.',{scheduledStart:true,model:'CE451',capacity:'14 manufacturer cups',batch:true,carafe:'Glass',sourceKind:'catalog'}),
 record('Ninja','Hot & Iced XL','ninja-cm371','Drip',ninjaDrip,'A ground-coffee brewer with multiple serving sizes and cold brew on the product listing.','Check that the included carafe and basket suit the quantities you brew.',{model:'CM371',drinks:[...brewed,...cold],batch:true,single:true,sourceKind:'catalog'}),
 record('De’Longhi','Magnifica Evo with LatteCrema','delonghi-ecam29084sb','Super-automatic',delonghiMagnifica,'An automatic bean-to-cup espresso maker with a dedicated milk carafe.','The milk system brings additional cleaning steps.',{model:'ECAM29084SB',drinks:espresso,grind:built,milk:milkAuto,single:true,sourceKind:'catalog'}),
 record('De’Longhi','Magnifica Evo with Manual Frother','delonghi-ecam29043sb','Super-automatic',delonghiMagnifica,'Grind and brew automatically, then texture milk by hand.','Plan to steam and clean the frother separately.',{model:'ECAM29043SB',drinks:espresso,grind:built,milk:manual,single:true,sourceKind:'catalog'}),
 record('De’Longhi','Magnifica Duo','delonghi-ecam33080sxb','Super-automatic',delonghiMagnifica,'A bean-to-cup machine with automated milk preparation for hot and cold preparations.','Allow for the care and storage of its milk equipment.',{model:'ECAM33080SXB',drinks:espresso,grind:built,milk:milkAuto,single:true,sourceKind:'catalog'}),
 record('De’Longhi','Magnifica Start with LatteCrema','delonghi-ecam22080sb','Super-automatic',delonghiMagnifica,'This version of the Magnifica Start handles milk automatically.','Confirm the full model number since the range includes a manual-frother version.',{model:'ECAM22080SB EX:1',drinks:espresso,grind:built,milk:milkAuto,single:true,sourceKind:'catalog'}),
 record('Hario','Mizudashi 600 mL','hario-mizudashi-600','Cold brew',harioMizudashi,'A smaller refrigerator brewer with a removable mesh filter.','Allow steeping time and leave room to remove the filter.',{model:'MCPN-7-B',drinks:cold,capacity:'600 mL',width:5.43,depth:3.7,height:8.19,batch:true,workflow:hands,voltage:'No power required',carafe:'Glass'}),
 record('Hario','Mizudashi 1000 mL','hario-mizudashi-1000','Cold brew',harioMizudashi,'A glass refrigerator brewer for a larger batch of cold brew.','Measure shelf height, including clearance to lift the filter.',{model:'MCPN-14B',drinks:cold,capacity:'1000 mL',width:5.43,depth:3.7,height:11.57,batch:true,workflow:hands,voltage:'No power required',carafe:'Glass'}),
 record('Hario','W60 Dripper','hario-w60','Pour-over','https://www.hario-usa.com/products/w60-dripper','A ceramic dripper with options for mesh and paper filtration.','Pour the water by hand and use a separate serving vessel.',{model:'PDC-02-W',workflow:hands,single:true,voltage:'No power required'}),
 record('Moccamaster','KBGT','moccamaster-kbgt','Drip',moccamaster('kbgt'),'A thermal-carafe drip machine with an automatic brew-basket stop.','Grind beans separately and confirm cabinet clearance.',{scheduledStart:false,model:'KBGT',capacity:'1.25 L thermal carafe',batch:true,carafe:'Thermal'}),
 record('Moccamaster','CDT Grand','moccamaster-cdt-grand','Drip','https://us.moccamaster.com/collections/cafe-office-brewers/products/cdt','A larger thermal-carafe drip brewer for shared coffee.','Choose a smaller brewer if you usually need one cup at a time.',{model:'39340',capacity:'1.8 L / 60 fl oz',batch:true,carafe:'Thermal'}),
];
// Keep retired variants available to the collector without generating shopper routes.
import {inCatalog,comparableOffers,sellerKey} from './coverage.mjs';
export const machines=allMachineSpecs.filter(m=>inCatalog(m.id)).map(m=>{
 const photo=modelPhotos.get(m.id);
 return photo?Object.freeze({...m,...photo}):m;
});
export const findTrackedMachine=id=>allMachineSpecs.find(m=>m.id===id);
export const findMachine = id => machines.find(item=>item.id===id);
export const featured = ['oxo-brew-8-cup','breville-bambino-plus','ninja-pb051'].map(findMachine);
export const singleServeOrder = ['aeropress-original','ninja-pb051gn2','moccamaster-cup-one','ninja-pb051'];
export const compactKitchenOrder = ['ninja-pb051','oxo-brew-8-cup','breville-bambino-plus','fellow-aiden','cuisinart-dcc-3200nas','cuisinart-dcc-3400nas'];
export const compares = [
 ['breville-bambino','breville-bambino-plus'],
 ['oxo-brew-8-cup','fellow-aiden'],
 ['aeropress-original','ninja-pb051'],
 ['oxo-brew-8-cup','ninja-pb051'],
 ['hamilton-beach-frontfill-5-cup','cuisinart-dcc-3200nas'],
];
export const budgetTiers=[50,100,200,300,500];

// An approved shopping link can be published independently of an authorized quote.
// Attach an approved listing image as {url, approved, expiresAt?} to the same product record.
import {additionalListings} from './store-directory.mjs';
export const merchantLinks = machines.filter(m=>m.retailerSource).map(m=>({...m.retailerSource, productId:m.id, affiliate:false, approved:true})).concat(additionalListings).filter(x=>isRetail(x.url));
// Live prices activate after hydration. Product pages also have a dated, validated build snapshot.
export const offers = [];
const pilotQuotes=new WeakSet();
export function isPilotPreview(){
 return typeof window!=='undefined'&&window.location.origin==='http://127.0.0.1:4492';
}
export function replacePilotQuotes(rows){
 if(!isPilotPreview())return;
 const incoming=(Array.isArray(rows)?rows:[]).filter(q=>q?.approved===false&&q.status==='matched'&&
  q.market==='US'&&q.condition==='new'&&q.bundle===false&&q.variant&&q.stock==='In stock'&&
  q.affiliate===false&&q.model&&q.model===findMachine(q.productId)?.model)
  .map(q=>({...q,pilot:true}));
 incoming.forEach(q=>pilotQuotes.add(q));
 offers.splice(0,offers.length,...offers.filter(q=>!pilotQuotes.has(q)),...incoming);
}
export function activateQuotes(){
 if(offers.length||isPilotPreview())return;
 offers.push(...approvedQuotes.filter(q=>q.market==='US' && q.condition==='new' &&
  q.bundle===false && q.model && q.model===findMachine(q.productId)?.model &&
  q.stock && typeof q.affiliate==='boolean'));
}
function validStoreLink(value){
 if(typeof value!=='string'||!/^https:\/\//i.test(value))return false;
 try {
  const url = new URL(value);
  return url.protocol==='https:' && !url.username && !url.password;
 } catch {
  return false;
 }
}
export const priceExpiry = offer => Math.min(Date.parse(offer.expiresAt),Date.parse(offer.checkedAt)+(offer.snapshot===true?74*3600000:86400000));
export const validOffers = (now,records) => records.filter(offer=>
 typeof offer.store==='string' && offer.store.trim() && (offer.market??'US')==='US' &&
 (offer.condition??'new')==='new' && offer.bundle!==true &&
 (offer.model==null || offer.model===findMachine(offer.productId)?.model) &&
 (offer.stock==null || ['in stock','available'].includes(String(offer.stock).trim().toLowerCase())) &&
 Boolean(findMachine(offer.productId)) && (offer.approved===true || pilotQuotes.has(offer)) &&
 validStoreLink(offer.url) && isRetail(offer.url) && offer.currency==='USD' &&
 Number.isFinite(offer.price) && offer.price>0 && offer.price<=1e8 &&
 Math.abs(offer.price*100-Math.round(offer.price*100))<0.00001 &&
 (offer.shipping==null||(Number.isFinite(offer.shipping)&&offer.shipping>=0&&offer.shipping<=1e8&&
  Math.abs(offer.shipping*100-Math.round(offer.shipping*100))<0.00001)) &&
 typeof offer.checkedAt==='string' && typeof offer.expiresAt==='string' &&
 Date.parse(offer.checkedAt)<=now && priceExpiry(offer)>now
);
export const activeOffers=(now=Date.now(),records=offers)=>comparableOffers(validOffers(now,records));
export function offerUnder(max,id,live=activeOffers()){
 return live.some(x=>x.productId===id&&x.price<max);
}

export function merchantOptions(productId,{now=Date.now(),quotes=activeOffers(now),links=merchantLinks}={}){
 if(!findMachine(productId))return [];
 const hasStore=entry=>typeof entry.store==='string'&&entry.store.trim()!=='';
 const key=sellerKey;
 const approvedImage=entry=>{
  const image=entry?.image;
  if(image?.approved!==true||!validStoreLink(image.url))return null;
  if(image.expiresAt!=null&&!(Date.parse(image.expiresAt)>now))return null;
  return {url:image.url,credit:entry.store};
 };
 const priced=validOffers(now,quotes).filter(entry=>entry.productId===productId&&hasStore(entry));
 const activeLinks=new Map();
 for(const entry of links){
  if(entry.productId!==productId||entry.approved!==true||!hasStore(entry)||!validStoreLink(entry.url))continue;
  if(typeof entry.checkedAt!=='string'||!(Date.parse(entry.checkedAt)<=now))continue;
  if(entry.expiresAt!=null&&!(Date.parse(entry.expiresAt)>now))continue;
  const seller=key(entry);
  if(!activeLinks.has(seller))activeLinks.set(seller,entry);
 }
 const pricedSellers=new Set(priced.map(key));
 const unique = new Map();
 for(const entry of priced){
   const previous=unique.get(key(entry));
   if(!previous||Date.parse(previous.checkedAt)<Date.parse(entry.checkedAt))unique.set(key(entry),entry);
 }
 const withPrice=[...unique.values()].map(entry=>{
  const option={...entry};
  delete option.image;
  const image=approvedImage(entry)||approvedImage(activeLinks.get(key(entry)));
  return image?{...option,image}:option;
 });
 const withoutPrice=[...activeLinks].filter(([seller])=>!pricedSellers.has(seller)).map(([,entry])=>{
  const option={store:entry.store,url:entry.url,affiliate:entry.affiliate===true,price:null};
  const image=approvedImage(entry);
  return image?{...option,image}:option;
 });
 return [...withPrice.sort((a,b)=>a.price-b.price||a.store.localeCompare(b.store)),...withoutPrice];
}
