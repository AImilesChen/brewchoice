import {models} from './identifiers.mjs';

// Keep product photos tied to the exact variant even if a catalog ID is reused.
const photos = [
  ['yama-glass-2-cup', 'YAM0292C', 'tocacoffee.com'],
  ['yama-glass-6-cup', 'YAM0296C', 'drinktrade.com'],
  ['fellow-clara-french-press', '1212MBLA48', 'seattlecoffeegear.com'],
  ['delonghi-ecam29043sb', 'ECAM29043SB', 'abt.com'],
  ['delonghi-ecam29084sb', 'ECAM29084SB', 'abt.com'],
  ['oxo-8-cup-french-press', '11294500', 'everythingkitchens.com'],
  ['cuisinart-dcc-3200nas', 'DCC-3200NAS', 'cdagourmet.com'],
  ['breville-bambino', 'BES450BSS1BUS1', 'espressooutlet.com'],
  ['oxo-brew-8-cup', '8718800', 'barsonist.com'],
  ['ninja-pb051', 'PB051', 'factoryhardwarestore.com'],
  ['breville-bambino-plus', 'BES500BSS1BUS1', 'coffeebros.com'],
  ['oxo-compact-cold-brew', '11237500', 'commonhousefly.com'],
  ['breville-barista-express', 'BES870XL', 'coffeebros.com'],
  ['breville-oracle-jet', 'BES985BSS1BNA1', 'espressooutlet.com'],
  ['breville-grind-control', 'BDC650BSS', 'cookswarehouse.com'],
  ['chemex-classic-6', 'CM-6A', 'freeformcoffee.com'],
  ['aeropress-original', '085276000824', 'espressooutlet.com'],
  ['breville-barista-touch', 'BES880BSS1BUS1', 'coffeebros.com'],
  ['breville-luxe-brewer-glass', 'BDC415BSS1BNA1', 'cookswarehouse.com'],
  ['breville-barista-express-impress', 'BES876BSS1BNA1', 'coffeebros.com'],
  ['breville-luxe-brewer-thermal', 'BDC465BSS1BNA1', 'cookswarehouse.com'],
  ['breville-barista-touch-impress', 'BES881BSS1BNA1', 'coffeebros.com'],
  ['breville-barista-pro', 'BES878BSS1BUS1', 'espressooutlet.com'],
  ['fellow-aiden', 'EBRMB-NA', 'houseofkeacher.com'],
];
export const modelPhotos = new Map(photos
  .filter(([id, code]) => models.some(m => m.productId === id && m.variant === code))
  .map(([id, , imageCredit]) => [id, {image: '/assets/models/' + id + '.webp', imageCredit}]));
