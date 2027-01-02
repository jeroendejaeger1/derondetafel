import { useRef, useState } from 'preact/hooks';
import { PIONNEN, doosKlein, beeld, verklein } from './beeld.js';
import * as X from './data.js';
import { doe } from './ui.js';

// Pion of foto van een lid, passend in een zeshoek.
export const Gezicht = ({ wie }) => wie.foto
  ? <img src={wie.foto} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" />
  : <img src={beeld('pion-' + wie.pion) || beeld('pion-ridder')} alt="" style="width: 74%; height: 88%; object-fit: contain; display: block" />;
export const gezicht = (uid) => ({ pion: X.lidVan(uid).pion, foto: X.fotoVan(uid) });

const LEEG = { soort: 'spelavond', titel: 'Spelavond', datum: '', van: '20:00', tot: '', plaats: '', tekst: '', affiche: 0 };
// Pion kiezen, per groep van twaalf. Opent op de groep van de huidige pion. bleek: er is een eigen foto, dus geen pion actief.
export function PionKeuze({ gekozen, kies, bleek }) {
  const [groep, zet] = useState(() => Object.keys(PIONNEN).find((g) => PIONNEN[g].includes(gekozen)) || 'Klassiek');
  return <div style="display: flex; flex-direction: column; gap: 12px">
    <div style="display: flex; flex-wrap: wrap; gap: 8px">{Object.keys(PIONNEN).map((g) => <button key={g} type="button" aria-pressed={g === groep} onClick={() => zet(g)} style={`min-height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid #1e7090; background: ${g === groep ? '#1e7090' : '#ffffff'}; color: ${g === groep ? '#ffffff' : '#2e1c12'}; font-weight: 500`}>{g}</button>)}</div>
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">{PIONNEN[groep].map((n) => { const aan = n === gekozen; return <button key={n} type="button" aria-pressed={aan} aria-label={'Pion ' + n} onClick={() => kies(n)} style={`height: 84px; padding: 0; border: 3px solid ${aan && !bleek ? '#c0305a' : 'transparent'}; border-radius: 14px; background: #e2eff3; display: grid; place-items: center`}><img src={beeld('pion-' + n)} alt="" style="width: 66px; height: 66px; object-fit: contain; display: block" /></button>; })}</div>
  </div>;
}
// Spelbeeld in een zeshoek, met de uitsnede die in het beheer gekozen is.
const snitStijl = ({ x, y, z }) => `width: 100%; height: 100%; object-fit: cover; display: block; object-position: ${x}% ${y}%; transform-origin: ${x}% ${y}%; transform: scale(${z})`;
export const SpelImg = ({ src, snit = X.snitVan(src) }) => <img src={src} alt="" draggable={false} style={snitStijl(snit)} />;
// Spel in een lijst: de hele doos als we die hebben, anders de tekening of een letter in een zeshoek.
export const SpelVak = ({ g, b, px }) => (g.doos
  ? <span aria-hidden="true" class="doos" style={`width: ${b}px; height: ${b}px`}><img src={b > 110 ? g.beeld : doosKlein(g.id)} alt="" loading="lazy" draggable={false} /></span>
  : <span class="hex" aria-hidden="true" style={`width: ${b}px; height: ${Math.round(b * 118 / 136)}px; flex: none; display: grid; place-items: center; font-size: ${px}px; font-family: 'Londrina Solid', Impact, sans-serif; color: #ffffff; background: ${g.kleur}`}>{g.beeld && <SpelImg src={g.beeld} />}{g.letter}</span>);
// Slepen verschuift het beeld, scrollen of de schuifbalk zoomt. De zeshoek blijft altijd gevuld.
const perk = (v, a, b) => Math.min(b, Math.max(a, v));
export const ZOOM = 4;
export function Uitsnede({ src, snit, wijzig, naam }) {
  const vak = useRef(null), vorig = useRef(null);
  const schuif = (dx, dy) => {
    const img = vak.current.querySelector('img'), W = vak.current.clientWidth, H = vak.current.clientHeight;
    if (!img.naturalWidth) return;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * snit.z, ruim = [img.naturalWidth * s - W, img.naturalHeight * s - H];
    const nieuw = (v, d, r) => (r < 1 ? v : Math.round(perk(v - (d * 100) / r, 0, 100) * 10) / 10);
    wijzig({ ...snit, x: nieuw(snit.x, dx, ruim[0]), y: nieuw(snit.y, dy, ruim[1]) });
  };
  const zoom = (z) => wijzig({ ...snit, z: Math.round(perk(z, 1, ZOOM) * 100) / 100 });
  const PIJL = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] };
  return <div style="display: flex; flex-direction: column; gap: 14px; align-items: center">
    <div ref={vak} class="hex sleep" tabindex="0" role="group" aria-label={`Uitsnede van ${naam}. Verschuif met de pijltjestoetsen.`} style="width: 340px; max-width: 100%; aspect-ratio: 136 / 118; background: #e2eff3"
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); vorig.current = [e.clientX, e.clientY]; }}
      onPointerMove={(e) => { if (!vorig.current) return; const [x, y] = vorig.current; vorig.current = [e.clientX, e.clientY]; schuif(e.clientX - x, e.clientY - y); }}
      onPointerUp={() => { vorig.current = null; }} onPointerCancel={() => { vorig.current = null; }}
      onWheel={(e) => { e.preventDefault(); zoom(snit.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }}
      onKeyDown={(e) => { if (PIJL[e.key]) { e.preventDefault(); schuif(...PIJL[e.key]); } }}><SpelImg src={src} snit={snit} /></div>
    <label class="lab" style="width: 340px; max-width: 100%">Zoom<input type="range" min="1" max={ZOOM} step="0.01" value={snit.z} onInput={(e) => zoom(+e.target.value)} style="width: 100%; min-height: 32px; accent-color: #1e7090" /></label>
  </div>;
}
const maat = (t, groot) => (t.length > 9 ? 20 : t.length > 7 ? 23 : t.length > 5 ? 29 : t.length > 3 ? 40 : groot);
export const ZesMidden = ({ m, beelden }) => m.map((z, i) => {
  const plek = `position: absolute; left: ${i ? 181 : 73}px; top: ${[124, 62, 186][i]}px; width: 136px; height: 118px`, licht = i ? '#2e1c12' : '#ffffff';
  if (!z) return <div class="hex" style={plek}><SpelImg src={beelden[i]} /></div>;
  const klein = i ? 19 : z.onder.length > 8 ? 21 : 25;
  return <div class="hex tekst" style={`${plek}; background: ${i ? '#ffffff' : '#c0305a'}`}>{z.boven && <span style={`font-size: 19px; color: ${licht}`}>{z.boven}</span>}{z.midden && <span style={`font-size: ${maat(z.midden, i ? 42 : 56)}px; color: ${i ? '#1e7090' : '#ffffff'}`}>{z.midden}</span>}{z.onder && <span style={`font-size: ${klein}px; color: ${licht}`}>{z.onder}</span>}</div>;
});
export function ActiviteitVorm({ bewerk, klaar }) {
  const [a, zetA] = useState(bewerk ? { ...LEEG, ...bewerk } : LEEG), [meld, zetMeld] = useState(''), [bestand, zetBestand] = useState(null), [bezig, zetBezig] = useState(false), [ronde, zetRonde] = useState(0);
  const w = (n) => (e) => zetA({ ...a, [n]: e.target.value });
  const soort = (e) => { const s = e.target.value; zetA({ ...a, soort: s, titel: ['', 'Spelavond', 'Spellenmarathon'].includes(a.titel) ? { spelavond: 'Spelavond', marathon: 'Spellenmarathon', activiteit: '' }[s] : a.titel }); };
  const zet = async () => {
    if (!a.titel.trim() || !a.datum) return zetMeld('Vul een naam en een datum in.');
    zetBezig(true); zetMeld('');
    let affiche = '';
    if (bestand) { try { affiche = await verklein(bestand, 1400, 1800, false, 880000); } catch { zetBezig(false); return zetMeld('Die afbeelding kan ik niet lezen. Kies een jpg of png.'); } }
    const { id, ...rest } = a;
    await doe(() => X.zetActiviteit({ soort: rest.soort, titel: rest.titel.trim(), datum: rest.datum, van: rest.van, tot: rest.tot, plaats: rest.plaats.trim(), tekst: rest.tekst.trim(), affiche: rest.affiche }, affiche, id), () => {
      zetMeld(`${a.titel.trim()} staat in de agenda.`); zetA(LEEG); zetBestand(null); zetRonde(ronde + 1); if (klaar) klaar();
    });
    zetBezig(false);
  };
  return <div style="display: flex; flex-direction: column; gap: 12px">
    <label class="lab">Soort<select class="veld" value={a.soort} onChange={soort}><option value="spelavond">Spelavond</option><option value="marathon">Spellenmarathon</option><option value="activiteit">Iets anders</option></select></label>
    <label class="lab">Naam<input class="veld" maxlength="80" value={a.titel} onInput={w('titel')} /></label>
    <label class="lab">Datum<input class="veld" type="date" value={a.datum} onInput={w('datum')} /></label>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px"><label class="lab">Van<input class="veld" type="time" value={a.van} onInput={w('van')} /></label><label class="lab">Tot<input class="veld" type="time" value={a.tot} onInput={w('tot')} /></label></div>
    <label class="lab">Plaats of adres{a.soort === 'spelavond' && ' (leeg = jullie vaste plek)'}<input class="veld" maxlength="80" value={a.plaats} onInput={w('plaats')} /></label>
    <label class="lab">Extra uitleg<textarea class="veld" rows="2" maxlength="500" value={a.tekst} onInput={w('tekst')} /></label>
    <label class="lab">Affiche of flyer<input key={ronde} type="file" accept="image/*" onChange={(e) => zetBestand(e.target.files[0] || null)} style="min-height: 44px; max-width: 100%" /></label>
    <button type="button" class="vol groot" disabled={bezig} onClick={zet}>{bezig ? 'Even geduld' : bewerk ? 'Bewaar' : 'Zet in de agenda'}</button>
    {bewerk && <button type="button" class="rand" onClick={klaar}>Annuleer</button>}
    <p role="status">{meld}</p>
  </div>;
}

// ---- op het beginscherm zetten ----
let vraag = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); vraag = e; });
export const isApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export function Installeren({ terug }) {
  const [soort, zetSoort] = useState(isApple ? 'iphone' : 'android');
  const STAP = {
    iphone: ['Open deze pagina in Safari.', 'Tik op het deelknopje: het vierkantje met een pijl omhoog. Zie je het niet, tik dan eerst op de drie puntjes.', 'Kies "Zet op beginscherm". Staat het er niet bij, tik dan eerst op "Meer" of veeg omhoog.', 'Laat "Open als webapp" aan staan als je dat ziet, en tik op "Voeg toe".', 'Open De Ronde Tafel voortaan met het icoon op je beginscherm en log daar één keer in.'],
    android: ['Open deze pagina in Chrome.', 'Tik rechtsboven op de drie puntjes.', 'Kies "Toevoegen aan startscherm" of "App installeren".', 'Tik op "Installeren".', 'Open De Ronde Tafel voortaan met het icoon op je startscherm.']
  }[soort];
  return <section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
    <button type="button" class="rand" style="align-self: flex-start" onClick={terug}>Terug</button>
    <h1 style="font-size: 40px">Zet de app op je gsm</h1>
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: #e2eff3">{[['iphone', 'iPhone'], ['android', 'Android']].map(([k, n]) => <button type="button" aria-pressed={soort === k} onClick={() => zetSoort(k)} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${soort === k ? '#ffffff' : 'transparent'}`}>{n}</button>)}</div>
    {soort === 'android' && vraag && <button type="button" class="vol groot" onClick={() => { vraag.prompt(); vraag = null; }}>Installeer nu</button>}
    <ol class="stappen">{STAP.map((s) => <li>{s}</li>)}</ol>
  </section>;
}

// Speld op de kaart, in dezelfde stijl als de andere symbolen.
export const Speld = ({ maat = 26, kleur = '#3b2314' }) => <svg width={maat} height={maat} viewBox="0 0 24 24" aria-hidden="true" style="flex: none"><path fill={kleur} fill-rule="evenodd" d="M12 1.2c-4.5 0-8 3.5-8 7.9 0 5.6 6.3 11.9 7.4 13.3.3.4.9.4 1.2 0C13.700 21 20 14.700 20 9.100c0-4.400-3.500-7.900-8-7.900Zm0 11.300a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7Z" /></svg>;
