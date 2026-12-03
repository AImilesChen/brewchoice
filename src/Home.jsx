import React from 'react';
import {ArrowRight,CaretRight,CheckCircle,SlidersHorizontal,ArrowUpRight,CaretDown,Calculator,WarningCircle,Timer,Info} from '@phosphor-icons/react';
import {machines,featured,categories,slug} from './catalog.mjs';
import {toolConfigs} from './tools.mjs';
import {guides} from './content.mjs';
import {ProductCard,GuideRows} from './cards.jsx';

const brands=[...new Set(machines.map(item=>item.brand))].sort();
const asset=name=>'/assets/'+name;
const toolPath=id=>'/tools/'+id+'/';
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
import {A,Brand,Button,Label,SectionHead} from './ui.jsx';
export function Home({selection,onCompare}){
 return <>
 <section className="shell hero"><div className="hero-content"><div className="hero-kicker"><Label>Make every cup count</Label><span/></div>
 <h1><span>Find the Best</span>{' '}<span>Coffee Maker</span>{' '}<span>for You.</span></h1>
 <p className="hero-lead">Explore coffee makers, compare what matters, and find options for the way you like your coffee.</p>
 <div className="hero-actions"><Button to="/finder/">Find my coffee maker <ArrowRight size={19}/></Button><Button to="/best/" kind="secondary">Explore our picks <CaretRight size={18}/></Button></div>
 <div className="hero-features"><span><CheckCircle size={21}/> Clear comparisons</span><span><SlidersHorizontal size={21}/> Free selection tools</span><span><ArrowUpRight size={21}/> Shop with the merchant</span></div></div>
 <figure className="hero-photo"><img src={asset('hero.webp')} alt="Stainless steel espresso machine in a sunlit kitchen"/></figure></section>
 <section className="section alt"><div className="shell"><SectionHead title="Start with the coffee you want to make" body="Browse by brewing style, then narrow down the features that fit your routine." action="All coffee makers" to="/machines/"/>
 <div className="three-grid">{categories.slice(0,3).map(([title,desc,image])=><A className="category-card" key={title} to={'/best/'+slug(title)+'/'}><img src={asset(image+'.webp')} alt=""/><div><h3>{title}</h3><p>{desc}</p><span className="text-link">Explore <ArrowRight size={16}/></span></div></A>)}</div>
 <div className="chip-row">{categories.slice(3).map(([title])=><A key={title} className="chip" to={'/best/'+slug(title)+'/'}>{title}</A>)}</div></div></section>
 <section className="section shell"><SectionHead title="Coffee makers for different priorities" body="See what each pick does well and who it may suit." action="Explore all picks" to="/best/"/><div className="three-grid">{featured.map(item=><ProductCard key={item.id} item={item} selected={selection.includes(item.id)} onCompare={onCompare}/>)}</div></section>
 <section className="section alt"><div className="shell split-section"><div><h2>Explore by budget</h2><p>Set a budget in the Finder and we’ll flag any prices that still need checking.</p><Button to="/finder/" kind="secondary">Set your preferences <ArrowRight size={16}/></Button></div>
 <div><h2>See the differences</h2><p>Compare features, dimensions and cleaning needs before you choose.</p><Button to="/compare/" kind="secondary">Compare coffee makers <ArrowRight size={18}/></Button><div className="chip-row"><A className="chip" to="/compare/breville-bambino-vs-breville-bambino-plus/">Bambino vs Bambino Plus</A></div></div></div></section>
 <section className="section shell"><SectionHead title="Useful tools, from choosing to brewing" body="Work through a brewing ratio, compare costs or plan your next step." action="Explore free tools" to="/tools/"/><div className="three-grid">{[['Coffee Ratio Calculator','Choose a ratio and work out your coffee or water amount.','coffee-ratio-calculator'],['Coffee Cost Calculator','Estimate the cost of a serving from your own amounts.','coffee-cost-calculator'],['Coffee Brew Timer','Set a timer for the recipe you are following.','brew-timer']].map(([name,desc,id])=><A className="simple-card" key={id} to={toolPath(id)}><Calculator size={25}/><h3>{name}</h3><p>{desc}</p><span className="text-link">Open tool <ArrowRight size={16}/></span></A>)}</div></section>
 <section className="section alt"><div className="shell split-section"><div><h2>Explore by brand</h2><p>Browse the models we cover and compare their features in one place.</p><div className="chip-row">{brands.map(brand=><A className="chip" key={brand} to={'/brands/'+slug(brand)+'/'}>{brand}</A>)}</div></div><div><h2>Know how we choose</h2><p>Read how we use specifications, explain trade-offs and disclose our commercial relationships.</p><A className="text-link" to="/methodology/">Read our selection method <ArrowRight size={18}/></A></div></div></section>
 <section className="section shell"><SectionHead title="Guides for your next coffee decision" action="Explore guides" to="/guides/"/><GuideRows items={guides.slice(0,3)}/></section>
 <section className="section alt"><div className="shell split-section"><div><h2>Before you choose</h2></div><div className="faq">{[['Which coffee maker is best for me?','Start with the drinks you want to make, your budget and the work you want to do each day. The Finder helps organize those choices.'],['Do you sell coffee makers?','You buy from the merchant. BrewChoice helps you research and compare.'],['Are the tools free?','BrewChoice’s selection and brewing tools are free to use.'],['Can I use BrewChoice outside the United States?','Yes. We publish in English and initially prioritize US-market products and merchant links. Check shipping and regional specifications before buying.'],['Have you tested every product?','A listing does not mean we have personally tested it. We distinguish research from documented hands-on testing.']].map(([q,a])=><details key={q}><summary>{q}<CaretDown size={17}/></summary><p>{a}</p></details>)}</div></div></section>
 </>;
}
