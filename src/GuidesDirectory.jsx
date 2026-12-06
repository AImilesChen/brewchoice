import React from 'react';
import {ArrowDown, ArrowRight} from '@phosphor-icons/react';
import {A, Button} from './ui.jsx';
import {guidePath, toolPath} from './cards.jsx';
import {budgetGuidePath} from './shopping.mjs';
import './guides-directory.css';

export function GuidesDirectory(){
  return (
    <div className="guides-directory">
      <section className="guides-intro" aria-labelledby="guides-title">
        <div className="guides-shell">
          <nav className="guides-breadcrumb" aria-label="Breadcrumb">
            <A to="/">Home</A>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Guides</span>
          </nav>
          <div className="guides-hero-layout">
            <div className="guides-hero-copy">
              <h1 id="guides-title">Coffee Maker Guides</h1>
              <p>Find the right type for your morning, then compare what fits your kitchen and budget.</p>
              <div className="guides-actions">
                <Button className="guides-button" to="#choose-style">Compare the three types <ArrowDown size={18} aria-hidden="true"/></Button>
                <A className="guides-link" to="/finder/">Try the Finder <ArrowRight size={16} aria-hidden="true"/></A>
              </div>
            </div>
            <img className="guides-hero-photo" src="/assets/hero.webp" alt="A stainless steel espresso machine on a kitchen counter" width={798} height={640}/>
          </div>
        </div>
      </section>

      <section id="choose-style" tabIndex={-1} className="guides-shell guides-section" aria-labelledby="types-title">
        <div className="guides-heading">
          <h2 id="types-title">How do you take your coffee?</h2>
          <p>Pick the closest match to what you make most mornings.</p>
        </div>
        <div className="guides-type-grid">
          <article className="guides-type-card">
            <img src="/assets/drip.webp" alt="A complete drip coffee maker with a glass carafe" width={960} height={640}/>
            <div className="guides-choice-copy">
              <h3>A pot to share</h3>
              <p className="guides-type-name">Drip coffee makers</p>
              <p>Check how many of your mugs the carafe fills.</p>
              <A className="guides-link" to="/best/drip-coffee-makers/">Browse drip <ArrowRight size={16} aria-hidden="true"/></A>
            </div>
          </article>
          <article className="guides-type-card">
            <img src="/assets/single.webp" alt="A complete single-serve coffee maker with a mug" width={960} height={640}/>
            <div className="guides-choice-copy">
              <h3>One mug at a time</h3>
              <p className="guides-type-name">Single-serve coffee makers</p>
              <p>Check which pods or grounds the machine accepts.</p>
              <A className="guides-link" to="/best/single-serve-coffee-makers/">Browse single-serve <ArrowRight size={16} aria-hidden="true"/></A>
            </div>
          </article>
          <article className="guides-type-card">
            <img src="/assets/espresso.webp" alt="A complete espresso machine with a steam wand and portafilter" width={960} height={640}/>
            <div className="guides-choice-copy">
              <h3>Shots and lattes</h3>
              <p className="guides-type-name">Espresso machines</p>
              <p>Check whether you’ll need a separate grinder.</p>
              <A className="guides-link" to="/best/espresso-machines/">Browse espresso <ArrowRight size={16} aria-hidden="true"/></A>
            </div>
          </article>
        </div>
      </section>

      <section className="guides-compare-band guides-section" aria-labelledby="compare-title">
        <div className="guides-shell">
          <div className="guides-heading">
            <h2 id="compare-title">Two drip machines. Which fits your morning?</h2>
            <p>When two machines fit the same budget, use these three checks to decide.</p>
          </div>
          <div className="guides-compare-layout">
            <figure className="guides-pair">
              <img src="/assets/finder-carafes.webp" alt="Two complete drip coffee makers, one with a glass carafe and one with a thermal carafe" width={900} height={600} loading="lazy"/>
              <figcaption>Glass carafe on the left · Thermal carafe on the right</figcaption>
            </figure>
            <div>
              <ul className="guides-decisions">
                <li>
                  <strong>Want coffee ready when you wake up?</strong>
                  <p>Look for a programmable start.</p>
                </li>
                <li>
                  <strong>Pour the same pot over several hours?</strong>
                  <p>Look for a thermal carafe that keeps coffee warm without a hot plate.</p>
                </li>
                <li>
                  <strong>Work with a shallow counter?</strong>
                  <p>Measure the room to pull out the carafe or refill the tank.</p>
                </li>
              </ul>
              <div className="guides-actions">
                <Button className="guides-button" to="/compare/">Compare coffee makers <ArrowRight size={16} aria-hidden="true"/></Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="guides-shell guides-section" aria-labelledby="before-title">
        <div className="guides-heading">
          <h2 id="before-title">What to check before you buy</h2><p>Check the space you’ll need and what you can expect to spend on each cup.</p>
        </div>
        <div className="guides-check-list">
          <article className="guides-fit-card">
            <figure>
              <img src="/assets/scene-small-kitchen.webp" alt="A compact espresso machine on a counter beneath a wall cabinet" width={900} height={600} loading="lazy"/>
              <figcaption>Measure to the underside of the cabinet</figcaption>
            </figure>
            <div className="guides-check-copy">
              <h3>Will it fit under your cabinets?</h3>
              <p>Check the machine with the lid open. Leave room to refill the tank and lift out the parts you use.</p>
              <div className="guides-example"><strong>1 in short</strong> Example with 16 in available and 17 in needed.</div>
              <div className="guides-actions">
                <A className="guides-link" to={guidePath('What to measure before buying a coffee maker')}>See what to measure <ArrowRight size={16} aria-hidden="true"/></A>
                <A className="guides-link" to={toolPath('kitchen-fit')}>Check your kitchen fit <ArrowRight size={16} aria-hidden="true"/></A>
              </div>
            </div>
          </article>
          <article className="guides-cost-card">
            <div className="guides-cost-figure">
              <strong className="guides-cost-value">$0.79</strong>
              <p>Example cost per cup · coffee only</p>
            </div>
            <div className="guides-check-copy">
              <h3>How much will you spend per cup?</h3>
              <p>A $15 bag with 340 g of coffee costs about $0.79 per 18 g serving. Compare pods and grounds at the same serving size, then add filters separately.</p>
              <div className="guides-actions">
                <A className="guides-link" to={guidePath('What to include in your coffee cost estimate')}>Read the cost guide <ArrowRight size={16} aria-hidden="true"/></A>
                <A className="guides-link" to={toolPath('coffee-cost-calculator')}>Calculate your cost <ArrowRight size={16} aria-hidden="true"/></A>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="guides-using-band guides-section" aria-labelledby="using-title">
        <div className="guides-shell">
          <div className="guides-heading">
            <h2 id="using-title">Brew and care for your machine</h2>
          </div>
          <article className="guides-utility-row">
            <img src="/assets/home-tools.webp" alt="A coffee scale, pour-over brewer and kettle" width={1440} height={960} loading="lazy"/>
            <div>
              <h3>Work out coffee and water</h3>
              <p>At a 1:16 ratio, use <strong className="guides-ratio">20 g coffee and 320 g water</strong>. Scale both amounts for a bigger batch.</p>
              <div className="guides-actions">
                <A className="guides-link" to={toolPath('coffee-ratio-calculator')}>Calculate a ratio <ArrowRight size={16} aria-hidden="true"/></A>
                <A className="guides-link" to={guidePath('How to read a coffee-to-water ratio')}>Read the ratio guide <ArrowRight size={16} aria-hidden="true"/></A>
              </div>
            </div>
          </article>
          <article className="guides-utility-row">
            <img src="/assets/coffee-maker-cleaning.webp" alt="A drip coffee maker and removable brew basket by a kitchen sink" width={1080} height={720} loading="lazy"/>
            <div>
              <h3>Clean it and solve common problems</h3>
              <p>Use the model number to find the manufacturer’s cleaning and descaling steps.</p>
              <div className="guides-actions">
                <A className="guides-link" to={guidePath('How to find your machine’s care instructions')}>Find the manual <ArrowRight size={16} aria-hidden="true"/></A>
                <A className="guides-link" to={toolPath('coffee-cleaning-schedule')}>Plan cleaning <ArrowRight size={16} aria-hidden="true"/></A>
                <A className="guides-link" to={toolPath('coffee-maker-troubleshooting')}>Troubleshoot <ArrowRight size={16} aria-hidden="true"/></A>
              </div>
            </div>
          </article>
        </div>
      </section>

      <article id="buying-guide" className="guides-shell guides-reading" aria-labelledby="guide-title">
        <h2 id="guide-title">Coffee Maker Buying Guide</h2>
        <p>The best coffee maker for your kitchen fits what you drink, how much you make, and how you like to brew. Use your usual morning as a starting point.</p>
        <h3>Start with the drink you make most</h3>
        <p>Pick a brewer for a regular mug of filter coffee, or look at espresso machines if you usually make shots or lattes. When you’re comparing milk systems, check how many parts you’ll need to rinse after each drink.</p>
        <h3>Match the serving size to your routine</h3>
        <p>If you share a pot on weekends and brew one mug on weekdays, look for a machine that handles both amounts. Check the carafe capacity in ounces or milliliters, then compare it with the mugs you actually use.</p>
        <h3>Budget for the whole setup</h3>
        <p>Allow for a grinder if you need one, plus the filters or pods you’ll buy regularly. Add up machine and accessory costs, then estimate what coffee and supplies will cost over a typical month.</p>
        <A className="guides-link" to={guidePath('How to choose a coffee maker for your routine')}>Read the step-by-step buying guide <ArrowRight size={16} aria-hidden="true"/></A>
      </article>

      <section className="guides-faq-band" aria-labelledby="faq-title">
        <div className="guides-shell guides-reading">
          <h2 id="faq-title">Coffee Maker FAQs</h2>
          <article className="guides-faq-item">
            <h3>Can I get a good coffee maker under $100?</h3>
            <p>For drip coffee, start with a basic brewer that makes your usual batch. Check that the tank is easy to fill and the basket easy to clean. <A to={budgetGuidePath}>Browse by budget</A> and verify the current retailer price.</p>
          </article>
          <article className="guides-faq-item">
            <h3>How can I tell if my travel mug will fit?</h3>
            <p>Measure the mug and check the stated clearance beneath the outlet. If you need to remove the drip tray, check how the manufacturer says to set up the cup area.</p>
          </article>
          <article className="guides-faq-item">
            <h3>What’s the difference between cleaning and descaling?</h3>
            <p>Routine cleaning removes grounds and coffee oils. Descaling targets mineral buildup in the water path. <A to={guidePath('How to find your machine’s care instructions')}>Check your manual</A> for the products and schedule your model needs.</p>
          </article>
        </div>
      </section>
    </div>
  );
}
