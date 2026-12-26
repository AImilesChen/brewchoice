export function readBudgetRange({min, max}) {
  const floor = min === '' ? 0 : Number(min);
  const ceiling = max === '' ? Infinity : Number(max);
  if (!Number.isFinite(floor) || floor < 0 || (max !== '' && !Number.isFinite(ceiling)) || ceiling <= floor) return null;
  return {floor, ceiling};
}

export function lowestQuotes(quotes, {floor=0, ceiling=Infinity}={}) {
  const matches = new Map();
  for (const quote of quotes) {
    if (!Number.isFinite(quote.price) || quote.price <= 0 || quote.price < floor || quote.price >= ceiling) continue;
    const current = matches.get(quote.productId);
    if (!current || quote.price < current.price) matches.set(quote.productId, quote);
  }
  return matches;
}

export function groupBudgetResults(models, quotes, range) {
  const pricedIds = lowestQuotes(quotes);
  const matches = lowestQuotes(quotes, range);
  const verified = [];
  const examples = [];
  for (const item of models) {
    if (matches.has(item.id)) verified.push({item, quote: matches.get(item.id)});
    else if (!pricedIds.has(item.id)) examples.push({item, quote: null});
  }
  return {verified, examples};
}
