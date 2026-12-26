// Fixed US product pages for a local feasibility test. No prices or API credentials here.
import {isRetail} from '../../src/retail.mjs';
import {models} from '../../src/identifiers.mjs';
import manifest from './actions/targets.json' with {type:'json'};
export {models};
const seeds=[
  ['breville-bambino', 'Abt', 'https://www.abt.com/Breville-the-Bambino-Espresso-Machine-in-Stainless-Steel-BES450BSS1BUS1/p/217213.html'],
  ['breville-bambino', 'Seattle Coffee Gear', 'https://www.seattlecoffeegear.com/products/breville-bambino-espresso-machine'],
  ['breville-bambino-plus', 'Abt', 'https://www.abt.com/Breville-the-Bambino-Plus-Stainless-Steel-Espresso-Machine-BES500BSS1BUS1/p/141268.html'],
  ['breville-bambino-plus', 'P.C. Richard & Son', 'https://www.pcrichard.com/breville-bambino-plus-small-home-espresso-machine-brushed-stainless-steel/BES500BSS.html'],
  ['breville-barista-express', 'Coffee Bros.', 'https://coffeebros.com/products/breville-barista-express-espresso-machine-bes870xl-54mm-grinder-included'],
  ['breville-barista-express', 'BrandsMart USA', 'https://www.brandsmartusa.com/products/housewares-small-kitchen-appliances-coffee-tea-and-espresso-brushed-stainless-steel-the-barista-express'],
  ['breville-barista-express', 'Abt', 'https://www.abt.com/Breville-Barista-Express-Stainless-Steel-Espresso-Machine-BES870XL/p/69763.html'],
  ['breville-barista-express', 'Whole Latte Love', 'https://www.wholelattelove.com/collections/breville/products/breville-bes870xl-barista-express?variant=43739189182518'],
  ['delonghi-eletta-explore', 'Abt', 'https://www.abt.com/DeLonghi-Eletta-Explore-Espresso-Machine-with-Cold-Brew-ECAM45086S/p/205904.html'],
  ['delonghi-eletta-explore', 'P.C. Richard & Son', 'https://www.pcrichard.com/delonghi-eletta-explore-fully-automatic-espresso-machine-with-cold-brew-silver/ECAM45086S.html'],
  ['keurig-k-elite', 'Kohl’s', 'https://www.kohls.com/product/prd-3257433/keurig-k-elite-single-serve-k-cup-pod-coffee-maker.jsp'],
  ['fellow-aiden', 'Espresso Parts', 'https://www.espressoparts.com/products/fellow-aiden-precision-coffee-maker-matte-black'],
  ['oxo-brew-8-cup', 'Kitchen Kapers', 'https://www.kitchenkapers.com/collections/coffee-and-espresso/products/oxo-8-cup-coffee-maker'],
  ['oxo-brew-8-cup', 'Kitchen Clique', 'https://shopkitchenclique.com/collections/100-499/products/oxo-brew-8-cup-coffee-maker-single-serve-carafe'],
  ['oxo-brew-8-cup', 'DB Store Online', 'https://www.dbstoreonline.net/products/oxo-brew-8-cup-coffee-maker-double-wall-vacuum-insulated-thermal-carafe'],
  ['oxo-brew-8-cup', 'Savorista', 'https://savorista.com/products/oxo-8-cup-coffee-maker'],
  ['cuisinart-dcc-3200nas', 'NFM', 'https://www.nfm.com/cuisinart-14-cup-programmable-coffee-maker-in-stainless-steel-68602457/68602457.html'],
  ['cuisinart-dcc-3200nas', 'MoaBrew', 'https://moabrew.com/products/b00mvwgqx0'],
  ['breville-bambino',"Coffee Bros.","https://coffeebros.com/products/bambino-brushed-stainless-steel"],
  ['breville-bambino-plus',"Coffee Bros.","https://coffeebros.com/products/breville-bambino-plus-espresso-machine-54mm-auto-frothing"],
  ['fellow-aiden',"Bean Box","https://beanbox.com/coffee-equipment/fellow-aiden-precision-coffee-maker"],
  ['keurig-k-elite',"Aunt Lil’s Kitchen","https://auntlilskitchen.com/products/keurig-k-elite-single-serve-k-cup-pod-coffee-maker-b0788f3r8x/"],
  ['keurig-k-elite',"NT Electronics","https://www.ntelectronic.com/products/keurig-k-elite-single-serve-k-cup-pod-coffee-maker-brushed-silver-5000197492"],
  ['keurig-k-elite',"MartDiscover","https://martdiscover.com/product/keurig-k-elite-single-serve-k-cup-pod-coffee-maker-brushed-silver/"],
  ['fellow-aiden',"Prima Coffee","https://prima-coffee.com/equipment/fellow-products/ebrmb-na-fe-pr-pp"],
  ['oxo-brew-8-cup',"Everything Kitchens","https://www.everythingkitchens.com/oxo-8-cup-coffee-maker.html"],
  ['fellow-aiden',"FreeForm Coffee","https://freeformcoffee.com/products/fellow-aiden-precision-coffee-maker?country=US"],
  ['breville-bambino',"Espresso Outlet","https://espressooutlet.com/products/the-bambino%C2%AE-by-breville?country=US"],
  ['oxo-compact-cold-brew','Southern Season','https://southernseason.com/collections/oxo/products/oxo-good-grips-cold-brew-compact-coffeemaker'],
  ['breville-barista-pro','Dealora Kitchen','https://dealorakitchen.com/products/breville-barista-pro-espresso-machine-brushed-stainless-steel-bes878/'],
  ['ninja-pb051','Home and Kitchen','https://home-and-kitchent.mybigcommerce.com/ninja-pods-grounds-specialty-single-serve-iced-coffee-maker-k-cup-pod-compatible-with-foldaway-milk-frother-black/'],
  ['breville-barista-pro','LiveLux Home','https://liveluxhome.com/product/breville-barista-pro-espresso-machines/'],
  ['oxo-compact-cold-brew','Common Housefly','https://commonhousefly.com/products/oxo-compact-cold-brew-coffee-maker-1?country=US'],
  ['ninja-pb051','National Hardware Group','https://nationalhardwaregroup.com/products/ninja-24-oz-black-single-serve-coffee-maker'],
  ['ninja-pb051','Factory Hardware Store','https://factoryhardwarestore.com/products/ninja-24-oz-black-single-serve-coffee-maker'],
  ['breville-barista-express-impress','Home and Kitchen','https://home-and-kitchent.mybigcommerce.com/breville-the-barista-express-impress-espresso-machine-brushed-stainless-steel/'],
  ['breville-oracle-jet','Espresso Outlet','https://espressooutlet.com/products/the-oracle-jet-by-breville-brushed-stainless?country=US'],
  ['breville-oracle-jet','House of Keacher','https://houseofkeacher.com/products/breville-oracle-jet-automatic-espresso-machine?country=US'],
  ['breville-oracle-jet','Kitchen Clique','https://shopkitchenclique.com/products/breville-the-oracle%C2%AE-jet-espresso-machine?country=US'],
  ['breville-grind-control','Espresso Outlet','https://espressooutlet.com/products/the-grind-control-drip-by-breville-brushed-stainless-steel?country=US'],
  ['breville-grind-control','House of Keacher','https://houseofkeacher.com/products/breville-grind-control-12-cup-coffee-maker-in-brushed-stainless-steel?country=US'],
  ['breville-grind-control',"Cook's Warehouse",'https://cookswarehouse.com/products/breville-the-grind-control-coffee-maker?country=US'],
].map(([id,store,url])=>({...models.find(m=>m.productId===id),store,url})).filter(x=>isRetail(x.url));

const known=new Set(seeds.map(entry=>entry.url));
export const listings=seeds.concat(manifest.flatMap(({productId,variant,pages})=>
  pages.filter(([,url])=>!known.has(url)).map(([store,url])=>({productId,variant,store,url}))));
