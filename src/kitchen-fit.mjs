export const fitDimensions = [
 ['width','Width'], ['depth','Depth'], ['height','Height'],
];

export const INCH_TO_CM = 2.54;
export function bodyRange(model,axis){
 const value=positiveMeasurement(model[axis]);
 if(value===null)return null;
 const other=positiveMeasurement(model.alternateFootprint?.[axis])??value;
 return {min:Math.min(value,other),max:Math.max(value,other)};
}
export function bodyLabel(model,axis){
 const range=bodyRange(model,axis);
 if(!range)return null;
 const fmt=n=>Number(n.toFixed(3));
 return (range.min===range.max?fmt(range.min):fmt(range.min)+'–'+fmt(range.max))+' in';
}
export const kitchenFitToolPath = '/tools/kitchen-fit/';

export function positiveMeasurement(value){
 if(typeof value!=='string' && typeof value!=='number')return null;
 const amount=Number(value);
 return Number.isFinite(amount)&&amount>0 ? amount : null;
}

export function formatDimension(value){
 return new Intl.NumberFormat('en-US',{maximumSignificantDigits:8,useGrouping:false}).format(value);
}

export function fitClearance(space,body,extraHeight=''){
 if(typeof extraHeight!=='string'&&typeof extraHeight!=='number')return null;
 const allowance=Number(extraHeight);
 if(!Number.isFinite(allowance)||allowance<0)return null;
 return fitDimensions.map(([axis,label])=>{
  const available=positiveMeasurement(space[axis]);
  const size=positiveMeasurement(body[axis]);
  const total=size===null?null:size+(axis==='height'?allowance:0);
  const required=Number.isFinite(total)?total:null;
  const gap=available===null||required===null?null:available-required;
  const difference=gap!==null && Math.abs(gap)<1e-8 ? 0 : gap;
  return {axis,label,required,difference};
 });
}

export function catalogClearance(space,model){
 const body=fitClearance(space,model);
 const alternate=model.alternateFootprint
  ? fitClearance(space,{...model,...model.alternateFootprint}) : body;
 const limits=body.map((row,index)=>{
  const second=alternate[index].difference;
  const varies=second!==null&&row.difference!==null&&second!==row.difference;
  return {...row,varies,best:varies?Math.max(row.difference,second):row.difference,
   worst:varies?Math.min(row.difference,second):row.difference};
 });
 const opening=positiveMeasurement(model.openHeight);
 if(opening!==null){
  const height=fitClearance(space,{height:opening})[2];
  limits.push({...height,label:'Handle open',varies:false,best:height.difference,worst:height.difference});
 }
 const shortfalls=limits.filter(row=>row.best!==null&&row.best<0);
 const status=shortfalls.length?'over'
  : limits.some(row=>row.worst===null||row.worst<=0)||opening===null?'check':'listed';
 return {limits,shortfalls,status};
}

export function counterFitLink(modelId,space,unit='in'){
 const query=new URLSearchParams();
 if(modelId)query.set('model',modelId);
 const path=kitchenFitToolPath+(modelId?'?'+query:'');
 if(!space||!fitDimensions.every(([axis])=>positiveMeasurement(space[axis])!==null))return path;
 const handoff=new URLSearchParams({unit});
 for(const [axis] of fitDimensions)handoff.set(axis,String(space[axis]));
 return path+'#'+handoff;
}

export function readCounterFitHandoff(hash){
 const params=new URLSearchParams(hash.replace(/^#/,''));
 const unit=params.get('unit')==='cm'?'cm':'in';
 const factor=unit==='cm'?INCH_TO_CM:1;
 const space={};
 for(const [axis] of fitDimensions){
  const inches=positiveMeasurement(params.get(axis));
  if(inches!==null&&Number.isFinite(inches*factor))space[axis]=formatDimension(inches*factor);
 }
 return {unit,space};
}
