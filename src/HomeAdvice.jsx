import React from 'react';
import {A} from './ui.jsx';
import {machinePath, toolPath} from './cards.jsx';
import {pairPath} from './compare.mjs';
import {budgetGuidePath} from './shopping.mjs';

export function QuickPick() {
  return <div className="bc-reading bc-intro">
    <p>For one mug on weekdays and a full pot on weekends, our pick is the <A to={machinePath('oxo-brew-8-cup')}>OXO Brew 8-Cup</A>. It handles both with ground coffee. Prefer pods or a morning latte? <A to="#by-type">Choose by brewing style</A> or <A to="#by-budget">start with your budget</A>.</p>
  </div>;
}

export function TypeAdvice() {
  return <div className="bc-reading bc-advice">
    <article>
      <h3>Drip coffee for a family</h3>
      <p>Count the mugs you pour before everyone leaves. Three 12-ounce mugs take 36 ounces of coffee. Check the carafe volume against that number, since a brewer’s “cup” can be much smaller than yours. The <A to={machinePath('cuisinart-dcc-3200nas')}>Cuisinart 14-Cup</A> is a good fit when you want a large pot ready on a schedule.</p>
    </article>
    <article>
      <h3>Single serve for a travel mug</h3>
      <p>The <A to={machinePath('ninja-pb051')}>Ninja Pods &amp; Grounds</A> makes sense if two people like different coffees. One can use a pod and the other can scoop grounds into the basket. Check the serving size for each method. On this model, filling a 24-ounce travel mug in one brew requires grounds.</p>
    </article>
    <article>
      <h3>Espresso for lattes</h3>
      <p>Decide how much you enjoy steaming milk. The Bambino gives you a manual steam wand, while the Bambino Plus can texture milk for you. Both take up little counter width, but whole beans call for a separate grinder. <A to={pairPath(['breville-bambino','breville-bambino-plus'])}>Compare the two Bambinos</A> before paying extra for automatic milk preparation.</p>
    </article>
    <article>
      <h3>Cold brew for the fridge</h3>
      <p>Choose a cold brew maker if you like to prepare coffee ahead. The <A to={machinePath('oxo-compact-cold-brew')}>OXO Compact</A> makes concentrate that you dilute to taste. Its 24-ounce brew container holds the grounds and water together. Expect less liquid after draining, and leave space in the fridge for the finished concentrate.</p>
    </article>
    <article>
      <h3>Pour-over for a slower morning</h3>
      <p>The <A to={machinePath('chemex-classic-6')}>Chemex Six Cup</A> holds 30 fluid ounces. That fills two 12-ounce mugs with six ounces left over. It suits a couple who enjoy pouring by hand and drinking from the same batch. For six full mugs at breakfast, look at <A to="/best/sharing-a-pot/">larger brewers</A> instead.</p>
    </article>
    <article>
      <h3>Grind and brew in one machine</h3>
      <p>The <A to={machinePath('breville-grind-control')}>Breville Grind Control</A> lets you start with whole beans and brew a mug or carafe without moving grounds between appliances. The trade-off is cleanup. You have a grinder and brew basket to maintain. A separate grinder gives you more freedom to switch between drip and espresso.</p>
    </article>
  </div>;
}

export function BudgetAdvice() {
  return <div className="bc-reading bc-advice bc-budget-advice">
    <article>
      <h3>What’s worth buying under $100?</h3>
      <p>Already own a kettle? A manual brewer leaves more of your budget for beans. The AeroPress Original makes up to 10 ounces per press, while the Chemex can serve two people in one batch. For a quick cup without heating water separately, check the <A to="/machines/?under=100">coffee makers under $100</A> for an electric single-serve option.</p>
    </article>
    <article>
      <h3>What does $100 to $300 add?</h3>
      <p>At this budget, spend on a feature you’ll use most mornings. A programmable start helps when the whole household gets up at once. An insulated carafe earns its keep when the second person gets up an hour later. If you brew straight into a mug, prioritize a dedicated small-batch setting.</p>
    </article>
    <article>
      <h3>When is it worth spending more?</h3>
      <p>For espresso, price the whole setup. Compare the cost of a Bambino plus an espresso grinder with a <A to={machinePath('breville-barista-express')}>Barista Express</A> that includes one. Already have a grinder you like? Put the difference toward a feature you still need, such as automatic milk steaming. See our <A to={budgetGuidePath}>budget guide</A> for more trade-offs.</p>
    </article>
  </div>;
}

const pairNotes = {
  'breville-luxe-brewer-glass': 'Choose glass if you serve the whole pot at breakfast and like to see how much is left. Choose thermal if you carry the pot to your desk and pour refills over the morning. Check the carafe type on the store page because both machines share the Luxe Brewer name.',
  'breville-barista-touch': 'Both machines can grind beans and texture milk. The difference comes before you pull the shot. With the Barista Touch, you prepare the puck yourself. The Oracle Jet automates that step. You still move the portafilter into place and clean it after brewing.',
};
export function PairAdvice({id}) {
  return pairNotes[id] && <div className="bc-reading bc-pair-note"><p>{pairNotes[id]}</p></div>;
}

export function PriceAdvice() {
  return <section className="bc-wrap bc-reading bc-value" id="compare-coffee-maker-prices">
    <div>
      <h2>How to spot a good coffee maker deal</h2>
      <p>Two listings can look identical until you check the model code or add shipping. Here’s how to decide which offer to take.</p>
      <A to="/deals/">Compare prices across stores →</A>
    </div>
    <div>
      <article>
        <h3>Match the model number</h3>
        <p>Search for the code printed on the box or in the listing. For example, Breville uses BES450 for the Bambino and BES500 for the Bambino Plus. A lower price on the first buys a different machine. Check the finish, included accessories and condition before you compare the totals.</p>
      </article>
      <article>
        <h3>Read the price history</h3>
        <p>The price gap shows the difference between stores for the same model. To see whether the lowest offer is unusual, open the <A to={machinePath('breville-bambino')+'#history'}>price history</A> and look at the daily lows over 30 days. A single observation gives you a starting point. Wait for more checks before treating it as a trend.</p>
      </article>
      <article>
        <h3>Compare the cost per cup</h3>
        <p>For two cups a day, a difference of just 20 cents per serving adds up to $146 a year. Enter your own coffee price and dose in the <A to={toolPath('coffee-cost-calculator')}>coffee cost calculator</A>. Add the cost of filters, then compare that figure with what you pay per pod for the same size drink.</p>
      </article>
    </div>
  </section>;
}
