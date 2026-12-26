import {ModelSearch,PriceBoard} from './MarketSearch.jsx';
import React from 'react';
import {ArrowRight} from '@phosphor-icons/react';
import {activeOffers,brandSummaries, categories, featured, findMachine, slug} from './catalog.mjs';
import {FeaturedMachine, guidePath, machinePath, pairPath, toolPath} from './cards.jsx';
import {A, Button, SectionHead} from './ui.jsx';
import {budgetGuidePath, budgets, useCases} from './shopping.mjs';
import './home.css';

const highlights = ['Brew a cup or a carafe', 'Make milk drinks', 'Brew pods or grounds'];
const comparison = [featured[0], featured[2]];
const compareRows = [
  ['Coffee format', ...comparison.map(machine => machine.grind)],
  ['Serves', ...comparison.map(machine => machine.capacity)],
  ['Supplies', 'Ground coffee and paper filters', 'K-Cup pods or grounds'],
  ['Good for', 'Brewing a mug or sharing a pot', 'Making one cup quickly'],
];
const toolLinks = [
  ['Kitchen Fit Checker', toolPath('kitchen-fit'), 'Enter the machine’s dimensions and your available counter space. See which dimensions fit and where you need more room.'],
  ['Coffee Cost Calculator', toolPath('coffee-cost-calculator'), 'Use the bag price, weight and dose to estimate cost per cup. A $15 bag of 340 g at 18 g per cup works out to about $0.79 before filters.'],
  ['Coffee Ratio Calculator', toolPath('coffee-ratio-calculator'), 'Start with the coffee or water you have. At a 1:16 ratio, 20 g of coffee needs 320 g of water.'],
];
const guideLinks = [
  ['How to Choose a Coffee Maker', guidePath('How to choose a coffee maker for your routine'), 'Choose drip for a pot to share, single-serve for one cup, or espresso for shots and milk drinks. Then check how much prep and cleanup each takes.'],
  ['What to Measure Before Buying', guidePath('What to measure before buying a coffee maker'), 'Measure width, depth and height. Check whether the water tank lifts out and leave space behind the machine for the cord.'],
  ['What to Include in Your Coffee Cost', guidePath('What to include in your coffee cost estimate'), 'Count coffee and filters per serving. Compare using the same number of cups per week and keep the machine price separate.'],
];
const questions = [
  ['What is a good coffee maker for everyday use?', 'Choose drip if you brew a pot for several people. Choose single-serve if you usually make one cup. Check capacity, cleaning and the cost of filters or pods.'],
  ['How do I find a coffee maker under $100?', 'Set a $100 budget in the Finder and confirm the current price with the retailer. Include filters, capsules and any accessories when comparing costs.'],
  ['How much counter space should I leave?', 'Measure the available width, depth and height. Leave room to open the lid, refill the tank and remove the carafe.'],
  ['Do I need a separate grinder?', 'For whole beans, check whether the machine has a built-in grinder. A pod brewer or a machine that accepts preground coffee can work without a separate grinder.'],
  ['How do I compare the cost of pods and ground coffee?', 'Use the same number of servings per week. Compare the pod price with the cost of the grounds and filter for one serving, then account for the machine price separately.'],
];

function PhotoBand({id, title, photo, alt, headline, caption, links, action, to, shaded = false}) {
  return <section id={id} className={'home-section' + (shaded ? ' home-shaded' : '')}>
    <div className="shell">
      <SectionHead title={title}/>
      <div className="home-band-layout">
        <figure className="home-band-figure">
          <img className="home-band-photo" src={photo} alt={alt} width="1440" height="960" loading="lazy" decoding="async"/>
          <figcaption className="home-band-caption">
            <strong>{headline}</strong>
            <p>{caption}</p>
          </figcaption>
        </figure>
        <div>
          <ul className="home-band-links">
            {links.map(([label, href, summary]) => <li key={href}>
              <h3><A to={href}>{label}<ArrowRight size={20} aria-hidden="true"/></A></h3>
              <p>{summary}</p>
            </li>)}
          </ul>
          <A className="home-band-action text-link" to={to}>{action}<ArrowRight size={18} aria-hidden="true"/></A>
        </div>
      </div>
    </div>
  </section>;
}

export function Home({selection, onCompare}) {
  return <>
    <section className="home-hero">
      <img className="home-hero-photo" src="/assets/home-hero.webp" alt="Drip coffee maker with a glass carafe on a kitchen counter" width="1951" height="806" fetchPriority="high"/>
      <div className="shell home-hero-inner">
        <h1>Find your next<br/>coffee maker.</h1>
        <p>Compare prices across stores, check price history and find a machine that fits your routine.</p>
        <ModelSearch home/>
        <div className="actions">
          <Button to="/finder/">Find my coffee maker <ArrowRight size={20} aria-hidden="true"/></Button>
          <Button to="/compare/" kind="secondary">Compare models</Button>
        </div>
      </div>
    </section>

    <nav aria-label="Shop by routine" className="routine-links shell">
      <strong>Shop by routine</strong>
      <A to="/best/small-kitchens/">Small kitchens</A>
      <A to="/best/single-serve-coffee-makers/">One cup</A>
      <A to="/best/sharing-a-pot/">Family pots</A>
      <A to="/machines/?q=latte">Lattes</A>
    </nav>
    <PriceBoard active={activeOffers()} short/>
    <section className="home-section shell" id="by-type">
      <SectionHead title="Browse Coffee Makers by Type" action="View all coffee makers" to="/machines/"/>
      <p className="home-selection-intro">Choose drip if you regularly brew a pot to share, single-serve if you make one cup at a time, or espresso if you want shots and milk drinks. Then compare capacity, counter space and what you’ll spend on coffee, pods or filters.</p>
      <div className="three-grid home-type-grid">
        {categories.slice(0, 3).map(([title, description, image]) => <A className="home-type-card" key={title} to={'/best/' + slug(title) + '/'}>
          <img src={'/assets/' + image + '.webp'} alt="" width="960" height="640" loading="lazy" decoding="async"/>
          <h3>{title}</h3>
          <p>{description}</p>
          <span className="text-link">Explore this category <ArrowRight size={18} aria-hidden="true"/></span>
        </A>)}
      </div>
      <div className="chip-row">
        {categories.slice(3).map(([title, , , type]) => <A key={title} className="chip" to={'/best/' + slug(title) + '/'}>{type}</A>)}
      </div>
    </section>

    <section className="home-section home-shaded" id="by-use">
      <div className="shell">
        <SectionHead title="Find a Coffee Maker for Your Routine"/>
        <div className="three-grid home-use-grid">
          {useCases.map(([title, href, photo, summary, action]) => <article className="home-use-card" key={href}>
            <img src={'/assets/' + photo} alt="" width="900" height="600" loading="lazy" decoding="async"/>
            <div>
              <h3>{title}</h3>
              <p>{summary}</p>
              <A className="text-link" to={href}>{action}<ArrowRight size={18} aria-hidden="true"/></A>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="home-section" id="featured-coffee-makers">
      <div className="shell">
        <SectionHead title="Featured Coffee Makers" body="Three models for different routines, with a reason to consider each one and a trade-off to check." action="Explore all picks" to="/best/"/>
        <div className="three-grid">
          {featured.map((item, index) => <FeaturedMachine key={item.id} item={item} highlight={highlights[index]}
            categoryImage={'/assets/' + categories[index][2] + '.webp'} selected={selection.includes(item.id)} onCompare={onCompare}/>)}
        </div>
        <aside className="home-method" aria-labelledby="home-method-title">
          <div>
            <h3 id="home-method-title">How we choose coffee makers</h3>
            <p>We compare manufacturer specifications for U.S. models, including capacity, footprint and daily prep or cleanup. These picks are based on research. The Finder prioritizes the requirements you select.</p>
          </div>
          <A className="text-link" to="/methodology/">Read our selection method <ArrowRight size={18} aria-hidden="true"/></A>
        </aside>
      </div>
    </section>

    <section className="home-section shell" id="coffee-maker-comparison">
      <SectionHead title="Drip vs. Single-Serve Coffee Makers" body="Compare two coffee makers side by side."/>
      <table className="home-compare">
        <thead><tr><th scope="col">What to compare</th>
          {comparison.map(item => <th key={item.id} scope="col"><A to={machinePath(item.id)}>{item.name}</A></th>)}
        </tr></thead>
        <tbody>{compareRows.map(([label, first, second]) => <tr key={label}>
          <th scope="row">{label}</th><td>{first}</td><td>{second}</td>
        </tr>)}</tbody>
      </table>
      <div className="home-compare-notes">
        <p><strong>Choose OXO</strong> if you switch between a mug and a carafe and prefer ground coffee. Use the basket that matches the batch.</p>
        <p><strong>Choose Ninja</strong> if you usually brew one mug and prefer pods. Check the price per pod if you make several cups a day.</p>
      </div>
      <div className="actions home-compare-actions">
        <Button to={pairPath(comparison.map(item => item.id))}>See the full comparison <ArrowRight size={18} aria-hidden="true"/></Button>
        <Button to="/compare/" kind="secondary">Compare other models</Button>
      </div>
    </section>

    <section className="home-budget" id="by-budget">
      <div className="shell">
        <h2>Find a Coffee Maker by Budget</h2>
        <p>See what each budget can buy, from a basic drip brewer to a compact espresso setup. Examples are based on U.S. listings. Check the retailer for current prices.</p>
        <div className="home-budget-grid">
          {budgets.map(([amount, photo, setup, modelId, summary]) => {
            const model = findMachine(modelId);
            return <article key={amount}>
              <figure className="home-budget-photo">
                <img src={'/assets/' + photo} alt="" width="900" height="600" loading="lazy" decoding="async"/>
                <figcaption>{setup} <span>Illustration</span></figcaption>
              </figure>
              <div className="home-budget-content">
                <h3>Under ${amount}</h3>
                <p>{summary}</p>
                <p className="home-budget-example">Example model <A to={machinePath(model.id)}>{model.name}</A></p>
                <A className="text-link" to={'/finder/?budget=' + amount}>Set a ${amount} budget <ArrowRight size={18} aria-hidden="true"/></A>
              </div>
            </article>;
          })}
        </div>
        <Button className="home-budget-guide" to={budgetGuidePath} kind="secondary">
          Explore all five budget ranges <ArrowRight size={18} aria-hidden="true"/>
        </Button>
      </div>
    </section>

    <section className="home-section shell" id="by-brand">
      <SectionHead title="Browse Coffee Makers by Brand"/>
      <ul className="home-brand-grid">
        {brandSummaries.map(([brand, summary]) => <li key={brand}>
          <h3><A to={'/brands/' + slug(brand) + '/'}>{brand} <ArrowRight size={18} aria-hidden="true"/></A></h3>
          <p>{summary}</p>
        </li>)}
      </ul>
    </section>

    <PhotoBand id="coffee-maker-tools" title="Coffee Maker Tools"
      photo="/assets/home-tools.webp" alt="Pour-over coffee brewer and a digital scale on a kitchen counter"
      headline="Will it fit your counter?" caption="Leave room to lift the lid and pull out the carafe."
      links={toolLinks} action="Explore all coffee tools" to="/tools/" shaded/>

    <PhotoBand id="coffee-maker-buying-guides" title="Coffee Maker Buying Guides"
      photo="/assets/home-guides.webp" alt="Coffee being poured from a carafe beside a countertop drip coffee maker"
      headline="Start with what you drink." caption="Think about whether you usually make a quick cup or a pot to share."
      links={guideLinks} action="Explore all buying guides" to="/guides/"/>

    <section className="home-section home-shaded">
      <div className="shell home-faq">
        <div>
          <h2>Before You Buy</h2>
          <A className="text-link" to="/methodology/">How we choose <ArrowRight size={18} aria-hidden="true"/></A>
        </div>
        <dl>{questions.map(([question, answer]) => <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>)}</dl>
      </div>
    </section>
  </>;
}
