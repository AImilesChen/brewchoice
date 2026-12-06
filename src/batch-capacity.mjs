export const sharingPotPath = '/best/sharing-a-pot/';

// Published U.S. batch or carafe figures, kept separate from reservoir size.
export const batchModels = {
  'cuisinart-dcc-3200nas': {cups:14, care:'Glass pot and lift-out filter basket'},
  'cuisinart-dcc-3400nas': {cups:12, care:'Removable carafe lid and filter basket'},
  'fellow-aiden': {cups:10, ounces:1500/29.5735295625, approximate:true, small:'Single mug or carafe', care:'Removable reservoir and brew baskets'},
  'moccamaster-cdt-grand': {cups:15, ounces:60, small:'Full batch recommended', care:'Hand-wash the thermal carafe'},
  'oxo-brew-8-cup': {cups:8, ounces:40, small:'Mug or carafe mode', care:'Removable filter baskets'},
  'moccamaster-kbgv-select': {cups:10, ounces:40, small:'Half- or full-pot switch', care:'Removable brew basket'},
  'moccamaster-kbgt': {cups:10, ounces:40, care:'Hand-wash the thermal carafe'},
};

export const batchModelOrder = Object.keys(batchModels);
export const defaultServings = {people:4, pour:10, mugs:1};
export const servingLimits = {
  people: {min:1, max:100, step:1},
  pour: {min:1, max:40, step:0.1},
  mugs: {min:1, max:3, step:1},
};

export function planBatch(input){
  const people = Number(input.people);
  const pour = Number(input.pour);
  const mugs = Number(input.mugs);
  const valid = (amount,{min,max,step})=>Number.isFinite(amount)&&amount>=min&&amount<=max&&
    Math.abs(amount/step-Math.round(amount/step))<1e-8;
  const values = {people,pour,mugs};
  if(Object.entries(values).some(([key,value])=>!valid(value,servingLimits[key])))return null;
  return {...values,total:Math.round(people*pour*mugs*10)/10};
}

export function assessBatch(ounces, target){
  if(ounces==null)return {status:'unverified', difference:null};
  const difference = ounces-target;
  if(Math.abs(difference)<1e-8)return {status:'exact', difference:0};
  return {status:difference>0?'enough':'short', difference};
}
