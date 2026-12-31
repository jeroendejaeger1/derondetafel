import { render } from 'preact';
import { useReducer, useState, useEffect } from 'preact/hooks';
import '@fontsource/londrina-solid/400.css';
import '@fontsource/caveat/700.css';
import '@fontsource-variable/nunito-sans';
import './stijl.css';
import * as X from './data.js';
import { opUi, set, wis, U } from './ui.js';
import { beeld, PIONNEN } from './beeld.js';
import { Installeren, isApp } from './delen.jsx';
import { Gsm } from './leden.jsx';
import { Beheer } from './beheer.jsx';
import './vers.js';

const FOUT = {
  'auth/invalid-credential': 'Dat mailadres of wachtwoord klopt niet.', 'auth/wrong-password': 'Dat mailadres of wachtwoord klopt niet.', 'auth/user-not-found': 'Dat mailadres of wachtwoord klopt niet.',
  'auth/email-already-in-use': 'Er is al een account met dit mailadres. Kies "Ik heb al een account", of log in met Google.', 'auth/weak-password': 'Kies een wachtwoord van minstens zes tekens.', 'auth/password-does-not-meet-requirements': 'Kies een sterker wachtwoord.', 'auth/invalid-email': 'Dat is geen geldig mailadres.',
  'auth/network-request-failed': 'Je hebt nu geen internet. Probeer het straks opnieuw.', 'auth/too-many-requests': 'Te veel pogingen. Wacht enkele minuten.', 'auth/popup-blocked': 'Je browser hield het venster van Google tegen. Tik nog eens, of gebruik je mailadres.', 'auth/unauthorized-domain': 'Dit webadres is nog niet toegelaten in Firebase.'
};
const Kader = ({ children }) => <div class="hout poort"><div class="kaart"><img src={beeld('logo')} alt="De Ronde Tafel" style="height: 170px; width: 115px; object-fit: contain; align-self: center" />{children}</div></div>;

function Inloggen() {
  const [nieuw, zetNieuw] = useState(false), [mail, zetMail] = useState(''), [ww, zetWw] = useState(''), [meld, zetMeld] = useState(''), [bezig, zetBezig] = useState(false), [hulp, zetHulp] = useState(false);
  const probeer = async (werk, na) => { zetBezig(true); zetMeld(''); try { await werk(); if (na) zetMeld(na); } catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code)) zetMeld(FOUT[e.code] || 'Dat lukte niet. Probeer het opnieuw.'); } zetBezig(false); };
  if (hulp) return <div class="hout poort"><div class="kaart" style="padding: 0"><Installeren terug={() => zetHulp(false)} /></div></div>;
  return <Kader>
    <h1 style="font-size: 36px; text-align: center">{nieuw ? 'Maak je account' : 'Welkom aan tafel'}</h1>
    <button type="button" class="rand groot" disabled={bezig} onClick={() => probeer(X.google)}>Verder met Google</button>
    <p style="text-align: center">of met je mailadres</p>
    <form onSubmit={(e) => { e.preventDefault(); probeer(() => (nieuw ? X.registreer(mail, ww) : X.inloggen(mail, ww))); }} style="display: flex; flex-direction: column; gap: 12px">
      <label class="lab">Mailadres<input class="veld" type="email" autocomplete="email" required value={mail} onInput={(e) => zetMail(e.target.value)} /></label>
      <label class="lab">Wachtwoord<input class="veld" type="password" autocomplete={nieuw ? 'new-password' : 'current-password'} minlength={nieuw ? 6 : undefined} required value={ww} onInput={(e) => zetWw(e.target.value)} /></label>
      <button class="vol groot" disabled={bezig}>{bezig ? 'Even geduld' : nieuw ? 'Maak account' : 'Log in'}</button>
    </form>
    <p role="alert" style="color: #b02a51; font-weight: 700">{meld}</p>
    <button type="button" class="link" onClick={() => { zetNieuw(!nieuw); zetMeld(''); }}>{nieuw ? 'Ik heb al een account' : 'Nieuw hier? Maak een account'}</button>
    {!nieuw && <button type="button" class="link" onClick={() => (mail.trim() ? probeer(() => X.nieuwWachtwoord(mail), 'Als er een account is met dit adres, krijg je een mail om een nieuw wachtwoord te kiezen.') : zetMeld('Vul eerst je mailadres in.'))}>Wachtwoord vergeten</button>}
    {!isApp() && <button type="button" class="link" onClick={() => zetHulp(true)}>Zo zet je de app op je gsm</button>}
  </Kader>;
}
function Profiel() {
  const [naam, zetNaam] = useState((X.D.user.displayName || '').slice(0, 40)), [pion, zetPion] = useState('ridder'), [meld, zetMeld] = useState('');
  const klaar = (e) => { e.preventDefault(); if (!naam.trim()) return zetMeld('Vul je naam in.'); X.maakProfiel(naam, pion).catch(() => zetMeld('Dat lukte niet. Probeer het opnieuw.')); };
  return <Kader><h1 style="font-size: 36px; text-align: center">Wie ben je?</h1>
    <form onSubmit={klaar} style="display: flex; flex-direction: column; gap: 14px">
      <label class="lab">Jouw naam, zoals ze je in de club kennen<input class="veld" maxlength="40" required autocomplete="name" value={naam} onInput={(e) => zetNaam(e.target.value)} /></label>
      <p style="font-weight: 600">Kies je pion</p>
      <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: -6px">{PIONNEN.map((p) => <button type="button" aria-pressed={p === pion} aria-label={'Pion ' + p} onClick={() => zetPion(p)} style={`height: 76px; padding: 0; border: 3px solid ${p === pion ? '#c0305a' : 'transparent'}; border-radius: 14px; background: #e2eff3; display: grid; place-items: center`}><img src={beeld('pion-' + p)} alt="" style="width: 58px; height: 58px; object-fit: contain" /></button>)}</div>
      <p style="font-size: 14px">Andere leden zien je naam en je pion. Een eigen foto kies je later in je profiel.</p>
      <button class="vol groot">Klaar</button><p role="alert" style="color: #b02a51; font-weight: 700">{meld}</p>
    </form>
    <button type="button" class="link" onClick={() => X.uitloggen()}>Log uit</button></Kader>;
}
let wie = null;
function App() {
  const [, tik] = useReducer((n) => n + 1, 0), [hash, zetHash] = useState(location.hash);
  useEffect(() => { X.opWijziging(tik); opUi(tik); const h = () => { set({ tab: 'start' }); zetHash(location.hash); }; addEventListener('hashchange', h); tik(); return () => removeEventListener('hashchange', h); }, []);
  const { D } = X;
  if (wie !== X.ikId()) { wie = X.ikId(); const t = U.tab; wis(); if (wie) U.tab = t; }
  if (!D.gestart) return <div class="hout poort"><p class="kop" style="font-size: 28px">De Ronde Tafel</p></div>;
  if (!D.user) return <Inloggen />;
  if (!D.lid) return <Profiel />;
  if (D.lid.geblokkeerd) return <Kader><p>Je account is geblokkeerd. Neem contact op met het bestuur.</p><button type="button" class="rand" onClick={() => X.uitloggen()}>Log uit</button></Kader>;
  if (hash === '#beheer' && D.beheer) return <Beheer />;
  return <Gsm />;
}
render(<App />, document.getElementById('app'));
