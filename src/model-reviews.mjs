// US research notes. Dimensions in inches. Store links are separate from offers.
// dimensionSource overrides the primary reference for body measurements only.
const reviews = {
  "fellow-clara-french-press": {"store":"Fellow"},
  "bodum-pour-over-34": {"store":"Bodum"},
  "bodum-chambord-34": {"store":"Bodum"},
  "hario-v60-ceramic-02": {"store":"Hario"},
  "hario-v60-plastic-02": {"store":"Hario"},
  "hario-v60-metal-02": {"store":"Hario"},
  "hario-mizudashi-600": {"store":"Hario"},
  "hario-mizudashi-1000": {"store":"Hario"},
  "cuisinart-dgb-400nas": {"store":"Cuisinart"},
  "ninja-cm401": {"store":"Ninja"},
  "ninja-cfp307": {"store":"Ninja"},
  "delonghi-magnifica-start": {
    "width": 9.4,
    "depth": 17.3,
    "height": 14.2,
    "source": "https://www.delonghi.com/en-us/p/magnifica-start-magnifica-start-espresso-machine--black/ECAM22022B.html",
    "store": "De’Longhi",
    "voltage": "120 V",
    "reservoir": "60.87 fl oz",
    "hopper": "8.82 oz",
    "dimensionNote": "U.S. listing gives 9.4 × 17.3 × 14.2 in. Confirm front width and tank access for tight spaces."
  },
  "delonghi-ecam29084sb": {
    "width": 9.4,
    "depth": 17.3,
    "height": 14.2,
    "source": "https://www.delonghi.com/en-us/p/magnifica-evo-magnifica-evo-espresso-machine--automatic-milk-frother/ECAM29084SB.html",
    "store": "De’Longhi",
    "voltage": "120 V",
    "reservoir": "60.87 fl oz",
    "hopper": "8.82 oz",
    "dimensionNote": "U.S. listing gives 9.4 × 17.3 × 14.2 in. Confirm front width and tank access for tight spaces."
  },
  "delonghi-ecam29043sb": {
    "width": 9.4,
    "depth": 17.3,
    "height": 14.2,
    "source": "https://www.delonghi.com/en-us/p/magnifica-evo-magnifica-evo-espresso-machine/ECAM29043SB.html",
    "store": "De’Longhi",
    "voltage": "120 V",
    "reservoir": "60.87 fl oz",
    "hopper": "8.82 oz",
    "dimensionNote": "U.S. listing gives 9.4 × 17.3 × 14.2 in. Confirm front width and tank access for tight spaces."
  },
  "delonghi-ecam33080sxb": {
    "width": 9.4,
    "depth": 17.3,
    "height": 14.2,
    "source": "https://www.delonghi.com/en-us/p/magnifica-duo-de-longhi-magnifica-duo-fully-automatic-espresso-machine/ECAM33080SXB.html",
    "store": "De’Longhi",
    "voltage": "120 V",
    "reservoir": "60.87 fl oz",
    "hopper": "8.82 oz",
    "drinks": [
      "Espresso",
      "Milk-based espresso drinks",
      "Cold brew"
    ],
    "detail": "Choose from 20 drinks, including cold brew, with automatic milk preparation.",
    "dimensionNote": "U.S. listing gives 9.4 × 17.3 × 14.2 in. Confirm front width and tank access for tight spaces."
  },
  "delonghi-eletta-explore": {
    "width": 10.25,
    "depth": 17.5,
    "height": 15.13,
    "source": "https://www.delonghi.com/en-us/p/eletta-explore-eletta-explore-espresso-machine/ECAM45086S%2BEX%3A4.html?pid=0132250196",
    "store": "De’Longhi",
    "voltage": "120 V",
    "reservoir": "60.87 fl oz",
    "hopper": "10.58 oz",
    "model": "ECAM45086S EX:4",
    "groundCompatible": true,
    "detail": "Choose from 52 drinks, including cold brew, with separate hot and cold milk systems."
  },
  "delonghi-ecam22080sb": {
    "width": 9.25,
    "depth": 17,
    "height": 14,
    "source": "https://www.delonghi.com/en-us/p/magnifica-start-magnifica-start-automatic-coffee-maker-ecam22080sb-ex1/ECAM22080SB%2BEX%3A1.html?pid=0132250222",
    "store": "De’Longhi",
    "voltage": "120 V",
    "dimensionSource": "https://www.target.com/p/-/A-94707444",
    "dimensionNote": "Target lists the silver ECAM22080SB. Confirm the EX:1 version and allow extra room for refilling.",
    "alternateFootprint": {
      "width": 9.448818897637794,
      "depth": 17.322834645669293,
      "height": 14.173228346456693
    },
    "alternateSource": "https://anthonysespresso.com/collections/sales-promotions/products/delonghi-magnifica-start-automatic-espresso-machine-ecam22080sb"
  },
  "breville-bambino": {
    "width": 7.7,
    "depth": 12.6,
    "height": 12.2,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-the-Bambino-Espresso-Machine-in-Stainless-Steel-BES450BSS1BUS1/p/217213.html"
  },
  "breville-barista-touch": {
    "width": 12.5,
    "depth": 12.7,
    "height": 16,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-The-Barista-Touch-Stainless-Steel-Espresso-Machine-BES880BSS1/p/118297.html",
    "alternateFootprint": {
      "width": 15.5,
      "depth": 12.5,
      "height": 16
    },
    "alternateSource": "https://www.seattlecoffeegear.com/collections/breville/products/breville-barista-express-espresso-machine",
    "dimensionNote": "Retailers list different footprints. Check the exact version and portafilter clearance."
  },
  "breville-barista-express-impress": {
    "width": 12.9,
    "depth": 14.8,
    "height": 16.1,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-Barista-Express-Impress-Stainless-Steel-Espresso-Machine-BES876BSS1BNA1/p/191385.html",
    "alternateFootprint": {
      "width": 13,
      "depth": 15,
      "height": 16.25
    },
    "alternateSource": "https://www.seattlecoffeegear.com/collections/breville/products/breville-barista-express-espresso-machine",
    "dimensionNote": "Retailers list different footprints. Check the exact version and portafilter clearance."
  },
  "breville-luxe-brewer-glass": {
    "width": 14.65,
    "depth": 6.98,
    "height": 16.05,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-the-Luxe-Brewer-Glass-Drip-Coffee-Machine-in-Stainless-Steel-BDC415BSS1BNA1/p/219857.html"
  },
  "breville-luxe-brewer-thermal": {
    "width": 14.65,
    "depth": 6.98,
    "height": 16.05,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-the-Luxe-Brewer-Thermal-Drip-Coffee-Machine-in-Stainless-Steel-BDC465BSS1BNA1/p/219856.html"
  },
  "breville-grind-control": {
    "width": 8.5,
    "depth": 12.5,
    "height": 16.3,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-The-Grind-Control-Stainless-Steel-Coffee-Maker-BDC650BSS/p/95399.html"
  },
  "breville-oracle-jet": {
    "width": 15,
    "depth": 14.5,
    "height": 16.75,
    "store": "Breville",
    "dimensionSource": "https://www.abt.com/Breville-the-Oracle-Jet-Espresso-Machine-in-Stainless-Steel-BES985BSS1BNA1/p/219858.html",
    "alternateFootprint": {
      "width": 14,
      "depth": 14,
      "height": 16.5
    },
    "alternateSource": "https://www.seattlecoffeegear.com/products/breville-oracle-jet-espresso-machine",
    "dimensionNote": "Retailers list different footprints. Check the exact version and portafilter clearance."
  },
  "breville-oracle-touch": {
    "store": "Williams Sonoma",
    "shopUrl": "https://www.williams-sonoma.com/products/breville-oracle-touch-espresso-machine/",
    "alternateFootprint": {"width":15,"depth":16.5,"height":18},
    "alternateSource": "https://www.williams-sonoma.com/products/breville-oracle-touch-espresso-machine/pip-print.html",
    "width": 14.5,
    "depth": 17,
    "height": 17.75,
    "dimensionSource": "https://www.seattlecoffeegear.com/products/breville-oracle-jet-espresso-machine",
    "dimensionNote": "Depth includes the portafilter. See the Oracle Touch column in the retailer comparison."
  },
  "breville-barista-pro": {
    "store": "Breville",
    "width": 16,
    "depth": 14,
    "height": 16,
    "reservoir": "67 fl oz",
    "hopper": "8 oz",
    "dimensionSource": "https://www.williams-sonoma.com/products/breville-barista-express-pro-espresso-machine/pip-print.html",
    "dimensionNote": "Williams Sonoma lists 16 × 14 × 16 inches. Check the counter orientation with the retailer.",
    "alternateFootprint": {
      "width": 14,
      "depth": 16
    }
  },
  "hario-w60": {
    "width": 6.299212598425197,
    "depth": 5,
    "height": 4.291338582677166,
    "store": "Hario",
    "dimensionNote": "160 × 127 × 109 mm. Allow extra height for the serving vessel."
  },
  "moccamaster-kbgt": {
    "width": 11.5,
    "depth": 6.75,
    "height": 16,
    "store": "Moccamaster",
    "voltage": "120 V"
  },
  "moccamaster-cdt-grand": {
    "width": 12.5,
    "depth": 6.75,
    "height": 17.75,
    "voltage": "120 V"
  },
  "moccamaster-kbt": {
    "width": 11.5,
    "depth": 6.75,
    "height": 15.25,
    "store": "Moccamaster",
    "voltage": "120 V"
  },
  "moccamaster-kbgv-select": {
    "width": 12.75,
    "depth": 6.5,
    "height": 14,
    "store": "Moccamaster",
    "source": "https://us.moccamaster.com/collections/glass-carafe-brewers/products/kbgv"
  },
  "hamilton-beach-frontfill-5-cup": {
    "width": 5.8,
    "depth": 8.1,
    "height": 10.3,
    "store": "Hamilton Beach"
  },
  "oxo-compact-cold-brew": {
    "width": 5.25,
    "depth": 5.25,
    "height": 10.75,
    "store": "OXO",
    "source": "https://www.oxo.com/compact-cold-brew.html",
    "dimensionSource": "https://www.seattlecoffeegear.com/products/oxo-compact-cold-brew-coffee-maker"
  },
  "oxo-brew-9-cup": {
    "width": 14.5,
    "depth": 6.75,
    "height": 17.2,
    "model": "8710100",
    "dimensionSource": "https://www.seattlecoffeegear.com/products/oxo-on-barista-brain-9-cup-coffee-maker",
    "alternateFootprint": {
      "width": 15,
      "depth": 8.3
    },
    "alternateSource": "https://www.oxo.com/shop/coffee-beverage/coffee-tea/coffee-makers-grinders/barista-brain-9-cup-coffee-maker.html",
    "dimensionNote": "OXO and Seattle Coffee Gear list different dimensions. Check the wider footprint before buying.",
    "store": "Seattle Coffee Gear",
    "shopUrl": "https://www.seattlecoffeegear.com/products/oxo-on-barista-brain-9-cup-coffee-maker"
  },
  "oxo-8-cup-french-press": {
    "width": 4,
    "depth": 4,
    "height": 7.5,
    "store": "OXO",
    "dimensionSource": "https://www.bendixcoffee.com/products/oxo-8-cup-french-press-with-grounds-lifter",
    "dimensionNote": "Allow extra space for the handle and raised plunger."
  },
  "ninja-cfn801": {
    "width": 10.79,
    "depth": 8.5,
    "height": 16.18,
    "source": "https://www.sharkninja.com/ninja-prestige-dual-brew-coffee-maker/CFN801.html",
    "store": "Ninja",
    "podSystem": "Nespresso Original"
  },
  "ninja-cfp101": {
    "width": 12.01,
    "depth": 13.07,
    "height": 17.4,
    "source": "https://www.sharkninja.com/ninja-dualbrew-hot-iced-coffee-maker/CFP101.html",
    "store": "Ninja",
    "reservoir": "60 fl oz",
    "voltage": "120 V"
  },
  "ninja-gp161": {
    "width": 10.668,
    "depth": 10.09,
    "height": 15.466,
    "source": "https://www.sharkninja.com/ninja-dualbrew-coffee-grounds-pods/GP161.html",
    "store": "Ninja",
    "reservoir": "60 fl oz"
  },
  "ninja-ce451": {
    "width": 10.3,
    "depth": 14.4,
    "height": 14.4,
    "source": "https://www.sharkninja.com/ninja-freshbrew-coffee-maker/CE451.html",
    "store": "Ninja",
    "reservoir": "70 fl oz",
    "dimensionSource": "https://www.target.com/p/-/A-95063638"
  },
  "ninja-cm371": {
    "width": 11.14,
    "depth": 14.25,
    "height": 17.4,
    "source": "https://www.sharkninja.com/ninja-hot-iced-xl-coffee-maker-with-rapid-cold-brew/CM371.html",
    "store": "Ninja"
  },
  "ninja-pb051gn2": {
    "podSystem": "K-Cup",
    "reservoir": "56 fl oz",
    "dimensionNote": "Golden Pine PB051GN2 body dimensions are not confirmed. Check this exact color variant."
  }
};

export function applyModelReview(item) {
  const review=reviews[item.id];
  if (!review) return item;
  const {store,shopUrl,...facts}=review;
  const checkedAt='2026-12-12';
  const source=facts.source??item.source;
  const retailerSource=item.retailerSource??(store?{store,url:shopUrl??source,checkedAt}:undefined);
  return {...item,...facts,source,sourceKind:'product',retailerSource,reviewedAt:checkedAt,
    measurementSource:facts.width?(facts.dimensionSource??source):undefined};
}
