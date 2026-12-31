import { ActiviteitVorm } from '../delen.jsx';
import { Gezicht } from '../delen.jsx';

export const BestuurV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
<h1 style="font-size: 40px">Bestuur</h1>
<p>{$.bVolgende}</p>
<div style="display: flex; justify-content: center; gap: 12px"><div class="hex" style="width: 136px; height: 118px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #c0305a; color: #ffffff; font-family: 'Londrina Solid', Impact, sans-serif; line-height: 1"><span style="font-size: 48px">{$.bKomen}</span><span style="font-size: 18px; text-transform: uppercase">leden komen</span></div><div class="hex" style="width: 136px; height: 118px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #1e7090; color: #ffffff; font-family: 'Londrina Solid', Impact, sans-serif; line-height: 1"><span style="font-size: 48px">{$.bAantal}</span><span style="font-size: 18px; text-transform: uppercase">op tafel</span></div></div>
{$.taken.map((t) => <><button type="button" onClick={t.ga} style="min-height: 68px; border: 0; border-radius: 14px; background: #e2eff3; padding: 0 16px; display: flex; align-items: center; gap: 16px; text-align: left"><img src={t.icon} alt="" style="width: 38px; height: 38px; object-fit: contain; display: block; flex: none" /><span style="display: flex; flex-direction: column"><strong style="font-size: 18px">{t.naam}</strong><span style="color: #5b4a40">{t.info}</span></span></button></>)}
</section>
</>;

export const BEdV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Wat ligt op tafel?</h1>
<p style="font-weight: 700">{$.bAvond}</p>
<p>Tik op elk spel dat je nu ziet liggen. Ligt het op twee tafels, of begint er later een nieuwe partij? Tik dan op plus.</p>
<label for="bz" style="font-weight: 600">Zoek in onze {$.aantalSpellen} spellen</label><input id="bz" type="search" value={$.bz} onInput={$.bzW} style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff; font-size: 16px; margin-top: -8px" />
<p role="status" style="font-weight: 700; color: #b02a51">{$.bNoot}</p>
{$.bHeeft && <><h2 style="font-size: 27px">Genoteerd vanavond</h2></>}
{$.bLigt.map((g) => <><div style="display: flex; align-items: center; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid #d8e3e6"><div style="flex: 1; min-width: 0"><strong style="font-size: 17px">{g.naam}</strong><p style="color: #5b4a40">{g.info}</p></div><button type="button" onClick={g.min} aria-label={g.minL} style="width: 48px; height: 48px; flex: none; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 800; font-size: 24px; line-height: 1; padding: 0">−</button><strong style="width: 24px; text-align: center; font-size: 20px">{g.keer}</strong><button type="button" onClick={g.plus} aria-label={g.plusL} style="width: 48px; height: 48px; flex: none; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 800; font-size: 24px; line-height: 1; padding: 0">+</button></div></>)}
{$.bNogHeeft && <><h2 style="font-size: 27px; margin-top: 4px">Nog niet genoteerd</h2></>}
{$.bSpellen.map((g) => <><button type="button" onClick={g.kies} style="min-height: 56px; padding: 0 16px; border-radius: 12px; border: 2px solid #b9ced4; background: #ffffff; display: flex; align-items: center; justify-content: space-between; gap: 12px; text-align: left"><strong>{g.naam}</strong><span aria-hidden="true" style="font-weight: 800; font-size: 24px; color: #1e7090">+</span></button></>)}
{$.bLeeg && <><p>Geen spel gevonden in onze lijst.</p></>}
</section>
</>;

export const BKomV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Wie komt er?</h1>
<p>Leden die op "Ik kom" tikten voor {$.bDatum}.</p>{!$.komers.length && <p>Nog niemand tikte op "Ik kom".</p>}
{$.gevraagd.length > 0 && <h2 style="font-size: 27px">Dit spelen ze graag</h2>}
{$.gevraagd.map((g) => <><div style="display: flex; align-items: center; gap: 14px; padding: 12px 16px; border-radius: 14px; background: #e2eff3"><span style="font-family: 'Londrina Solid', Impact, sans-serif; font-size: 34px; line-height: 1; color: #c0305a">{g.n}</span><div><strong style="font-size: 18px">{g.naam}</strong><p style="color: #5b4a40">{g.wie}</p></div></div></>)}
{$.komers.length > 0 && <h2 style="font-size: 27px">Aanwezig</h2>}
{$.komers.map((l) => <><div style="display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #d8e3e6"><span class="hex" aria-hidden="true" style="width: 55px; height: 48px; flex: none; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={l} /></span><div><strong style="font-size: 17px">{l.naam}</strong><p style="color: #5b4a40">{l.info}</p></div></div></>)}
</section>
</>;

export const BMsgV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Bericht aan de leden</h1>
<label for="bt" style="font-weight: 600">Titel</label><input id="bt" type="text" value={$.bt} onInput={$.btW} style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff; font-size: 16px; margin-top: -8px" />
<label for="bx" style="font-weight: 600">Bericht</label><textarea id="bx" rows="4" value={$.bx} onInput={$.bxW} style="box-sizing: border-box; width: 100%; padding: 12px 14px; border: 2px solid #6f929d; border-radius: 12px; font: inherit; margin-top: -8px"></textarea>
<button type="button" onClick={$.bStuur} style="min-height: 52px; border: 0; border-radius: 12px; background: var(--k); color: #ffffff; font-weight: 700; font-size: 17px">Verstuur naar alle leden</button>
<p role="status">{$.bMeld}</p>
<h2 style="font-size: 27px">Verstuurd</h2>
{$.bBer.map((b) => <><div style="padding-bottom: 12px; border-bottom: 1px solid #d8e3e6"><strong>{b.titel}</strong><p style="color: #5b4a40">{b.datum}</p>{b.wis && <button type="button" class="link" onClick={b.wis}>{b.wisL}</button>}</div></>)}
</section>
</>;

export const BTwV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">2dehands</h1>
<p>Pas de prijs aan, duid aan dat een spel verkocht is of haal het uit de verkoop.</p>
{$.bVerkoop.map((v) => <><div style="display: flex; flex-direction: column; gap: 8px; padding-bottom: 14px; border-bottom: 1px solid #d8e3e6"><div><strong style="font-size: 17px">{v.naam}</strong><p style="color: #5b4a40">{v.info}</p></div><div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><label style="display: flex; align-items: center; gap: 8px; font-weight: 600">Prijs in euro <input type="number" min="0" value={v.prijs} onChange={v.prijsW} style="width: 76px; min-height: 44px; box-sizing: border-box; padding: 0 10px; border: 2px solid #6f929d; border-radius: 10px; font-size: 16px" /></label><button type="button" onClick={v.verkocht} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">{v.verkochtL}</button></div><button type="button" class="rand" onClick={v.weg} style="align-self: flex-start">{v.wegL}</button></div></>)}
<p role="status">{$.bTwMeld}</p>
{!$.bVerkoop.length && <p>Er staan geen spellen te koop.</p>}
<h2 style="font-size: 27px">Nog een spel verkopen</h2>
<label for="btwz" style="font-weight: 600">Zoek een spel</label><input id="btwz" type="search" class="veld" value={$.btwz} onInput={$.btwzW} style="margin-top: -8px" />
<div style="display: flex; flex-wrap: wrap; gap: 8px">{$.bTwKeuze.map((k) => <button type="button" class="rand" onClick={k.kies}>{k.naam}</button>)}</div>
{$.bVerkocht.length > 0 && <><h2 style="font-size: 27px">Verkocht</h2>{$.bVerkocht.map((v) => <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><strong>{v.naam}</strong><button type="button" class="rand" onClick={v.terug}>Toch niet verkocht</button></div>)}</>}
</section>
</>;

export const BTopV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Mijn top 5</h1>
<p>Leden zien jouw favorieten bij Spellen.</p>
{$.bTop.map((t) => <><div style="display: flex; align-items: center; gap: 8px"><span style="width: 24px; font-family: 'Londrina Solid', Impact, sans-serif; font-size: 28px; color: #c0305a">{t.nr}</span><strong style="flex: 1">{t.naam}</strong><button type="button" onClick={t.op} aria-label={t.opL} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Hoger</button><button type="button" onClick={t.weg} aria-label={t.wegL} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Wis</button></div></>)}
{$.bTopLeeg.map((n) => <div style="display: flex; align-items: center; gap: 8px; min-height: 44px; color: #5b4a40"><span style="width: 24px; font-family: 'Londrina Solid', Impact, sans-serif; font-size: 28px">{n}</span>Nog te kiezen</div>)}
<h2 style="font-size: 27px">Kies uit onze spellen</h2>
<p role="status" style="margin-top: -8px">{$.bTopMeld} Tik een gekozen spel nog eens aan om het te wissen.</p>
<label for="btz" style="font-weight: 600">Blader door de lijst of zoek een spel</label><input id="btz" type="search" class="veld" value={$.btz} onInput={$.btzW} style="margin-top: -8px" />
<div style="display: flex; flex-wrap: wrap; gap: 8px">{$.bTopFilters.map((f) => <button type="button" onClick={f.kies} aria-pressed={f.aan} style={`min-height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid var(--k); background: ${f.bg}; color: ${f.fg}; font-weight: 500`}>{f.label}</button>)}</div>
{$.bTopKeuze.map((g) => <button key={g.id} type="button" onClick={g.kies} disabled={g.vol} aria-pressed={g.gekozen} style="display: flex; gap: 14px; align-items: center; text-align: left; border: 0; background: none; padding: 0; min-height: 60px"><span class="hex" aria-hidden="true" style={`width: 64px; height: 56px; flex: none; display: grid; place-items: center; font-size: 30px; font-family: 'Londrina Solid', Impact, sans-serif; color: #ffffff; background: ${g.kleur}`}>{g.beeld && <img src={g.beeld} alt="" loading="lazy" style="width: 100%; height: 100%; object-fit: cover; display: block" />}{g.letter}</span><span style="display: flex; flex-direction: column; flex: 1"><strong style="font-size: 17px">{g.naam}</strong><span style="color: #5b4a40">{g.info}</span></span><span style={`flex: none; padding: 6px 12px; border-radius: 16px; font-weight: 600; border: 2px solid ${g.gekozen ? '#c0305a' : 'var(--k)'}; background: ${g.gekozen ? '#c0305a' : '#ffffff'}; color: ${g.gekozen ? '#ffffff' : 'inherit'}; ${g.vol ? 'visibility: hidden' : ''}`}>{g.label}</span></button>)}
{!$.bTopKeuze.length && <p>Geen spel gevonden. Probeer een andere naam of filter.</p>}
</section>
</>;

export const BPopV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Populariteit</h1>
<p>In {$.jaar}: op hoeveel avonden en hoe vaak een spel op tafel lag.</p>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: #e2eff3"><button type="button" onClick={$.opAvond} aria-pressed={$.perAvond} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.avBg}`}>Avonden</button><button type="button" onClick={$.opKeer} aria-pressed={$.perKeer} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.keBg}`}>Aantal keer</button></div>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; border-radius: 14px; background: #e2eff3"><button type="button" onClick={$.popMeest} aria-pressed={$.meest} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.meestBg}`}>Meest</button><button type="button" onClick={$.popMinst} aria-pressed={$.minst} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.minstBg}`}>Minst</button></div>
{$.bPop.map((p) => <><div style="display: flex; flex-direction: column; gap: 4px"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 10px"><strong style="line-height: 1.2">{p.naam}</strong><span style="white-space: nowrap">{p.tekst}</span></div><div style="height: 18px; border-radius: 6px; background: #e2eff3"><div style={`height: 18px; border-radius: 6px; width: ${p.pct}; background: var(--k)`}></div></div></div></>)}
</section>
</>;

export const BAgV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBestuur} style="align-self: flex-start; min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar bestuur</button>
<h1 style="font-size: 40px">Activiteit toevoegen</h1>
<ActiviteitVorm />
</section>
</>;
