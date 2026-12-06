import React from 'react';
import {CoffeeBean, Plus} from '@phosphor-icons/react';
import {BuyingCategory, BuyingLink, BuyingModelPhoto} from './BuyingCategory.jsx';
import {findMachine} from './catalog.mjs';
import {toolPath} from './cards.jsx';
import {pairPath} from './compare.mjs';
import {budgetGuidePath} from './shopping.mjs';
import './espresso-machines.css';

// Retailer reference photos from the design pack are only available in local development.
const previewPhotos = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/espresso-picks-v1/photos/*.webp',{eager:true,query:'?inline',import:'default'})
  : {};
const previewNames = {
  'breville-bambino-plus':'bambino-plus',
  'breville-barista-express':'barista-express',
  'breville-barista-touch-impress':'touch-impress',
  'breville-bambino':'bambino',
  'breville-barista-pro':'barista-pro',
  'breville-oracle-jet':'oracle-jet',
};
const previewPhoto = name=>previewPhotos['../docs/ui/previews/espresso-picks-v1/photos/'+name+'.webp'];
const photo = id=>previewPhoto(previewNames[id]);
const compactIllustration = '/assets/budget-compact-espresso.webp';
const espressoIllustration = '/assets/espresso.webp';
const automaticMilk = 'Automatic milk preparation';
const manualMilk = 'Steam wand';

const picks = [
  {
    id:'breville-bambino-plus', shortName:'Bambino Plus', fit:'BES500', label:'Use your own grinder',
    reason:'A slim machine with hands-free milk steaming. Use the espresso grinder you already own.',
    note:'Grind separately and tamp by hand.', illustration:compactIllustration,
  },
  {
    id:'breville-barista-express', shortName:'Barista Express', fit:'BES870XL', label:'Grind and brew in one',
    reason:'Grind beans straight into the portafilter with the built-in grinder.',
    note:'You still tamp and steam milk by hand.', illustration:espressoIllustration,
  },
  {
    id:'breville-barista-touch-impress', shortName:'Touch Impress', fit:'BES881', label:'Get help with tamping',
    reason:'Get on-screen guidance, assisted tamping, and hands-free milk steaming.',
    note:'You still move and clean the portafilter.', illustration:'/assets/scene-small-kitchen.webp',
  },
];
const comparisonRows = [
  ['Grinder', item=>item.grind, 'breville-barista-express'],
  ['Tamping', item=>item.tamping, 'breville-barista-touch-impress'],
  ['Milk steaming', item=>item.milk===automaticMilk?'Automatic steam wand':item.milk===manualMilk?'Manual steam wand':null, 'breville-barista-touch-impress'],
  ['What to budget for', item=>item.grind==='Separate grinder'?'Grinder, if needed':item.grind==='Built-in grinder'?'Grinder included':null, 'breville-bambino-plus'],
  ['Machine W × D × H', item=>[item.width,item.depth,item.height].every(Number.isFinite)
    ? [item.width,item.depth,item.height].join(' × ')+' in' : null],
];
const catalogHighlights = [
  ['breville-bambino','Breville Bambino','Separate grinder · Manual steam wand'],
  ['breville-barista-pro','Breville Barista Pro','Built-in grinder · Hand tamping'],
  ['breville-oracle-jet','Breville Oracle Jet','Built-in grinder · Automatic tamping'],
];
const guideTopics = [
  ['Buying your first espresso machine',
    'Start with the steps you’ll do for each shot: grind the beans, press the grounds into the basket, move the portafilter into place, and start the shot. If consistent tamping is the step you’d like help with, look for an assisted-tamp model.'],
  ['When a built-in grinder makes sense',
    'A built-in grinder keeps your setup in one place. A separate espresso grinder lets you replace or upgrade it independently. Compare the total price and space for the setup you’d actually buy.'],
  ['Choosing an espresso machine for lattes',
    'If you make milk drinks most days, an automatic steam wand can handle milk texturing for you. When comparing two models in the same series, check who controls the steam, what needs rinsing, and whether a milk pitcher is included.',
    'Compare Bambino vs. Bambino Plus',pairPath(['breville-bambino','breville-bambino-plus'])],
];
const faqs = [
  ['Do I need a separate grinder for the Bambino Plus?',
    'For whole beans, yes. The Bambino Plus has no built-in grinder. Choose a grinder with adjustments fine enough for espresso.'],
  ['Does automatic milk steaming make the machine fully automatic?',
    'The steam wand handles the milk. With a portafilter machine, you still prepare the grounds, move the portafilter, and clean up after the shot.'],
  ['How much space should I leave under a cabinet?',
    'Measure the machine and room above it to open the bean hopper or lift the water tank. Check that you can attach and remove the portafilter freely.'],
  ['What should I check on an espresso machine under $500?',
    'Check what the retailer includes in the box. If you plan to use whole beans and the machine has no built-in grinder, include an espresso grinder in your budget.'],
];
const config = {
  id:'espresso',
  breadcrumb:'Espresso Machines',
  title:'Best Espresso Machines for Home',
  intro:'Compare home espresso machines by how you grind, tamp, and steam milk.',
  pickTitle:'Espresso Machine Picks by Workflow',
  pickIntro:'Three Breville models for different ways of making espresso at home.',
  picks,photo,
  comparison:{
    title:'Compare What You Do Yourself',
    intro:'See what the machine handles and how much counter space the setup needs.',
    rows:comparisonRows,
    note:'Dimensions are for the U.S. machines listed. Leave room to fill the bean hopper or water tank and to remove the portafilter.',
    verdict:'Start with Bambino Plus if you already have a grinder. Choose Barista Express for an integrated grinder or Touch Impress for assisted tamping and automatic milk.',
    alternate:['Want the machine to grind and brew at the touch of a button?','Browse super-automatic machines','/best/super-automatic-coffee-machines/'],
  },
  catalog:{
    type:'Espresso', plural:'espresso machines', title:'Browse All Espresso Machines',
    intro:'Filter by the steps you want the machine to handle.',
    example:'Barista Pro', highlights:catalogHighlights,
    filterOptions:[
      ['grinder','Grinder','Any grinder setup',[['Built-in grinder','Built-in grinder'],['Separate grinder','Separate grinder']],(item,value)=>item.grind===value],
      ['milk','Milk steaming','Any milk system',[[manualMilk,'Manual steam wand'],[automaticMilk,'Automatic steam wand']],(item,value)=>item.milk===value],
      ['tamping','Tamping','Any tamping method',['Hand tamping','Assisted tamping','Automatic tamping'].map(value=>[value,value]),(item,value)=>item.tamping===value],
    ],
  },
  guide:{
    title:'How to Choose an Espresso Machine',
    intro:'Start with the drinks you make most often, then decide how much preparation you want to handle yourself.',
    image:['/assets/scene-small-kitchen.webp','An espresso machine on a kitchen counter beneath a cabinet',900,600],
    topics:guideTopics,
    method:'We compare documented U.S. model specifications and retailer listings. Our picks show how grinding, tamping, and milk steaming differ between setups.',
    faqTitle:'Espresso Machine FAQs',
    faqs,
  },
};

function SetupBudget(){
  const bambino = findMachine('breville-bambino-plus');
  const express = findMachine('breville-barista-express');
  const grinder = previewPhoto('grinder');
  if(!bambino||!express)return null;
  return <section className="buying-section espresso-setup" aria-labelledby="espresso-setup-title">
    <div className="buying-width">
      <div className="buying-heading"><h2 id="espresso-setup-title">Budget for the Whole Setup</h2>
        <p>Compare everything you’ll need on the counter before you compare machine prices.</p></div>
      <div className="espresso-setup-grid">
        <article className="espresso-setup-card">
          <div className="espresso-setup-visual">
            <div className="espresso-setup-component">
              <BuyingModelPhoto item={bambino} preview={photo(bambino.id)} illustration={compactIllustration}/>
              <strong>Bambino Plus</strong>
            </div>
            <Plus size={25} weight="bold" aria-hidden="true"/>
            <div className="espresso-setup-component">
              {grinder?<img src={grinder} width={788} height={900} alt="Baratza Encore ESP grinder" loading="lazy"/>:
                <span className="espresso-grinder-icon" aria-hidden="true"><CoffeeBean size={46} weight="thin"/></span>}
              <strong>{grinder?'Baratza Encore ESP':'Separate espresso grinder'}</strong>
            </div>
          </div>
          <div className="espresso-setup-copy"><h3>Machine + Separate Grinder</h3>
            <p>Works well if you own an espresso grinder or want to upgrade it independently.</p>
            <ul><li><strong>Budget for</strong> a grinder if you buy whole beans.</li><li><strong>Measure</strong> both appliances and room to fill each one.</li></ul>
          </div>
        </article>
        <article className="espresso-setup-card">
          <div className="espresso-setup-visual"><div className="espresso-setup-component">
            <BuyingModelPhoto item={express} preview={photo(express.id)} illustration={espressoIllustration}/>
            <strong>Barista Express</strong>
          </div></div>
          <div className="espresso-setup-copy"><h3>Machine with Built-In Grinder</h3>
            <p>The grinder and brewer share one body. Check how the machine doses and tamps.</p>
            <ul><li><strong>Budget for</strong> the machine and any accessories you need.</li><li><strong>Measure</strong> the machine and room above the bean hopper.</li></ul>
          </div>
        </article>
      </div>
      <div className="espresso-setup-links"><BuyingLink to={budgetGuidePath}>Browse coffee makers by budget</BuyingLink>
        <BuyingLink to={toolPath('kitchen-fit')}>Check your counter space</BuyingLink></div>
    </div>
  </section>;
}

export function EspressoMachines(props){
  return <BuyingCategory config={config} {...props}><SetupBudget/></BuyingCategory>;
}
