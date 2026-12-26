import {load} from 'cheerio/slim';

// Bounded category scans for retailers whose main indexes include unrelated departments.
// A category is a source of links only. Each price still needs its own product page.
export const departments={
 'www.staples.com':['/Cuisinart-Coffee-Makers-Espresso-Machines/cat_CL140860/01er6','/Coffee-Makers-Espresso-Machines/cat_CL140860'],
 'home-and-kitchent.mybigcommerce.com':['/breville/','/breville/?page=2','/breville/?page=3','/cuisinart/']
};
export function retailPages(html,origin){
 const $=load(html), links=new Set();
 for(const a of $('a[href]').toArray()){
  const href=$(a).attr('href');
  if(!URL.canParse(href,origin))continue;
  const u=new URL(href,origin);
  if(u.origin!==origin||u.username||u.password||u.href.length>750||u.search||u.hash)continue;
  if(u.hostname==='www.staples.com'&&!/\/product_\d+$/.test(u.pathname))continue;
  if(u.hostname.endsWith('.mybigcommerce.com')&&!/^\/[\w-]+-[\w-]+\/$/.test(u.pathname))continue;
  links.add(u.href);
 }
 return [...links];
}
