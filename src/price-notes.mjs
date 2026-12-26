// All comparisons are made in cents. No missing shipping charge implies free delivery.
function cents(value,allowZero=false){
  const input=String(value??'').trim();
  if(!/^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(input))return null;
  const amount=Math.round(Number(input)*100);
  return Number.isSafeInteger(amount)&&amount<=1e10&&(allowZero||amount>0)?amount:null;
}
export function compareNotes(rows){
  const valid=rows.map(row=>({...row,base:cents(row.price),delivery:cents(row.shipping,true)}))
    .filter(row=>row.base!==null);
  const delivered=valid.length>0&&valid.every(row=>row.delivery!==null);
  const ranked=valid.map(row=>({...row,includesShipping:delivered,amount:row.base+(delivered?row.delivery:0)})).sort((a,b)=>a.amount-b.amount);
  return {ranked,delivered,spread:ranked.length>1?ranked.at(-1).amount-ranked[0].amount:null};
}
export function readDraft(key){
  try {
    const data=JSON.parse(sessionStorage.getItem('brewchoice-'+key));
    if(data && typeof data==='object' && !Array.isArray(data))return data;
  }catch{}
  return {};
}
export function saveDraft(key,value){
  try{
    if(value===null)sessionStorage.removeItem('brewchoice-'+key);
    else sessionStorage.setItem('brewchoice-'+key,JSON.stringify(value));
    return true;
  }catch{return false}
}
export function noteNames(stores){
  const names=stores.map(x=>x.store);
  if(names.length===0)names.push('First store');
  if(names.length===1)names.push('Another store');
  return names;
}
export function storedOffer(item,stores){
  const notes=readDraft('notes-'+item.id);
  const names=noteNames(stores);
  const rows=names.map(store=>({store,...notes[store]}));
  if(rows.some(row=>(row.price && cents(row.price)===null)||(row.shipping && cents(row.shipping,true)===null)))return;
  return compareNotes(rows).ranked[0];
}
