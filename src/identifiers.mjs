// US variants and consumer unit barcodes shared by search and offer validation.
export const models = [
  ['breville-bambino','BES450BSS1BUS1'],
  ['breville-bambino-plus','BES500BSS1BUS1'],
  ['breville-barista-express','BES870XL'],
  ['delonghi-eletta-explore','ECAM45086S EX:4'],
  ['keurig-k-slim','5000363760'],
  ['keurig-k-elite','5000197492'],
  ['ninja-cfp101','CFP101'],
  ['fellow-aiden','EBRMB-NA'],
  ['oxo-brew-8-cup','8718800'],
  ['cuisinart-dcc-3200nas','DCC-3200NAS'],
  ['ninja-ce251','CE251'],
  ['ninja-pb051','PB051'],
  ['breville-barista-touch','BES880BSS1BUS1'],
  ['breville-barista-pro','BES878BSS1BUS1'],
  ['breville-barista-express-impress','BES876BSS1BNA1'],
  ['breville-barista-touch-impress','BES881BSS1BNA1'],
  ['cuisinart-dgb-400nas','DGB-400NAS'],
  ['oxo-compact-cold-brew','11237500'],
  ['breville-oracle-jet','BES985BSS1BNA1'],
  ['breville-grind-control','BDC650BSS'],
  ['breville-luxe-brewer-glass','BDC415BSS1BNA1'],
  ['breville-luxe-brewer-thermal','BDC465BSS1BNA1'],
  ['aeropress-original','085276000824'],
  ['chemex-classic-6','CM-6A']
].map(([productId,variant])=>({productId,variant}));

export const upcs={
 BDC415BSS1BNA1:'021614814654',BDC465BSS1BNA1:'021614814579',
 '085276000824':'085276000824','CM-6A':'028068001012',
 BES985BSS1BNA1:'021614812995',BDC650BSS:'021614054982',
 'DGB-400NAS':'086279244505',
 BES450BSS1BUS1:'021614803269',BES500BSS1BUS1:'021614800145',BES870XL:'021614055514',
 '5000363760':'611247385777','5000197492':'611247369449',CFP101:'622356603898',
 'EBRMB-NA':'840228806134','8718800':'719812093796','DCC-3200NAS':'086279244376',
 CE251:'622356559225',PB051:'622356602020','11237500':'719812685311',
 BES880BSS1BUS1:'021614032829',BES878BSS1BUS1:'021614800596',
 BES876BSS1BNA1:'021614807564',BES881BSS1BNA1:'021614807946'
};
