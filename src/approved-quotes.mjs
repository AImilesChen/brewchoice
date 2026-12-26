import snapshot from './price-snapshot.json' with {type:'json'};
import {models} from './identifiers.mjs';

const variants=new Map(models.map(m=>[m.productId,m.variant]));
export default snapshot.offers.filter(q=>variants.get(q.productId)===q.variant).map(q=>({
  ...q,market:'US',currency:'USD',condition:'new',stock:'In stock',shipping:null,
  bundle:false,affiliate:false,approved:true,snapshot:true
}));

export function recordedPrices(productId){
  return snapshot.history.filter(([id])=>id===productId)
    .map(([,store,checked,cents])=>({store,checked,cents}));
}
