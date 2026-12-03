export const fitDimensions = [
 ['width','Width'], ['depth','Depth'], ['height','Height'],
];

export const INCH_TO_CM = 2.54;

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
