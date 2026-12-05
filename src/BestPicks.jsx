import React from 'react';
import {ArrowRight} from '@phosphor-icons/react';
import {activeOffers, budgetTiers, categories, findMachine, slug} from './catalog.mjs';
import {FeaturedMachine, machinePath, pairPath, toolPath} from './cards.jsx';
import {budgetGuidePath, budgets, useCases} from './shopping.mjs';
import {A, Button, SectionHead} from './ui.jsx';
import './best-picks.css';

const assetPath = file => '/assets/' + file;
const categoryPath = title => '/best/' + slug(title) + '/';

const recommendations = [
  ['oxo-brew-8-cup', 'For a mug or a full pot', 'budget-thermal-drip.webp'],
  ['keurig-k-slim', 'For a quick single cup', 'single.webp'],
  ['breville-bambino-plus', 'For espresso at home', 'budget-compact-espresso.webp'],
];

const additionalBudgets = [
  [50, 'Start with a basic drip brewer and check how many mugs its glass carafe fills.'],
  [300, 'Compare upgraded drip and entry espresso setups. Allow room in your budget for accessories.'],
];

const budgetCosts = [
  ['Machine price', 'Set a limit for the machine itself. If you brew several mugs together, compare the carafe capacity before paying more for extra settings.'],
  ['Equipment to get started', 'Check what comes in the box. If you use whole beans with an espresso machine, leave room for a grinder unless one is built in.'],
  ['Recurring cost', 'Compare the cost of coffee, pods and filters using the same number of cups per week. Keep these costs separate from the machine price.'],
];

const features = [
  ['Built-in grinder', 'Grind whole beans in the same machine and check how the grinder is cleaned.', '/best/built-in-grinder/'],
  ['Automatic milk', 'Compare how each system handles milk and which parts need washing.', '/best/automatic-milk/'],
  ['Glass carafe', 'See the brew level at a glance. Check how the machine keeps the pot warm.', '/best/glass-brewers/'],
];

const buyingFacts = [
  ['Brew size', 'Match the brewer to the amount you actually pour. A carafe’s marked cups can be smaller than a standard mug, so compare volumes in ounces.', 'Compare drip coffee makers', '/best/drip-coffee-makers/'],
  ['Space to use it', 'Measure width, depth and height. Check how far the lid opens and whether you can lift out the water tank underneath a cabinet.', 'Check your counter space', toolPath('kitchen-fit')],
  ['Cost per cup', 'Compare pods, ground coffee and filters for the same number of cups per week. Keep the machine and any grinder in a separate upfront budget.', 'Calculate your coffee cost', toolPath('coffee-cost-calculator')],
];

const comparisons = [
  {
    title: 'OXO Brew 8-Cup vs Keurig K-Slim',
    answer: 'Choose OXO if you switch between a mug and a pot. Choose Keurig for one pod-brewed cup at a time.',
    action: 'See OXO vs Keurig',
    models: [
      ['oxo-brew-8-cup', 'budget-thermal-drip.webp', 'Drip coffee maker', [['Coffee', 'Ground coffee'], ['Serving', 'One mug or a thermal carafe']]],
      ['keurig-k-slim', 'single.webp', 'Single-serve coffee maker', [['Coffee', 'K-Cup pods'], ['Serving', 'One 8, 10 or 12 fl oz cup']]],
    ],
  },
  {
    title: 'Breville Bambino vs Bambino Plus',
    answer: 'Choose Bambino to steam milk yourself. Choose Bambino Plus if you want hands-free milk texturing.',
    action: 'See Bambino vs Bambino Plus',
    models: [
      ['breville-bambino', 'espresso.webp', 'Compact espresso machine', [['Shot options', 'Single or double'], ['Milk system', 'Manual steam wand']]],
      ['breville-bambino-plus', 'budget-compact-espresso.webp', 'Compact espresso machine', [['Shot options', 'Single or double'], ['Milk system', 'Automatic milk texturing']]],
    ],
  },
];

function BuyingLink({to, children}) {
  return <A className="text-link" to={to}>{children}<ArrowRight size={17} aria-hidden="true"/></A>;
}

function BuyingCard({photo, title, description, action, to}) {
  return <article className="home-use-card best-buying-card">
    <img src={assetPath(photo)} alt="" width="900" height="600" loading="lazy" decoding="async"/>
    <div>
      <h3>{title}</h3>
      <p>{description}</p>
      <BuyingLink to={to}>{action}</BuyingLink>
    </div>
  </article>;
}

function BestBudget({standalone = false}) {
  const activePrices = activeOffers();
  const hasOffers = amount => activePrices.some(offer => offer.price < amount);
  const budgetLink = amount => hasOffers(amount) ? '/best/coffee-makers-under-' + amount + '/' : '/finder/?budget=' + amount;
  const budgetAction = amount => hasOffers(amount) ? 'Browse verified offers' : 'Set a $' + amount + ' budget';

  return <section className="home-budget best-section" id="by-budget">
    <div className="shell">
      <h2>{standalone ? 'Explore Five Budget Ranges' : 'Choose by Budget'}</h2>
      <p>{standalone && activePrices.length === 0
        ? 'Pick a price limit to carry into the Finder. These U.S. model examples explain what to look for. Check the retailer for current prices.'
        : 'See what each budget can buy. These examples are based on U.S. listings. Check the retailer for current prices.'}</p>
      <div className="home-budget-grid">
        {budgets.map(([amount, photo, setup, modelId, summary]) => {
          const model = findMachine(modelId);
          return <article key={amount} id={'budget-' + amount}>
            <figure className="home-budget-photo">
              <img src={assetPath(photo)} alt="" width="900" height="600" loading="lazy" decoding="async"/>
              <figcaption>{setup} <span>Illustration</span></figcaption>
            </figure>
            <div className="home-budget-content">
              <h3>Under ${amount}</h3>
              <p>{summary}</p>
              <p className="home-budget-example">Example model <A to={machinePath(modelId)}>{model.name}</A></p>
              <BuyingLink to={budgetLink(amount)}>{budgetAction(amount)}</BuyingLink>
            </div>
          </article>;
        })}
      </div>
      <ul className="best-budget-extra">
        {additionalBudgets.map(([amount, description]) => <li key={amount} id={'budget-' + amount}>
          <h3>Under ${amount}</h3>
          <p>{description}</p>
          <BuyingLink to={budgetLink(amount)}>{budgetAction(amount)}</BuyingLink>
        </li>)}
      </ul>
      {!standalone && <Button className="home-budget-guide" to={budgetGuidePath} kind="secondary">
        Open the budget buying guide <ArrowRight size={17} aria-hidden="true"/>
      </Button>}
    </div>
  </section>;
}

export function BudgetGuide() {
  return <div className="best-picks">
    <header className="shell best-intro budget-guide-intro">
      <nav className="best-breadcrumb" aria-label="Breadcrumb">
        <A to="/">Home</A><span aria-hidden="true">/</span><A to="/best/">Best Picks</A>
        <span aria-hidden="true">/</span><span aria-current="page">By Budget</span>
      </nav>
      <h1>Find a Coffee Maker by Budget</h1>
      <p className="lead">Choose a machine budget in U.S. dollars. Get a sense of which features to look for, then use the Finder to narrow your choices by brewing style, serving size and counter space.</p>
      <nav className="chip-row" aria-label="Jump to a budget range">
        {budgetTiers.map(amount => <A key={amount} className="chip" to={'#budget-' + amount}>Under ${amount}</A>)}
      </nav>
    </header>
    <BestBudget standalone/>
    <section className="shell best-section">
      <SectionHead title="What to Include in Your Coffee Maker Budget"/>
      <ul className="best-copy-grid">
        {budgetCosts.map(([title, explanation]) => <li key={title}>
          <h3>{title}</h3>
          <p>{explanation}</p>
        </li>)}
      </ul>
      <div className="actions budget-cost-actions">
        <BuyingLink to={toolPath('coffee-cost-calculator')}>Calculate your cost per cup</BuyingLink>
        <BuyingLink to="/best/">Compare coffee makers by type</BuyingLink>
      </div>
    </section>
  </div>;
}

function ComparisonModel({id, photo, type, facts}) {
  const machine = findMachine(id);
  return <li className="best-compare-model">
    <figure>
      <img src={machine.image || assetPath(photo)} alt={machine.image ? machine.name : ''} loading="lazy" decoding="async"/>
      {!machine.image && <figcaption>Brewer type illustration</figcaption>}
    </figure>
    <div>
      <h4><A to={machinePath(id)}>{machine.name}</A></h4>
      <p>{type}</p>
      <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  </li>;
}

export function BestPicks({selection, onCompare}) {
  return <div className="best-picks">
    <header className="shell best-intro">
      <nav className="best-breadcrumb" aria-label="Breadcrumb">
        <A to="/">Home</A><span aria-hidden="true">/</span><span aria-current="page">Best Picks</span>
      </nav>
      <h1>Best Coffee Maker Picks</h1>
      <p className="lead">Compare drip, single-serve and espresso coffee makers by what you drink, how much you brew and what you want to spend.</p>
      <div className="actions best-shortcuts">
        <Button to="/finder/">Find my coffee maker</Button>
        <nav aria-label="On this page">
          <Button to="#brewing-style" kind="secondary">By type</Button>
          <Button to="#by-budget" kind="secondary">By budget</Button>
          <Button to="#compare-picks" kind="secondary">Compare</Button>
        </nav>
      </div>
    </header>

    <section className="shell best-section best-start">
      <SectionHead title="Three Coffee Makers to Start With" body="Research-based picks for three different routines."/>
      <div className="three-grid best-grid">
        {recommendations.map(([id, highlight, photo]) =>
          <FeaturedMachine key={id} item={findMachine(id)} highlight={highlight} categoryImage={assetPath(photo)}
            selected={selection.includes(id)} onCompare={onCompare} detailsLabel="View model details"/>)}
      </div>
    </section>

    <section className="best-section best-tint" id="brewing-style">
      <div className="shell">
        <SectionHead title="Browse by Brewing Style" body="Choose the coffee you make most often, then shortlist machines by serving size and daily prep."/>
        <div className="three-grid best-grid">
          {categories.slice(0, 3).map(([title, description, photo]) =>
            <BuyingCard key={title} title={title} description={description} photo={photo + '.webp'} to={categoryPath(title)} action={'Explore ' + title.toLowerCase()}/>)}
        </div>
        <div className="chip-row">
          {categories.slice(3).map(([title, , , label]) => <A key={title} className="chip" to={categoryPath(title)}>{label}</A>)}
        </div>
      </div>
    </section>

    <BestBudget/>

    <section className="shell best-section">
      <SectionHead title="Choose for Your Routine" body="Look at how much you brew and the space you have before picking a model."/>
      <div className="three-grid best-grid">
        {useCases.map(([title, to, photo, description, action]) =>
          <BuyingCard key={to} title={title} description={description} photo={photo} to={to} action={action}/>)}
      </div>
      <div className="best-features">
        <h3>Features worth comparing</h3>
        <ul className="best-copy-grid">
          {features.map(([title, description, to]) => <li key={to}>
            <h4><BuyingLink to={to}>{title}</BuyingLink></h4>
            <p>{description}</p>
          </li>)}
        </ul>
      </div>
    </section>

    <section className="shell best-section best-buying-guide">
      <SectionHead title="What to Look for in a Coffee Maker" body="Use these three checks to narrow down the models on your shortlist."/>
      <ul className="best-copy-grid">
        {buyingFacts.map(([title, description, action, to]) => <li key={to}>
          <h3>{title}</h3>
          <p>{description}</p>
          <BuyingLink to={to}>{action}</BuyingLink>
        </li>)}
      </ul>
    </section>

    <section className="best-section best-tint" id="compare-picks">
      <div className="shell">
        <SectionHead title="Compare Coffee Makers Side by Side" body="See how the machines look, how they brew and what changes in your daily routine."/>
        {comparisons.map(({title, answer, action, models}) => <article className="best-matchup" key={title}>
          <h3>{title}</h3>
          <p>{answer}</p>
          <ul className="best-compare-models">
            {models.map(([id, photo, type, facts]) => <ComparisonModel key={id} id={id} photo={photo} type={type} facts={facts}/>)}
          </ul>
          <Button to={pairPath(models.map(([id]) => id))} kind="secondary">{action}</Button>
        </article>)}
        <div className="best-method">
          <h3>How we choose coffee makers</h3>
          <p>We compare manufacturer specifications for U.S. models, including capacity, footprint, prep and cleanup. The Finder prioritizes the requirements you set.</p>
          <div className="actions">
            <BuyingLink to="/methodology/">Read our selection method</BuyingLink>
            <BuyingLink to="/machines/">Browse all coffee makers</BuyingLink>
          </div>
        </div>
      </div>
    </section>
  </div>;
}
