import React, {useEffect, useState} from 'react';
import {ArrowRight, Funnel, MagnifyingGlass} from '@phosphor-icons/react';
import {activeOffers, budgetTiers, categories, findMachine, machines, merchantOptions} from './catalog.mjs';
import {groupBudgetResults, readBudgetRange} from './budget-results.mjs';
import {CardShop, machinePath, pairPath, toolPath} from './cards.jsx';
import {budgetGuidePath} from './shopping.mjs';
import {A, Button, CompareToggle, Empty, SectionHead} from './ui.jsx';
import './budget-guide.css';

const featuredIds = [
  'hamilton-beach-frontfill-5-cup', 'cuisinart-dcc-3200nas', 'ninja-pb051',
  'hario-v60-ceramic-02', 'bodum-chambord-34', 'oxo-compact-cold-brew',
];
const dripPair = featuredIds.slice(0, 2).map(findMachine);
const modelOrder = [...featuredIds.map(findMachine), ...machines.filter(item => !featuredIds.includes(item.id))];
const pageSize = 6;
const dollar = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
const examplePhoto = {
  'Drip':'budget-basic-drip.webp',
  'Single serve':'single.webp',
  'Espresso':'budget-compact-espresso.webp',
  'Super-automatic':'budget-bean-to-cup.webp',
  'Cold brew':'cold',
  'Pour-over':'pour',
  'French press':'press',
};
const artPositions = {pour:'0% 0%', press:'100% 0%', cold:'0% 100%', grinder:'100% 100%'};

const programmable = new Set(['hamilton-beach-frontfill-5-cup','cuisinart-dcc-3200nas','cuisinart-dcc-3400nas','ninja-ce451']);
const features = [
  ['Programmable start', item => programmable.has(item.id)],
  ['Thermal carafe', item => item.carafe === 'Thermal'],
  ['Built-in grinder', item => item.grind === 'Built-in grinder'],
];
const sizes = [
  ['One cup', item => item.single === true],
  ['A full pot or batch', item => item.batch === true],
];
const styleName = name => name === 'Single serve' ? 'Single-serve' : name;

const tierCards = [
  [50, 'pour', 'Start with a manual setup', 'Check whether you need filters, a kettle, or a separate carafe.'],
  [100, 'budget-basic-drip.webp', 'Pick an everyday brewer', 'Decide between a pot of drip coffee and one cup at a time.'],
  [200, 'budget-thermal-drip.webp', 'Decide what to upgrade', 'Look for an insulated carafe or a brew size that fits your routine.'],
  [300, 'budget-compact-espresso.webp', 'Plan an espresso setup', 'Check whether your budget also needs to cover a grinder.'],
  [500, 'grinder', 'Compare espresso workflows', 'Decide if a built-in grinder is worth the extra counter space.'],
];
const faq = [
  ['What is the best coffee maker under $100?', 'For several cups a day, look for a drip brewer with the capacity and timer you’ll use. For one cup, compare a compact drip brewer with a pod machine on serving size, counter space, and cost per cup.'],
  ['Can I get a good coffee maker under $50?', 'If you already have a kettle, a French press or pour-over setup is a place to start. Check whether the brewer includes a carafe, and add the cost of any filters or accessories you need.'],
  ['Is it worth spending $200 on a coffee maker?', 'Spend more if it solves a specific problem, such as keeping a pot warm without a hot plate or brewing both small and large batches. Compare the exact model’s features and current price before upgrading.'],
  ['Should my espresso budget include a grinder?', 'If you plan to use whole beans and the machine has no built-in grinder, include an espresso-capable grinder in your budget. Check what the machine includes, such as the filter baskets and tamper, before buying accessories.'],
];

function BudgetPhoto({illustration, image, name}) {
  return <figure className="budget-photo">
    {image ? <img src={image} alt={name} width="900" height="600" loading="lazy" decoding="async"/> :
      artPositions[illustration] ? <div className="budget-photo-art" style={{backgroundPosition:artPositions[illustration]}} aria-hidden="true"/> :
      <img src={'/assets/' + illustration} alt="" width="900" height="600" loading="lazy" decoding="async"/>}
    {!image && <figcaption>Brewer illustration</figcaption>}
  </figure>;
}

function ModelPhoto({item}) {
  const illustration = item.id === 'cuisinart-dcc-3200nas' ? 'scene-share-a-pot.webp' :
    item.carafe === 'Thermal' ? 'budget-thermal-drip.webp' : examplePhoto[item.type];
  return <BudgetPhoto image={item.image} name={item.name} illustration={illustration}/>;
}

function BudgetCard({item, quote, selection, onCompare}) {
  const selected = selection.includes(item.id);
  const merchant = merchantOptions(item.id).find(option=>!quote||option.url===quote.url);
  return <article className="budget-card">
    <div className="card-media">
      <ModelPhoto item={item}/>
      <div className="card-choices">
        <CompareToggle item={item} selected={selected} disabled={!selected && selection.length >= 4} onCompare={onCompare}/>
      </div>
    </div>
    <div className="budget-card-body">
      <span className="budget-card-type">{styleName(item.type)}</span>
      <h3><A className="card-model-link" to={machinePath(item.id)}>{item.name}</A></h3>
      <p>{item.detail}</p>
      {quote && <p className="budget-quote">
        <strong>{dollar.format(quote.price)}</strong>{quote.store ? ' · ' + quote.store : ''}
        <span>Checked <time dateTime={quote.checkedAt}>{quote.checkedAt.slice(0, 10)}</time></span>
      </p>}
      {merchant?.affiliate&&<p className="small">Affiliate link. We may earn a commission.</p>}
      {merchant&&<div className="budget-card-actions"><CardShop item={item} merchant={merchant}/></div>}
    </div>
  </article>;
}

function BudgetMatchup() {
  const choices = ['For smaller batches and easy front refills.', 'For households that want a full pot ready on a schedule.'];
  const rows = [
    ['Carafe capacity', ...dripPair.map(item => item.capacity)],
    ['Best fit', 'Small batches', 'Brewing for several people'],
    ['Carafe material', ...dripPair.map(item => item.carafe)],
    ['Programmable start', 'Yes', 'Yes'],
  ];
  return <section className="shell budget-section budget-matchup" aria-label="Drip coffee maker comparison">
    <SectionHead title="Two Drip Coffee Makers, Two Routines" body="Choose the capacity and setup that fit how you actually brew."/>
    <div className="budget-matchup-scroll">
      <table className="budget-matrix">
        <thead><tr><th scope="col">Model comparison</th>
          {dripPair.map((item, index) => <th key={item.id} scope="col">
            <ModelPhoto item={item}/>
            <h3><A to={machinePath(item.id)}>{item.name}</A></h3>
            <p>{choices[index]}</p>
          </th>)}
        </tr></thead>
        <tbody>{rows.map(([label, ...values]) => <tr key={label}>
          <th scope="row">{label}</th>{values.map((value, index) => <td key={dripPair[index].id}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
    <div className="budget-matchup-foot">
      <p>Cup counts are manufacturer ratings. Compare model dimensions before buying.</p>
      <Button to={pairPath(dripPair.map(item => item.id))}>See full comparison <ArrowRight size={18} aria-hidden="true"/></Button>
    </div>
  </section>;
}

function BudgetBuyingContent() {
  return <>
    <section className="budget-section budget-tier-section" aria-label="Budget guides">
      <div className="shell">
        <SectionHead title="What Your Budget Can Buy" body="See the types of setups to consider at each U.S. price ceiling."/>
        <div className="budget-tier-grid">
          {tierCards.map(([amount, illustration, title, hint]) => <article className="budget-card budget-tier-card" id={'budget-' + amount} key={amount}>
            <BudgetPhoto illustration={illustration}/>
            <div className="budget-card-body">
              <h3>Under ${amount}</h3><strong>{title}</strong><p>{hint}</p>
              <A className="text-link" to={budgetGuidePath + '?budget=' + amount + '#budget-results'} aria-label={'Explore coffee makers under $' + amount}>
                Explore this budget <ArrowRight size={16} aria-hidden="true"/>
              </A>
            </div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="shell budget-section budget-buying">
      <div>
        <SectionHead title="How to Choose the Best Coffee Maker for Your Budget" body="Start with what you drink and how much you brew. Then compare the features that would change your morning."/>
        <article><h3>A single mug or a full pot?</h3>
          <p>For one mug, check the smallest serving and whether you have to refill the tank after each brew. For a household, compare usable carafe capacity and the minimum batch size.</p>
          <A className="text-link" to="/best/">Compare coffee makers by brew style <ArrowRight size={17} aria-hidden="true"/></A>
        </article>
        <article><h3>Which upgrades are worth paying for?</h3>
          <p>A timer helps if you want coffee ready when you wake up. An insulated carafe is worth comparing if you pour several cups over the morning. For espresso, price the grinder and machine together.</p>
        </article>
        <article><h3>Will it fit under your cabinets?</h3>
          <p>Measure width, depth, and the height with the lid open. Check whether the reservoir lifts out and how much room you need to slide out the carafe.</p>
          <A className="text-link" to={toolPath('kitchen-fit')}>Check your counter space <ArrowRight size={17} aria-hidden="true"/></A>
        </article>
      </div>
      <figure className="budget-buying-photo">
        <img src="/assets/scene-share-a-pot.webp" alt="Drip coffee maker and glass carafe on a kitchen counter" width="900" height="600" loading="lazy" decoding="async"/>
        <figcaption>Leave room to open the lid and remove the carafe when measuring your counter.</figcaption>
      </figure>
    </section>
    <section className="budget-section budget-cost-section"><div className="shell">
      <SectionHead title="Count the Full Cost" body="Compare what you’ll spend to get started and what you’ll pay per cup."/>
      <div className="budget-cost-grid">
        <article><h3>Machine</h3><p>Choose a brewer that fits your capacity needs and kitchen counter.</p></article>
        <article><h3>Setup</h3><p>Budget for a grinder, kettle, or carafe if your setup calls for one.</p></article>
        <article><h3>Cost per cup</h3><p>Compare grounds, filters, or pods using the same number of daily cups.</p></article>
      </div>
      <div className="budget-cost-example">
        <div><h3>What does one cup a day cost?</h3><p>Example based on 365 cups. Add the machine and any startup gear separately.</p></div>
        <div><strong>$128 / year</strong><p>Ground coffee + filter at $0.35 per cup</p></div>
        <div><strong>$256 / year</strong><p>Pods at $0.70 per cup</p></div>
      </div>
      <Button to={toolPath('coffee-cost-calculator')}>Estimate cost per cup <ArrowRight size={18} aria-hidden="true"/></Button>
    </div></section>
    <section className="shell budget-section budget-faq">
      <SectionHead title="Coffee Maker Budget FAQs" body="What to check before you pick a machine or raise your budget."/>
      <div>{faq.map(([question, answer]) => <article key={question}><h3>{question}</h3><p>{answer}</p></article>)}</div>
    </section>
  </>;
}

export function BudgetGuide({selection, onCompare}) {
  const [fields, setFields] = useState({min:'', max:'100'});
  const [range, setRange] = useState({floor:0, ceiling:100});
  const [query, setQuery] = useState('');
  const [brewStyles, setBrewStyles] = useState([]);
  const [servings, setServings] = useState([]);
  const [featureFilters, setFeatureFilters] = useState([]);
  const [sort, setSort] = useState('recommended');
  const [limit, setLimit] = useState(pageSize);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const preset = Number(new URLSearchParams(window.location.search).get('budget'));
    if (budgetTiers.includes(preset)) {
      setFields({min:'', max:String(preset)});
      setRange({floor:0, ceiling:preset});
    }
  }, []);

  const appliedPreset = range.floor === 0 && budgetTiers.includes(range.ceiling) ? range.ceiling : null;
  const finder = appliedPreset ? '/finder/?budget=' + appliedPreset : '/finder/';
  const keywords = query.trim().toLowerCase().split(/\s+/);
  const matching = modelOrder.filter(item => {
    const searchable = [item.brand, item.name, item.model, item.type, styleName(item.type)].join(' ').toLowerCase();
    return keywords.every(word => searchable.includes(word)) &&
      (!brewStyles.length || brewStyles.includes(item.type)) &&
      (!servings.length || sizes.some(([label, test]) => servings.includes(label) && test(item))) &&
      features.every(([label, test]) => !featureFilters.includes(label) || test(item));
  });
  const {verified, examples} = groupBudgetResults(matching, activeOffers(), range);
  const results = verified.length ? verified : examples;
  const visibleSort = !verified.length && sort === 'price' ? 'recommended' : sort;
  if (visibleSort === 'name') results.sort((a, b) => a.item.name.localeCompare(b.item.name, 'en'));
  if (visibleSort === 'price') results.sort((a, b) => a.quote.price - b.quote.price);

  const chooseBudget = amount => {
    setFields({min:'', max:String(amount)});
    setRange({floor:0, ceiling:amount});
    setError('');
    setLimit(pageSize);
  };
  const applyRange = event => {
    event.preventDefault();
    const next = readBudgetRange(fields);
    if (!next) {
      setError('Enter a maximum price greater than the minimum.');
      return;
    }
    setRange(next);
    setError('');
    setLimit(pageSize);
  };
  const toggle = (set, value) => {
    set(current => current.includes(value) ? current.filter(entry => entry !== value) : [...current, value]);
    setLimit(pageSize);
  };
  const clearFilters = () => {
    setBrewStyles([]);
    setServings([]);
    setFeatureFilters([]);
    setQuery('');
    setLimit(pageSize);
  };
  const clearBudget = () => {
    setFields({min:'', max:''});
    setRange({floor:0, ceiling:Infinity});
    setError('');
    setLimit(pageSize);
  };
  const filterActive = Boolean(query.trim() || brewStyles.length || servings.length || featureFilters.length);
  const priceActive = range.floor > 0 || Number.isFinite(range.ceiling);
  const rangeLabel = range.floor > 0
    ? Number.isFinite(range.ceiling) ? dollar.format(range.floor) + ' to below ' + dollar.format(range.ceiling) : 'From ' + dollar.format(range.floor)
    : Number.isFinite(range.ceiling) ? 'Under ' + dollar.format(range.ceiling) : 'Any price';

  return <div className="budget-page">
    <header className="shell best-intro budget-intro">
      <nav className="best-breadcrumb" aria-label="Breadcrumb">
        <A to="/">Home</A><span aria-hidden="true">/</span><A to="/best/">Best Picks</A>
        <span aria-hidden="true">/</span><span aria-current="page">By Budget</span>
      </nav>
      <h1>Best Coffee Makers by Budget</h1>
      <p className="lead">Find the best coffee maker for your routine. Compare U.S. prices, brew styles, and costs.</p>
      <div className="chip-row budget-presets" role="group" aria-label="Budget presets">
        {budgetTiers.map(amount => <button type="button" className="chip" key={amount} aria-pressed={appliedPreset === amount} onClick={() => chooseBudget(amount)}>Under ${amount}</button>)}
      </div>
      <form className="budget-form" onSubmit={applyRange}>
        <label className="budget-search">Search coffee makers <span><MagnifyingGlass size={20} aria-hidden="true"/>
          <input type="search" placeholder="Search by brand or model" value={query} onChange={event => {setQuery(event.target.value); setLimit(pageSize);}}/>
        </span></label>
        {['min','max'].map(key => <label key={key}>{key === 'min' ? 'Min price (USD)' : 'Max price (USD)'}
          <input type="number" min="0" step="0.01" placeholder={key === 'min' ? '0' : 'Any'} value={fields[key]} aria-invalid={Boolean(error)}
            aria-describedby={error ? 'budget-range-error' : undefined} onChange={event => {setFields({...fields, [key]:event.target.value}); setError('');}}/>
        </label>)}
        <Button type="submit">Apply</Button>
      </form>
      {error && <p className="budget-form-error" id="budget-range-error" role="alert">{error}</p>}
    </header>
    <section className="budget-section budget-catalog" id="budget-results">
      <div className="shell">
        <SectionHead title="Explore Coffee Makers" body={verified.length
          ? 'Browse current verified U.S. prices within your range. Check the final price at the retailer.'
          : 'No verified U.S. price matches these filters. Browse model examples with unverified prices.'}/>
        <Button className="budget-filter-toggle" kind="secondary" aria-expanded={filtersOpen} aria-controls="budget-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
          <Funnel size={18} aria-hidden="true"/> {filtersOpen ? 'Hide filters' : 'Show filters'}
        </Button>
        <div className="budget-catalog-layout">
          <aside className={'budget-filters' + (filtersOpen ? ' open' : '')} id="budget-filters" aria-label="Filters">
            <h3>Filter models</h3>
            <fieldset><legend>Brew style</legend>
              {categories.map(([, , , type]) => <label className="option" key={type}>
                <input type="checkbox" checked={brewStyles.includes(type)} onChange={() => toggle(setBrewStyles, type)}/>{styleName(type)}
              </label>)}
            </fieldset>
            <fieldset><legend>Serving size</legend>
              {sizes.map(([label]) => <label className="option" key={label}>
                <input type="checkbox" checked={servings.includes(label)} onChange={() => toggle(setServings, label)}/>{label}
              </label>)}
            </fieldset>
            <fieldset><legend>Features</legend>
              {features.map(([label]) => <label className="option" key={label}>
                <input type="checkbox" checked={featureFilters.includes(label)} onChange={() => toggle(setFeatureFilters, label)}/>{label}
              </label>)}
            </fieldset>
            {filterActive && <Button kind="compact" onClick={clearFilters}>Clear filters</Button>}
          </aside>
          <div className="budget-results">
            <div className="budget-results-tools">
              <div><strong role="status">{limit < results.length ? limit + ' of ' : ''}{results.length} {verified.length ? 'verified' : 'example'} {results.length === 1 ? 'model' : 'models'}</strong>
                <p>{rangeLabel}{priceActive && <> · <button type="button" className="text-link text-button" onClick={clearBudget}>Clear budget</button></>}</p>
              </div>
              <label className="budget-sort">Sort by <select value={visibleSort} onChange={event => {setSort(event.target.value); setLimit(pageSize);}}>
                <option value="recommended">Guide order</option><option value="name">Name A–Z</option>
                {verified.length > 0 && <option value="price">Price, low to high</option>}
              </select></label>
            </div>
            {results.length > 0 ? <div className="budget-product-grid">
              {results.slice(0, limit).map(({item, quote}) => <BudgetCard item={item} quote={quote} selection={selection} onCompare={onCompare} key={item.id}/>)}
            </div> : <Empty title="No matching models" body="Try a different model name, fewer filters, or a wider budget."
              action={filterActive ? 'Clear filters' : 'Clear budget'} onClick={filterActive ? clearFilters : clearBudget}/>}
            <div className="budget-list-actions">
              {limit < results.length && <Button kind="secondary" onClick={() => setLimit(limit + pageSize)}>Show more models</Button>}
              <A className="text-link" to={finder}>Use the Coffee Maker Finder <ArrowRight size={17} aria-hidden="true"/></A>
            </div>
            {selection.length > 0 && <div className="budget-shortlist">
              <div><strong role="status">{selection.length} {selection.length === 1 ? 'model' : 'models'} selected</strong>
                {selection.length === 1 && <p>Add one more to compare.</p>}
                <ul>{selection.map(id => <li key={id}><button type="button" className="text-link text-button" aria-label={'Remove ' + findMachine(id).name + ' from comparison'} onClick={() => onCompare(id)}>{findMachine(id).name} ×</button></li>)}</ul>
              </div>
              <Button to={selection.length >= 2 ? '/compare/' : undefined} disabled={selection.length < 2}>Compare {selection.length} models <ArrowRight size={18} aria-hidden="true"/></Button>
            </div>}
          </div>
        </div>
      </div>
    </section>
    <BudgetMatchup/>
    <BudgetBuyingContent/>
  </div>;
}
