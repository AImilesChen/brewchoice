import {collections} from './collections.mjs';
import {dealInventory} from './deals.mjs';
import {productMetadata,buildQuotes} from './product-market.mjs';
import {guidesById} from './product-guides.mjs';
import {brandSummaries, categories, compactKitchenOrder, compactKitchenPath, dripGuidePath, espressoGuidePath, findMachine, singleServeGuidePath, singleServeOrder, slug} from './catalog.mjs';
import {guidePages,stories,handbook} from './guide-library.mjs';
import {toolConfigs, toolName} from './tools.mjs';
import {budgetGuidePath} from './shopping.mjs';
import {comparisonGuides, pairPath} from './compare.mjs';
import {batchModelOrder, sharingPotPath} from './batch-capacity.mjs';

export const productionOrigin = 'https://brewchoice.cc';

const listed=new Set(dealInventory(buildQuotes(Date.now())).map(row=>row.item.id));
const buyingCategoryData = (path, breadcrumb, name, modelIds) => ({
  '@context':'https://schema.org',
  '@graph':[
    {
      '@type':'BreadcrumbList',
      itemListElement:[['Home','/'],['Best Picks','/best/'],[breadcrumb,path]].map(([name,path],index)=>({
        '@type':'ListItem',position:index+1,name,item:productionOrigin+path,
      })),
    },
    {
      '@type':'ItemList',
      name,
      itemListElement:modelIds.filter(id=>listed.has(id)).map((id,index)=>({
        '@type':'ListItem',position:index+1,name:findMachine(id).name,url:productionOrigin+'/machines/'+id+'/',
      })),
    },
  ],
});

function comparisonSchema(path,guide){
  const title=guide?.title||'Compare Coffee Makers Side by Side';
  const trail=[['Home','/'],['Compare','/compare/']];
  if(guide)trail.push([title,path]);
  const links=guide
    ? guide.ids.map(id=>[findMachine(id).name,'/machines/'+id+'/'])
    : comparisonGuides.map(pair=>[pair.title,pairPath(pair.ids)]);
  return {'@context':'https://schema.org','@graph':[
    {'@type':'WebPage',name:title,url:productionOrigin+path},
    {'@type':'BreadcrumbList',itemListElement:trail.map(([name,to],i)=>({
      '@type':'ListItem',position:i+1,name,item:productionOrigin+to
    }))},
    {'@type':'ItemList',name:guide?title:'Popular coffee maker comparisons',
      itemListElement:links.map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,url:productionOrigin+to}))}
  ]};
}


function readingSchema(row){
  const hub=row===handbook;
  const url=productionOrigin+row.path;
  const crumbs=[['Home','/'],['Guides','/guides/']];
  if(!hub)crumbs.push([row.title,row.path]);
  return {'@context':'https://schema.org','@graph':[
    {'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,path],i)=>({
      '@type':'ListItem',name,position:i+1,item:productionOrigin+path
    }))},
    {'@type':hub?'CollectionPage':'Article',name:row.title,headline:row.title,
      description:row.description,url,image:productionOrigin+'/assets/'+row.image+'.webp',
      dateModified:row.updated,author:{'@type':'Organization',name:'BrewChoice',url:productionOrigin+'/methodology/'},
      ...(hub?{mainEntity:{'@type':'ItemList',itemListElement:stories.map((story,i)=>({
        '@type':'ListItem',position:i+1,name:story.title,url:productionOrigin+story.path
      }))}}:{mainEntityOfPage:url,articleSection:row.group})},
  ]};
}

export const structuredDataByPath = new Map([
  ...guidePages.map(row=>[row.path,readingSchema(row)]),
  ['/compare/',comparisonSchema('/compare/')],
  ...comparisonGuides.map(guide=>{
    const path=pairPath(guide.ids);
    return [path,comparisonSchema(path,guide)];
  }),
  ['/finder/',{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'Home',item:productionOrigin+'/'},
    {'@type':'ListItem',position:2,name:'Coffee Maker Finder',item:productionOrigin+'/finder/'}
  ]}],
  [singleServeGuidePath, buyingCategoryData(singleServeGuidePath, 'Single Serve', 'Single-serve coffee makers', singleServeOrder)],
  [compactKitchenPath, buyingCategoryData(compactKitchenPath, 'Small Kitchens', 'Coffee makers for small kitchens', compactKitchenOrder)],
  [sharingPotPath, buyingCategoryData(sharingPotPath, 'A Pot to Share', 'Coffee makers for families', batchModelOrder)],
]);


const homepageTools = ['kitchen-fit', 'coffee-cost-calculator', 'coffee-ratio-calculator'];

// The sitemap and HTML metadata use the same list of reviewed, public pages.
export const searchPages = new Map([
  ['/', ['Best Coffee Maker Picks & Price Comparison', 'Find the best coffee maker for your budget. Compare prices, price history and features for drip, espresso, single-serve and cold brew coffee makers.']],
  ['/best/', ['Best Coffee Makers by Budget & Brewing Style', 'Find the best coffee maker for your home. Compare drip, espresso and single-serve picks, check prices across US stores and see which features are worth paying for.']],
  [budgetGuidePath, ['Best Budget Coffee Makers Under $50 to $1,000', 'Find the best coffee maker for your budget, from under $50 to $1,000. Compare US store prices, features, running costs and worthwhile upgrades.']],
  ['/machines/', ['Compare Coffee Makers by Price, Type & Size', 'Compare coffee makers by price, brewing style and counter space. Check US store offers, compare models side by side and find one that fits your kitchen.']],
  ['/finder/', ['Coffee Maker Finder Quiz – Which Coffee Maker Should I Buy?', 'Take our coffee maker quiz to match your drinks, budget and counter space with suitable models. See the trade-offs and compare US store prices.']],
  ['/deals/', ['Coffee Maker Deals & Price Comparison', 'Compare coffee maker prices across US stores. Find the lowest listed prices for espresso, drip and single-serve coffee makers and check price history.']],
  ['/compare/', ['Coffee Maker Comparison Tool – Compare Coffee Makers', 'Compare coffee makers side by side by price, size, brewing features and running costs. Find the best coffee maker for your kitchen and budget.']],
  ...comparisonGuides.map(guide=>[pairPath(guide.ids),[guide.title,guide.description]]),
  [compactKitchenPath, ['Best Coffee Makers for Small Kitchens', 'Compare compact coffee makers by width, depth, and lid clearance. Filter by your counter measurements and see which machines fit before you buy.']],
  [sharingPotPath, ['Best Coffee Makers for Families & Large Batches', 'Compare coffee makers for sharing a pot. Calculate how many mugs you need, then compare carafe capacity, keep-warm options, and small-batch settings.']],
  ['/tools/', ['Free Coffee Maker Tools & Calculators', 'Check if a coffee maker fits your counter, estimate the cost per cup, and calculate how much coffee and water to use.']],
  ['/methodology/', ['How We Choose and Compare Coffee Makers', 'See which sources and specifications BrewChoice uses to compare U.S. coffee makers and match models in the Finder.']],
  ...categories.map(([name, description]) => ['/best/' + slug(name) + '/', [name, description]]),
  [dripGuidePath, ['Best Drip Coffee Makers by Brewing Needs', 'Compare drip coffee makers for a single mug, a shared pot, or a scheduled brew. See carafe types, batch options, and countertop dimensions.']],
  [espressoGuidePath, ['Best Home Espresso Machines Compared', 'Compare home espresso machines by grinder, tamping, milk steaming, and setup costs. See three Breville picks and what each does for you.']],
  [singleServeGuidePath, ['Best Single-Serve Coffee Makers: Pods & Grounds', 'Compare single-serve coffee makers for K-Cups, ground coffee, or both. Check cup sizes, counter space, and cost per cup before you buy.']],
  ...brandSummaries.map(([brand, description]) => ['/brands/' + slug(brand) + '/', [brand + ' Coffee Makers', description]]),
  ...Object.keys(guidesById).map(id=>['/machines/'+id+'/',productMetadata(findMachine(id))]),
  ...guidePages.map(row=>[row.path,[row.seo,row.description]]),
  ...Object.entries(collections).map(([path,g])=>[path,[g.title,g.description]]),
  ...homepageTools.map(id => ['/tools/' + id + '/', [toolName(id), toolConfigs[id]?.desc ??
    'Enter your coffee maker dimensions and available counter space. Check width, depth and clearance to open the lid.']]),
]);
