import React, {useState} from 'react';
import {bodyRange, INCH_TO_CM} from './kitchen-fit.mjs';
import {knownDifference} from './compare.mjs';
import {machinePath} from './cards.jsx';
import {A} from './ui.jsx';

function dimension(item,axis,unit){
  const range=bodyRange(item,axis);
  if(!range)return null;
  const format=value=>Number((value*(unit==='cm'?INCH_TO_CM:1)).toFixed(2));
  return (range.max===range.min?format(range.min):format(range.min)+'–'+format(range.max))+' '+unit;
}

function specifications(items,market,unit){
  const espresso=items.some(item=>item.type==='Espresso');
  const drip=items.some(item=>item.type==='Drip');
  const cold=items.some(item=>item.type==='Cold brew');
  const pods=items.some(item=>item.pod);
  return [
    ['Price and brewing',[
      ['Starting price',m=>market[m.id].quote?.price,'Screened US offers before tax and shipping.'],
      ['Brew style',m=>m.type],
      ['Coffee format',m=>m.grind],
      ['Serving capacity',m=>m.capacity?.replace(/; [\d.]+ fl oz tank$/,''),'A manufacturer cup can be smaller than your mug.'],
      ['Milk system',m=>m.milk,'A frother adds air. A steam wand can also heat the milk.'],
      ...(pods?[
        ['Pod system',m=>m.podSystem??(m.pod?null:'No pods')],
        ['Pod sizes',m=>m.singleBrew?.podSizes ? m.singleBrew.podSizes.join(', ')+' fl oz' : null],
        ['Grounds sizes',m=>m.singleBrew?.groundsSizes ? m.singleBrew.groundsSizes.join(', ')+' fl oz' : null]
      ]:[]),
      ...(espresso?[['Tamping',m=>m.tamping,'How the grounds are compressed before extraction.']]:[]),
      ...(drip?[
        ['Carafe',m=>m.carafe],
        ['Scheduled start',m=>m.scheduledStart==null?null:m.scheduledStart?'Yes':'No']
      ]:[]),
      ...(cold?[['Preparation',m=>m.type==='Cold brew'?'Steep and drain concentrate':m.workflow]]:[]),
      ['Water reservoir',m=>m.reservoir||(m.singleBrew?.tankOz?m.singleBrew.tankOz+' fl oz':m.capacity?.match(/; ([\d.]+ fl oz) tank$/)?.[1])],
      ['Bean hopper',m=>m.hopper],
      ['Drinks',m=>m.drinks.join(', ')],
      ['Workflow',m=>m.workflow]
    ]],
    ['Counter space and care',[
      ['Body width',m=>dimension(m,'width',unit),'Allow extra room for handles, a grinder and access to the tank.'],
      ['Depth',m=>dimension(m,'depth',unit)],
      ['Height',m=>dimension(m,'height',unit),'Body height excludes the space needed to open a lid.'],
      ['Model',m=>m.model],
      ['Voltage',m=>m.voltage],
      ['Routine care',m=>m.care]
    ]]
  ];
}

const modes=['Key features','Differences only','All specs'];
const extraRows=['Water reservoir','Bean hopper','Drinks','Workflow','Model','Voltage','Routine care'];

export function ComparisonChart({items,market,unit,setUnit}){
  const [mode,setMode]=useState(modes[0]);
  const groups=specifications(items,market,unit).map(([title,rows])=>{
    const visible=[];
    for(const [label,read,hint] of rows){
      const values=items.map(read);
      if(values.every(value=>value==null)&&label!=='Starting price')continue;
      const different=knownDifference(values);
      if(mode===modes[1]&&!different)continue;
      if(mode===modes[0]&&extraRows.includes(label))continue;
      visible.push({label,values,different,hint});
    }
    return {title,visible};
  }).filter(group=>group.visible.length);

  return <section id="specs" className="shell compare-section">
    <div className="chart-head">
      <h2>Coffee maker comparison chart</h2>
      <div className="compare-switch" role="group" aria-label="Dimensions">
        {['in','cm'].map(option=><button type="button" key={option} aria-pressed={unit===option} onClick={()=>setUnit(option)}>{option}</button>)}
      </div>
    </div>
    <div className="chart-options">
      <div className="compare-switch" role="group" aria-label="Visible specifications">
        {modes.map(option=><button type="button" key={option} aria-pressed={mode===option} onClick={()=>setMode(option)}>{option}</button>)}
      </div>
      <A to="#ownership">Running costs ↓</A>
    </div>
    {!groups.length?<p role="status">No verified differences in these specifications.</p>:
      <div className="compare-table" role="region" tabIndex={0} aria-label="Coffee maker specifications">
        <table>
          <thead><tr><th scope="col">Feature</th>{items.map(item=>
            <th key={item.id} scope="col"><A to={machinePath(item.id)}>
              {item.image&&<img src={item.image} width="44" height="48" alt="" loading="lazy"/>}
              <span>{item.name}<small>{market[item.id].label}</small></span>
            </A></th>)}</tr></thead>
          {groups.map(({title,visible})=><tbody key={title}>
            <tr className="spec-group"><th scope="rowgroup" colSpan={items.length+1}>{title}</th></tr>
            {visible.map(({label,values,different,hint})=>
              <tr key={label} className={different?'different':''}>
                <th scope="row">{hint?<details><summary>{label}</summary><small>{hint}</small></details>:label}</th>
                {values.map((value,index)=><td key={items[index].id}>{value==null?'Not verified':
                  label==='Starting price'?<A to={machinePath(items[index].id)+'#stores'}>{market[items[index].id].label} ↗</A>:value}</td>)}
              </tr>)}
          </tbody>)}
        </table>
      </div>}
    <details className="compare-references"><summary>Specifications &amp; photo sources</summary>
      {items.map(item=><p key={item.id}><A to={machinePath(item.id)+'#sources'}>{item.name} · Model references ↗</A> {item.imageCredit}</p>)}
      <p>Dimensions are for the body. A range reflects different published measurements. Check lid and tank clearance with the <A to="/tools/kitchen-fit/">Kitchen Fit Checker</A>.</p>
    </details>
  </section>;
}
