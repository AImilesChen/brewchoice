import React from 'react';
import {ArrowRight, CalendarCheck, Coffee, Coins, Ruler, Scales} from '@phosphor-icons/react';
import {A, Button} from './ui.jsx';
import {toolPath} from './cards.jsx';
import {activeToolGroups} from './tools.mjs';
import './tools-directory.css';

const photos = {
  choose: ['scene-small-kitchen.webp', 'A compact espresso machine beneath a wall cabinet', 900, 600],
  costs: ['scene-one-cup.webp', 'A single-serve coffee maker next to a jar of coffee pods', 900, 600],
  brewing: ['scene-share-a-pot.webp', 'A drip coffee maker with its glass carafe and a mug', 900, 600],
  measuring: ['home-tools.webp', 'A pour-over brewer, scale, kettle, and coffee beans', 1440, 960],
  care: ['coffee-maker-cleaning.webp', 'A person rinsing a removable brew basket beside a drip coffee maker', 1080, 720],
};

const toolCopy = {
  'kitchen-fit': ['Kitchen Fit Checker', 'Compare your counter space with the machine’s dimensions and the room needed to open it.'],
  'coffee-cost-calculator': ['Cost per Cup', 'Estimate what you spend on one cup.'],
  'pods-vs-beans': ['Pods vs Beans', 'Compare the cost of pods and ground coffee per serving.'],
  'coffee-maker-tco': ['Estimate my five-year cost'],
  'annual-coffee-cost': ['Annual Coffee Spending'],
  'coffee-savings-calculator': ['Home vs. Café Cost'],
  'coffee-ratio-calculator': ['Coffee Ratio Calculator', 'Calculate how many grams of coffee or water to use at your chosen ratio.'],
  'espresso-ratio-calculator': ['Espresso Ratio', 'Calculate the dose or target weight of espresso in your cup.'],
  'pour-over-calculator': ['Pour-Over Calculator', 'Scale your coffee dose and total brew water.'],
  'french-press-calculator': ['French Press Calculator', 'Work out the coffee and water for a batch that fits your press.'],
  'cold-brew-calculator': ['Cold Brew Calculator', 'Calculate the brewing ratio or how much water to add to concentrate.'],
  'brew-timer': ['Coffee Brew Timer', 'Set a countdown in minutes and seconds for your recipe.'],
  'coffee-measurement-converter': ['Measurement Converter', 'Convert grams to ounces or milliliters to U.S. fluid ounces.'],
  'coffee-bean-calculator': ['Coffee Bean Calculator', 'Estimate how many full servings you can brew from a bag.'],
  'grind-size-guide': ['Grind Size Guide', 'Find a starting grind for your brewing method.'],
  'caffeine-estimate': ['Caffeine Estimate', 'Estimate milligrams of caffeine from the label and number of servings.'],
  'coffee-cleaning-schedule': ['Cleaning Schedule', 'Build a dated checklist using the cleaning intervals in your manual.'],
  'descaling-planner': ['Descaling Planner', 'Use the manufacturer’s instructions to plan your next descaling check.'],
  'coffee-maker-troubleshooting': ['Coffee Maker Troubleshooting', 'Find the first checks to make for common machine problems.'],
  'brew-doctor': ['Brew Doctor', 'Choose one adjustment to try when your coffee tastes off.'],
};

const toolOrder = new Map(Object.keys(toolCopy).map((id, index) => [id, index]));
const costs = [['Machine', 200], ['Coffee & supplies', 1250], ['Maintenance', 125], ['Electricity', 50]];
const dollars = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0});
const ownershipTotal = costs.reduce((total, [, amount]) => total + amount, 0);

const sections = [
  {
    id: 'choose', group: 'Choose a setup', icon: Ruler,
    description: 'Check the space you need before deciding.',
    caption: 'Measure the space first',
    example: <>
      <p>Measure to the underside of the cabinet. Leave extra room to open the lid and remove the parts you use.</p>
      <dl className="tools-directory-dimensions">
        {[['Example width', 12], ['Example depth', 15], ['Example height', 16]].map(([label, size]) => (
          <div key={label}><dt>{label}</dt><dd className="tools-directory-number">{size}<small> in</small></dd></div>
        ))}
      </dl>
    </>,
  },
  {
    id: 'costs', group: 'Understand costs', icon: Coins,
    description: 'Compare your cost per cup and plan for longer-term spending.',
    caption: 'Five-year cost example',
    example: <>
      <strong className="tools-directory-number">{dollars.format(ownershipTotal)}<small> USD</small></strong>
      <div className="tools-directory-cost-bar" aria-hidden="true">
        {costs.map(([label, amount]) => <span key={label} style={{flex: amount}} />)}
      </div>
      <dl className="tools-directory-cost-key">
        {costs.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{dollars.format(amount)}</dd></div>)}
      </dl>
    </>,
  },
  {
    id: 'brewing', group: 'Brew and measure', icon: Coffee,
    description: 'Find the amounts for your recipe and time your brew.',
    caption: 'Brew at a 1:16 ratio',
    example: <>
      <p>Start with 16 parts water for each part coffee, measured by weight.</p>
      <div className="tools-directory-flow">
        <div><strong className="tools-directory-number">20<small> g</small></strong><span>Coffee</span></div>
        <span className="tools-directory-flow-arrow" aria-hidden="true">× 16 →</span>
        <div><strong className="tools-directory-number">320<small> g</small></strong><span>Water</span></div>
      </div>
    </>,
  },
  {
    id: 'measuring', group: 'Learn the basics', title: 'Measurements & basics', icon: Scales,
    description: 'Convert units and estimate what you’ll use.',
    caption: 'Convert weight and volume',
    example: <dl className="tools-directory-conversions">
      <div><dt>100 g</dt><dd>→ 3.53 oz <small>by weight</small></dd></div>
      <div><dt>500 mL</dt><dd>→ 16.91 US fl oz</dd></div>
    </dl>,
  },
  {
    id: 'care', group: 'Plan care', title: 'Care and troubleshooting', icon: CalendarCheck,
    description: 'Plan routine care and troubleshoot problems.',
    caption: 'Plan the next cleaning',
    example: <>
      <p>Enter the last completed date and the interval for that task in your machine’s manual. This example uses 30 days.</p>
      <div className="tools-directory-flow">
        <div><time className="tools-directory-number" dateTime="06-01">Jun 1</time><span>Last cleaned</span></div>
        <span className="tools-directory-flow-arrow" aria-hidden="true">→</span>
        <div><time className="tools-directory-number" dateTime="07-01">Jul 1</time><span>Next cleaning</span></div>
      </div>
    </>,
  },
];

const faqs = [
  ['How do I check if a coffee maker fits under a cabinet?', 'Measure the counter width, depth, and height to the underside of the cabinet. Add space for the lid, water tank, and carafe, and check the model manual for ventilation clearance.', 'kitchen-fit', 'Check counter fit'],
  ['How do I compare pods and beans per cup?', 'Divide the pod box price by the number of pods. For beans, divide the bag price by its weight and multiply by the grams you use per cup. Use equivalent servings for a fair comparison.', 'pods-vs-beans', 'Compare pods and beans'],
  ['What counts toward five-year ownership cost?', 'Add the purchase price to five years of estimated coffee, supplies, maintenance, and electricity. Use your own spending and brewing habits.', 'coffee-maker-tco', 'Estimate five-year cost'],
  ['What does a 1:16 coffee-to-water ratio mean?', 'Use 16 parts water to 1 part coffee by weight. With 20 g of coffee, start with 320 g of water and adjust to your taste.', 'coffee-ratio-calculator', 'Calculate my brew ratio'],
];

function DirectoryPhoto({photo, eager = false}) {
  const [file, alt, width, height] = photo;
  return <img src={'/assets/' + file} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} />;
}

function ToolGroup({section, tools}) {
  const {id, group, title = group, icon: Icon, description, caption, example} = section;
  const ownershipId = 'coffee-maker-tco';
  const secondaryIds = ['annual-coffee-cost', 'coffee-savings-calculator'];
  const hasOwnershipTool = tools.some(([key]) => key === ownershipId);
  const secondary = tools.filter(([key]) => secondaryIds.includes(key));
  const primary = tools.filter(([key]) => key !== ownershipId && !secondaryIds.includes(key));

  return <section className="tools-directory-group" id={'tools-' + id} aria-labelledby={'tools-' + id + '-title'}>
    <header className="tools-directory-group-heading">
      <h3 id={'tools-' + id + '-title'}><Icon size={30} aria-hidden="true" />{title}</h3>
      <p>{description}</p>
    </header>
    <figure className="tools-directory-figure">
      <DirectoryPhoto photo={photos[id]} />
      <figcaption>
        <strong className="tools-directory-example-title">{caption}</strong>
        {example}
        {hasOwnershipTool && <A className="text-link" to={toolPath(ownershipId)}>{toolCopy[ownershipId][0]} <ArrowRight size={17} aria-hidden="true" /></A>}
      </figcaption>
    </figure>
    <div className="tools-directory-links">
      {primary.map(([key, name]) => {
        const [label, body] = toolCopy[key] ?? [name];
        return <A key={key} className="tools-directory-tool" to={toolPath(key)}>
          <h4>{label} <ArrowRight size={17} aria-hidden="true" /></h4>
          {body && <p>{body}</p>}
        </A>;
      })}
    </div>
    {secondary.length > 0 && <div className="tools-directory-secondary">
      {secondary.map(([key]) => <A key={key} to={toolPath(key)}>{toolCopy[key][0]}</A>)}
    </div>}
  </section>;
}

export function ToolsDirectory() {
  const groups = new Map(activeToolGroups);

  return <div className="tools-directory">
    <section className="tools-directory-intro">
      <div className="shell">
        <nav className="tools-directory-crumb" aria-label="Breadcrumb"><A to="/">Home</A> / Tools</nav>
        <h1>Coffee Maker Tools &amp; Calculators</h1>
        <p>Check if a coffee maker fits your counter, estimate the cost per cup, and calculate how much coffee and water to use.</p>
        <div className="tools-directory-actions">
          <Button to={toolPath('kitchen-fit')}>Check counter fit <ArrowRight size={17} aria-hidden="true" /></Button>
          <Button kind="secondary" to={toolPath('coffee-cost-calculator')}>Estimate cost per cup <ArrowRight size={17} aria-hidden="true" /></Button>
          <Button kind="secondary" to={toolPath('coffee-ratio-calculator')}>Calculate coffee &amp; water <ArrowRight size={17} aria-hidden="true" /></Button>
        </div>
      </div>
    </section>

    <section className="tools-directory-feature" aria-labelledby="tools-before-buy">
      <div className="shell">
        <h2 id="tools-before-buy">Before You Buy a Coffee Maker</h2>
        <p className="tools-directory-section-description">Measure the space you have and estimate what you’ll spend making coffee at home.</p>
        <div className="tools-directory-feature-grid">
          <article>
            <div className="tools-directory-fit-overview">
              <figure className="tools-directory-fit-photo">
                <DirectoryPhoto photo={photos.choose} eager />
                <span aria-hidden="true">Room above</span>
              </figure>
              <div>
                <h3>Kitchen Fit Checker</h3>
                <p>Choose a model or enter its dimensions. Check room for the machine, its lid, and any parts you need to remove.</p>
                <Button to={toolPath('kitchen-fit')}>Check a machine’s fit <ArrowRight size={17} aria-hidden="true" /></Button>
              </div>
            </div>
            <div className="tools-directory-feature-result">
              <strong className="tools-directory-example-label">Example · Space left for the machine</strong>
              <dl className="tools-directory-fit-values">
                <div><dt>Width left</dt><dd>+3 in</dd></div>
                <div><dt>Depth left</dt><dd>+2 in</dd></div>
                <div><dt>Height short</dt><dd className="tools-directory-fit-shortfall">−1 in</dd></div>
              </dl>
              <p>12 × 15 × 16 in available. Machine body 9 × 13 × 14 in. Add 3 in for the lid.</p>
            </div>
          </article>
          <article className="tools-directory-feature-cost">
            <h3>Coffee Cost Calculator</h3>
            <p>Work out what you spend per cup on coffee and items such as filters.</p>
            <div className="tools-directory-feature-result">
              <strong className="tools-directory-example-label">Example · Coffee only</strong>
              <div className="tools-directory-feature-total"><strong>$0.79</strong><span>per cup with beans (USD)</span></div>
              <div className="tools-directory-serving-bars">
                {[['Beans', '$0.79', 79], ['One pod', '$0.90', 90]].map(([label, price, percent]) => (
                  <div key={label}><span>{label}</span><span className="tools-directory-serving-track" aria-hidden="true"><i style={{width: percent + '%'}} /></span><strong>{price}</strong></div>
                ))}
              </div>
              <p>Assumes a $15 bag, 340 g of beans, 18 g per cup, or one pod at $0.90.</p>
              <A className="text-link" to={toolPath('coffee-cost-calculator')}>Calculate my cost <ArrowRight size={17} aria-hidden="true" /></A>
            </div>
            <div className="tools-directory-feature-links">
              <A to={toolPath('pods-vs-beans')}><strong>Pods vs Beans <ArrowRight size={15} aria-hidden="true" /></strong><span>Compare the cost of one equivalent serving.</span></A>
              <A to={toolPath('coffee-maker-tco')}><strong>Five-Year Ownership Cost <ArrowRight size={15} aria-hidden="true" /></strong><span>Add the machine, coffee, care, and electricity.</span></A>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section className="shell tools-directory-list" aria-labelledby="tools-directory-title">
      <h2 id="tools-directory-title">Browse All Coffee Tools</h2>
      {sections.map(section => {
        const tools = [...(groups.get(section.group) ?? [])].sort(([a], [b]) =>
          (toolOrder.get(a) ?? toolOrder.size) - (toolOrder.get(b) ?? toolOrder.size)
        );
        return tools.length > 0 && <ToolGroup key={section.id} section={section} tools={tools} />;
      })}
    </section>

    <section className="tools-directory-decision" aria-labelledby="tools-shortlist">
      <div className="shell">
        <h2 id="tools-shortlist">Turn Your Numbers Into a Shortlist</h2>
        <p className="tools-directory-section-description">Use your budget and available space to decide which coffee makers to look at next.</p>
        <div className="tools-directory-decision-grid">
          <article>
            <DirectoryPhoto photo={photos.brewing} />
            <div><h3>Find a Coffee Maker</h3><p>Get a shortlist based on your drinks, serving size, budget, and counter space.</p>
              <A className="text-link" to="/finder/">Start the Finder <ArrowRight size={17} aria-hidden="true" /></A></div>
          </article>
          <article>
            <div className="tools-directory-pair">
              <figure><DirectoryPhoto photo={['single.webp', 'Single-serve coffee maker', 960, 640]} /><figcaption>Single-serve</figcaption></figure>
              <figure><DirectoryPhoto photo={['budget-basic-drip.webp', 'Drip coffee maker with a glass carafe', 900, 600]} /><figcaption>Drip</figcaption></figure>
            </div>
            <div><h3>Compare Coffee Makers</h3><p>See how models differ in capacity, footprint, and what you do to brew and clean them.</p>
              <A className="text-link" to="/compare/">Compare models <ArrowRight size={17} aria-hidden="true" /></A></div>
          </article>
        </div>
      </div>
    </section>

    <section className="shell tools-directory-faq" aria-labelledby="tools-faq-title">
      <div><h2 id="tools-faq-title">Coffee Maker Tool FAQs</h2><p>What to measure and calculate before choosing a machine.</p></div>
      <div>
        {faqs.map(([question, answer, id, label]) => <article key={question}>
          <h3>{question}</h3><p>{answer}</p><A className="text-link" to={toolPath(id)}>{label} <ArrowRight size={17} aria-hidden="true" /></A>
        </article>)}
      </div>
    </section>
  </div>;
}
