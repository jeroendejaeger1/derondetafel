// Spelbeheer voor het bestuur: welke spellen hebben we, waar zijn ze, en klopt het met BoardGameGeek?
import * as X from './data.js';
import { U, set, veld, doe, zeker } from './ui.js';
import { beeld, verklein, doosbeeld } from './beeld.js';
import { SpelVak } from './delen.jsx';
import { ga } from './leden.jsx';
import { wieLegtUit } from './uitleg.jsx';
import * as H from './hulp.js';

const STAAT = { onvolledig: ['Niet compleet', '#a8500f'], kwijt: ['Kwijt', '#b02a51'] };
const staat = (id) => (X.D.kast[id] || {}).staat || '';
const dagVan = (t) => new Date(t).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' });
const spellen = (n) => n + (n === 1 ? ' spel' : ' spellen');
const wie = (u) => (u === X.ikId() ? 'jou' : X.naamVan(u));
const naar = (tab, o = {}) => () => ga(tab, { spMeld: '', ...o });

export function verschil() {
  const { enkelBgg, enkelApp } = X.verschillen(), { D } = X;
  return {
    n: enkelBgg.length + enkelApp.length, sinds: D.bgg ? dagVan(D.bgg.tijd) : '31 december 2026',
    bgg: enkelBgg.map((g) => { const koop = D.tweede[g.id] && D.tweede[g.id].verkocht; return { id: g.id, naam: g.naam, info: koop ? 'Verkocht via 2dehands' : 'Verwijderd in de app', terug: !koop && (() => doe(() => X.spelTerug(g.id))) }; }),
    app: enkelApp.map((g) => ({ id: g.id, naam: g.naam }))
  };
}
export const spelInfo = () => { const n = verschil().n; return n ? `${n} ${n === 1 ? 'verschil' : 'verschillen'} met BoardGameGeek` : 'Welke spellen hebben we?'; };

const getallen = () => ({ naam: (U.spN || '').trim(), min: +U.spMin, max: +U.spMax, kort: +U.spKort, lang: +(U.spLang || U.spKort) });
const fout = (o, id) => (!o.naam ? 'Vul de naam in.' : X.kentNaam(o.naam, id) ? o.naam + ' staat al in de lijst.' : !(o.min > 0) || !(o.max >= o.min) ? 'Kijk het aantal spelers na.' : !(o.kort > 0) || !(o.lang >= o.kort) ? 'Kijk de speelduur na.' : '');
const LEEG = { spN: '', spMin: '', spMax: '', spKort: '', spLang: '', spFoto: '', spMeld: '', spPas: false };
const kiesFoto = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { set({ spFoto: await verklein(f, 500, 500, false, 150000), spMeld: '' }); } catch { set({ spMeld: 'Deze foto kan niet gelezen worden. Probeer een andere.' }); } };
// Eén keer bewaren per tik: een trage verbinding mag geen dubbel spel geven.
const een = (werk, na) => { if (U.spBezig) return; set({ spBezig: true }); doe(werk, na).finally(() => set({ spBezig: false })); };

// In de kijker kiezen vanuit een andere lijst, zoals Populariteit. Leeg zonder recht op spelbeheer.
export function inKijker() {
  const nu = X.kijker(), mag = X.mag('spellen'), wissel = (id) => () => een(() => X.wisselKijker(id), () => {});
  return { mag, nu: nu.map((id) => ({ id, naam: X.spelnaam(id), weg: wissel(id) })), knop: (g) => (mag ? { aan: nu.includes(g.id), vol: !nu.includes(g.id) && nu.length >= X.MAXKIJK, tik: wissel(g.id) } : null) };
}
export const KijkNu = ({ k }) => k.mag && <div class="melding"><p role="status"><strong>{k.nu.length} van {X.MAXKIJK} in de kijker op de startpagina</strong></p>
  {k.nu.length ? <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px">{k.nu.map((g) => <button key={g.id} type="button" class="rand" onClick={g.weg} aria-label={`Haal ${g.naam} uit de kijker`}>{g.naam} <span aria-hidden="true">✕</span></button>)}</div> : <p>Kies hieronder tot drie spellen.</p>}
  {k.nu.length >= X.MAXKIJK && <p style="margin-top: 8px">Tik een spel aan om het weg te halen. Dan kun je een ander kiezen.</p>}</div>;
export const KijkKnop = ({ p }) => p.kijk && <button type="button" class={p.kijk.aan ? 'vol' : 'rand'} onClick={p.kijk.tik} disabled={p.kijk.vol} aria-pressed={p.kijk.aan} aria-label={`${p.naam} in de kijker`} style="flex: none; white-space: nowrap">In de kijker</button>;

export function spelbeheer() {
  const { D } = X, alles = X.aanbod(), F = U.spF || 'Alle', g = X.SPEL(U.spId), kg = (g && D.kast[g.id]) || {};
  const kijk = X.kijker(), filters = { Alle: () => true, 'In de kijker': (x) => kijk.includes(x.id), 'Niet compleet': (x) => staat(x.id) === 'onvolledig', Kwijt: (x) => staat(x.id) === 'kwijt', '2dehands': (x) => !!D.tweede[x.id] };
  const t = D.telling, gz = (t && t.gezien) || {}, gezien = alles.filter((x) => gz[x.id]), rest = alles.filter((x) => !gz[x.id]), toonGezien = !!U.telGezien;
  const weg = g && zeker('sp' + g.id, 'Haal uit onze lijst', () => doe(() => X.spelWeg(g.id), () => ga('b-sp', { spMeld: g.naam + ' is uit de lijst gehaald.', spWeg: g.id })));
  const klaar = zeker('telklaar', 'Sluit de telling af', () => doe(X.sluitTelling, () => set({ telToon: false })));
  const nieuwTel = zeker('telnieuw', 'Begin een nieuwe telling', () => doe(X.startTelling, () => set({ telToon: false, telGezien: false, telZ: '' })));
  return {
    oud: D.kastOud, beheer: D.beheer, verschil: verschil(), meld: U.spMeld, bezig: U.spBezig, aantal: alles.length,
    wegTerug: U.spWeg && U.spMeld && D.weg.some((x) => x.id === U.spWeg) && (() => doe(() => X.spelTerug(U.spWeg), () => set({ spWeg: '', spMeld: 'Het spel staat weer in de lijst.' }))),
    z: U.spZ || '', zW: veld('spZ'), nieuw: naar('b-spn', LEEG), tel: naar('b-tel'), naarVerschil: naar('b-bgg'), terug: naar('b-sp'), naarBestuur: naar('bestuur'),
    telInfo: t && !t.klaar ? `Bezig: ${gezien.length} van ${alles.length} gezien` : t ? 'Laatst geteld op ' + dagVan(t.klaar) : 'Nog nooit geteld',
    filters: Object.keys(filters).map((f) => ({ label: f + (f === 'Alle' ? '' : ' ' + alles.filter(filters[f]).length), aan: f === F, kies: () => set({ spF: f }) })),
    kijkUitleg: F === 'In de kijker' ? 'Deze spellen zien leden op de startpagina. Je kunt er drie kiezen: open een spel en tik op "Zet in de kijker".' : '',
    lijst: alles.filter(filters[F]).filter((x) => H.bevat(x.naam, U.spZ || '')).map((x) => ({ g: x, label: STAAT[staat(x.id)], noot: (D.kast[x.id] || {}).noot, koop: !!D.tweede[x.id], open: naar('b-sp1', { spId: x.id, spNoot: undefined, spPas: false }) })),
    // één spel
    g, staten: ['', 'onvolledig', 'kwijt'].map((s) => ({ naam: s ? STAAT[s][0] : 'In de kast', aan: (kg.staat || '') === s, kies: () => doe(() => X.zetKast(g.id, { staat: s })) })),
    noot: U.spNoot ?? (kg.noot || ''), nootW: veld('spNoot'), nootNieuw: U.spNoot !== undefined && U.spNoot.trim() !== (kg.noot || ''),
    nootOk: () => doe(() => X.zetKast(g.id, { noot: U.spNoot.trim().slice(0, 500) }), () => set({ spNoot: undefined, spMeld: 'Opmerking bewaard.' })),
    laatst: kg.tijd ? `Laatst aangepast op ${dagVan(kg.tijd)} door ${wie(kg.door)}.` : '',
    pas: U.spPas, pasOpen: () => set({ ...LEEG, spPas: true, spN: g.naam, spMin: '' + g.min, spMax: '' + g.max, spKort: '' + (g.kort || g.lang), spLang: '' + g.lang }), pasDicht: () => set(LEEG),
    pasOk: () => { const o = getallen(), f = fout(o, g.id); if (f) return set({ spMeld: f }); een(() => X.spelWijzig(g.id, o, U.spFoto), () => set({ ...LEEG, spMeld: 'Bewaard. Leden zien het meteen.' })); },
    koopKan: g && X.mag('tweedehands'), koop: g && !!D.tweede[g.id], koopTik: () => (D.tweede[g.id] ? doe(() => X.nietTeKoop(g.id), () => set({ spMeld: g.naam + ' staat niet meer te koop.' })) : doe(() => X.teKoop(g.id), () => set({ spMeld: g.naam + ' staat te koop. Vul de prijs in bij 2dehands.' }))),
    kijk: g && kijk.includes(g.id), kijkVol: g && !kijk.includes(g.id) && kijk.length >= X.MAXKIJK, kijkNamen: kijk.map(X.spelnaam).join(', '),
    kijkTik: () => { const was = kijk.includes(g.id); een(() => X.wisselKijker(g.id), (n) => set({ spMeld: n.vol ? 'Er staan al drie spellen in de kijker.' : g.naam + (was ? ' staat niet meer in de kijker.' : ' staat in de kijker op de startpagina.') })); },
    weg, legt: g && wieLegtUit(g.id),
    // velden van een spel, nieuw of bestaand
    vorm: { n: U.spN || '', nW: veld('spN'), min: U.spMin || '', minW: veld('spMin'), max: U.spMax || '', maxW: veld('spMax'), kort: U.spKort || '', kortW: veld('spKort'), lang: U.spLang || '', langW: veld('spLang'), foto: U.spFoto, kiesFoto, geenFoto: () => set({ spFoto: '' }), magFoto: !D.kastOud, heeft: g && !!doosbeeld(g.id) },
    nieuwOk: () => { const o = getallen(), f = fout(o); if (f) return set({ spMeld: f }); een(() => X.spelBij(o, U.spFoto), (id) => ga('b-sp1', { ...LEEG, spId: id, spNoot: undefined, spMeld: o.naam + ' staat in de lijst.' })); },
    // kast tellen
    bezigTel: !!t && !t.klaar, was: t && t.klaar ? `Laatste telling op ${dagVan(t.klaar)}: ${gezien.length} van ${alles.length} gezien.` : '', nieuwTel, start: () => doe(X.startTelling, () => set({ telToon: false, telGezien: false, telZ: '' })),
    gezien: gezien.length, pct: alles.length ? Math.round(gezien.length / alles.length * 100) : 0, rest: rest.length,
    telZ: U.telZ || '', telZW: veld('telZ'), toonGezien, opRest: () => set({ telGezien: false }), opGezien: () => set({ telGezien: true }),
    tel_: (toonGezien ? gezien : rest).filter((x) => H.bevat(x.naam, U.telZ || '')).map((x) => ({ g: x, tik: () => { set({ telZ: '', telLaatst: toonGezien ? '' : x.naam }); doe(() => X.zetGezien(x.id, !toonGezien)); } })),
    laatstGezien: U.telLaatst, telToon: U.telToon, toon: () => { set({ telToon: true }); const m = document.querySelector('main'); if (m) m.scrollTop = 0; }, verder: () => set({ telToon: false }), klaar,
    mist: rest.map((x) => ({ g: x, kwijt: staat(x.id) === 'kwijt', zet: () => doe(() => X.zetKast(x.id, { staat: staat(x.id) === 'kwijt' ? '' : 'kwijt' })) }))
  };
}

const Terug = ({ naar: n, tekst }) => <button type="button" class="rand" onClick={n} style="align-self: flex-start">{tekst}</button>;
const VAK = 'padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px';
const Keuze = ({ l }) => <div style="display: flex; flex-wrap: wrap; gap: 8px">{l.map((f) => <button type="button" key={f.naam || f.label} onClick={f.kies} aria-pressed={f.aan} style={`min-height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid var(--k); background: ${f.aan ? 'var(--k)' : '#ffffff'}; color: ${f.aan ? '#ffffff' : 'inherit'}; font-weight: 600`}>{f.naam || f.label}</button>)}</div>;
const Oud = ({ $ }) => $.oud && <div class="melding"><strong>Nog één stap in Firebase</strong><p>{$.beheer ? 'Plak de nieuwste regels in Firebase. Tot dan werken de staat, opmerkingen, foto\'s en het tellen niet.' : 'De beheerder moet nog iets instellen. Tot dan kun je hier enkel kijken.'}</p></div>;

export const Verschil = ({ v }) => <>
  <p>Vergeleken met jullie lijst op BoardGameGeek van {v.sinds}. De app past niets aan op BoardGameGeek, dat doe je daar zelf.</p>
  {!v.n && <p><strong>Beide lijsten zijn gelijk.</strong></p>}
  {v.bgg.length > 0 && <><h3 style="font-size: 20px">Wel op BoardGameGeek, niet in de app</h3><p style="margin-top: -8px">Deze komen niet vanzelf terug in de app. Hebben jullie ze niet meer, haal ze dan ook weg op BoardGameGeek.</p>
    {v.bgg.map((g) => <div key={g.id} style="display: flex; align-items: center; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid #d8e3e6"><div style="flex: 1; min-width: 0"><strong>{g.naam}</strong><p style="color: #5b4a40">{g.info}</p></div>{g.terug && <button type="button" class="rand" onClick={g.terug} aria-label={'Zet ' + g.naam + ' terug in de app'} style="flex: none">Zet terug</button>}</div>)}</>}
  {v.app.length > 0 && <><h3 style="font-size: 20px">Wel in de app, niet op BoardGameGeek</h3><p style="margin-top: -8px">Voeg deze daar toe aan jullie collectie, of haal ze in de app uit de lijst.</p>
    <ul style="margin: 0; padding-left: 20px">{v.app.map((g) => <li key={g.id}><strong>{g.naam}</strong></li>)}</ul></>}
</>;

const Vorm = ({ v }) => <>
  <label class="lab">Naam<input class="veld" maxlength="100" value={v.n} onInput={v.nW} /></label>
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">
    <label class="lab">Spelers vanaf<input type="number" inputmode="numeric" min="1" class="veld" value={v.min} onInput={v.minW} /></label><label class="lab">Spelers tot<input type="number" inputmode="numeric" min="1" class="veld" value={v.max} onInput={v.maxW} /></label>
    <label class="lab">Minuten vanaf<input type="number" inputmode="numeric" min="1" class="veld" value={v.kort} onInput={v.kortW} /></label><label class="lab">Minuten tot<input type="number" inputmode="numeric" min="1" class="veld" value={v.lang} onInput={v.langW} /></label>
  </div>
  {v.magFoto && (v.foto ? <div style="display: flex; align-items: center; gap: 14px"><img src={v.foto} alt="Foto van de doos" style="width: 110px; height: 110px; object-fit: contain" /><button type="button" class="rand" onClick={v.geenFoto}>Gebruik deze foto niet</button></div>
    : <><p>Neem de doos recht van boven, zonder flits.</p><div style="display: flex; flex-wrap: wrap; gap: 8px"><label class="rand fotoknop">Maak een foto<input type="file" accept="image/*" capture="environment" onChange={v.kiesFoto} /></label><label class="rand fotoknop">Kies een foto<input type="file" accept="image/*" onChange={v.kiesFoto} /></label></div></>)}
</>;

const BSpV = ($) => <section style={VAK}>
  <Terug naar={$.naarBestuur} tekst="Terug naar bestuur" />
  <h1 style="font-size: 40px">Spelbeheer</h1>
  <Oud $={$} />
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px"><button type="button" class="vol groot" onClick={$.nieuw}>Nieuw spel</button><button type="button" class="rand groot" onClick={$.tel} style="display: flex; align-items: center; justify-content: center; gap: 8px"><img src={beeld('icoon-klembord-bruin')} alt="" style="height: 24px" />Kast tellen</button></div>
  <p style="color: #5b4a40; margin-top: -6px">{$.telInfo}</p>
  {$.verschil.n > 0 && <div class="melding"><p><strong>{$.verschil.n} {$.verschil.n === 1 ? 'verschil' : 'verschillen'} met BoardGameGeek</strong></p><button type="button" class="link" onClick={$.naarVerschil}>Bekijk</button></div>}
  {$.meld && <p role="status" style="font-weight: 700; color: #b02a51">{$.meld}</p>}
  {$.wegTerug && <button type="button" class="rand" onClick={$.wegTerug} style="align-self: flex-start">Maak ongedaan</button>}
  <label for="spz" style="font-weight: 600">Zoek in onze {$.aantal} spellen</label><input id="spz" type="search" class="veld" value={$.z} onInput={$.zW} style="margin-top: -8px" />
  <Keuze l={$.filters} />
  {$.kijkUitleg && <p>{$.kijkUitleg}</p>}
  {$.lijst.map((r) => <button key={r.g.id} type="button" onClick={r.open} style="display: flex; gap: 14px; align-items: center; text-align: left; border: 0; background: none; padding: 0; min-height: 60px"><SpelVak g={r.g} b={64} px={30} /><span style="display: flex; flex-direction: column; flex: 1; min-width: 0"><strong style="font-size: 17px">{r.g.naam}</strong><span style="color: #5b4a40">{r.noot || r.g.info}</span></span>{(r.label || r.koop) && <span style={`flex: none; padding: 4px 10px; border-radius: 14px; font-weight: 700; font-size: 14px; color: #ffffff; background: ${r.label ? r.label[1] : '#1e7090'}`}>{r.label ? r.label[0] : '2dehands'}</span>}</button>)}
  {!$.lijst.length && !$.kijkUitleg && <p>Geen spel gevonden.</p>}
</section>;

const BSp1V = ($) => <section style={VAK}>
  <Terug naar={$.terug} tekst="Terug naar spelbeheer" />
  {!$.g ? <p>Dit spel staat niet meer in de lijst.</p> : <>
    <div style="display: flex; align-items: center; gap: 16px"><SpelVak g={$.g} b={110} px={48} /><div style="min-width: 0"><h1 style="font-size: 32px">{$.g.naam}</h1><p>{$.g.info}</p>{$.legt && <p style="font-weight: 600">{$.legt}</p>}</div></div>
    <Oud $={$} />
    <p role="status" style="font-weight: 700; color: #b02a51">{$.meld}</p>
    {$.pas ? <><h2 style="font-size: 27px">Gegevens aanpassen</h2><Vorm v={$.vorm} /><div style="display: flex; gap: 8px"><button type="button" class="vol" onClick={$.pasOk} disabled={$.bezig}>Bewaar</button><button type="button" class="rand" onClick={$.pasDicht}>Annuleer</button></div></> : <>
      {!$.oud && <><h2 style="font-size: 27px">Waar is het?</h2><Keuze l={$.staten} />
        <label class="lab">Opmerking, enkel voor het bestuur<textarea rows="3" maxlength="500" class="veld" value={$.noot} onInput={$.nootW} placeholder="Bijvoorbeeld: twee kaarten ontbreken" style="padding: 12px 14px"></textarea></label>
        {$.nootNieuw && <button type="button" class="vol" onClick={$.nootOk} style="align-self: flex-start">Bewaar opmerking</button>}
        <p style="color: #5b4a40">{$.laatst}</p></>}
      <button type="button" class={$.kijk ? 'vol groot' : 'rand groot'} onClick={$.kijkTik} aria-pressed={$.kijk} disabled={$.kijkVol || $.bezig}>{$.kijk ? 'Haal uit de kijker' : 'Zet in de kijker'}</button>
      {$.kijkVol && <p style="color: #5b4a40; margin-top: -6px">Er staan al drie spellen in de kijker: {$.kijkNamen}. Haal er eerst een weg.</p>}
      <button type="button" class="rand groot" onClick={$.pasOpen}>Pas gegevens of foto aan</button>
      {$.koopKan && <button type="button" class="rand groot" onClick={$.koopTik}>{$.koop ? 'Haal uit 2dehands' : 'Zet bij 2dehands'}</button>}
      <button type="button" class="rand groot" onClick={$.weg.tik} style="color: #b02a51; border-color: #b02a51">{$.weg.tekst}</button>
      <p style="color: #5b4a40">Leden zien het dan niet meer, en BoardGameGeek zet het niet terug.</p>
    </>}
  </>}
</section>;

const BSpNV = ($) => <section style={VAK}>
  <Terug naar={$.terug} tekst="Terug naar spelbeheer" />
  <h1 style="font-size: 40px">Nieuw spel</h1>
  <Oud $={$} />
  <Vorm v={$.vorm} />
  <p role="status" style="font-weight: 700; color: #b02a51">{$.meld}</p>
  <button type="button" class="vol groot" onClick={$.nieuwOk} disabled={$.bezig}>Voeg toe aan de lijst</button>
</section>;

const BBggV = ($) => <section style={VAK}>
  <Terug naar={$.terug} tekst="Terug naar spelbeheer" />
  <h1 style="font-size: 40px">Verschillen</h1>
  <Verschil v={$.verschil} />
</section>;

const BTelV = ($) => <section style={VAK}>
  <Terug naar={$.terug} tekst="Terug naar spelbeheer" />
  <h1 style="font-size: 40px">Kast tellen</h1>
  <Oud $={$} />
  {!$.oud && !$.bezigTel && <><p>Loop langs de kast en tik elk spel aan dat je ziet. Jullie kunnen met meerdere bestuursleden tegelijk tellen. Op het einde zie je wat ontbreekt.</p>{$.was && <p>{$.was}</p>}<button type="button" class="vol groot" onClick={$.start}>Begin te tellen</button></>}
  {!$.oud && $.bezigTel && <>
    <div><strong style="font-size: 20px">{$.gezien} van {$.aantal} gezien</strong><div aria-hidden="true" style="height: 14px; margin-top: 6px; border-radius: 7px; background: #e2eff3; overflow: hidden"><div style={`height: 100%; width: ${$.pct}%; background: #c0305a`} /></div></div>
    {$.telToon ? <>
      <h2 style="font-size: 27px">{$.rest ? 'Niet gezien' : 'Alles is gezien!'}</h2>
      {$.mist.map((m) => <div key={m.g.id} style="display: flex; align-items: center; gap: 12px"><SpelVak g={m.g} b={56} px={26} /><strong style="flex: 1; min-width: 0">{m.g.naam}</strong><button type="button" class={m.kwijt ? 'vol' : 'rand'} aria-pressed={m.kwijt} onClick={m.zet} aria-label={m.g.naam + ' is kwijt'}>Kwijt</button></div>)}
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><button type="button" class="rand" onClick={$.verder}>Tel verder</button><button type="button" class="vol" onClick={$.klaar.tik}>{$.klaar.tekst}</button></div>
    </> : <>
      <label for="telz" style="font-weight: 600">Zoek een spel</label><input id="telz" type="search" class="veld" value={$.telZ} onInput={$.telZW} style="margin-top: -8px" />
      <Keuze l={[{ naam: 'Nog te zoeken ' + $.rest, aan: !$.toonGezien, kies: $.opRest }, { naam: 'Gezien ' + $.gezien, aan: $.toonGezien, kies: $.opGezien }]} />
      <p role="status" style="font-weight: 700; color: #b02a51">{$.laatstGezien && $.laatstGezien + ' is gezien.'}</p>
      {$.toonGezien && <p>Verkeerd getikt? Tik het spel hier aan om het terug te zetten.</p>}
      {$.tel_.map((r) => <button key={r.g.id} type="button" onClick={r.tik} style="display: flex; gap: 14px; align-items: center; text-align: left; border: 2px solid #b9ced4; border-radius: 12px; background: #ffffff; padding: 6px 12px; min-height: 68px"><SpelVak g={r.g} b={54} px={26} /><strong style="flex: 1; min-width: 0; font-size: 17px">{r.g.naam}</strong><span aria-hidden="true" style={`width: 30px; height: 30px; flex: none; border-radius: 8px; border: 2px solid var(--k); display: grid; place-items: center; font-weight: 800; color: #ffffff; background: ${$.toonGezien ? 'var(--k)' : '#ffffff'}`}>{$.toonGezien ? '✓' : ''}</span></button>)}
      <button type="button" class="vol groot" onClick={$.toon}>Klaar: toon wat ontbreekt</button>
      <button type="button" class="link" onClick={$.nieuwTel.tik}>{$.nieuwTel.tekst}</button>
    </>}
  </>}
</section>;

export const SPVIEW = { 'b-sp': BSpV, 'b-sp1': BSp1V, 'b-spn': BSpNV, 'b-bgg': BBggV, 'b-tel': BTelV };
