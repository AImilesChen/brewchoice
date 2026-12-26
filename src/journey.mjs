// Local event contract. An analytics adapter may listen after the visitor consents.
// Never include search text, seller URLs or any of the visitor's amounts.
export function journey(action, details={}) {
  if(typeof window!=='undefined') window.dispatchEvent(new CustomEvent('brewchoice:event',{
    detail:{action,...details}
  }));
}
