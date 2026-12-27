// Manufacturer pages remain specification references. Never use them for shopping.
const brands=new Set(['aeropress.com','chemexcoffeemaker.com','breville.com','keurig.com','sharkninja.com','oxo.com','delonghi.com','fellowproducts.com',
 'yama-glass.com','moccamaster.com','bodum.com','hario-usa.com','cuisinart.com','hamiltonbeach.com']);
export function isRetail(url) {
 if(!URL.canParse(url))return false;
 const host=new URL(url).hostname.toLowerCase().replace(/\.$/,'');
 return !brands.has(host.split('.').slice(-2).join('.'));
}
