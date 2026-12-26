// UTC day number avoids the month-end reset of day-of-month */3.
export function isCollectionDay(now){
  return Math.floor((now-Date.UTC(2026,11,26))/86400000)%3===0;
}
