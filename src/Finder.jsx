import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus} from '@phosphor-icons/react';
import {A, Button, Empty, SectionHead} from './ui.jsx';
import {machinePath} from './cards.jsx';
import {activeOffers, budgetTiers, featured, findMachine, merchantOptions} from './catalog.mjs';
import {findMatches, questions} from './finder.mjs';
import {INCH_TO_CM} from './kitchen-fit.mjs';
import {budgetGuidePath} from './shopping.mjs';
import './finder.css';

const steps = ['Drinks', 'Daily use', 'Budget', 'Kitchen & equipment'];
const drinkOptions = [
  ['brewed', 'Brewed coffee', 'Filter coffee, one mug or a pot.'],
  ['espresso', 'Espresso', 'A short, concentrated shot.'],
  ['latte', 'Latte & cappuccino', 'Espresso with milk.'],
  ['cold-brew', 'Cold brew', 'Coffee steeped cold.'],
  ['not-sure', 'Not sure yet', 'Explore the main brew styles.'],
];
const drinks = questions[0][2];
const noPreference = 'No preference';
const counterPresets = {
  width: [4, 4.5, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 30, 36],
  depth: [3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 30],
  height: [5, 6, 7, 8, 8.5, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22, 24, 28, 32],
};
const centimeters = new Intl.NumberFormat('en-US', {maximumFractionDigits: 2});
const standardChoices = index => questions[index][2].map(value => [value, value]);

const illustratedMethod = [
  ['scene-one-cup.webp', 'Start with what you drink', 'Tell us whether you want a quick mug, a pot to share, or espresso for milk drinks. Then choose how hands-on you want to be.'],
  ['scene-small-kitchen.webp', 'Check what fits', 'Use your budget and counter measurements to narrow your choices. A model with a missing measurement cannot pass a size limit you enter. We flag unverified prices.'],
  ['finder-carafes.webp', 'Compare the trade-offs', 'See why each model fits and what to check before buying. For example, a thermal carafe keeps coffee warm without a hot plate.'],
];
const buyingNotes = [
  ['One cup on busy mornings', 'A pod machine keeps prep short. A small-batch drip brewer can use ground coffee. Compare the smallest serving, how the tank refills, and the cost per cup.', 'Compare single-serve coffee makers', '/best/single-serve-coffee-makers/'],
  ['A pot for the household', 'Check the usable carafe capacity and whether the machine can brew a smaller batch. If the pot sits between cups, compare an insulated carafe with a glass carafe and hot plate.', 'Find a coffee maker for a shared pot', '/best/sharing-a-pot/'],
  ['Lattes and cappuccinos', 'Choose automatic milk preparation for fewer steps or a steam wand for more control. Add a grinder to the budget if you buy whole beans and the machine has no built-in grinder.', 'Compare espresso machines', '/best/espresso-machines/'],
];
const faqs = [
  ['Can I find the best coffee maker under $100?', 'Set a $100 ceiling. For several cups, compare drip brewers by batch size and timer. For one cup, compare compact drip and pod models. A model counts as within budget when it has a verified offer below your limit.'],
  ['What if no machine meets my requirements?', 'Review your drink, kitchen dimensions and equipment choices. You can edit one step and keep your other answers. If prices are unavailable, check the retailer before treating a model as within budget.'],
  ['What do I measure under my cabinets?', 'Measure the available width, depth and height. Leave room to open the lid, lift the reservoir, and remove the carafe.'],
  ['Are recommendations based on hands-on testing?', 'Finder recommendations use published model specifications. Open a model’s details to see the manufacturer source and any specifications that still need checking.'],
  ['Do advertised coffee maker cups equal a full mug?', 'Manufacturer cup sizes can be smaller than your mug. Compare carafe capacity in fluid ounces and check the smallest batch the machine supports.'],
  ['How do I compare the cost of pods and ground coffee?', 'Use the same number of servings. Divide the pod pack price by its serving count, then compare the cost of ground coffee and a filter per serving. Count machine and equipment costs separately.'],
];
const nextReads = [
  ['Best Coffee Makers by Budget', 'Compare brewing styles and trade-offs across five U.S. budget ranges.', budgetGuidePath],
  ['Kitchen Fit Checker', 'Check machine dimensions and clearance before you buy.', '/tools/kitchen-fit/'],
  ['Coffee Cost Calculator', 'Estimate the per-cup cost of coffee, pods and filters.', '/tools/coffee-cost-calculator/'],
];
const exampleStyles = {
  'oxo-brew-8-cup': ['A mug or a pot', 'budget-thermal-drip.webp'],
  'keurig-k-slim': ['One pod-brewed cup', 'single.webp'],
  'breville-bambino-plus': ['Espresso and milk drinks', 'budget-compact-espresso.webp'],
  'hamilton-beach-frontfill-5-cup': ['', 'budget-basic-drip.webp'],
};
const styleImages = {
  Drip: 'drip.webp', Espresso: 'espresso.webp', 'Single serve': 'single.webp',
  'Super-automatic': 'budget-bean-to-cup.webp',
};
const usd = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
const asset = name => '/assets/' + name;
const titleCase = name => name[0].toUpperCase() + name.slice(1);

function Options({label, name, options, value, onChange, kind = '', invalid, errorId}) {
  return <fieldset className={'finder-options ' + kind}>
    <legend className={kind === 'drink-grid' ? 'sr-only' : undefined}>{label}</legend>
    <div className="finder-choice-list">
      {options.map(([choice, title, detail, image]) =>
        <label className="finder-choice" key={choice}>
          {image && <img src={asset(image)} alt="" width="512" height="512" decoding="async"/>}
          <span className="finder-choice-copy">
            <input type="radio" name={name} value={choice} checked={value === choice}
              aria-invalid={invalid || undefined} aria-describedby={errorId} onChange={() => onChange(choice)}/>
            <span><strong>{title}</strong>{detail && <span>{detail}</span>}</span>
          </span>
        </label>)}
    </div>
  </fieldset>;
}

function FinderModel({item, highlight, selected, onCompare, saved, onSave, showSave = false}) {
  const illustration = exampleStyles[item.id]?.[1] || styleImages[item.type];
  const photo = item.image || (illustration ? asset(illustration) : null);
  const merchant = merchantOptions(item.id)[0];
  const destination = merchant?.url ?? machinePath(item.id);
  const rel = merchant?.affiliate ? 'sponsored nofollow' : undefined;
  const label = merchant ? 'View ' + item.name + ' at ' + merchant.store : 'View ' + item.name;
  return <article className="finder-model">
    {photo && <figure>
      <A to={destination} rel={rel} aria-label={label}>
        <img src={photo} alt={item.image ? item.name : ''} width="960" height="640" loading="lazy" decoding="async"/>
      </A>
      {!item.image && <figcaption>Brewing style illustration</figcaption>}
    </figure>}
    <div className="finder-model-copy">
      <p className="finder-highlight">{highlight || item.type}</p>
      <h3><A to={destination} rel={rel} aria-label={label}>{item.name}</A></h3>
      <p>{item.detail}</p>
      {!!item.reasons?.length && <ul>{item.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>}
      <p><strong>Consider</strong> {item.tradeoff}</p>
      <div className="finder-price">
        <strong>{item.verifiedPrice == null ? 'Price not verified' : usd.format(item.verifiedPrice) + ' verified offer'}</strong>
      </div>
      {merchant?.affiliate && <p className="small">Affiliate link. We may earn a commission.</p>}
      <div className="finder-model-actions">
        <A to={destination} rel={rel} className="text-link">
          {merchant ? <>View at {merchant.store} <ArrowUpRight size={17} aria-hidden="true"/></> : <>View model <ArrowRight size={17} aria-hidden="true"/></>}
        </A>
        <Button kind="compact" aria-label={'Compare ' + item.name} aria-pressed={selected} onClick={() => onCompare(item.id)}>
          {selected ? <><Check size={16} aria-hidden="true"/> Added</> : <><Plus size={16} aria-hidden="true"/> Compare</>}
        </Button>
        {showSave && <Button kind="compact" aria-label={'Save ' + item.name} aria-pressed={saved} onClick={() => onSave(item.id)}>{saved ? 'Saved' : 'Save'}</Button>}
      </div>
    </div>
  </article>;
}

function FinderReading({selection, onCompare}) {
  const offers = activeOffers();
  return <>
    <section className="finder-section"><div className="shell finder-shell">
      <SectionHead title="How the Coffee Maker Finder Works" body="From what you drink to a shortlist with clear reasons and trade-offs."/>
      <div className="finder-three">
        {illustratedMethod.map(([image, title, detail]) => <article className="finder-explainer" key={title}>
          <img src={asset(image)} alt="" width="960" height="640" loading="lazy" decoding="async"/>
          <div><h3>{title}</h3><p>{detail}</p></div>
        </article>)}
      </div>
      <A className="text-link finder-section-link" to="/methodology/">See how we choose and compare <ArrowRight size={17} aria-hidden="true"/></A>
    </div></section>
    <section className="finder-section finder-tint"><div className="shell finder-shell">
      <SectionHead title="Coffee Makers Worth Comparing" body="Three examples for different routines. Use the Finder for a shortlist based on your answers."/>
      <div className="finder-three">
        {[featured[0], featured[2], featured[1]].map(item => {
          const prices = offers.filter(offer => offer.productId === item.id).map(offer => offer.price);
          return <FinderModel key={item.id} item={{...item, verifiedPrice: prices.length ? Math.min(...prices) : null}}
            highlight={exampleStyles[item.id][0]} selected={selection.includes(item.id)} onCompare={onCompare}/>;
        })}
      </div>
      <A className="text-link finder-section-link" to={budgetGuidePath}>Browse coffee makers by budget <ArrowRight size={17} aria-hidden="true"/></A>
    </div></section>
    <section className="finder-section"><div className="shell finder-shell">
      <SectionHead title="Which Coffee Maker Should I Buy?" body="Start with your daily brew. Then check serving size, counter clearance, and what you’ll spend over time."/>
      <div className="finder-buying">
        <figure className="finder-explainer"><img src={asset('scene-share-a-pot.webp')} alt="Glass-carafe drip coffee maker beside a mug" width="960" height="640" loading="lazy" decoding="async"/>
          <figcaption>Check the size of your usual mug against the machine’s smallest setting.</figcaption>
        </figure>
        <div className="finder-answers">
          {buyingNotes.map(([title, detail, label, to]) => <article key={title}><h3>{title}</h3><p>{detail}</p>
            <A className="text-link" to={to}>{label} <ArrowRight size={17} aria-hidden="true"/></A></article>)}
        </div>
      </div>
    </div></section>
    <section className="finder-section finder-tint"><div className="shell finder-shell finder-faq">
      <SectionHead title="Coffee Maker Finder FAQs"/>
      <div className="finder-answers">{faqs.map(([title, detail]) => <article key={title}><h3>{title}</h3><p>{detail}</p></article>)}</div>
    </div></section>
    <section className="finder-section"><div className="shell finder-shell">
      <SectionHead title="Keep comparing"/>
      <div className="finder-three">{nextReads.map(([title, detail, to]) =>
        <A className="finder-next-read" key={title} to={to}><h3>{title}</h3><p>{detail}</p><ArrowRight size={20} aria-hidden="true"/></A>)}</div>
    </div></section>
  </>;
}

const compareFields = [
  ['Capacity', item => item.capacity],
  ['Carafe', item => item.carafe],
  ['Coffee format', item => item.grind],
  ['Brewing workflow', item => item.workflow],
];

function FinderResults({results, budget, selection, saved, onCompare, onSave, onEdit, summary, headingRef}) {
  const [best, ...alternatives] = results;
  return <>
    <section className="finder-result-intro"><div className="shell finder-shell">
      <p className="finder-crumb"><A to="/">Home</A> / <A to="/finder/">Finder</A> / Your matches</p>
      <h1 tabIndex={-1} ref={headingRef}>Your Coffee Maker Shortlist</h1>
      <p className="lead">Compare models that fit your brewing routine, then confirm price and dimensions before buying.</p>
      <div className="finder-summary">
        {summary.map((label, index) => <Button key={steps[index]} kind="compact" onClick={() => onEdit(index)}
          aria-label={'Edit ' + steps[index] + ': ' + label}>{label} <strong>Edit</strong></Button>)}
      </div>
    </div></section>
    <section className="finder-section finder-tint"><div className="shell finder-shell">
      {budget && results.length > 0 && !results.some(item => item.verifiedPrice !== null) && <p className="finder-budget-notice">
        <strong>No verified prices below your {usd.format(budget).replace(/\.00$/, '')} budget</strong>
        These models match parts of your routine. Check their current prices before buying.
      </p>}
      {best ? <>
        <div className="finder-top-match">
          <FinderModel item={best} highlight="Closest fit for your brewing routine" selected={selection.includes(best.id)}
            saved={saved.includes(best.id)} onCompare={onCompare} onSave={onSave} showSave/>
        </div>
        {alternatives.length > 0 && <div className="finder-result-group">
          <SectionHead title="Alternatives Worth Comparing"/>
          <div className="finder-alternatives">{alternatives.map(item =>
            <FinderModel key={item.id} item={item} selected={selection.includes(item.id)} saved={saved.includes(item.id)}
              onCompare={onCompare} onSave={onSave} showSave/>)}</div>
        </div>}
        {selection.length > 0 && <div className="finder-compare-selected">
          <div><strong>{selection.length} {selection.length === 1 ? 'model' : 'models'} selected</strong>
            <p>{selection.map(id => findMachine(id)?.name).filter(Boolean).join(' · ')}</p></div>
          {selection.length >= 2 ? <Button to="/compare/">Compare {selection.length} models <ArrowRight size={17} aria-hidden="true"/></Button> :
            <span>Choose one more model to compare.</span>}
        </div>}
        {results.length > 1 && <div className="finder-result-group">
          <SectionHead title="Compare the Differences" body="See how these models vary in capacity, coffee format and daily use."/>
          <div className="table-scroll finder-result-table" tabIndex={0} role="region" aria-label="Shortlist comparison">
            <table><thead><tr><th scope="col">What matters</th>
              {results.slice(0, 3).map(item => <th scope="col" key={item.id}><A to={machinePath(item.id)}>{item.name}</A></th>)}
            </tr></thead><tbody>
              {compareFields.map(([label, field]) => <tr key={label}><th scope="row">{label}</th>
                {results.slice(0, 3).map(item => <td key={item.id}>{field(item) || 'Not listed'}</td>)}</tr>)}
            </tbody></table>
          </div>
          <A className="text-link finder-section-link" to="/compare/">Open the full comparison tool <ArrowRight size={17} aria-hidden="true"/></A>
        </div>}
      </> : <>
        <Empty title="No matches for these requirements" body="We couldn’t verify a model that meets all the limits you set. Try reviewing your counter measurements, equipment or drink choice." action="Review kitchen & equipment" onClick={() => onEdit(3)}/>
        <Button className="finder-section-link" kind="secondary" to="/machines/">Browse all coffee makers <ArrowRight size={17} aria-hidden="true"/></Button>
      </>}
    </div></section>
  </>;
}

export function Finder({selection, saved, onCompare, onSave}) {
  return <>
    <FinderFlow selection={selection} saved={saved} onCompare={onCompare} onSave={onSave}/>
    <FinderReading selection={selection} onCompare={onCompare}/>
  </>;
}

function FinderFlow({selection, saved, onCompare, onSave}) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({budget: '', drink: '', secondDrink: '', format: noPreference, grinder: noPreference, milk: noPreference});
  const [showSecond, setShowSecond] = useState(false);
  const [beforeEdit, setBeforeEdit] = useState(null);
  const [error, setError] = useState(false);
  const headingRef = useRef(null);
  const firstDrinkRef = useRef(null);
  const moved = useRef(false);
  const isResult = step === steps.length;
  const espressoSetup = profile.drink === drinks[1] || profile.drink === drinks[2];
  useEffect(() => {
    const budget = Number(new URLSearchParams(window.location.search).get('budget'));
    if (budgetTiers.includes(budget)) setProfile(current => ({...current, budget: String(budget)}));
  }, []);
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  function update(name, value) {
    setProfile(current => ({
      ...current, [name]: value, ...(name === 'drink' && (current.secondDrink === value || value === drinks[4]) ? {secondDrink: ''} : {}),
    }));
    setError(false);
  }

  function goTo(next) {
    moved.current = true;
    setError(false);
    setStep(next);
  }

  function edit(index) {
    setBeforeEdit({profile, showSecond});
    goTo(index);
  }

  function submit(event) {
    event.preventDefault();
    if (step === 0 && !profile.drink) {
      setError(true);
      firstDrinkRef.current?.querySelector('input')?.focus();
      return;
    }
    goTo(beforeEdit ? steps.length : step + 1);
    setBeforeEdit(null);
  }

  function back() {
    if (beforeEdit) {
      setProfile(beforeEdit.profile);
      setShowSecond(beforeEdit.showSecond);
      setBeforeEdit(null);
    }
    goTo(beforeEdit ? steps.length : step - 1);
  }

  function options(name, label, choices, kind) {
    return <Options label={label} name={name} options={choices} value={profile[name] ?? noPreference}
      onChange={value => update(name, value)} kind={kind}/>;
  }

  if (isResult) {
    const size = Object.fromEntries(Object.keys(counterPresets).filter(axis => profile[axis]).map(axis => [axis, Number(profile[axis])]));
    const answers = [profile.drink, profile.budget ? 'Under $' + profile.budget : '', profile.servings ?? noPreference,
      profile.people, profile.workflow, espressoSetup ? profile.grinder : profile.format,
      espressoSetup ? profile.milk : noPreference, profile.cleaning, '', profile.cost];
    const results = findMatches(answers, {dimensions: size, secondDrink: profile.secondDrink});
    const summary = [
      [profile.drink, profile.secondDrink].filter(Boolean).map(drink => drinkOptions[drinks.indexOf(drink)][1]).join(' + '),
      profile.servings === 'One serving' ? 'One mug' : profile.servings || 'Any serving size',
      profile.budget ? 'Under ' + usd.format(Number(profile.budget)).replace(/\.00$/, '') : 'Budget open',
      Object.entries(size).map(([axis, inches]) => titleCase(axis) + ' ≤ ' + inches + ' in').join(' · ') || 'Space not measured',
    ];
    return <FinderResults results={results} budget={Number(profile.budget)} summary={summary} headingRef={headingRef} onEdit={edit}
      selection={selection} saved={saved} onSave={onSave} onCompare={onCompare}/>;
  }

  const titles = ['What do you drink most often?', 'How much coffee do you make at once?', 'What is your machine budget?', 'What fits in your kitchen?'];
  const notes = ['Choose the drink you make most.', 'Think of one brewing session on a typical day.', 'Choose a price ceiling or enter your own amount in U.S. dollars.',
    'Choose the space you have and the equipment you prefer.'];
  return <>
    <div className="shell finder-shell finder-heading">
      <p className="finder-crumb"><A to="/">Home</A> / Finder</p>
      <h1>Coffee Maker Finder</h1>
      {step === 0 && <p className="lead">Find the best coffee maker for your routine and budget.</p>}
    </div>
    <section className="finder-questionnaire finder-tint">
      <div className="shell finder-quiz-shell">
        <ol className="finder-progress" aria-label="Questionnaire progress">
          {steps.map((label, index) => <li key={label} aria-current={index === step ? 'step' : undefined}>
            <span>{index + 1}</span><strong>{label}</strong>
          </li>)}
        </ol>
        <form className="finder-panel" onSubmit={submit} aria-labelledby="finder-question">
          <p className="finder-step">Step {step + 1} of {steps.length}</p>
          <h2 id="finder-question" tabIndex={-1} ref={headingRef}>{titles[step]}</h2>
          <p className="finder-question-note">{notes[step]}</p>
          {step === 0 && <div ref={firstDrinkRef}>
            <Options label="Main drink" name="drink" kind="drink-grid" value={profile.drink} onChange={value => update('drink', value)}
              options={drinkOptions.map(([id, title, detail], index) => [drinks[index], title, detail, 'finder-' + id + '.webp'])}
              invalid={error} errorId={error ? 'finder-error' : undefined}/>
            {error && <p id="finder-error" role="alert" className="error-text">Choose a drink or select Not sure yet to continue.</p>}
            {showSecond && profile.drink !== drinks[4] && <div className="finder-secondary-drink" id="secondary-drink">
              <label>Second drink
                <select value={profile.secondDrink} onChange={event => update('secondDrink', event.target.value)}>
                  <option value="">None</option>
                  {drinks.slice(0, 4).map((drink, index) => drink !== profile.drink && <option key={drink} value={drink}>{drinkOptions[index][1]}</option>)}
                </select>
              </label>
              <p className="small">Models that also make this drink rank higher.</p>
            </div>}
          </div>}
          {step === 1 && <>
            {options('servings', 'Serving size', [
              ['One serving', 'One mug', 'A single serving at a time.'],
              ['Two servings', 'Two servings', 'Make enough for two cups.'],
              ['A mug or a pot', 'A mug or a pot', 'Switch between a mug and a batch.'],
              ['A pot to share', 'A pot to share', 'Brew several cups at once.'],
              [noPreference, noPreference, 'Show options across serving sizes.'],
            ])}
            {options('workflow', 'How hands-on do you want to be?', standardChoices(4))}
            <div className="finder-fields">
              {[['people', 3, 'People using the machine'], ['cleaning', 7, 'Daily cleaning'], ['cost', 9, 'Importance of ongoing costs']].map(([name, index, label]) =>
                <label key={name}>{label}<select value={profile[name] ?? ''} onChange={event => update(name, event.target.value)}>
                  <option value="">Any</option>{questions[index][2].map(choice => <option key={choice}>{choice}</option>)}
                </select></label>)}
            </div>
          </>}
          {step === 2 && <>
            <div className="finder-budget-presets" role="group" aria-label="Budget presets">
              {budgetTiers.map(tier => <Button key={tier} kind="secondary" aria-pressed={Number(profile.budget) === tier}
                onClick={() => update('budget', String(tier))}>Under ${tier}</Button>)}
              <Button kind="secondary" aria-pressed={!profile.budget} onClick={() => update('budget', '')}>Not decided</Button>
            </div>
            <div className="finder-budget-field"><label>Custom budget (USD)<input type="number" min="0.01" step=".01" inputMode="decimal"
              value={profile.budget} onChange={event => update('budget', event.target.value)} placeholder="Enter a maximum"/></label></div>
            <p className="finder-form-note">Set aside money for any grinder, kettle or accessories you’ll need. We flag models without a verified price.</p>
          </>}
          {step === 3 && <>
            <fieldset className="finder-dimensions" aria-describedby="finder-size-help"><legend>Available space</legend>
              <p id="finder-size-help" className="finder-form-note">Pick the closest size that fits within your available space. If you haven’t measured a dimension, leave it as Not measured.</p>
              <div className="finder-fields">
                {Object.entries(counterPresets).map(([axis, presets]) => <label key={axis}>Maximum {axis}
                  <select name={axis} value={profile[axis] ?? ''} onChange={event => update(axis, event.target.value)}>
                    <option value="">Not measured</option>
                    {presets.map(inches => <option key={inches} value={inches}>{inches} in ({centimeters.format(inches * INCH_TO_CM)} cm)</option>)}
                  </select>
                </label>)}
              </div>
              <p className="finder-form-note">Leave room to open the lid, remove the carafe, and refill the tank.</p>
              <A className="text-link" to="/tools/kitchen-fit/">How to measure your counter <ArrowRight size={16} aria-hidden="true"/></A>
            </fieldset>
            {espressoSetup ? <>
              {options('grinder', 'Grinder setup', [['I want a built-in grinder', 'A built-in grinder'], ['I have a separate grinder', 'I have or plan to buy a grinder'], [noPreference, noPreference]])}
              {options('milk', 'Milk preparation', [['Automatic milk preparation', 'Automatic milk preparation'], ['A steam wand', 'Manual steam wand'], ['I use a separate frother', 'I use a separate frother'], [noPreference, noPreference]])}
            </> : options('format', 'Coffee format', [['I use ground coffee', 'Ground coffee'], ['I use capsules', 'Pods or capsules'],
              ['I want a built-in grinder', 'Built-in grinder'], [noPreference, noPreference]])}
          </>}
          <div className="finder-form-actions">
            {step === 0 && profile.drink !== drinks[4] ? <button className="finder-secondary-toggle" type="button"
              aria-expanded={showSecond} aria-controls={showSecond ? 'secondary-drink' : undefined}
              onClick={() => {if (showSecond) update('secondDrink', ''); setShowSecond(!showSecond);}}>
              {showSecond ? 'Remove second drink' : '+ Add a second drink'}
            </button> : !beforeEdit && step > 0 && <Button kind="secondary" onClick={back}><ArrowLeft size={17} aria-hidden="true"/> Back</Button>}
            {beforeEdit && <Button kind="secondary" onClick={back}><ArrowLeft size={17} aria-hidden="true"/> Cancel</Button>}
            <button className="button primary" type="submit">{beforeEdit ? 'Update matches' : step === 3 ? 'Show my matches' : 'Next'} <ArrowRight size={17} aria-hidden="true"/></button>
          </div>
        </form>
      </div>
    </section>
  </>;
}
