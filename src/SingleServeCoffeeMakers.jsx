import React from 'react';
import {ArrowRight} from '@phosphor-icons/react';
import {BuyingCategory, BuyingLink} from './BuyingCategory.jsx';
import {dripGuidePath, findMachine, singleServeOrder} from './catalog.mjs';
import {toolPath} from './cards.jsx';
import {pairPath} from './compare.mjs';
import {Button} from './ui.jsx';
import './single-serve-coffee-makers.css';

// Reference photography is for local review. Published exact images resolve through approved merchant assets.
const previewPhotos = import.meta.env.DEV
  ? import.meta.glob('../docs/ui/previews/single-serve-picks-v1/photos/{ninja,cup-one}.webp',{eager:true,query:'?inline',import:'default'})
  : {};
const photoNames = {
  'ninja-pb051gn2':'ninja',
  'moccamaster-cup-one':'cup-one',
};
const photo = id=>previewPhotos['../docs/ui/previews/single-serve-picks-v1/photos/'+photoNames[id]+'.webp'];

function illustration(item){
  const brew = item.singleBrew;
  if(brew?.groundsSizes&&!brew.podSizes)return '/assets/single-cup-filter-brewer.webp';
  return item.id==='ninja-pb051'?'/assets/single.webp':'/assets/scene-one-cup.webp';
}

const picks = [
  ['aeropress-original','AeroPress Original','Manual press','For brewing by hand',
    'Use ground coffee and a filter to press one cup directly into a mug.',
    'You need a kettle and a sturdy mug.'],
  ['ninja-pb051','Ninja Pods & Grounds','Two brewing formats','For pods and grounds',
    'Switch between a pod and a basket of ground coffee.',
    'The larger presets are available when you brew with grounds.'],
  ['moccamaster-cup-one','Moccamaster Cup-One','Ground coffee','For filter coffee without pods',
    'Brew a single mug from your own coffee and a paper filter.',
    'Add fresh water and a filter for each brew.'],
].map(([id,shortName,fit,label,reason,note])=>({
  id,shortName,fit,label,reason,note,illustration:illustration(findMachine(id)),
}));

const volumes = new Intl.ListFormat('en-US',{type:'disjunction'});

function sizes(sizes){
  return volumes.format(sizes.map(String))+' fl oz';
}

function facts({singleBrew:brew}){
  if(!brew)return null;
  if(brew.podSizes&&brew.groundsSizes)return 'Pods up to '+Math.max(...brew.podSizes)+' fl oz · Grounds up to '+Math.max(...brew.groundsSizes)+' fl oz';
  if(brew.podSizes)return sizes(brew.podSizes)+' · '+brew.tankOz+' fl oz tank';
  return (brew.manual?'Up to ':'One ')+sizes(brew.groundsSizes)+' cup · Grounds only';
}

function brewFormat({singleBrew:brew}){
  if(!brew)return null;
  if(brew.podSizes&&brew.groundsSizes)return <><strong>Pods or ground coffee</strong><br/>Pod adapter and grounds filter included</>;
  if(brew.podSizes)return <><strong>K-Cup pods</strong>{brew.reusableFilter&&<><br/>Optional reusable filter sold separately</>}</>;
  return <><strong>Ground coffee</strong>{brew.paperFilter&&<><br/>Paper filter</>}</>;
}

function servingSizes({singleBrew:brew}){
  if(!brew)return null;
  if(brew.podSizes&&brew.groundsSizes)return <>Pods: {sizes(brew.podSizes)}<br/>Grounds: {brew.groundsSizes[0]}–{Math.max(...brew.groundsSizes)} fl oz presets</>;
  return brew.podSizes?sizes(brew.podSizes):(brew.manual?'Up to ':'One ')+sizes(brew.groundsSizes)+' cup';
}

function water({singleBrew:brew}){
  if(brew?.manual)return 'Heat water separately';
  if(brew?.fillEachTime)return 'Add fresh water for each brew';
  return brew?.tankOz?brew.tankOz+' fl oz removable tank':null;
}

function matchesFormat({singleBrew:brew},value){
  if(!brew)return false;
  if(value==='pods')return Boolean(brew.podSizes);
  if(value==='grounds')return Boolean(brew.groundsSizes);
  if(value==='both')return Boolean(brew.podSizes&&brew.groundsSizes);
  return brew.reusableFilter===true;
}

function matchesServing({singleBrew:brew},value,{format}){
  if(!brew)return false;
  const options = format==='pods'||format==='optional' ? brew.podSizes??[]
    : format==='grounds' ? brew.groundsSizes??[] : [...brew.podSizes??[], ...brew.groundsSizes??[]];
  if(brew.manual)return value==='small'||Number(value)<=Math.max(...options);
  if(value==='small')return options.some(amount=>amount<=6);
  if(value==='10')return options.includes(10);
  return options.some(amount=>amount>=Number(value));
}

function CounterFitVisual(){
  return <figure className="single-serve-fit-visual">
    <img src="/assets/scene-one-cup.webp" alt="Illustration of a compact single-serve brewer and mug on a kitchen counter"
      width={900} height={600} loading="lazy" decoding="async"/>
    <span className="single-serve-fit-label single-serve-fit-lid">Room to open the lid</span>
    <span className="single-serve-fit-label single-serve-fit-cup">Space for the mug</span>
  </figure>;
}

const config = {
  id:'single-serve',
  breadcrumb:'Single Serve',
  title:'Best Single-Serve Coffee Makers',
  intro:'Choose a brewer for K-Cups, ground coffee, or both. Compare cup sizes, refills, and cost per cup.',
  heroActions:[['Compare top picks','#single-serve-compare'],['Browse all models','#single-serve-models']],
  pickTitle:'Top Picks for How You Brew',
  picks,photo,pickCompare:true,pickFacts:facts,
  comparison:{
    title:'Compare the Top Picks',
    intro:'Check what goes in, how much goes in your cup, and what needs cleaning.',
    illustration,
    swipe:'Scroll across the table to see all three machines.',
    rows:[
      ['Coffee format',brewFormat],
      ['Brew sizes',servingSizes],
      ['Water and refills',water],
      ['Travel mug clearance',item=>item.singleBrew?.manual?'Press over a sturdy mug':item.singleBrew?.mugClearance??'Check fit with your mug'],
      ['After brewing',item=>item.care],
    ],
    verdictLabel:'Already buying K-Cups?',
    verdict:'The Ninja PB051 takes pods or ground coffee. The AeroPress uses ground coffee and hot water from a kettle.',
    action:['Compare AeroPress vs. Ninja PB051',pairPath(['aeropress-original','ninja-pb051'])],
  },
  catalog:{
    type:'Single serve',plural:'single-serve coffee makers',title:'Browse All Single-Serve Coffee Makers',
    intro:'Filter by your coffee and the amount you usually brew.',
    example:'AeroPress, Ninja, Cup-One',pageSize:4,illustration,facts,
    highlights:singleServeOrder.map(id=>{
      const item = findMachine(id);
      return [id,item.name,item.grind];
    }),
    filterOptions:[
      ['format','Coffee format','All formats',[
        ['pods','Accepts K-Cup pods'],['grounds','Grounds without extra adapter'],
        ['both','Pods and grounds included'],
      ],matchesFormat],
      ['volume','Serving size','Any serving size',[
        ['small','Offers 6 fl oz or less'],['10','Offers 10 fl oz'],
        ['12','Offers 12 fl oz or more'],['18','Offers 18 fl oz or more'],
      ],matchesServing],
    ],
    footer:<div className="single-serve-catalog-tail">
      <p>Need a shortlist based on your budget and counter space?</p><BuyingLink to="/finder/">Use the Coffee Maker Finder</BuyingLink>
    </div>,
  },
  guide:{
    title:'How to Choose a Single-Serve Coffee Maker',
    intro:'Start with what you drink, then check what fits your cup and counter.',
    topics:[
      ['Start with your coffee format','Choose a K-Cup brewer if you already buy K-Cups. If you prefer scooping your own coffee, look for a grounds basket or check whether a reusable filter is sold separately. Nespresso Original and Vertuo capsules fit different systems.'],
      ['Think in fluid ounces','Measure how much coffee you usually pour. A 10 fl oz preset suits a mug you fill to 10 fl oz. On a dual-format brewer, check the sizes listed for each mode before counting on it to fill a larger cup.'],
      ['Measure your counter and your mug','Measure to the underside of the cabinet and allow room to lift the lid or water tank. Check the space from tray to spout separately if you use a travel mug.',
        'Check your counter space',toolPath('kitchen-fit'),<CounterFitVisual/>],
      ['Budget for coffee and cleanup','Count a pod or a measured dose of grounds for every cup. Add filters if your machine needs them. If several people use it, weigh the convenience of a larger tank against the counter space it takes up.'],
    ],
    method:'We compare documented U.S. model specifications for coffee format, serving size, footprint, and daily upkeep. Each pick highlights a trade-off in how you brew.',
    faqTitle:'Single-Serve Coffee Maker FAQs',
    faqs:[
      ['Can I use one brand of capsule in another machine?','Check the format printed on the brewer and the capsule box. K-Cups, Nespresso Original, and Nespresso Vertuo are separate systems. Look for a specific compatibility statement before buying supplies.'],
      ['Can I brew one cup with ground coffee?','Yes. The Moccamaster Cup-One uses ground coffee and a paper filter. The Ninja handles grounds with an included filter. With a K-Cup brewer, check whether the exact model supports a separate reusable filter.'],
      ['How do I know whether my travel mug will fit?','Measure the mug and compare it with the listed clearance. Some machines fit taller mugs only with the drip tray removed. Check the serving size too, since clearance and brew volume are separate.'],
      ['Which single-serve brewer suits several cups a day?','A larger removable tank can reduce refills. If you often serve several people in one round, compare a batch-capable drip brewer as well.',
        'Browse drip coffee makers',dripGuidePath],
    ],
  },
};

const usd = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const servingCosts = [['Pods',90],['Grounds',60]];

function CostPerCup(){
  const [podCents,groundsCents] = servingCosts.map(([,cents])=>cents);
  return <section className="buying-section single-serve-cost" aria-labelledby="single-serve-cost-title">
    <div className="buying-width">
      <div className="buying-heading">
        <h2 id="single-serve-cost-title">Pods vs. Grounds: What Will Each Cup Cost?</h2>
        <p>Compare consumables for the same serving size and the same number of cups.</p>
      </div>
      <div className="single-serve-cost-grid">
        <figure className="single-serve-cost-photo">
          <img src="/assets/single-serve-pods-and-grounds.webp" alt="Two sealed pods beside a reusable filter basket filled with ground coffee"
            width={1080} height={720} loading="lazy" decoding="async"/>
          <figcaption><span>Single-use pods</span><span>Ground coffee in a filter</span></figcaption>
        </figure>
        <div className="single-serve-cost-results">
          <p className="single-serve-cost-example">Example · One cup a day</p>
          {servingCosts.map(([name,cents])=><div className="single-serve-cost-row" key={name}>
            <span>{name}</span><span className="single-serve-cost-track" aria-hidden="true">
              <span style={{width:(cents/podCents*100)+'%'}}/>
            </span><strong>{usd.format(cents/100)}</strong>
          </div>)}
          <p className="single-serve-cost-total"><strong>{usd.format((podCents-groundsCents)*365/100)}</strong> difference per year</p>
          <p>Illustrative coffee costs for 365 equivalent servings. Add filters, the brewer, and care costs separately.</p>
          <Button to={toolPath('pods-vs-beans')}>Calculate my cost per cup<ArrowRight size={17} aria-hidden="true"/></Button>
        </div>
      </div>
    </div>
  </section>;
}

export function SingleServeCoffeeMakers(props){
  return <BuyingCategory config={config} {...props}><CostPerCup/></BuyingCategory>;
}
