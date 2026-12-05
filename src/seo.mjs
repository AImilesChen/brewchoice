import {brandSummaries, categories, featured, slug} from './catalog.mjs';
import {guides} from './content.mjs';
import {toolConfigs, toolName} from './tools.mjs';
import {budgetGuidePath} from './shopping.mjs';

export const productionOrigin = 'https://brewchoice.cc';

const buyingGuides = guides.filter(([, group]) => group === 'Buying');
const homepageTools = ['kitchen-fit', 'coffee-cost-calculator', 'coffee-ratio-calculator'];

// The sitemap and HTML metadata use the same list of reviewed, public pages.
export const searchPages = new Map([
  ['/', ['Find the Best Coffee Maker for You', 'Compare drip, espresso and single-serve coffee makers by brewing style, budget and counter space. Get matched with the free Coffee Maker Finder.']],
  ['/best/', ['Coffee Maker Picks by Type, Budget & Use', 'Compare coffee maker picks by brewing style, budget and space. See model trade-offs, side-by-side comparisons and practical buying tips.']],
  [budgetGuidePath, ['Coffee Makers by Budget', 'Explore five US coffee maker budgets from under $50 to under $500. Compare brewer types, equipment costs and examples, then set your limit in the Finder.']],
  ['/machines/', ['Coffee Maker Catalog', 'Browse coffee machine specifications by brand and brewing style, and choose models to compare side by side.']],
  ['/finder/', ['Coffee Maker Finder', 'Get a coffee maker shortlist based on your drinks, budget, serving size, counter space and daily routine.']],
  ['/compare/', ['Compare Coffee Makers Side by Side', 'Compare up to four coffee makers by capacity, coffee format, dimensions, care and ownership cost.']],
  ['/compare/keurig-k-slim-vs-oxo-brew-8-cup/', ['Keurig K-Slim vs OXO Brew 8-Cup', 'Compare the Keurig K-Slim pod brewer and OXO Brew 8-Cup drip machine by serving size, coffee format and daily use.']],
  ['/best/small-kitchens/', ['Coffee Makers for Small Kitchens', 'Browse coffee makers with published body widths up to 9 inches, then check lid and water-tank clearance.']],
  ['/best/sharing-a-pot/', ['Coffee Makers for Sharing a Pot', 'Compare brewers that can make a batch of coffee. Check carafe capacity, dimensions and how each machine brews.']],
  ['/tools/', ['Free Coffee Maker Tools and Calculators', 'Check counter fit, estimate cost per cup, calculate coffee and water amounts, and plan your coffee maker care.']],
  ['/guides/', ['Coffee Maker Buying and Care Guides', 'Learn how to choose a coffee maker, measure counter space, estimate coffee costs and find the right care instructions.']],
  ['/methodology/', ['How We Choose and Compare Coffee Makers', 'See which sources and specifications BrewChoice uses to compare U.S. coffee makers and match models in the Finder.']],
  ...categories.map(([name, description]) => ['/best/' + slug(name) + '/', [name, description]]),
  ...brandSummaries.map(([brand, description]) => ['/brands/' + slug(brand) + '/', [brand + ' Coffee Makers', description]]),
  ...featured.map(machine => ['/machines/' + machine.id + '/', [machine.name + ' Specs and Buying Guide', machine.detail + ' ' + machine.tradeoff]]),
  ...buyingGuides.map(([name, , description]) => ['/guides/' + slug(name) + '/', [name, description]]),
  ...homepageTools.map(id => ['/tools/' + id + '/', [toolName(id), toolConfigs[id]?.desc ??
    'Enter your coffee maker dimensions and available counter space. Check width, depth and clearance to open the lid.']]),
]);
