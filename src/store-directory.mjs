// US product pages only. A listing makes no claim about stock, price or affiliate approval.
const initialListings = [
  ['breville-bambino', 'Abt', 'BES450BSS1BUS1',
    'https://www.abt.com/Breville-the-Bambino-Espresso-Machine-in-Stainless-Steel-BES450BSS1BUS1/p/217213.html'],
  ['breville-bambino', 'Crate & Barrel', 'BES450BSS1BUS1',
    'https://www.crateandbarrel.com/breville-bambino-espresso-machine-in-brushed-stainless-steel/s670695'],
  ['breville-bambino-plus', 'Breville', 'BES500BSS1BUS1',
    'https://www.breville.com/en-us/product/BES500?sku=BES500BSS1BUS1'],
  ['breville-bambino-plus', 'Abt', 'BES500BSS1BUS1',
    'https://www.abt.com/Breville-the-Bambino-Plus-Stainless-Steel-Espresso-Machine-BES500BSS1BUS1/p/141268.html'],
  ['breville-barista-express', 'Best Buy', 'BES870XL',
    'https://www.bestbuy.com/product/breville-barista-express-espresso-machine-with-15-bars-of-pressure-milk-frother-and-integrated-grinder-stainless-steel/6291169'],
  ['breville-barista-express', 'Abt', 'BES870XL',
    'https://www.abt.com/Breville-Barista-Express-Stainless-Steel-Espresso-Machine-BES870XL/p/69763.html'],
  ['breville-barista-express', 'Crate & Barrel', 'BES870XL',
    'https://www.crateandbarrel.com/breville-barista-express-espresso-machine/s267619'],
  ['fellow-aiden', 'Crate & Barrel', 'EBRMB-NA',
    'https://www.crateandbarrel.com/fellow-aiden-matte-black-precision-coffee-maker/s352685'],
  ['fellow-aiden', 'Best Buy', 'EBRMB-NA',
    'https://www.bestbuy.com/product/fellow-aiden-precision-coffee-maker-black/6622106'],
  ['oxo-brew-8-cup', 'Crate & Barrel', '8718800',
    'https://www.crateandbarrel.com/oxo-brew-thermal-8-cup-coffee-maker/s627421'],
  ['oxo-brew-8-cup', 'Kitchen Kapers', '8718800',
    'https://www.kitchenkapers.com/collections/coffee-and-espresso/products/oxo-8-cup-coffee-maker'],
  ['cuisinart-dcc-3200nas', 'Best Buy', 'DCC-3200NAS',
    'https://www.bestbuy.com/product/cuisinart-perfecttemp-14-cup-coffeemaker-silver/J7R2YV4H7J'],
].map(([productId, store, reference, url]) => ({
  productId, store, reference, url, market: 'US', checkedAt: '2026-12-25',
  affiliate: false, approved: true,
}));

// Verified US variant destinations only. No snapshot prices in the site build.
const replacements = [
  ["aeropress-original","Espresso Outlet","085276000824","https://espressooutlet.com/products/aeropress-original-coffee-maker?variant=41129943138379&country=US"],
  ["aeropress-original","Gillespie Coffee","085276000824","https://gillespie.coffee/products/aeropress-coffee-maker-the-original-3-in-1-coffee-brewer-for-home-travel-adventure?variant=51330625700132&country=US"],
  ["aeropress-original","Savorista","085276000824","https://savorista.com/products/aeropress-original-coffee-maker?country=US"],
  ["breville-luxe-brewer-glass","Cook's Warehouse","BDC415BSS1BNA1","https://cookswarehouse.com/products/luxe-brew-glass-coffee-brv?variant=44197978898468&country=US"],
  ["breville-luxe-brewer-glass","Cupper's Choice Coffee","BDC415BSS1BNA1","https://cupperschoicecoffee.com/products/breville-luxe-brewer-glass?variant=52529814929568&country=US"],
  ["breville-luxe-brewer-glass","Espresso Outlet","BDC415BSS1BNA1","https://espressooutlet.com/products/the-luxe-precision-brewer-glass-by-breville-brushed-stainless?variant=41888476495947&country=US"],
  ["breville-luxe-brewer-glass","House of Keacher","BDC415BSS1BNA1","https://houseofkeacher.com/products/breville-luxe-brewer-12-cup-drip-coffee-maker?variant=53732466426136&country=US"],
  ["breville-luxe-brewer-thermal","Cook's Warehouse","BDC465BSS1BNA1","https://cookswarehouse.com/products/luxe-brew-therm-coffee-brv?variant=44197978832932&country=US"],
  ["breville-luxe-brewer-thermal","Cupper's Choice Coffee","BDC465BSS1BNA1","https://cupperschoicecoffee.com/products/breville-luxe-brewer-thermal?variant=52529758142624&country=US"],
  ["breville-luxe-brewer-thermal","Espresso Outlet","BDC465BSS1BNA1","https://espressooutlet.com/products/the-luxe-precision-brewer-by-breville-with-thermal-carafe-brushed-stainless?variant=41888515326027&country=US"],
  ["chemex-classic-6","Common Housefly","CM-6A","https://commonhousefly.com/products/chemex-classic-coffeemaker-multiple-sizes?variant=40907057627289&country=US"],
  ["chemex-classic-6","FreeForm Coffee","CM-6A","https://freeformcoffee.com/products/chemex-classic-6-cup?variant=7503213592639&country=US"],
  ["chemex-classic-6","Southern Season","CM-6A","https://southernseason.com/products/chemex-coffee-maker-6-cup?variant=36295584874659&country=US"],
  ["chemex-classic-6","Truista Coffee","CM-6A","https://truistacoffee.com/products/chemex-six-cup-classic-series-coffeemaker?variant=45223856570566&country=US"],
].map(([productId,store,reference,url])=>({
  productId,store,reference,url,market:'US',checkedAt:'2026-12-26',affiliate:false,approved:true,
}));
export const additionalListings=[...initialListings,...replacements];

// Keep search aliases separate from seller identifiers. A family name cannot verify a quote.
export const buyingNotes = {
  'breville-barista-express': [
    'BES870XL · Stainless steel',
    'Start with the built-in grinder if you want a single setup. You still dose, tamp and steam milk by hand.',
    'Already own a grinder? Compare the Bambino before paying for another one. Exclude the Express Impress from this price check.',
    'breville-bambino'
  ],
  'breville-bambino': [
    'BES450BSS1BUS1 · Stainless steel',
    'A compact choice for espresso drinkers who enjoy steaming their own milk.',
    'For whole beans, include a separate espresso grinder in the setup price. Check for BES450 on the box to avoid Plus bundles.',
    'breville-bambino-plus'
  ],
  'breville-bambino-plus': [
    'BES500BSS1BUS1 · Stainless steel',
    'The automatic milk setting is useful for back-to-back lattes when you want less time at the steam wand.',
    'For straight espresso, compare the standard Bambino. Both need a separate grinder for whole beans.',
    'breville-bambino'
  ],
  'breville-luxe-brewer-glass': [
    'BDC415BSS1BNA1 · Glass carafe',
    'See how much coffee is left at a glance.',
    'Compare with the thermal version for serving away from the brewer.',
    'breville-luxe-brewer-thermal'
  ],
  'oxo-brew-8-cup': [
    '8718800 · Thermal carafe',
    'A good fit for one morning mug and a larger weekend pot. Use the right basket for the batch.',
    'Check for the single-serve insert as well as the carafe. For a scheduled morning start, compare the Aiden.',
    'fellow-aiden'
  ],
  'fellow-aiden': [
    'EBRMB-NA · Matte black',
    'Try this for scheduled brews with control over the recipe, from a single serving to a larger batch.',
    'If you usually repeat a simple brew, compare the OXO. Match the black US version and exclude grinder bundles.',
    'oxo-brew-8-cup'
  ],
  'ninja-pb051': [
    'PB051 · Black',
    'Brew single cups with pods or grounds. Use grounds for the largest 24 oz serving.',
    'Check the PB051 code and black finish. The Golden Pine model carries a different code.',
    'aeropress-original'
  ],
  'aeropress-original': [
    'Original · 085276000824',
    'Use a sturdy mug and heat water separately.',
    'Compare the same package code. The Go and XL use different chambers.',
    'ninja-pb051'
  ],
  'cuisinart-dcc-3200nas': [
    'DCC-3200NAS · Glass carafe',
    'Consider this for a group that pours several cups from one large pot. Check the programmed start against your morning routine.',
    'If you take the pot to the table for a long breakfast, compare a thermal carafe. Check the NAS suffix on the listing.',
    'cuisinart-dcc-3400nas'
  ],
  'breville-luxe-brewer-thermal': [
    'BDC465BSS1BNA1 · Thermal carafe',
    'Take the insulated carafe to the table when people pour at different times.',
    'Look for BDC465 on the box. The glass model has its own price.',
    'breville-luxe-brewer-glass'
  ]
};
