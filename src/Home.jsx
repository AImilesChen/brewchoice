import React from 'react';
import {ArrowRight, ArrowUpRight, Check, Plus} from '@phosphor-icons/react';
import {budgetTiers, categories, featured, merchantOptions, slug} from './catalog.mjs';
import {guidePath, machinePath, pairPath, toolPath} from './cards.jsx';
import {A, Button, SectionHead} from './ui.jsx';
import './home.css';

const styles = [
  'Brew a pot for the morning or for the whole household.',
  'Pull shots and make milk drinks with more control.',
  'Brew one cup at a time with a smaller setup.',
];
const highlights = ['Brew a cup or a carafe', 'Make milk drinks', 'Save counter space'];
const comparison = [featured[0], featured[2]];
const compareRows = [
  ['Coffee format', ...comparison.map(machine => machine.grind)],
  ['Serves', ...comparison.map(machine => machine.capacity)],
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

function FeaturedMachine({item, highlight, categoryImage, selected, onCompare}) {
  const price = merchantOptions(item.id).find(option => option.price !== null);
  return <article className="home-featured-card">
    <figure>
      <A to={machinePath(item.id)} aria-label={'View details for ' + item.name}>
        <img src={categoryImage} alt="" width="960" height="640" loading="lazy" decoding="async"/>
      </A>
      <figcaption>Brewing style illustration</figcaption>
    </figure>
    <div className="home-featured-content">
      <p className="home-featured-highlight">{highlight}</p>
      <h3><A to={machinePath(item.id)}>{item.name}</A></h3>
      <p>{item.detail}</p>
      <div className="home-featured-actions">
        <A className="text-link" to={machinePath(item.id)}>
          {price ? new Intl.NumberFormat('en-US', {style: 'currency', currency: price.currency}).format(price.price) + ' at ' + price.store : 'View details & pricing'}
          <ArrowUpRight size={17} aria-hidden="true"/>
        </A>
        <Button kind="compact" aria-label={'Compare ' + item.name} aria-pressed={selected} onClick={() => onCompare(item.id)}>
          {selected ? <><Check size={16} aria-hidden="true"/> Added</> : <><Plus size={16} aria-hidden="true"/> Compare</>}
        </Button>
      </div>
    </div>
  </article>;
}

export function Home({selection, onCompare}) {
  return <>
    <section className="home-hero">
      <img className="home-hero-photo" src="/assets/home-hero.webp" alt="Drip coffee maker with a glass carafe on a kitchen counter" width="1951" height="806" fetchPriority="high"/>
      <div className="shell home-hero-inner">
        <h1>Find the Best<br/>Coffee Maker<br/>for You.</h1>
        <p>Compare brewing styles and capacity, then check current prices with retailers.</p>
        <div className="actions">
          <Button to="/finder/">Find my coffee maker <ArrowRight size={20} aria-hidden="true"/></Button>
          <Button to="/best/" kind="secondary">Explore best picks</Button>
        </div>
      </div>
    </section>

    <section className="home-section shell">
      <SectionHead title="Browse Coffee Makers by Type" action="View all coffee makers" to="/machines/"/>
      <div className="three-grid home-type-grid">
        {categories.slice(0, 3).map(([title, , image], index) => <A className="home-type-card" key={title} to={'/best/' + slug(title) + '/'}>
          <img src={'/assets/' + image + '.webp'} alt="" width="960" height="640" loading="lazy" decoding="async"/>
          <h3>{title}</h3>
          <p>{styles[index]}</p>
          <span className="text-link">Explore this category <ArrowRight size={18} aria-hidden="true"/></span>
        </A>)}
      </div>
      <div className="chip-row">
        {categories.slice(3).map(([title, , , type]) => <A key={title} className="chip" to={'/best/' + slug(title) + '/'}>{type}</A>)}
      </div>
    </section>

    <section className="home-section home-shaded">
      <div className="shell">
        <SectionHead title="Featured Coffee Makers" action="Explore all picks" to="/best/"/>
        <div className="three-grid">
          {featured.map((item, index) => <FeaturedMachine key={item.id} item={item} highlight={highlights[index]}
            categoryImage={'/assets/' + categories[index][2] + '.webp'} selected={selection.includes(item.id)} onCompare={onCompare}/>)}
        </div>
      </div>
    </section>

    <section className="home-section shell">
      <SectionHead title="Drip vs. Single-Serve Coffee Makers" body="Compare two coffee makers side by side."/>
      <table className="home-compare">
        <thead><tr><th scope="col">What to compare</th>
          {comparison.map(item => <th key={item.id} scope="col"><A to={machinePath(item.id)}>{item.name}</A></th>)}
        </tr></thead>
        <tbody>{compareRows.map(([label, first, second]) => <tr key={label}>
          <th scope="row">{label}</th><td>{first}</td><td>{second}</td>
        </tr>)}</tbody>
      </table>
      <div className="actions home-compare-actions">
        <Button to={pairPath(comparison.map(item => item.id))}>See the full comparison <ArrowRight size={18} aria-hidden="true"/></Button>
        <Button to="/compare/" kind="secondary">Compare other models</Button>
      </div>
    </section>

    <section className="home-budget" id="by-budget">
      <div className="shell">
        <h2>Find a Coffee Maker by Budget</h2>
        <p>Set a price limit in the Finder and check the latest price with the retailer.</p>
        <div className="actions">
          {budgetTiers.filter(budget => [100, 200, 500].includes(budget)).map(budget =>
            <Button kind="secondary" key={budget} to={'/finder/?budget=' + budget}>Under ${budget}</Button>)}
          <Button to="/finder/">Open the Finder <ArrowRight size={18} aria-hidden="true"/></Button>
        </div>
      </div>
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
