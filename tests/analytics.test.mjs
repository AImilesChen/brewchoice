import test from 'node:test';
import assert from 'node:assert/strict';
import {analyticsKey, readChoice, syncAnalytics} from '../src/analytics.mjs';

test('analytics requires independent opt-in on production and can be withdrawn', () => {
  const tags = new Map(), choices = new Map();
  const scope = new EventTarget();
  let reloaded = 0;
  const browser = {
    window:scope,
    location:{origin:'http://localhost:4321',pathname:'/',search:'',reload(){reloaded++}},
    localStorage:{getItem:key=>choices.get(key)},
    document:{
      createElement:()=>({dataset:{}}),
      head:{appendChild:tag=>tags.set(tag.id,tag)},
      getElementById:key=>tags.get(key),
      cookie:'_clck=x; _ga=y'
    }
  };
  Object.assign(globalThis,browser);
  try {
    choices.set(analyticsKey,'allowed');
    syncAnalytics();
    assert.equal(tags.size,0);
    browser.location.origin='https://brewchoice.cc';
    choices.delete(analyticsKey);
    choices.set('brewchoice-affiliate-tracking','allowed');
    syncAnalytics();
    assert.equal(tags.size,0);
    choices.set(analyticsKey,'declined');
    syncAnalytics();
    assert.equal(tags.size,0);
    choices.set(analyticsKey,'allowed');
    browser.location.search='?q=private';
    syncAnalytics();
    assert.equal(tags.size,0);
    browser.location.search='';
    syncAnalytics();syncAnalytics();
    assert.equal(tags.size,3);
    assert.equal(tags.get('bc-ga').src,'https://www.googletagmanager.com/gtag/js?id=G-J398SXJYPY');
    assert.equal(tags.get('bc-clarity').src,'https://www.clarity.ms/tag/zzjy4bqr2t');
    assert.equal(tags.get('bc-ahrefs').dataset.key,'h2SxTuNF+nVlX6j5GzmiPw');
    assert.equal(scope.clarity.q[0][1].analytics_Storage,'granted');
    assert.equal(scope.dataLayer.filter(args=>args[0]==='config').length,1);
    scope.dispatchEvent(new CustomEvent('brewchoice:event',{detail:{action:'store_click',id:'breville-bambino',url:'private',amount:42}}));
    assert.deepEqual([...scope.dataLayer.at(-1)],['event','store_click',{model_id:'breville-bambino'}]);
    choices.set(analyticsKey,'declined');
    syncAnalytics();
    assert.equal(scope['ga-disable-G-J398SXJYPY'],true);
    assert.equal(scope.clarity.q.at(-1)[1].analytics_Storage,'denied');
    assert.equal(reloaded,1);
    browser.localStorage.getItem=()=>{throw new Error('blocked')};
    assert.equal(readChoice(),null);
  } finally {
    for (const key of Object.keys(browser)) delete globalThis[key];
  }
});
