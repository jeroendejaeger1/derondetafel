// Wie van het bestuur kan welk spel uitleggen?
import * as X from './data.js';
import { U, set, veld, doe } from './ui.js';
import { SpelVak } from './delen.jsx';
import { ga } from './leden.jsx';
import * as H from './hulp.js';

const eigen = () => (X.D.uitleg[X.ikId()] || []).filter((id) => X.SPEL(id));
// "Jij" achteraan leest vlotter: "Bram en jij".
const namen = (id) => X.uitleggers(id).sort((a, b) => (a === X.ikId()) - (b === X.ikId()) || X.naamVan(a).localeCompare(X.naamVan(b))).map((u) => (u === X.ikId() ? 'jij' : X.naamVan(u)));
const som = (l) => H.hoofd(l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : l[0] || '');
// Leeg zolang niemand van het bestuur iets aanduidde of de functie uitstaat.
export const wieLegtUit = (id) => {
  if (!X.mag('uitleg') || !Object.values(X.D.uitleg).some((l) => l.length)) return '';
  const n = namen(id); return n.length ? 'Uitleg door: ' + som(n) : 'Nog niemand kan dit uitleggen';
};
export const UITTAAK = () => { const n = eigen().length; return ['b-uit', 'uitleg', 'Wie kan wat uitleggen?', n ? `Jij kunt ${n} ${n === 1 ? 'spel' : 'spellen'} uitleggen` : 'Duid jouw spellen aan', 'pionnen']; };

export function uitleg() {
  const { D } = X, alles = X.aanbod(), mijn = new Set(D.uitleg[X.ikId()] || []), stand = U.uitS || 'mijn', F = U.uitF || 'Alle', telt = (id) => X.uitleggers(id).length;
  const filters = stand === 'mijn' ? { Alle: () => true, 'Kan ik uitleggen': (g) => mijn.has(g.id), 'Nog niemand': (g) => !telt(g.id) } : { Alle: () => true, 'Nog niemand': (g) => !telt(g.id), 'Maar één': (g) => telt(g.id) === 1 };
  const f = filters[F] ? F : 'Alle', zoek = (g) => H.bevat(g.naam, U.uitZ || '');
  return {
    terug: () => ga('bestuur'), oud: D.uitlegOud, beheer: D.beheer, stand,
    standen: [['mijn', 'Mijn spellen'], ['spel', 'Per spel'], ['wie', 'Per persoon']].map(([s, naam]) => ({ naam, aan: s === stand, kies: () => set({ uitS: s, uitF: 'Alle', uitZ: '' }) })),
    filters: Object.keys(filters).map((naam) => ({ naam: naam === 'Alle' ? naam : naam + ' ' + alles.filter(filters[naam]).length, aan: naam === f, kies: () => set({ uitF: naam }) })),
    z: U.uitZ || '', zW: veld('uitZ'), n: alles.filter((g) => mijn.has(g.id)).length, totaal: alles.length,
    lijst: alles.filter(filters[f]).filter(zoek).map((g) => { const n = namen(g.id); return { g, aan: mijn.has(g.id), wie: som(n), tik: () => doe(() => X.wisselUitleg(g.id)) }; }),
    mensen: Object.keys(D.uitleg).map((u) => ({ id: u, naam: u === X.ikId() ? 'Jij' : X.naamVan(u), spellen: alles.filter((g) => D.uitleg[u].includes(g.id) && zoek(g)) })).filter((m) => m.spellen.length).sort((a, b) => a.naam.localeCompare(b.naam))
  };
}

const Keuze = ({ l }) => <div style="display: flex; flex-wrap: wrap; gap: 8px">{l.map((f) => <button type="button" key={f.naam} onClick={f.kies} aria-pressed={f.aan} style={`min-height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid var(--k); background: ${f.aan ? 'var(--k)' : '#ffffff'}; color: ${f.aan ? '#ffffff' : 'inherit'}; font-weight: 600`}>{f.naam}</button>)}</div>;
const vink = (aan) => <span aria-hidden="true" style={`width: 30px; height: 30px; flex: none; border-radius: 8px; border: 2px solid var(--k); display: grid; place-items: center; font-weight: 800; color: #ffffff; background: ${aan ? 'var(--k)' : '#ffffff'}`}>{aan ? '✓' : ''}</span>;

export const UitlegV = ($) => <section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
  <button type="button" class="rand" onClick={$.terug} style="align-self: flex-start">Terug naar bestuur</button>
  <h1 style="font-size: 40px">Wie kan wat uitleggen?</h1>
  {$.oud ? <div class="melding"><strong>Nog één stap in Firebase</strong><p>{$.beheer ? 'Plak de nieuwste regels in Firebase. Daarna werkt dit onderdeel.' : 'De beheerder moet nog iets instellen. Kom later terug.'}</p></div> : <>
    <div style="display: grid; grid-template-columns: repeat(3, 1fr); padding: 4px; border-radius: 14px; background: #e2eff3">{$.standen.map((s) => <button type="button" key={s.naam} onClick={s.kies} aria-pressed={s.aan} style={`min-height: 44px; padding: 0 4px; border: 0; border-radius: 10px; font-weight: 700; background: ${s.aan ? '#ffffff' : 'transparent'}`}>{s.naam}</button>)}</div>
    {$.stand === 'mijn' && <p>Tik elk spel aan dat jij kunt uitleggen. Nu: <strong>{$.n} van {$.totaal}</strong>.</p>}
    <label for="uitz" style="font-weight: 600">Zoek een spel</label><input id="uitz" type="search" class="veld" value={$.z} onInput={$.zW} style="margin-top: -8px" />
    {$.stand !== 'wie' && <Keuze l={$.filters} />}
    {$.stand === 'mijn' && $.lijst.map((r) => <button key={r.g.id} type="button" onClick={r.tik} aria-pressed={r.aan} style={`display: flex; gap: 14px; align-items: center; text-align: left; border: 2px solid ${r.aan ? 'var(--k)' : '#b9ced4'}; border-radius: 12px; background: ${r.aan ? '#e2eff3' : '#ffffff'}; padding: 6px 12px; min-height: 68px`}><SpelVak g={r.g} b={54} px={26} /><span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><strong style="font-size: 17px">{r.g.naam}</strong>{r.wie && <span style="color: #5b4a40">{r.wie}</span>}</span>{vink(r.aan)}</button>)}
    {$.stand === 'spel' && $.lijst.map((r) => <div key={r.g.id} style="display: flex; gap: 14px; align-items: center; padding-bottom: 10px; border-bottom: 1px solid #d8e3e6"><SpelVak g={r.g} b={54} px={26} /><div style="flex: 1; min-width: 0"><strong style="font-size: 17px">{r.g.naam}</strong><p style={r.wie ? 'font-weight: 600; color: #1e7090' : 'color: #b02a51'}>{r.wie || 'Nog niemand'}</p></div></div>)}
    {$.stand === 'wie' && $.mensen.map((m) => <div key={m.id} style="padding-bottom: 12px; border-bottom: 1px solid #d8e3e6"><h2 style="font-size: 27px">{m.naam}</h2><p style="font-weight: 600">{m.spellen.length} {m.spellen.length === 1 ? 'spel' : 'spellen'}</p><p>{m.spellen.map((g) => g.naam).join(', ')}</p></div>)}
    {($.stand === 'wie' ? !$.mensen.length : !$.lijst.length) && <p>{$.stand === 'wie' && !$.z ? 'Nog niemand duidde spellen aan.' : 'Geen spel gevonden.'}</p>}
  </>}
</section>;
