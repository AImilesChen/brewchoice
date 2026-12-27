import React, {useState} from 'react';
import {ArrowRight, ArrowUpRight, Calculator, ChartLineUp, Heart, Minus, Plus, Ruler, Scales, SlidersHorizontal} from '@phosphor-icons/react';
import {ModelSearch} from './MarketSearch.jsx';
import {guidePath, machinePath, toolPath} from './cards.jsx';
import {A} from './ui.jsx';
import {slug} from './catalog.mjs';
import {comparisonUrl, pairPath} from './compare.mjs';
import {budgetGuidePath} from './shopping.mjs';
import {dollars} from './pricing.mjs';
import {homeMarket, pairs, routines} from './home-market.mjs';
import {QuickPick, TypeAdvice, BudgetAdvice, PairAdvice, PriceAdvice} from './HomeAdvice.jsx';
import './home.css';

const types = [
  ['Espresso', '/best/espresso-machines/'],
  ['Drip', '/best/drip-coffee-makers/'],
  ['Single serve', '/best/single-serve-coffee-makers/'],
  ['Cold brew', '/best/cold-brew-makers/'],
  ['Pour-over', '/best/pour-over-brewers/'],
];
const typeIcons = [
'M7 9h35v30H7z M12 14h24 M14 20h18v4H14z M23 24v5 M31 22h16 M15 32h14v3q0 4-7 4t-7-4z M9 39v4h31v-4 M37 27v7l2 1',
'M9 6h28q3 0 3 3v6H9z M10 15v26h30v3H8v-3 M15 15l3 6h15l3-6 M18 25h15l2 10q1 5-9 5t-10-5z M17 27h-4v7h3 M20 30h12 M21 10h7',
'M11 8q0-3 5-3h16q5 0 5 4v9H11z M14 18v22 M34 18v22 M11 40h26v4H11z M20 18v4h7v-4 M18 27h12v5q0 5-6 5t-6-5z M30 28h3v5h-3 M21 11h6',
'M14 5h20v4H14z M16 9l2 20h12l2-20 M18 15h12 M22 29v3 M26 29v3 M17 34h14l2 8q0 3-9 3t-9-3z M17 39h14 M22 20v4 M26 20v4',
'M9 5h30L28 22v4l9 14q2 4-13 4T11 40l9-14v-4z M17 22h14v4H17z M15 35h18 M14 12h20 M29 24l9 4 M29 24l6 7',
'M8 15h32v26H8z M12 5h23l-4 10H16z M13 9h21 M13 20h12 M33 20h1 M16 25h16l-2 5H18z M19 34h10v2q0 5-5 5t-5-5z M8 44h32'];
const budgets = [
  ['Under $50', 'under=50'], ['$50 – $100', 'minPrice=50&under=100'],
  ['$100 – $200', 'minPrice=100&under=200'], ['$200 – $500', 'minPrice=200&under=500'],
  ['$500 – $1,000', 'minPrice=500&under=1000'], ['$1,000+', 'minPrice=1000'],
];
const tools = [
  [SlidersHorizontal, 'Coffee Maker Finder', 'Match a brewer to your routine.', '/finder/'],
  [Ruler, 'Kitchen Fit Checker', 'Check your counter space.', toolPath('kitchen-fit')],
  [Calculator, 'Coffee Cost Calculator', 'Estimate the cost per cup.', toolPath('coffee-cost-calculator')],
  [Scales, 'Coffee Ratio Calculator', 'Get the right dose for your brew.', toolPath('coffee-ratio-calculator')],
];
const guides = [
  ['home-guides', 'Buying guide', 'How to choose a coffee maker for your daily routine', guidePath('How to choose a coffee maker for your routine'), 'Start with your usual drink and work back through serving size, prep time and cleanup. A useful shortlist includes machines you can live with on a busy weekday.'],
  ['home-tools', 'Brew methods', 'Drip or single serve? Compare a pot with a single cup', pairPath(['ninja-pb051','oxo-brew-8-cup']), 'The Ninja takes pods and grounds. The OXO can fill a thermal carafe. Compare the space they need and the steps between switching on and taking your first sip.'],
  ['coffee-maker-cleaning', 'Care & maintenance', 'Where to find cleaning instructions for your coffee maker', guidePath('How to find your machine’s care instructions'), 'Use the full model number to find the correct manual. Check which parts you can wash separately and which cleaning cycle the manufacturer recommends.'],
];
const questions = [
  ['What’s the best coffee maker for a small kitchen?', <>For drip coffee, the OXO Brew 8-Cup is a useful starting point at 7 inches wide and 10.5 inches deep. Mark that footprint on the counter, then check whether you can open the lid under your cabinets. The <A to={toolPath('kitchen-fit')}>kitchen fit checker</A> helps you compare the space you have with each model’s dimensions.</>],
  ['Can one coffee maker brew a single cup and a full pot?', <>Yes. The OXO Brew 8-Cup uses different baskets for a mug and a carafe. The Fellow Aiden also supports small and large batches and adds brew profiles. <A to={pairPath(['fellow-aiden','oxo-brew-8-cup'])}>Compare the Aiden and OXO</A> if you want one machine for both jobs.</>],
  ['Is a pod coffee maker cheaper than a manual brewer?', <>It depends on how much coffee you use. Divide the price of a box by the number of pods, then count how many you use to fill your mug. For a manual brewer, count the grounds and filter for the same drink. <A to={pairPath(['aeropress-original','ninja-pb051'])}>Compare AeroPress and Ninja</A> to see how the daily steps differ.</>],
  ['Can I make iced coffee with a drip coffee maker?', <>Yes. Brew hot coffee and pour it over ice. As the ice melts, it dilutes the drink, so try reducing the brew water a little while keeping the coffee dose the same. For cold brew, steep grounds in cool water ahead of time and strain before serving.</>],
  ['Do I need a grinder for an espresso machine?', <>You can start with preground espresso coffee if your machine has a basket designed for it. Check the basket instructions first. If you want to fine-tune how quickly a shot runs, an adjustable espresso grinder gives you more control. Our <A to="/best/espresso-machines/">home espresso guide</A> compares separate and built-in grinders.</>],
  ['How do I know which store has the lowest total?', <>Open the seller offers and compare the delivered cost for your address. For example, a $120 machine with $15 shipping costs $5 more than a $130 offer with free delivery before tax. Check pickup requirements and return shipping too, especially when the listed prices are close.</>],
  ['How often does BrewChoice check prices?', <>We check US prices every three days. A model needs at least three qualifying sellers to appear in price comparisons. A missing price can mean that an offer expired or we couldn’t verify enough listings. Confirm the final price and availability at the store before ordering.</>],
];

const arrow = <ArrowRight size={19} weight="bold" aria-hidden="true"/>;
function Heading({children, to, action}) {
  return <div className="bc-title"><h2>{children}</h2>{to && <A to={to}>{action}{arrow}</A>}</div>;
}
function Photo({row, eager=false}) {
  return <img className="bc-machine" src={row.item.image} alt={row.name} width="320" height="320"
    loading={eager ? 'eager' : 'lazy'} decoding="async"/>;
}
function Card({row, saved, onSave, eager}) {
  const {item, name, low, count, seller} = row;
  const path = machinePath(item.id);
  return <article className="bc-product">
    <div className="bc-pic">
      <A to={path}><Photo row={row} eager={eager}/></A>
      <button type="button" aria-label={'Save '+name} aria-pressed={saved} onClick={() => onSave(item.id)}>
        <Heart size={23} weight={saved ? 'fill' : 'regular'}/>
      </button>
    </div>
    <div className="bc-pad">
      <small>{item.type}{item.model !== 'Original' && ' · '+item.model}</small>
      <h3><A to={path}>{name}</A></h3>
      {count > 0 && <><div className="bc-amount">From <b>{dollars(low)}</b></div><p>at {seller}</p>{row.verify&&<small>Verify lower offer · {dollars(row.verify)}</small>}</>}
      <div className="bc-buy">
        <A className="bc-btn" to={path+(count ? '#stores' : '')}>
          {count ? 'Compare '+count+' sellers' : 'View model'}{arrow}
        </A>
        {count > 0 && <A className="bc-history" to={path+'#history'} aria-label={'Price history for '+name} title="Price history"><ChartLineUp size={22}/></A>}
      </div>
    </div>
  </article>;
}

function BrowseLinks() {
  return <section className="bc-wrap bc-shop" id="by-type">
      <Heading to="/best/" action="All picks">Best coffee makers by type</Heading>
      <div className="bc-grid bc-six">{[...types,['Grind & brew','/machines/?grinder=yes']].map(([t,path],i) =>
        <A key={t} to={path}>
          <svg viewBox="0 0 48 48" width="54" height="54" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={typeIcons[i]}/></svg>{t}
        </A>)}
      </div>
      <TypeAdvice/>
      <div className="bc-budget" id="by-budget">
        <h2><A to={budgetGuidePath}>Shop by budget</A></h2>
        {budgets.map(([label,params]) => <A key={label} to={'/machines/?'+params}>{label}</A>)}
      </div>
      <BudgetAdvice/>
    </section>;
}

function Resources() {
  return <>
    <section className="bc-tools" id="coffee-maker-tools">
      <div className="bc-wrap"><Heading to="/tools/" action="All tools">Coffee maker tools</Heading>
        <div className="bc-grid bc-four">{tools.map(([Icon,title,desc,to]) =>
          <article key={to}><Icon size={34} weight="light"/><h3><A to={to}>{title}</A></h3><p>{desc}</p></article>)}
        </div>
      </div>
    </section>
    <section className="bc-wrap bc-guides" id="coffee-maker-buying-guides">
      <Heading to="/guides/" action="All guides">Coffee maker buying guides</Heading>
      <div className="bc-grid bc-three">{guides.map(([asset,category,title,to,blurb]) =>
        <article key={to}><img src={'/assets/'+asset+'.webp'} alt="" loading="lazy" width="720" height="480"/>
          <small>{category}</small><div><h3><A to={to}>{title}</A></h3><ArrowUpRight size={23}/></div>
          <p className="bc-guide-blurb">{blurb}</p>
        </article>)}
      </div>
    </section>
    <PriceAdvice/>
    <section className="bc-wrap bc-faq" id="faq">
      <aside><h2>Before you buy</h2><p>Common questions about prices, features and choosing a coffee maker.</p>
        <A to="/methodology/">How we compare prices {arrow}</A>
      </aside>
      <div>{questions.map(([q,a],i) => <details key={q} open={i===0}>
        <summary>{q}<Plus size={20}/><Minus size={20}/></summary><p>{a}</p>
      </details>)}</div>
    </section>
  </>;
}

export function Home({saved, onSave}) {
  const [type,setType] = useState('');
  const [budget,setBudget] = useState('');
  const {cards, gaps, rows, total, hasPrices} = homeMarket(type,budget);
  return <div className="bc-home">
    <div className="bc-hero">
      <img src="/assets/brew-hero.webp" alt="" fetchPriority="high" width="2172" height="724"/>
      <div className="bc-wrap">
        <h1>Find the best <br/>coffee maker.</h1>
        <p>Compare prices from multiple stores.</p>
        <ModelSearch home/>
      </div>
    </div>
    <section className="bc-wrap bc-featured" id="featured-coffee-makers">
      <Heading to="/machines/" action={hasPrices ? 'View all '+total+' models' : 'View all models'}>Featured coffee makers</Heading>
      <QuickPick/>
      <div className="bc-filters">
        {['', ...types.map(([label]) => label)].map(t =>
          <button key={t} type="button" aria-pressed={type===t} onClick={() => setType(t)}>{t || 'All'}</button>)}
        {(hasPrices || budget) && <select aria-label="Budget" value={budget} onChange={e => setBudget(e.target.value)}>
          <option value="">Any budget</option>
          {[50,100,200,500,1000,2000].map(n => <option key={n} value={n}>Under ${n.toLocaleString('en-US')}</option>)}
        </select>}
      </div>
      <div aria-live="polite" aria-atomic="true" className="bc-sr">{cards.length} models shown</div>
      <div className="bc-grid bc-four">
        {cards.map((row,i) => <Card key={row.item.id} row={row} saved={saved.includes(row.item.id)} onSave={onSave} eager={i<4}/>)}
      </div>
      {!cards.length && <p className="bc-empty">No matching models. <button onClick={() => {setType(''); setBudget('')}}>Clear filters</button></p>}
      {hasPrices && !!cards.length && <div className="bc-note">US prices before tax and shipping</div>}
    </section>
    {!!gaps.length && <section className="bc-tint bc-gap"><div className="bc-wrap">
      <Heading to="/deals/" action="Compare all prices">Price gaps across stores</Heading>
      <div className="bc-grid bc-three">{gaps.map(row =>
        <article key={row.item.id}>
          <Photo row={row}/><div><small>{row.item.brand} · {row.item.model}</small>
            <h3>{row.name.replace(row.item.brand+' ', '')}</h3><p>{dollars(row.low)} – {dollars(row.high)}</p>
            <A to={machinePath(row.item.id)+'#stores'}>{dollars(row.gap)} gap {arrow}</A>
          </div>
        </article>)}
      </div>
    </div></section>}
    <BrowseLinks/>
    {routines.some(([id])=>rows.has(id))&&<section className="bc-wrap bc-routine" id="by-use">
      <Heading to="/finder/" action="Find my coffee maker">Shop by routine</Heading>
      <div className="bc-grid bc-three">{routines.map(([id,title,to]) => {
        const row = rows.get(id);
        if (!row) return null;
        return <article key={id}><div><h3><A to={to}>{title}</A></h3><p>{row.name}</p>
          <A to={machinePath(id)+(row.count ? '#stores' : '')}>{row.count ? 'From '+dollars(row.low) : 'View model'}{arrow}</A>
        </div><A to={machinePath(id)}><Photo row={row}/></A></article>;
      })}</div>
    </section>}
    <div className="bc-wrap bc-brands" id="by-brand">
      <h2>Shop by brand</h2>
      {['Breville','Ninja','De’Longhi','Cuisinart','OXO','Fellow','AeroPress','Chemex'].map(b =>
        <A key={b} to={'/brands/'+slug(b)+'/'}>{b}</A>)}
    </div>
    {pairs.some(([a,b])=>rows.has(a)&&rows.has(b))&&<section className="bc-wrap bc-vs" id="coffee-maker-comparison">
      <Heading to="/compare/" action="Compare other models">Compare coffee makers</Heading>
      <div className="bc-grid bc-two">{pairs.map(([first,second,title]) =>
        rows.has(first) && rows.has(second) && <article key={first}>
          <div className="bc-pair">{[first,second].map(id => {
            const row = rows.get(id);
            return <div key={id}><A to={machinePath(id)}><Photo row={row}/></A>
              <h3>{row.name.replace('Breville ', '')}</h3>{!!row.count && <p>From {dollars(row.low)}</p>}
            </div>;
          })}<span>vs</span></div>
          <PairAdvice id={first}/>
          <div className="bc-versus"><b>{title}</b><A to={comparisonUrl([first,second])}>Compare {arrow}</A></div>
        </article>)}
      </div>
    </section>}
    <Resources/>
  </div>;
}
