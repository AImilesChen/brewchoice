import {load} from 'cheerio/slim';


const array=x=>x==null?[]:[x].flat();
const simple=x=>String(x??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const suffix=x=>String(x??'').split('/').pop().toLowerCase();
const excluded=/\b(?:refurbished|renewed|open[- ]box|used|bundle|replacement|spare|pre[- ]owned|accessories|damaged|parts only|preorder|reconditioned|certified refurbished|refurb|floor model|combo pack)\b/i;

export function* products(value){
  for(const node of array(value)){
    if(!node||typeof node!=='object')continue;
    if(array(node['@type']).some(x=>suffix(x)==='product'))yield node;
    for(const key of ['@graph','mainEntity'])if(node[key])yield* products(node[key]);
    for(const child of array(node.hasVariant)){
      yield* products({brand:node.brand,...child});
    }
  }
}

export function* offers(value) {
  for(const entry of array(value)){
    if(suffix(entry?.['@type'])==='aggregateoffer')yield* offers(entry.offers);
    else if(suffix(entry?.['@type'])==='offer')yield entry;
  }
}

function identifier(value,expected){
  return String(value??'').trim().toUpperCase().replace(/\s/g,'')===expected.toUpperCase().replace(/\s/g,'');
}
import {upcs} from '../../src/identifiers.mjs';
export {upcs};
function match(item,product,offer,model){
  const name=product.name||'';
  const brand=product.brand?.name??product.brand;
  // US drop-ship listings sometimes put the distributor in the brand field.
  // Require both the exact consumer barcode and matching product description.
  const barcode=upcs[item.variant];
  const ids=[product,offer].flatMap(p=>[p.gtin,p.gtin12,p.gtin13,p.gtin14]).filter(Boolean);
  // Yama distributors reuse the same product family name across two sizes.
  // Require the exact retail code, size and consumer barcode together.
  if(['YAM0292C','YAM0296C'].includes(item.variant)){
    const small=item.variant==='YAM0292C';
    if(product.sku!==item.variant||offer.sku&&offer.sku!==product.sku||
       ids.some(x=>x!==barcode)||product.mpn&&![barcode,item.variant].includes(product.mpn))return false;
    if(!small&&item.store==='Trade Coffee'&&brand==='Yama'&&offer.sku===product.sku)
      return name==='Yama Glass 6-Cup French Press'&&item.url==='https://www.drinktrade.com/products/yama-glass-6-cup-coffee-tea-french-press-25oz';
    const size=small?'2 Cup Coffee/Tea French Press - 8oz':'6 Cup Coffee/Tea French Press - 25oz';
    return name==='Yama Glass '+size&&
      (brand==='Yama'||brand==='Espresso Parts'||(item.store==='Mississippi Mud Coffee'&&brand===item.store))&&
      (ids.length>0||(item.store==='Specialty Food Source'&&product.mpn===barcode));
  }
  // Matte black Clara only. Walnut shares the parent product, not its barcode.
  if(item.variant==='1212MBLA48'){
    if(brand!=='Fellow'||name!=='Fellow Clara French Press'||ids.some(x=>x!==barcode)||
       offer.sku&&offer.sku!==item.variant||/walnut/i.test(offer.name||''))return false;
    if(item.store==='Equator Coffees')return product.sku==='E-Fellow-Clara 24oz French Press Matte Black'&&
      simple(product.mpn)===barcode&&offer.url===item.url+'?variant=40271446900818';
    if(product.mpn&&product.mpn!==item.variant)return false;
    if(item.store==='Seattle Coffee Gear')return product.sku==='ACC111K0260'&&
      offer.url===item.url+'?variant=47157315043635';
    return product.sku===item.variant&&offer.sku===item.variant&&ids.length>0;
  }
  if(item.variant==='085276000824'){
    return ['Espresso Outlet','Gillespie Coffee','Savorista'].includes(item.store)&&
      brand==='Espresso Parts'&&product.sku==='AEROPRESS'&&(!offer.sku||offer.sku===product.sku)&&
      /^AeroPress\b.*\bOriginal\b/i.test(name)&&!/(?:\bXL\b|\bGo\b|Clear|Premium)/i.test(name)&&
      ids.length>0&&ids.every(x=>x===barcode)&&!product.mpn;
  }
  if(item.variant==='CM-6A'){
    if(ids.some(x=>x!==barcode)||product.mpn&&product.mpn!==barcode&&product.mpn!==item.variant)return false;
    if(item.store==='Common Housefly')return brand==='Chemex'&&product.sku===item.variant&&
      offer.sku===item.variant&&offer.gtin===barcode&&offer.mpn===barcode;
    if(!/chemex.*(?:6|six)[ -]cup/i.test(name)||!/classic/i.test(name))return false;
    if(item.store==='Southern Season')return brand==='Chemex'&&product.mpn===barcode&&product.sku==='24826';
    if(item.store==='Truista Coffee')return brand==='Espresso Parts'&&product.sku==='CHEMEX_6CUP'&&ids.includes(barcode);
  }
  // Two stores use the short stainless steel US SKU. Check the carafe independently.
  const carafe={BDC415BSS1BNA1:'glass',BDC465BSS1BNA1:'thermal'}[item.variant];
  if(carafe){
    if(ids.some(x=>x!==barcode)||name.toLowerCase().includes(carafe==='glass'?'thermal':'glass'))return false;
    if(['Espresso Outlet',"Cupper's Choice Coffee"].includes(item.store)){
      const sku=item.variant.slice(0,9);
      return brand==='Breville'&&product.sku===sku&&(!offer.sku||offer.sku===sku)&&
        (!product.mpn||product.mpn===item.variant||product.mpn===sku)&&
        /luxe.*brew/i.test(name)&&name.toLowerCase().includes(carafe);
    }
  }
  // These merchants put their supplier in brand. Require the manufacturer's UPC and SKU
  // alongside the OXO title. https://device.report/oxo/8718800
  if(item.variant==='11294500' && brand==='Espresso Parts'){
    return ['Savorista','Toca Coffee','RoastN','Coffee Co','Ballston Brothers','Precision Brew Co','Surfrider Coffee'].includes(item.store)&&
      /^OXO 8-Cup French Press with Grounds Lifter$/i.test(name)&&product.sku===item.variant&&
      (!offer.sku||offer.sku===product.sku)&&(!product.mpn||product.mpn===item.variant)&&
      ids.length>0&&ids.every(id=>id===barcode);
  }
  const oxo=item.variant==='8718800' && ['Savorista','Gillespie Coffee','Barsonist'].includes(item.store) &&
    /^OXO (Brew )?8-Cup Coffee Maker(?:$| \| SCA-Certified Thermal Carafe Brewer)/i.test(name) &&
    (product.gtin12??product.gtin)==='719812093796' && product.sku===item.variant && brand==='Espresso Parts';
  if(item.variant==='8718800' && product.gtin12 && product.gtin12!=='719812093796')return false;
  const shark=item.store==='Factory Hardware Store'&&item.variant==='PB051'&&brand==='SHARKNINJA'&&
    product.sku==='6095350'&&product.gtin===upcs.PB051&&/^Ninja 24 oz Black Single Serve Coffee Maker$/i.test(name);
  if(!oxo && !shark && (brand?simple(brand)!==simple(model.brand)&&!(simple(brand)==='fellowproducts'&&model.brand==='Fellow'):!simple(name).includes(simple(model.brand))))return false;
  const staples=item.store==='Staples'&&['DCC-3200NAS','DGB-400NAS'].includes(item.variant)&&
    product.mpn===item.variant.replace('-','')&&simple(name).endsWith(simple(item.variant));
  if(product.mpn&&!staples&&!identifier(product.mpn,item.variant))return false;
  const codes=[product.gtin,product.gtin12,product.gtin13,product.gtin14,offer.gtin,offer.gtin12,offer.gtin13,offer.gtin14]
    .filter(Boolean).map(x=>String(x).trim().replace(/^0+(?=\d{12})/,''));
  const code=upcs[item.variant];
  // This distributor publishes the packaging GTIN. Also require the manufacturer's
  // exact MPN and explicit one-unit packaging, never infer quantity from the GTIN.
  const pack={CFP101:['6087031','10622356603895'],CE251:['6067610','10622356559222']}[item.variant];
  if(item.store==='National Hardware Group'&&pack&&product.mpn===item.variant&&
    product.sku===pack[0]&&codes.length&&codes.every(x=>x===pack[1])&&
    (!offer.sku||offer.sku===product.sku)&&product.additionalProperty?.some?.(x=>x.name==='Number in Package'&&String(x.value)==='1'))return true;
  // Exact US catalog alias, same UPC. https://device.report/breville/bdc650bssusc
  if(item.variant==='BDC650BSS'&&item.store==='House of Keacher'&&product.sku==='BDC650BSSUSC'&&
    (!offer.sku||offer.sku===product.sku)&&codes.every(x=>x===code)&&
    /^Breville Grind Control 12-Cup Coffee Maker in Brushed Stainless Steel$/i.test(name))return true;
  if(code&&codes.length){
    if(codes.some(x=>x!==code))return false;
    if(!offer.sku||identifier(offer.sku,item.variant)||offer.sku===product.sku)return true;
  }
  if(item.store==='CDA Gourmet'&&item.variant==='DCC-3200NAS'&&/programmable coffee maker.*14 cup/i.test(name)&&
    (offer.sku||product.sku)===code)return true;
  if(offer.sku&&!identifier(offer.sku,item.variant))return false;
  if(staples)return true;
  if([offer.sku,product.mpn,product.sku,product.model].some(v=>identifier(v,item.variant)))return true;
  // Exact identifier in the product title or the selected manufacturer's page.
  const text=[name,product.model,item.variant==='ECAM45086S EX:4'&&offer.url?decodeURIComponent(offer.url).replaceAll('+',' '):''].join(' ');
  return text.toUpperCase().split(/[^A-Z0-9:-]+/).includes(item.variant) ||
    (item.variant==='ECAM45086S EX:4'&&/ECAM45086S EX:4(?!\w)/i.test(text));
}
function deadlines(r,offer){
  const checked=Date.parse(r.checkedAt);
  const age=Number(r.age??0)*1000;
  const server=r.date?Date.parse(r.date):checked;
  const asOf=Math.min(checked-age,server-age);
  const validUntil=offer.priceValidUntil?.trim();
  let expires=Math.min(asOf+86400000,checked+6*3600000);
  if(validUntil)expires=Math.min(expires,Date.parse(validUntil.length===10?validUntil+'T23:59:59Z':validUntil));
  if(!Number.isFinite(expires)||!Number.isFinite(age)||age<0||expires<=checked||asOf>checked)return null;
  // A dated comparison snapshot can outlive the local six-hour refresh window.
  // Never extend a merchant deadline or a stale cache entry.
  const deadline=validUntil?Date.parse(validUntil.length===10?validUntil+'T23:59:59Z':validUntil):Infinity;
  const snapshotUntil=new Date(Math.min(asOf+74*3600000,deadline)).toISOString();
  return {asOf:new Date(asOf).toISOString(),expiresAt:new Date(expires).toISOString(),snapshotUntil};
}
export function extractProduct(item,r,model){
  if(r.error)return {status:'unreachable',reason:r.error};
  if(r.url && r.url!==item.url)return {status:'review',reason:'listing changed'};
  const locale=r.body.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/)?.[1];
  if(locale&&locale!=='US')return {status:'excluded',reason:'non-US country '+locale};

  const $=load(r.body);
  if($('a[name="SpreadrLink"][href*="amazon."],[data-redirect-url*="amazon."],a[rel~="sponsored"][href*="amazon."]').length)
    return {status:'excluded',reason:'external marketplace referral'};
  const records=[];
  $('script[type="application/ld+json"]').each((_,tag)=>{
    try {records.push(...products(JSON.parse($(tag).text())))}catch{/* other embedded blocks may be malformed */}
  });
  if(item.variant==='1212MBLA48'&&/walnut/i.test($('h1').first().text()))
    return {status:'review',reason:'wrong handle finish'};
  // This storefront supplies its part number and GTIN in the specs instead of JSON-LD.
  if(!records.length && item.store==='Everything Kitchens' && new URL(item.url).hostname==='www.everythingkitchens.com'){
    const meta=k=>$('meta[property="product:price:'+k+'"]').attr('content');
    const specs=$('tr').toArray().map(t=>$(t).text().trim().replace(/\s+/g,' '));
    const price=meta('amount'), name=$('h1').first().text().trim();
    if(!upcs[item.variant] || !specs.includes('Manufacturer Part Number '+item.variant) ||
       !specs.includes('GTIIN / UPC Code '+upcs[item.variant].padStart(14,'0')) ||
       $('.product-info-main .price').first().text().trim()!=='$'+price ||
       !/^(?:Availability:\s*)?In stock$/i.test($('.stock.available').text().trim()) ||
       !$('#product-addtocart-button:not([disabled])').length)
      return {status:'review',reason:'unconfirmed specifications, stock or price'};
    records.push({name,mpn:item.variant,gtin12:upcs[item.variant],
      offers:{'@type':'Offer',price,priceCurrency:meta('currency'),availability:'InStock'}});
  }
  // Some sellers keep the unit barcode in the specification panel or the cart variant.
  if(records.length===1&&item.store==='Common Housefly'&&item.variant==='11237500'){
    const p=records[0];
    // MPN is a repeated barcode here. Require the actual SKU on both sides.
    if(p.sku===item.variant&&p.mpn===upcs[item.variant]&&p.gtin===p.mpn&&
      p.name===$('h1').first().text().trim()&&array(p.offers).every(o=>o.sku===p.sku&&o.gtin===p.gtin))
      delete p.mpn;
  }
  if(records.length===1&&item.store==='LiveLux Home'&&item.variant==='BES878BSS1BUS1'){
    const p=records[0],description=$('.woocommerce-Tabs-panel--description').text().replace(/\s+/g,' ');
    const price=$('.product .summary ins .amount').first().text().trim();
    if(p.name!==$('h1').first().text().trim()||!/^Breville Barista Pro Espresso Machines?$/.test(p.name)||
      !/\bManufacturer Breville UPC 021614800596\b/.test(description)||!/\bItem model number BES878BSS1BUS1\b/.test(description)||
      !/^[1-9]\d* in stock$/i.test($('p.stock').first().text().trim())||!$('.single_add_to_cart_button:not([disabled])').length||
      array(p.offers).some(o=>price!=='$'+o.price)||excluded.test(description.replace(/included accessories:/ig,'')))
      return {status:'review',reason:'product specification or stock conflict'};
    p.gtin12??=upcs[item.variant];
    p.mpn??=item.variant;
  }
  if(!records.length&&item.store==='Da Vecca'&&item.variant==='CE251'){
    const p=JSON.parse($('#ProductJson-product-template').text()||'null');
    const v=p?.variants?.length===1?p.variants[0]:null;
    const spec=$('tr').toArray().map(t=>$(t).text().trim().replace(/\s+/g,' '));
    const meta=k=>$('meta[property="og:'+k+'"]').attr('content');
    if(!v||!v.available||!p.available||p.price!==v.price||p.price_varies||
      p.title!==$('h1').first().text().trim()||p.title!==meta('title')||!/^Ninja 12-Cup Programmable Coffee Brewer/i.test(p.title)||
      meta('url')!==item.url.split('?')[0]||meta('price:currency')!=='USD'||Math.round(Number(meta('price:amount'))*100)!==v.price||
      !spec.includes('Item model number '+item.variant)||!spec.includes('UPC '+upcs[item.variant])||
      (v.barcode&&v.barcode!==upcs[item.variant])||!$('form[action*="/cart/add"] button[type="submit"]:not([disabled])').length)
      return {status:'review',reason:'unverified storefront variant'};
    records.push({name:p.title,mpn:item.variant,gtin12:upcs[item.variant],
      offers:{'@type':'Offer',price:v.price/100,priceCurrency:'USD',availability:'InStock'}});
  }
  if(records.length===1&&item.store==='Dealora Kitchen'&&item.variant==='BES878BSS1BUS1'){
    const p=records[0],spec=label=>$('dt').filter((_,t)=>$(t).text().trim()===label).next('dd').text().trim();
    if(p.sku==='BES878BSS'&&spec('Model')===p.sku&&spec('Brand')==='Breville'&&spec('Condition')==='New'&&
       spec('GTIN')===upcs[item.variant]&&$('h1').first().text().trim()===p.name)p.gtin12??=spec('GTIN');
  }
  if(records.length===1&&item.store==='Southern Season'&&item.variant==='11237500'){
    const p=records[0],sku=p.mpn;
    if(sku===upcs[item.variant]&&p.name===$('h1').first().text().trim()){
      for(const t of $('[data-product]').toArray()){
        let record;
        try{record=JSON.parse($(t).attr('data-product'))}catch{continue}
        const variant=record.variants?.find(v=>String(v.id)===new URL(p.offers.url,item.url).searchParams.get('variant'));
        if(record.title===p.name&&variant?.barcode===sku&&variant.sku===p.sku&&variant.available===true&&variant.price===Math.round(p.offers.price*100)){
          p.gtin12??=sku;
          delete p.mpn;
          break;
        }
      }
    }
  }
  if(item.store==='Prima Coffee' && !records.length){
    const prop=key=>$('[itemprop="'+key+'"]').first().attr('content');
    const title=$('title').text().trim();
    if(!/Fellow Aiden Precision Coffee Maker/i.test(title)||prop('mpn')!==item.variant||
       $('meta[property="og:availability"]').attr('content')!=='instock'||
       Number($('meta[property="product:price:amount"]').attr('content')??$('meta[property="og:price:amount"]').attr('content'))!==Number(prop('price')))
      return {status:'review',reason:'microdata conflict'};
    records.push({name:title,brand:'Fellow',mpn:prop('mpn'),offers:{
      '@type':'Offer',price:prop('price'),priceCurrency:prop('priceCurrency'),
      availability:prop('availability'),priceValidUntil:prop('priceValidUntil')
    }});
  }
  if(item.store==='Home Smart Camera'&&item.variant==='5000197492'&&records.length===1){
    const title=/Keurig K-Elite.*Brushed Silver/i;
    const upc=$('.specs-table-row').filter((_,t)=>/^upc$/i.test($(t).find('th').text().trim())).find('td').text().trim();
    if(title.test(records[0].name)&&$('h1').toArray().some(h=>title.test($(h).text())&&!excluded.test($(h).text()))&&upc===upcs[item.variant])
      records[0].gtin12??=upc;
  }
  const opentip={CFP101:'10622356603895',PB051:'622356602020',CE251:'10622356559222'}[item.variant];
  if(item.store==='Opentip'&&opentip&&!records.length){
    $('script,style,nav,header,footer,noscript').remove();
    const body=$('body').text().replace(/\s+/g,' ');
    const visible=body.match(/Price:\s*USD\$\s*([\d.]+)\s*Quantity:\s*([1-9]\d*)\s*In Stock\s*Add to Cart/i);
    const price=Number($('[itemprop="price"]').text().trim());
    const title=$('h1').first().text().trim();
    const mpn=body.match(/Manufacturer Part Number:\s*(CFP101|PB051|CE251)(?=COLD|COFFEE|Ninja|\b)/)?.[1];
    if(!visible||Number(visible[1])!==price||!title.startsWith('Ninja '+item.variant+' ')||
      mpn!==item.variant||body.match(/\bUPC:\s*(\d+)\b/)?.[1]!==opentip||
      (item.variant!=='PB051'&&!/Number in Package:\s*1\b/.test(body))||
      (item.variant==='PB051'&&(!/24 oz Black Single Serve Coffee Maker/i.test(title)||/Number in Package:\s*[2-9]/.test(body)))||
      suffix($('[itemprop="availability"]').first().attr('href'))!=='instock')
      return {status:'review',reason:'microdata conflict'};
    records.push({brand:'Ninja',mpn:item.variant,name:$('h1').first().text(),offers:{
      '@type':'Offer',price,priceCurrency:'USD',availability:'InStock'
    }});
  }
  const hits=[];
  for(const product of records){
    for(const offer of offers(product.offers)){
      if(!match(item,product,offer,model))continue;
      const seller=offer.seller?.name??offer.seller;
      const origin=new URL(item.url).origin;
      const firstParty=seller?.['@id']===origin+'/#organization' &&
        ({'https://www.abt.com':'Abt','https://www.seattlecoffeegear.com':'Seattle Coffee Gear',
          'https://www.roastn.com':'RoastN'})[origin]===item.store;
      if(seller&&!firstParty&&simple(seller)!==simple(item.store))return {status:'review',reason:'different seller'};
      if(excluded.test([product.name,offer.name,$('h1').first().text()].join(' '))||
        (offer.itemCondition&&suffix(offer.itemCondition)!=='newcondition')||
        (product.itemCondition&&suffix(product.itemCondition)!=='newcondition')||
        offer.eligibleCustomerType||offer.validForMemberTier||offer.priceSpecification?.validForMemberTier)
        return {status:'excluded',reason:'condition, bundle or restricted offer'};
      const stock=suffix(offer.availability);
      if(offer.priceCurrency!=='USD'||!/^\d{1,6}(\.\d{1,2})?$/.test(String(offer.price))||Number(offer.price)<=0)
        return {status:'review',reason:'no standalone USD price'};
      const price=Number(offer.price);
      let url=item.url;
      if(offer.url){
        const target=new URL(offer.url,item.url);
        if(target.origin!==new URL(item.url).origin||target.username||target.password)
          return {status:'review',reason:'different offer destination'};
        if(target.searchParams.has('sku')||target.searchParams.has('variant')){
          if(new URL(item.url).searchParams.get('country')==='US')target.searchParams.set('country','US');
          url=target.href;
        }
      }
      hits.push({stock,price,url,time:deadlines(r,offer)});
    }
  }
  if(!hits.length)return {status:'review',reason:records.length?'exact variant unconfirmed':'no product data'};
  const {price,stock,url,time}=hits[0];
  if(hits.some(x=>x.price!==price||x.stock!==stock))return {status:'review',reason:'conflicting structured offers'};
  if(stock!=='instock')return {status:'unavailable',reason:stock||'no stock evidence',price};
  const meta=$('meta[property="product:availability"]').attr('content');
  if((meta&&simple(meta)!=='instock')||$('button[name="add"]:disabled,.price--sold-out').length)
    return {status:'review',reason:'stock conflict',price};
  const stated=$('meta[property="product:price:amount"],meta[property="og:price:amount"]').first().attr('content');
  // US storefronts may include grouping in the display price, never infer decimal commas.
  const display=/^\d{1,3}(?:,\d{3})+(?:\.\d{2})?$/.test(stated)?stated.replaceAll(',',''):stated;
  if(stated&&Number(display)!==price)return {status:'review',reason:'price conflict'};
  if(!time||hits.some(x=>!x.time))return {status:'stale',reason:'expired or invalid time',price};
  const expiresAt=hits.map(x=>x.time.expiresAt).sort()[0];
  const snapshotUntil=hits.map(x=>x.time.snapshotUntil).sort()[0];
  return {status:'matched',price,url,stock:'In stock',model:model.model,market:'US',currency:'USD',
    condition:'new',bundle:false,affiliate:false,approved:false,shipping:null,...time,expiresAt,snapshotUntil};
}
