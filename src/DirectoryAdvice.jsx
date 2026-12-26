import React from 'react';
import {ArrowRight,Coffee,Scales,Ruler} from '@phosphor-icons/react';
import {A} from './ui.jsx';
import {comparisonGuides,pairPath} from './compare.mjs';
import {findMachine} from './catalog.mjs';

const questions=[
 ['Does BrewChoice search every store when I type?',
  <>The search box checks the models and US sellers we track. A search for a store shows its own price on each matching card. Open the price list to see competing offers for the same machine. A missing model may be outside our coverage or have too few comparable offers. It could still be available elsewhere.</>],
 ['How do I compare coffee makers across different budgets?',
  <>Choose Compare on your first machine, change the budget or brewing style, then add another model. You can keep up to four on your list. Open the comparison to check the extra features you get at each price. When the cheaper option already makes your usual drink and fits the space, look at supplies and cleanup before paying for an upgrade.</>],
 ['How do I find the exact model a store sells?',
  <>Search for the model code or UPC on its listing. For example, BES450 identifies the Breville Bambino, while BES500 identifies the Bambino Plus. Open the specifications to check the full US version and barcode. A different finish, a grinder bundle or a refurbished unit can change what you’re buying.</>],
 ['Which coffee maker fits a small counter?',
  <>Open Filters and enter your available width. A machine needs enough room for its body, plus space to open the lid or remove the water tank. The <A to="/tools/kitchen-fit/">kitchen fit checker</A> also lets you compare height and depth against your own measurements.</>],
 ['Is a pod machine cheaper than a drip coffee maker?',
  <>Compare what you spend to fill your own mug. Divide a box of pods by the number of drinks you make with it. For drip coffee, include grounds and filters, then divide by the cups you actually drink. Use the <A to="/tools/coffee-cost-calculator/">coffee cost calculator</A> to see how those small differences add up over a year.</>],
 ['Why do several stores show the same lowest price?',
  <>Retailers sometimes list the same machine at exactly the same price. Open the offers and compare delivery charges, pickup requirements and return policies. A slightly higher item price can still give you a lower checkout total once shipping is included.</>],
 ['How often are prices checked?',
  <>We check listed US prices every three days. We compare new machines when we can match at least three sellers to the same version. Missing or expired quotes drop out of the comparison. Confirm the price and availability at the store before you order. <A to="/methodology/">See how we compare offers.</A></>],
];

const routines=[
 ['ninja-pb051','A quick cup before work','style=Single+serve','See single-serve coffee makers',
  'If two people leave the house an hour apart, a full pot can sit untouched. The Ninja PB051 lets each person choose a pod or loose grounds. The AeroPress Original suits someone who already boils water for tea and enjoys making one drink by hand.',
  'Check the size of the mug you take out the door. A 16 oz tumbler takes more than the AeroPress Original’s 10 oz chamber can hold at once. You could brew a stronger cup and add water, or choose a machine with a larger serving setting.'],
 ['cuisinart-dcc-3200nas','Coffee for a family or a shared office','style=Drip&batch=batch','Compare drip coffee makers',
  'When everyone eats breakfast together, start with the total volume you pour in the busiest fifteen minutes. Four 10 oz mugs require 40 oz before anyone asks for seconds. The Cuisinart 14-Cup lets you schedule a large pot. The OXO Brew 8-Cup can switch to a single mug on quieter days.',
  'For staggered breaks, compare the carafes. Breville sells a glass Luxe Brewer under BDC415 and an insulated version under BDC465. If the pot usually travels from the kitchen to a meeting table, the thermal carafe can keep coffee warm away from the brewer.'],
 ['breville-barista-express-impress','Espresso and lattes for two','style=Espresso&grinder=yes','See espresso machines with grinders',
  'Think about which step takes you longest. The Barista Express BES870XL leaves you to tamp the coffee by hand. The Express Impress BES876 assists with tamping, but you still steam the milk yourself. Paying for that upgrade makes sense when preparing the coffee is the part you want help with.',
  'For a household making two lattes back to back, milk may take more attention. Compare the Bambino Plus with the Barista Touch. Both can texture milk automatically. The Touch also grinds beans, which matters if you have no grinder and very little room for another appliance.'],
 ['chemex-classic-6','Coffee on a narrow counter','width=9','See machines up to 9 inches wide',
  'A Chemex Six Cup Classic doubles as the serving vessel. You can clear the counter once the coffee is poured, provided you have somewhere safe to store the glass. Count the kettle and space for pouring in your measurements. A narrow brewer can still take up quite a bit of working room.',
  'If you prefer iced coffee, the OXO Compact Cold Brew makes concentrate ahead of time. Check the space in your refrigerator for the finished batch. The volume of concentrate alone tells you little about how many drinks you’ll get because the amount of water or milk you add changes the serving size.']
];
function RoutineGuide(){
 return <section className="dir-lesson">
  <header><h2>Which coffee maker is best for your routine?</h2>
   <p>Choose the morning that sounds most like yours. Each link opens a filtered list so you can check prices and compare the models that fit.</p>
   <A to="/finder/">Get a personal shortlist →</A>
  </header>
  <div>{routines.map(([id,title,query,action,first,second])=>{
   const item=findMachine(id);
   return <article key={id}>
    <A to={'/machines/'+id+'/'}><img src={item.image} alt={item.name} width="112" height="126" loading="lazy"/></A>
    <div><h3>{title}</h3><p>{first}</p><p>{second}</p><A to={'/machines/?'+query}>{action} →</A></div>
   </article>;
  })}</div>
 </section>;
}
function PriceGuide(){
 return <section className="dir-lesson dir-cost">
  <header><h2>What will your coffee maker cost in the first year?</h2>
   <p>Add the delivered price, any equipment you still need and a year of supplies. The examples here use illustrative prices so you can substitute your own.</p>
   <A to="/tools/coffee-cost-calculator/">Calculate your coffee costs →</A>
  </header>
  <div>
   <article><h3>Check the delivered price first</h3>
    <p>Imagine two shops listing the same model. One asks $119 with $15 shipping. The other charges $129 and ships free. The second shop costs <strong>$5 less before tax</strong>. Check delivery to your ZIP code, especially when the lowest offer mentions store pickup. An unknown shipping charge is still an open question.</p>
    <p>Open the price history for the exact model before deciding whether to wait. A single recorded price gives you a starting point. With several observations you can see whether the price keeps returning to the same level. Check which seller offered that price and whether it delivers to you.</p>
   </article>
   <article><h3>Compare the cost per mug</h3>
    <p>Say an $18 box of 24 pods makes 24 drinks. Each costs 75 cents. A $12 bag of ground coffee that makes 30 drinks costs 40 cents per mug. Allow another 5 cents for a filter per mug. At two drinks a day, the 30-cent difference adds up to <strong>$219 a year</strong>.</p>
    <p>Use the servings you actually finish. If you brew six cups and pour two away every morning, divide the cost of that pot by four. If your travel mug takes two pods, count both. Milk, cleaning supplies and electricity can also change your total.</p>
   </article>
   <article><h3>Decide when an upgrade pays for itself</h3>
    <p>In the example above, spending $90 more on a machine that uses grounds would take 300 drinks to recover. That’s <strong>150 days at two drinks a day</strong>. For someone who makes coffee only on weekends, the same savings take much longer. Include a grinder or kettle in the starting cost only when you still need to buy one.</p>
   </article>
  </div>
 </section>;
}

export function DirectoryAdvice(){
 return <>
  <section className="dir-guide">
   <h2>How to compare coffee makers</h2>
   <div>
    <article>
     <Coffee size={28} aria-hidden="true"/><h3>One mug or a full pot?</h3>
     <p>Start with the mug you use every morning. Two 12 oz mugs need 24 oz of brewed coffee. The cup count printed on a carafe can refer to much smaller servings.</p>
     <p>The OXO Brew 8-Cup can brew into a mug or a thermal carafe. The Cuisinart 14-Cup gives a larger household more room for refills. For a travel mug, the Ninja PB051 reaches 24 oz with grounds, but its pod settings are smaller.</p>
     <A to="/best/drip-coffee-makers/">Browse drip coffee makers →</A>
    </article>
    <article>
     <Scales size={28} aria-hidden="true"/><h3>Do you already own a grinder?</h3>
     <p>The Breville Bambino leaves grinding to you. The Barista Express has a grinder built in. If you buy whole beans, include a separate espresso grinder in the Bambino budget before comparing the two machines.</p>
     <p>Think about milk drinks too. Moving from the Bambino to the Plus adds automatic milk texturing. Both models still need ground coffee, so paying more for the Plus won’t replace a grinder.</p>
     <A to="/best/espresso-machines/">Compare espresso setups →</A>
    </article>
    <article>
     <Ruler size={28} aria-hidden="true"/><h3>How much space is free?</h3>
     <p>Measure between the appliances that stay on your counter. The OXO Brew 8-Cup measures 7 inches wide and the Cuisinart 14-Cup measures 9 inches. In a narrow kitchen those two inches may decide where your brewer can go.</p>
     <p>Check how you’ll fill it, too. A tall cabinet can block a top lid. Leave enough room in front to lift out a carafe without moving the machine each morning.</p>
     <A to="/best/small-kitchens/">See compact models →</A>
    </article>
   </div>
  </section>
  <section className="dir-pairs">
   <h2>Coffee makers side by side</h2>
   <div>{comparisonGuides.map(g=><A key={g.title} to={pairPath(g.ids)}>
    <span>{g.ids.map(id=><img key={id} src={findMachine(id).image} alt="" loading="lazy" width="90" height="90"/>)}</span>
    <h3>{g.title}<ArrowRight size={18} aria-hidden="true"/></h3>
    <p>{g.description}</p>
   </A>)}</div>
  </section>
  <RoutineGuide/>
  <PriceGuide/>
  <section className="dir-questions">
   <div><h2>Before you buy</h2><p>Need help narrowing the list?</p>
    <A to="/finder/">Try the coffee maker finder →</A></div>
   <div>{questions.map(([question,answer])=><details key={question}>
    <summary>{question}</summary><p>{answer}</p>
   </details>)}</div>
  </section>
 </>;
}
