export const guides=[
 ['How to choose a coffee maker for your routine','Buying','Work through drinks, budget, daily tasks and space before you shortlist.',[
  ['Start with the drinks you want','Write down what you want to make. Read each model’s documented brewing and milk capabilities against the list. Mark required functions you still need to verify.'],
  ['Separate the purchase budget from ongoing costs','Set a budget for the machine. Decide whether it also covers a grinder or other accessories, then check what the store includes. Compare consumables using the same serving size and time period.'],
  ['Think through daily use','Review prep, refilling, cleaning and milk steps for the exact model. Measure the width, depth, height and access space before deciding.'],
  ['Check the store','Confirm the exact model, condition, currency, shipping and returns with the seller. Checkout and order support happen with the merchant.'],
 ]],
 ['What to measure before buying a coffee maker','Buying','Check the footprint and the space needed to open and refill it.',[
  ['Write down all three dimensions','Check the widest, deepest and tallest part of the machine. Record the units from the manufacturer and compare them to the space you have.'],
  ['Allow space for access','Check whether the tank lifts out, where the cord sits and whether lids or handles open under a cabinet. Leave enough room for the carafe and any accessories.'],
 ]],
 ['How to read a coffee-to-water ratio','Brewing','Understand what 1:R means and convert it into a useful starting amount.',[
  ['Use the units consistently','In our ratio calculator, 1:R means one part coffee to R parts water by mass. Use grams for both. Multiply the coffee dose by R to find the planned water mass.'],
  ['Keep espresso yield separate','The espresso ratio calculator describes beverage mass in the cup, so its output is not the amount of water in the machine reservoir.'],
 ]],
 ['What to include in your coffee cost estimate','Buying','Make estimates comparable by using the same assumptions.',[
  ['Start with one serving','Record the package price, package weight and amount of coffee used per serving. Add consumables you want to count, such as a paper filter.'],
  ['Choose a time period','Use the same servings per week and time period for every routine. Include the machine price separately when calculating ownership costs.'],
 ]],
 ['How to find your machine’s care instructions','Maintenance','Start with the exact model and locate its manufacturer documentation.',[
  ['Match the model number','Find the identifier on the rating plate, packaging or original manual. Search the manufacturer’s product support page for that exact version.'],
  ['Follow the manual for care','Use the listed cleaning and descaling procedures. If there is an electrical fault, turn the appliance off and contact the manufacturer instead of opening it.'],
 ]],
];
export const guideGroups=[...new Set(guides.map(g=>g[1]))];
export const temuOfferPath='/offers/temu/';
export const temuOfferTitle='Temu Offer for Eligible Shoppers';
export const policyRoutes=['about','contact','methodology','affiliate-disclosure','privacy','terms','cookies','purchasing-and-returns'];
export function policyContent(config){
 const {ownerName,contactEmail,effectiveDate}=config;
 const identity=ownerName?'BrewChoice is operated by '+ownerName+', an individual based in mainland China.':'BrewChoice is operated by an individual based in mainland China.';
 return {
 '/about/':['About BrewChoice','We provide English-language coffee maker information, comparisons and free tools with initial coverage focused on the US market.',identity],
 '/contact/':['Contact BrewChoice','Contact us about a product correction, broken link, website question or privacy request. For orders, shipping, returns or warranty, contact the merchant where you placed the order.'],
 '/methodology/':['How we choose and compare coffee makers','We check specifications against the exact retailer listing when available and use manufacturer documentation for additional details such as maintenance. Product pages identify the review source and date. We distinguish research from any explicitly documented hands-on tests.','Finder separates confirmed matches from models with missing evidence for your requirements. A U.S. budget requires a current price strictly below your limit. We compare new machine prices before tax and shipping. We use up to 4 points for workflow, 3 for serving size, 2 for a second drink and 2 for easier care. Required features earn no extra points. Ties favor more complete specifications and then a stable model ID. We do not score commissions or unverified running costs.','We check selected U.S. listings every three days. A model needs at least three distinct stores showing the same version in stock to appear on the price board. Prices and availability may change between checks. Check the exact version and available seller terms before buying.'],
 '/affiliate-disclosure/':['Affiliate Disclosure','Some links may earn us a commission if a qualifying purchase is made. We identify commission-earning links on the page when they are present.','Commission rates do not determine Finder rankings. The retailer handles the sale and order support.'],
 '/privacy/':['Privacy Policy',identity,
  'Cloudflare provides website delivery. When you request a page, Cloudflare receives technical request information such as your IP address, browser information and the requested address to deliver and protect the site. See Cloudflare’s privacy policy for service-provider information.',
  'Finder answers and calculations are processed in your browser. Search terms and selected filters can appear in page addresses. Price notes and machine cost estimates are stored in this tab for the session. When you save products, a comparison or a brewing recipe, your browser keeps the model identifiers or recipe inputs locally until you remove them or clear site storage. Read the Cookie and Local Storage Notice for instructions.',
  'If you allow affiliate tracking, Skimlinks may process information such as your IP address and browser identifiers, and use cookies to attribute retailer referrals and eligible purchases. Manage this preference in the Cookie and Local Storage Notice.',
  'When you visit an external merchant, its own privacy notice applies. BrewChoice does not collect order information or process checkout.',
  ...(contactEmail?['If you email us, we receive your address and message so we can respond. We keep correspondence for as long as needed to respond or meet applicable obligations. Use the contact below to request access, correction or deletion where applicable. Please avoid sending payment information or other sensitive details.']:[])
 ],
 '/terms/':['Terms of Use',identity,'BrewChoice provides information and free decision tools for general use. Results depend on the product coverage, the information available and the preferences you enter. Estimates are not guarantees.','External merchants set the purchase price, availability, shipment and return terms. Check the product version and manufacturer guidance before buying or using any product. Nothing in these terms limits rights you cannot waive under applicable law.'],
 '/cookies/':['Cookie and Local Storage Notice','BrewChoice uses local browser storage to keep model identifiers for your shortlist and comparisons, calculator inputs for recipes you save, and your affiliate tracking preference. Price notes and machine cost inputs use session storage in the current tab. Use Clear my prices or Reset cost inputs on the model page to remove those entries. You can remove recipes on the Saved page, clear product lists on the site or clear all site storage using your browser settings.','Affiliate tracking is off by default. If you allow it, Skimlinks may use cookies on eligible retailer links to attribute eligible purchases to BrewChoice. Update your preference below at any time. Third-party retailers have their own storage and privacy practices.'],
 '/purchasing-and-returns/':['Buying Through Our Links','Confirm the exact product model, current price, shipping and return terms with the seller before ordering. BrewChoice does not process payments or ship products.','For cancellations, refunds, returns and warranties, contact the merchant or manufacturer as appropriate. Your applicable consumer rights are unaffected.'],
 };
}
