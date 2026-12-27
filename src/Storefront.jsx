import React,{createContext,useContext} from 'react';
import {activeOffers} from './catalog.mjs';
import {buildQuotes} from './product-market.mjs';
import {recommendationRow} from './best-picks.mjs';
import {dealInventory,dealsFor} from './deals.mjs';
import {dollars} from './pricing.mjs';
import {A} from './ui.jsx';

export const Snapshot=createContext(null);
const Inventory=createContext(new Map());
export const useInventory=()=>useContext(Inventory);
export function Storefront({snapshotAt,children}){
 const quotes=snapshotAt?buildQuotes(snapshotAt):activeOffers();
 const inventory=new Map(dealsFor(dealInventory(quotes)).rows.map(row=>[row.item.id,recommendationRow(row)]));
 return <Snapshot.Provider value={snapshotAt}><Inventory.Provider value={inventory}>{children}</Inventory.Provider></Snapshot.Provider>;
}

export function StoreLink({item}){
 const snapshotAt=useContext(Snapshot);
 const row=useInventory().get(item.id);
 if(!row)return null;
 const first=row.price;
 return <div className="storefront-link" data-snapshot={snapshotAt||undefined}>
  <p className="buying-price">{dollars(first.amount)} at {first.platform||first.store}</p>
  {row.flagged&&<small>Verify lower offer · {dollars(row.low)}</small>}
  <A className="buying-link" to={'/machines/'+item.id+'/#stores'}>View {row.prices.length} prices →</A>
 </div>;
}
