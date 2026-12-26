import React, {useEffect, useState} from 'react';
import {A, Button} from './ui.jsx';

const preferenceKey = 'brewchoice-affiliate-tracking';
export const affiliatePilotPath = '/machines/keurig-k-slim/';

function storedPreference() {
  try {return localStorage.getItem(preferenceKey);}
  catch {return null;}
}

export function AffiliatePreferences({path}) {
  const [choice, setChoice] = useState(null);
  const [hasStorage, setHasStorage] = useState(true);

  useEffect(() => {
    const sync = () => setChoice(storedPreference());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  useEffect(() => {
    if (path !== affiliatePilotPath || location.hostname !== 'brewchoice.cc') return;
    const active = document.getElementById('skimlinks-active');
    if (choice !== 'allowed') {
      if (active) location.reload();
      return;
    }
    const install = document.getElementById('skimlinks-install');
    if (active || !install) return;
    for (const link of document.querySelectorAll('a[href^="https://"]:not([data-skimlinks-pilot])')) {
      link.relList.add('noskim');
      link.classList.add('noskim');
    }
    const script = document.createElement('script');
    script.id = 'skimlinks-active';
    script.src = install.src;
    script.async = true;
    install.replaceWith(script);
  }, [choice, path]);

  function save(value) {
    try {
      localStorage.setItem(preferenceKey, value);
      setChoice(value);
      setHasStorage(true);
    } catch {
      setHasStorage(false);
    }
  }

  return <section className="shell" aria-labelledby="affiliate-preferences">
    <div className="panel consent-panel">
      <h2 id="affiliate-preferences">Affiliate tracking</h2>
      <p>If you allow it, Skimlinks may use cookies and information about your browser to track eligible purchases through a retailer link. {path!=='/cookies/'&&<A className="text-link" to="/cookies/">Read the cookie notice</A>}</p>
      <div className="actions consent-options">
        <Button kind="secondary" aria-pressed={choice === 'allowed'} onClick={()=>save('allowed')}>Allow</Button>
        <Button kind="secondary" aria-pressed={choice === 'declined'} onClick={()=>save('declined')}>Keep off</Button>
      </div>
      {choice && <p className="small" role="status">Affiliate tracking is {choice === 'allowed' ? 'allowed' : 'off'}.</p>}
      {!hasStorage && <p className="small" role="alert">Browser storage is unavailable. Your preference could not be saved.</p>}
    </div>
  </section>;
}
