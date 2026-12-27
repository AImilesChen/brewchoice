const ga = 'G-J398SXJYPY';
const clarity = 'zzjy4bqr2t';
const ahrefs = 'h2SxTuNF+nVlX6j5GzmiPw';
export const analyticsKey = 'brewchoice-analytics-v1';
const actions = new Set(['store_click','stores_view','compare','finder_start','finder_complete','finder_prices','cost_result']);
const noAds = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};

export function readChoice() {
  try {
    const val = localStorage.getItem(analyticsKey);
    return val === 'allowed' || val === 'declined' ? val : null;
  } catch { return null; }
}

function load(id, src, key) {
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  if (key) script.dataset.key = key;
  document.head.appendChild(script);
}

function journeyEvent({detail}) {
  if (!actions.has(detail?.action) || readChoice() !== 'allowed') return;
  // Only forward known catalog fields. Never spread the raw event into GA.
  const fields = {};
  if (/^[a-z0-9-]{1,80}$/.test(detail.id || '')) fields.model_id = detail.id;
  if (Number.isSafeInteger(detail.count)) fields.item_count = detail.count;
  window.gtag('event', detail.action, fields);
}

export function syncAnalytics() {
  if (location.origin !== 'https://brewchoice.cc') return;
  const active = document.getElementById('bc-ga');
  if (readChoice() !== 'allowed') {
    if (!active) return;
    window.removeEventListener('brewchoice:event', journeyEvent);
    window['ga-disable-' + ga] = true;
    window.gtag('consent','update',{...noAds,analytics_storage:'denied'});
    window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});
    for (const pair of document.cookie.split(';')) {
      const name = pair.trim().split('=')[0];
      if (!['_ga','_ga_' + ga.slice(2),'_clck','_clsk'].includes(name)) continue;
      for (const suffix of ['', '; Domain=brewchoice.cc']) {
        document.cookie = name + '=; Max-Age=0; Path=/; Secure' + suffix;
      }
    }
    // Unload third-party observers as well as our own event adapter.
    location.reload();
    return;
  }
  if (active || location.pathname === '/search/' || new URLSearchParams(location.search).has('q')) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('consent','default',{...noAds,analytics_storage:'granted'});
  window.gtag('js',new Date());
  window.gtag('config',ga,{
    page_location: location.origin + location.pathname,
    allow_google_signals:false, allow_ad_personalization_signals:false
  });
  window.addEventListener('brewchoice:event', journeyEvent);
  load('bc-ga','https://www.googletagmanager.com/gtag/js?id=' + ga);
  window.clarity = window.clarity || function(){
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});
  load('bc-clarity','https://www.clarity.ms/tag/' + clarity);
  load('bc-ahrefs','https://analytics.ahrefs.com/analytics.js',ahrefs);
}
