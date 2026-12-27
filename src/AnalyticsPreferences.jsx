import React, {useEffect, useState} from 'react';
import {A, Button} from './ui.jsx';
import {analyticsKey, readChoice, syncAnalytics} from './analytics.mjs';
import './analytics.css';

export function AnalyticsPreferences({settings}) {
  const [choice, setChoice] = useState('loading');
  const [error, setError] = useState(false);
  useEffect(() => {
    const sync = () => {
      setChoice(readChoice());
      syncAnalytics();
    };
    sync();
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow',sync);
    return () => {
      window.removeEventListener('storage',sync);
      window.removeEventListener('pageshow',sync);
    };
  }, []);
  function choose(value) {
    try { localStorage.setItem(analyticsKey,value); }
    catch { setError(true); return; }
    setError(false);
    setChoice(value);
    syncAnalytics();
  }
  if (!settings && choice !== null) return null;
  return <section className={settings?'panel consent-panel':'bc-analytics-note'} aria-labelledby="analytics-preferences">
    <div>
      <h2 id="analytics-preferences">Optional analytics</h2>
      <p>Allow traffic measurement and session recordings to help improve BrewChoice?
        {!settings && <> <A className="text-link" to="/cookies/#analytics-preferences">Cookie settings</A></>}
      </p>
      {error && <p role="alert">Your browser blocked saving this choice.</p>}
    </div>
    <div className="bc-analytics-buttons">
      <Button kind="secondary" aria-pressed={choice==='declined'} onClick={()=>choose('declined')}>Keep off</Button>
      <Button aria-pressed={choice==='allowed'} onClick={()=>choose('allowed')}>Allow analytics</Button>
    </div>
    {settings && <p className="small" role="status">Analytics are {choice==='allowed'?'on':'off'}.</p>}
  </section>;
}
