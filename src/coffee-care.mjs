export function nextCareDate(lastCompleted, days){
 if(typeof lastCompleted!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(lastCompleted)||lastCompleted.startsWith('0000-'))return null;
 if(typeof days!=='number'&&typeof days!=='string')return null;
 if(typeof days==='string'&&!/^\d+$/.test(days.trim()))return null;
 const interval=Number(days);
 if(!Number.isSafeInteger(interval)||interval<1)return null;
 const date=new Date(lastCompleted+'T00:00:00Z');
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==lastCompleted)return null;
 date.setUTCDate(date.getUTCDate()+interval);
 if(!Number.isFinite(date.getTime())||date.getUTCFullYear()>9999)return null;
 return date.toISOString().slice(0,10);
}

export const grindMethods = {
 espresso:{name:'Espresso',startingPoint:'Fine',advice:'Use the starting range recommended for your grinder and the basket you use. Keep the coffee dose and target beverage yield the same when comparing adjustments.',tool:'espresso-ratio-calculator'},
 drip:{name:'Automatic drip',startingPoint:'Medium',advice:'Use the brewer’s instructions for your basket and batch size. Change one variable at a time so you can compare the new cup with the last one.',tool:'coffee-ratio-calculator'},
 pourOver:{name:'Pour-over',startingPoint:'Medium to medium-fine',advice:'Start with the instructions for your dripper and filter. Keep the water amount and pouring pattern consistent as you compare adjustments.',tool:'pour-over-calculator'},
 frenchPress:{name:'French press',startingPoint:'Coarse',advice:'Use the starting range for your recipe and press. Keep the time and brew ratio consistent while comparing grind changes.',tool:'french-press-calculator'},
 coldBrew:{name:'Immersion cold brew',startingPoint:'Coarse',advice:'Check the brewer’s filter and the directions for the recipe you follow. Compare the concentrate at the same dilution.',tool:'cold-brew-calculator'},
};

export const brewChecks = {
 weak:{label:'Tastes weaker than expected',steps:['Check whether the dose and water amount match your recipe. For concentrate, check the dilution separately.','Make another brew with the same method and adjust just one recipe variable so you can compare the cups.']},
 strong:{label:'Tastes stronger than expected',steps:['Check whether you used the intended amount of water for the dose. For a concentrate, check the serving dilution.','Record what you used and compare it with the recipe before changing the grinder or brewing time.']},
 sour:{label:'Tastes sour or sharp',steps:['Compare the result with another brew from the same recipe. Check the dose, water amount and brewing time before assuming a cause.','Use your grinder and brewer instructions to select one adjustment, then compare the cups at the same recipe ratio.']},
 bitter:{label:'Tastes bitter or harsh',steps:['Check that the dose, water amount and brew time matched your recipe. Consider changes in the coffee itself when comparing cups.','Check your brewer’s care guidance if you suspect buildup. For the next test, change only one brewing variable.']},
 flow:{label:'Flow is slower or less even than usual',steps:['Check the maker’s instructions for filter placement, basket setup and grind range for the method.','If the appliance is leaking, smells burnt or is showing a fault, stop brewing and use its manufacturer support instructions.']},
};

export const applianceSymptoms = {
 warning:{label:'Warning light or error code',guidance:'Write down the exact message or code. Use the troubleshooting section for your full model number, since similar models can use different codes.'},
 noBrew:{label:'Machine does not brew or complete a cycle',guidance:'Use the manual’s section on the brew cycle or machine messages. If the listed checks do not resolve it, contact the manufacturer with the model and what happened.'},
 incomplete:{label:'Lower output or inconsistent brewing',guidance:'Look up the manual’s notes for the brew size, filter and basket you used. Contact manufacturer support if the problem continues.'},
 leak:{label:'Unexpected leak',guidance:'Stop using the appliance. Contact the manufacturer about the leak before trying another cycle.',stop:true},
 electrical:{label:'Burning smell, smoke, sparks or a damaged cord',guidance:'Stop using the appliance and contact the manufacturer or a qualified repair service. Keep the appliance out of use until it has been assessed.',stop:true},
};
