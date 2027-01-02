import { beeld } from '../beeld.js';
import { Verschil, KijkNu, KijkKnop } from '../spelbeheer.jsx';
import { ZesMidden, SpelImg, SpelVak, Uitsnede, Gezicht, ActiviteitVorm } from '../delen.jsx';

export const EditieV = ($) => <>
<div style="display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: end">
<div><h1 style="font-size: 50px">Wat lag op tafel?</h1><p style="margin-top: 6px">Het bestuur noteert dit tijdens de clubavond op de gsm. Hier kijk je het na en verbeter je het.</p></div>
<div style="display: flex; flex-direction: column; gap: 4px"><label for="editie" style="font-weight: 600">Editie</label><select id="editie" value={$.ed} onChange={$.edWijzig} style="min-height: 48px; padding: 0 12px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff">{$.edities.map((e) => <option value={e.id}>{e.naam}</option>)}</select></div>
</div>
{$.komend && $.gevraagd.length > 0 && <><section style="display: flex; flex-direction: column; gap: 10px"><h2 style="font-size: 28px">Dit spelen leden graag</h2><div style="display: flex; flex-wrap: wrap; gap: 12px">{$.gevraagd.map((g) => <><div style="display: flex; align-items: center; gap: 14px; padding: 12px 18px; border-radius: 14px; background: #e2eff3"><span style="font-family: 'Londrina Solid', Impact, sans-serif; font-size: 34px; line-height: 1; color: #c0305a">{g.n}</span><div><strong style="font-size: 18px">{g.naam}</strong><p style="color: #5b4a40">{g.wie}</p></div></div></>)}</div></section></>}
<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
<section style="flex: 3 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<label for="zoekspel" style="font-weight: 600">Zoek in onze {$.totaal} spellen</label>
<input id="zoekspel" type="search" value={$.zoek} onInput={$.zoekWijzig} placeholder="Typ een paar letters" style="min-height: 50px; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; font-size: 17px; margin-top: -6px" />
<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px">
{$.spellen.map((g) => <><button type="button" onClick={g.kies} aria-pressed={g.aan} style={`min-height: 60px; padding: 8px 12px; border-radius: 12px; border: 2px solid ${g.rand}; background: ${g.bg}; display: flex; align-items: center; gap: 12px; text-align: left`}><span aria-hidden="true" style={`width: 28px; height: 28px; flex: none; border-radius: 8px; border: 2px solid var(--k); box-sizing: border-box; display: grid; place-items: center; background: ${g.vak}`}><svg width="18" height="18" viewbox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5 9-11" /></svg></span><strong>{g.naam}</strong></button></>)}
</div>
{$.leeg && <><div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 8px 0"><img src={beeld("tafereel-zoeken")} alt="" style="width: 230px; height: auto; display: block" /><p>Geen spel gevonden in onze lijst.</p></div></>}
</section>
<section style="flex: 1 1 240px; min-width: 0; padding: 20px; border-radius: 16px; background: #e2eff3; display: flex; flex-direction: column; gap: 10px">
<div class="hex" style="width: 173px; height: 150px; align-self: center; background: #c0305a; color: #ffffff; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Londrina Solid', Impact, sans-serif; text-transform: uppercase; line-height: 1"><span style="font-size: 76px">{$.aantal}</span><span style="font-size: 24px">spellen</span></div>
{$.gekozen.map((g) => <><div style="display: flex; align-items: center; gap: 6px"><span style="flex: 1; min-width: 0; font-weight: 600">{g.naam}</span><button type="button" onClick={g.min} aria-label={g.minL} style="width: 44px; height: 44px; flex: none; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 800; font-size: 24px; line-height: 1; padding: 0">−</button><strong style="width: 24px; text-align: center; font-size: 20px">{g.keer}</strong><button type="button" onClick={g.plus} aria-label={g.plusL} style="width: 44px; height: 44px; flex: none; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 800; font-size: 24px; line-height: 1; padding: 0">+</button></div></>)}
<p>Wordt vanzelf bewaard.</p>
</section>
</div>
</>;

export const PopV = ($) => <>
<div><h1 style="font-size: 50px">{$.popTitel}</h1><p style="margin-top: 6px">In {$.jaar}: op hoeveel avonden en hoe vaak een spel op tafel lag, en de gemiddelde score die leden gaven.</p></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px">
<button type="button" onClick={$.opAvond} aria-pressed={$.perAvond} style={`min-height: 44px; padding: 0 18px; border-radius: 22px; border: 2px solid var(--k); background: ${$.perAvondBg}; color: ${$.perAvondFg}; font-weight: 600`}>Per avond</button>
<button type="button" onClick={$.opKeer} aria-pressed={$.perKeer} style={`min-height: 44px; padding: 0 18px; border-radius: 22px; border: 2px solid var(--k); background: ${$.perKeerBg}; color: ${$.perKeerFg}; font-weight: 600`}>Per keer op tafel</button>
<label style="display: flex; align-items: center; gap: 8px; font-weight: 600">Jaar <select value={$.jaar} onChange={$.jaarW} class="veld" style="width: auto">{$.jaren.map((j) => <option value={j}>{j}</option>)}</select></label>
<button type="button" onClick={$.popMeest} aria-pressed={$.meest} style={`min-height: 44px; padding: 0 18px; border-radius: 22px; border: 2px solid var(--k); background: ${$.meestBg}; color: ${$.meestFg}; font-weight: 600`}>Populairst eerst</button>
<button type="button" onClick={$.popMinst} aria-pressed={$.minst} style={`min-height: 44px; padding: 0 18px; border-radius: 22px; border: 2px solid var(--k); background: ${$.minstBg}; color: ${$.minstFg}; font-weight: 600`}>Minst gespeeld eerst</button>
</div>
<section style="display: flex; flex-direction: column; gap: 8px">
<KijkNu k={$.kijkNu} />
{$.pop.map((p) => <><div style="display: grid; grid-template-columns: minmax(110px, 170px) minmax(0, 1fr) 124px 132px; gap: 12px; align-items: center; min-height: 44px"><strong>{p.naam}</strong><div style="display: flex; align-items: center; gap: 10px"><div style={`height: 32px; border-radius: 8px; width: ${p.pct}; background: ${p.bg}`}></div><span style="white-space: nowrap">{p.tekst}</span></div><span><KijkKnop p={p} /></span><span>{p.weinig && <><button type="button" onClick={p.verkoop} style="min-height: 44px; width: 100%; border: 2px solid var(--k); border-radius: 10px; background: #ffffff; font-weight: 600; font-size: 15px; padding: 0 4px; white-space: nowrap">{p.label}</button></>}</span></div></>)}
{$.popMeer > 0 && <button type="button" class="rand" onClick={$.popToon} style="align-self: flex-start">Toon ook de andere {$.popMeer}</button>}
</section>
</>;

export const AgendaV = ($) => <>
<h1 style="font-size: 50px">Agenda en affiches</h1>
<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">
<section style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">{$.bewerk ? 'Activiteit wijzigen' : 'Activiteit toevoegen'}</h2>
<ActiviteitVorm key={$.bewerkId} bewerk={$.bewerk} klaar={$.bewerkKlaar} />
</section>
<section style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Komende activiteiten</h2>
{$.agenda.map((a) => <><div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #d8e3e6"><div><strong style="font-size: 18px">{a.titel}</strong><p style="color: #5b4a40">{a.datum}</p></div><span style="display: flex; gap: 8px"><button type="button" class="rand" onClick={a.wijzig}>Wijzig</button><button type="button" onClick={a.wis} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 10px; background: #ffffff; font-weight: 600">{a.wisL}</button></span></div></>)}
<h2 style="font-size: 28px; margin-top: 12px">Flyer onderaan de agenda</h2>
{$.flyer && <img src={$.flyer} alt="Huidige flyer" style="width: 100%; border-radius: 12px" />}
<div style="display: flex; flex-wrap: wrap; gap: 10px"><label class="rand fotoknop">Kies een andere flyer<input type="file" accept="image/*" onChange={$.kiesFlyer} /></label>{$.flyer && <button type="button" class="rand" onClick={$.wisFlyer}>Haal weg</button>}</div>
<p role="status">{$.flyerMeld}</p>
</section>
</div>
</>;

export const BerichtV = ($) => <>
<h1 style="font-size: 50px">Bericht aan de leden</h1>
<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">
<section style="flex: 1 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<label for="btitel" style="font-weight: 600">Titel</label><input id="btitel" value={$.bTitel} onInput={$.bTitelW} style="min-height: 48px; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; margin-top: -6px" />
<label for="btekst" style="font-weight: 600">Bericht</label><textarea id="btekst" rows="5" value={$.bTekst} onInput={$.bTekstW} style="width: 100%; padding: 12px 14px; border: 2px solid #6f929d; border-radius: 12px; margin-top: -6px"></textarea>
<button type="button" onClick={$.bStuur} style="min-height: 50px; border: 0; border-radius: 12px; background: var(--k); color: #ffffff; font-weight: 700">Verstuur naar alle leden</button>
<p role="status">{$.bMelding}</p>
</section>
<section style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Verstuurd</h2>
{$.berichten.map((b) => <><article style="padding: 16px; border-radius: 14px; background: #e2eff3"><strong style="font-size: 18px">{b.titel}</strong><p style="white-space: pre-wrap; overflow-wrap: anywhere">{b.tekst}</p><p style="color: #5b4a40; margin-top: 6px">{b.datum}</p><button type="button" class="link" onClick={b.wis}>{b.wisL}</button></article></>)}
</section>
</div>
</>;

export const TweedeV = ($) => <>
<div><h1 style="font-size: 50px">2dehands</h1><p style="margin-top: 6px">Vink aan welke spellen weg mogen en bepaal de prijs. Leden zien ze meteen in hun app.</p></div>
<div style="display: flex; flex-direction: column; gap: 12px"><label for="zoekv" style="font-weight: 600">Zoek in onze {$.totaal} spellen</label><input id="zoekv" type="search" value={$.zoekV} onInput={$.zoekVW} placeholder="Typ een paar letters" style="min-height: 48px; width: 100%; max-width: 480px; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; margin-top: -6px" /></div>
<section style="display: flex; flex-direction: column">
{$.verkoop.map((v) => <><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-height: 64px; border-bottom: 1px solid #d8e3e6"><button type="button" onClick={v.kies} aria-pressed={v.aan} style="flex: 1 1 220px; min-height: 48px; border: 0; background: none; display: flex; align-items: center; gap: 12px; text-align: left; padding: 0"><span aria-hidden="true" style={`width: 28px; height: 28px; flex: none; border-radius: 8px; border: 2px solid var(--k); box-sizing: border-box; display: grid; place-items: center; background: ${v.vak}`}><svg width="18" height="18" viewbox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5 9-11" /></svg></span><strong>{v.naam}</strong><span style="color: #5b4a40">{v.keer}</span></button>{v.aan && <><label style="display: flex; align-items: center; gap: 8px; font-weight: 600">Prijs in euro <input type="number" min="0" value={v.prijs} onChange={v.prijsW} style="width: 90px; min-height: 44px; padding: 0 10px; border: 2px solid #6f929d; border-radius: 10px" /></label><button type="button" class="rand" onClick={v.verkocht}>{v.verkochtL}</button></>}</div></>)}
</section>
</>;

export const BestV = ($) => <>
<div><h1 style="font-size: 50px">Bestuur</h1><p style="margin-top: 6px">Wie met een van deze mailadressen inlogt, krijgt de bestuursversie op de gsm.</p></div>
<div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
<section style="flex: 3 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Mailadressen</h2>
<label for="mail" style="font-weight: 600">Mailadres van een bestuurslid</label>
<div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: -6px"><input id="mail" type="email" value={$.mail} onInput={$.mailW} placeholder="naam@voorbeeld.be" style="flex: 1 1 240px; min-height: 48px; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px" /><button type="button" onClick={$.mailBij} style="min-height: 48px; padding: 0 22px; border: 0; border-radius: 12px; background: var(--k); color: #ffffff; font-weight: 700">Voeg toe</button></div>
<p role="status">{$.mailMeld}</p>
<p>{$.hoofd ? 'Vink "Beheer" aan om een bestuurslid ook dit beheer te geven. Die persoon kan dan alles aanpassen en ziet de mailadressen van alle leden. Enkel jij kunt beheer geven of afnemen.' : 'Enkel de hoofdbeheerder kan beheer geven of afnemen.'}</p>
{$.oudeRegels && <div class="melding"><p><strong>Nog één stap:</strong> dit werkt pas als de nieuwe regels in Firebase staan.</p><button type="button" class="rand" onClick={$.kijkOpnieuw} style="margin-top: 8px">Kijk opnieuw</button></div>}
{$.mails.map((m) => <><div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; min-height: 64px; border-bottom: 1px solid #d8e3e6"><div style="min-width: 0; flex: 1 1 200px"><strong style="font-size: 18px; overflow-wrap: anywhere">{m.mail}</strong><p style="color: #5b4a40">{m.info}</p></div>{m.vinkje ? <label style="display: flex; align-items: center; gap: 8px; min-height: 44px; font-weight: 600"><input type="checkbox" checked={m.beheer} disabled={m.vast} onChange={m.kies} aria-label={`Beheer voor ${m.mail}`} style="width: 24px; height: 24px; accent-color: #1e7090" />Beheer</label> : m.beheer && <strong>Beheerder</strong>}{m.magWeg && <button type="button" onClick={m.weg} aria-label={m.wegL} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 10px; background: #ffffff; font-weight: 600">Verwijder</button>}</div></>)}
</section>
<section style="flex: 2 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 4px">
<h2 style="font-size: 28px; margin-bottom: 6px">Wat kan het bestuur?</h2>
{$.rechten.map((b) => <><button type="button" role="switch" onClick={b.kies} aria-checked={b.aan} style="min-height: 52px; border: 0; border-bottom: 1px solid #d8e3e6; background: none; display: flex; justify-content: space-between; align-items: center; padding: 0; text-align: left"><strong>{b.naam}</strong><span aria-hidden="true" style={`width: 52px; height: 30px; border-radius: 15px; box-sizing: border-box; padding: 3px; display: flex; justify-content: ${b.kant}; background: ${b.bg}`}><span style="width: 24px; height: 24px; border-radius: 12px; background: #ffffff"></span></span></button></>)}
<h2 style="font-size: 28px; margin: 26px 0 0">Volgorde op de gsm</h2>
<p>Zo staan de onderdelen onder elkaar bij Bestuur. Verplaats ze met de pijlen.</p>
{$.volgorde.map((o) => <div key={o.id} style="min-height: 56px; border-bottom: 1px solid #d8e3e6; display: flex; align-items: center; gap: 12px"><img src={o.icon} alt="" style="width: 28px; height: 28px; object-fit: contain" /><div style="flex: 1; min-width: 0"><strong>{o.naam}</strong>{o.uit && <p style="color: #5b4a40">Staat uit voor het bestuur</p>}</div><button type="button" class="rand" onClick={o.op} disabled={o.eerste} aria-label={o.naam + ' hoger'} style="width: 46px; padding: 0">↑</button><button type="button" class="rand" onClick={o.neer} disabled={o.laatste} aria-label={o.naam + ' lager'} style="width: 46px; padding: 0">↓</button></div>)}
{$.volgordeReset && <button type="button" class="link" onClick={$.volgordeReset}>Zet de standaardvolgorde terug</button>}
</section>
</div>
</>;

export const LedenV = ($) => <>
<div><h1 style="font-size: 50px">Leden</h1><p style="margin-top: 6px">Leden maken zelf een account. Met de knop Lid of Bestuur zet je iemand in of uit het bestuur. Wie beheerder is, regel je bij Bestuur. Een geblokkeerd lid kan niets meer zien of doen in de app.</p></div>
<section style="display: flex; flex-direction: column">
{$.leden.map((l) => <><div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; min-height: 76px; border-bottom: 1px solid #d8e3e6"><span class="hex" aria-hidden="true" style="width: 69px; height: 60px; flex: none; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={l} /></span><div style="flex: 1"><strong style="font-size: 18px">{l.naam}</strong><p style="color: #5b4a40">{l.info}</p></div><span style="display: flex; flex-wrap: wrap; gap: 8px">{l.fotoWeg && <button type="button" class="rand" onClick={l.fotoWeg}>{l.fotoWegL}</button>}{l.blok && <button type="button" class="rand" onClick={l.blok}>{l.blokL}</button>}<button type="button" onClick={l.kies} disabled={l.vast} aria-pressed={l.aan} style={`min-height: 44px; min-width: 130px; border: 2px solid var(--k); border-radius: 10px; background: ${l.bg}; color: ${l.fg}; font-weight: 600`}>{l.label}</button></span></div></>)}
</section>
</>;

export const AppV = ($) => <>
<div><h1 style="font-size: 50px">App aanpassen</h1><p style="margin-top: 6px">Wijzig teksten en kies wat leden zien, zonder code.</p></div>
<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">
<section style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<label for="welkom" style="font-weight: 600">Titel op de startpagina</label><input id="welkom" value={$.welkom} onInput={$.welkomW} style="min-height: 48px; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; margin-top: -6px" />
<label for="form" style="font-weight: 600">Inschrijflink voor de spellenmarathon</label><input id="form" type="url" value={$.form} onInput={$.formW} placeholder="https://" style="min-height: 48px; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; margin-top: -6px" />
<p style="color: #5b4a40">Leden zien deze link enkel bij de marathon, als knop "Schrijf je in".</p>
<button type="button" class="vol" onClick={$.bewaarTekst}>Bewaar teksten</button>
<p role="status">{$.tekstMeld}</p>
<h2 style="font-size: 28px; margin-top: 10px">Waar spelen jullie?</h2>
<p>Leden krijgen hiermee een knop "Route naar ..." bij elke spelavond. Een activiteit met een eigen plaats gebruikt die plaats.</p>
<label class="lab">Naam van de plek<input class="veld" maxlength="60" value={$.pn} onInput={$.pnW} /></label>
<label class="lab">Adres<input class="veld" maxlength="120" value={$.pa} onInput={$.paW} placeholder="Straat en nummer, postcode en gemeente" /></label>
<div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center"><button type="button" class="vol" onClick={$.plekOk}>Bewaar plek</button>{$.plekRoute && <a href={$.plekRoute.route} target="_blank" rel="noopener" style="color: #1e7090; font-weight: 700">Test de route</a>}</div>
<p role="status">{$.plekMeld}</p>
<h2 style="font-size: 28px; margin-top: 8px">Zeshoeken op de startpagina</h2>
<p>Vink aan wat leden zien. Wat je uitvinkt, wordt een willekeurig spel. Datum en uur volgen de agenda. <button type="button" onClick={$.naarAgenda} style="border: 0; background: none; padding: 0; text-decoration: underline; color: #1e7090; font-weight: 600">Wijzig ze in de agenda</button></p>
{$.zes.map((z) => <label style="display: flex; align-items: center; gap: 12px; min-height: 44px; font-weight: 600"><input type="checkbox" checked={z.aan} onChange={z.kies} style="width: 24px; height: 24px; accent-color: #1e7090" />{z.naam}</label>)}
{$.zesTekst && <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">{$.zesVelden.map((v) => <label class="lab">{v.n[0].toUpperCase() + v.n.slice(1)}<input class="veld" maxlength="12" value={v.waarde} onInput={v.wijzig} aria-label={`Eigen tekst: ${v.n}`} /></label>)}</div>}
<button type="button" class="vol" onClick={$.zesBewaar}>Bewaar zeshoeken</button>
<p role="status">{$.zesMeld}</p>
<h2 style="font-size: 28px; margin-top: 8px">Onderdelen</h2>
{$.blokken.map((b) => <><button type="button" role="switch" onClick={b.kies} aria-checked={b.aan} style="min-height: 52px; border: 0; border-bottom: 1px solid #d8e3e6; background: none; display: flex; justify-content: space-between; align-items: center; padding: 0; text-align: left"><strong>{b.naam}</strong><span aria-hidden="true" style={`width: 52px; height: 30px; border-radius: 15px; box-sizing: border-box; padding: 3px; display: flex; justify-content: ${b.kant}; background: ${b.bg}`}><span style="width: 24px; height: 24px; border-radius: 12px; background: #ffffff"></span></span></button></>)}
</section>
<section style="flex: 1 1 280px; min-width: 0; max-width: 380px; display: flex; flex-direction: column; gap: 10px">
<h2 style="font-size: 28px">Zo ziet een lid het</h2>
<div aria-label="Voorbeeld van de zeshoeken" style="position: relative; width: 250px; height: 250px; overflow: hidden; border-radius: 14px; background: #cbb7a3"><div style="position: absolute; left: -70px; top: -58px"><ZesMidden m={$.midden} beelden={$.middenBeeld} /></div></div>
<div style="border: 8px solid #2e1c12; border-radius: 32px; overflow: hidden; min-height: 460px"><div style="background: var(--k); color: #ffffff; padding: 22px 18px"><p>De Ronde Tafel</p><p style="font-size: 34px; line-height: 1.05; font-family: 'Londrina Solid', Impact, sans-serif; text-transform: uppercase; overflow-wrap: anywhere">{$.welkom}</p></div><div style="padding: 16px; display: flex; flex-direction: column; gap: 10px">{$.zichtbaar.map((z) => <><div style="padding: 13px 14px; border-radius: 12px; background: #e2eff3; font-weight: 600">{z}</div></>)}</div></div>
</section>
</div>
</>;

const ZesTeken = ({ aan, groot }) => <svg aria-hidden="true" viewBox="0 0 34 30" width={groot ? 38 : 22} height={groot ? 34 : 20} style="vertical-align: middle"><path d="M9 2h16l7 13-7 13H9L2 15z" fill={aan ? '#1e7090' : '#ffffff'} stroke="#1e7090" stroke-width="2.5" stroke-linejoin="round" />{aan && <path d="M11 15.5l4.5 4.5 8-9" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />}</svg>;
export const SpellenV = ($) => <>
<div><h1 style="font-size: 50px">Spellen</h1><p style="margin-top: 6px">Dit is de lijst die leden zien: {$.totaal} spellen.</p></div>
{$.snit && <section aria-label="Beeld in de zeshoek" style="border: 2px solid #1e7090; border-radius: 16px; padding: 20px; display: flex; flex-wrap: wrap; gap: 32px; align-items: center">
<Uitsnede src={$.snit.beeld} snit={$.snit.snit} wijzig={$.snit.wijzig} naam={$.snit.naam} />
<div style="flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<div><h2 style="font-size: 32px">{$.snit.naam}</h2><p style="color: #5b4a40">Spel met afbeelding {$.snit.plaats}</p></div>
<p>Dit is de zeshoek op de startpagina. Versleep het beeld tot de mooiste tekening erin staat. Zoom met de schuifbalk of het muiswiel.</p>
<div style="display: flex; align-items: center; gap: 12px"><span class="hex" aria-hidden="true" style="width: 136px; height: 118px; flex: none"><SpelImg src={$.snit.beeld} snit={$.snit.snit} /></span><span class="hex" aria-hidden="true" style="width: 64px; height: 56px; flex: none"><SpelImg src={$.snit.beeld} snit={$.snit.snit} /></span><span style="color: #5b4a40">Zo groot zien leden het.</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><button type="button" class="vol" onClick={$.snit.bewaar} disabled={!$.snit.gewijzigd}>Gebruik deze zeshoek</button>{$.snit.gewijzigd && <button type="button" class="vol" onClick={$.snit.bewaarVerder}>Gebruik en ga naar {$.snit.volgend}</button>}{$.snit.weg && <button type="button" class="rand" onClick={$.snit.weg}>Geen zeshoek van dit spel</button>}<button type="button" class="rand" onClick={$.snit.verder}>{$.snit.gewijzigd ? 'Sla over' : 'Ga naar ' + $.snit.volgend}</button>{$.snit.midden && <button type="button" class="rand" onClick={$.snit.midden}>Begin opnieuw</button>}<button type="button" class="rand" onClick={$.snit.sluit}>Sluit</button></div>
<p role="status">{$.snit.meld}</p>
</div>
</section>}
<div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start">
<section style="flex: 3 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Onze lijst</h2>
<p>Kies met "In de kijker" tot drie spellen voor de startpagina. Nu gekozen: {$.kijkerNamen}.</p>
<p>Klik op het zeshoekje <ZesTeken aan /> bij een spel om het op de startpagina te tonen. Je kiest dan meteen welk stuk van de afbeelding erin komt. Nog eens klikken haalt het weg. Nu doen {$.zesAantal} spellen mee.{$.zesAantal < 12 && <strong> Kies er minstens 12, anders staan er dubbele zeshoeken.</strong>}</p>
<label for="zoeks" style="font-weight: 600">Zoek een spel</label><input id="zoeks" type="search" class="veld" value={$.zoek} onInput={$.zoekWijzig} style="margin-top: -6px" />
<label style="display: flex; align-items: center; gap: 12px; min-height: 44px"><input type="checkbox" checked={$.enkelBeeld} onChange={$.enkelBeeldW} style="width: 24px; height: 24px; accent-color: #1e7090" />Toon enkel spellen met een afbeelding</label>
{$.lijst.map((g) => <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-height: 64px; border-bottom: 1px solid #d8e3e6">{g.beeld && <SpelVak g={g} b={64} px={30} />}<div style="flex: 1 1 200px"><strong style="font-size: 17px">{g.naam}</strong><p style="color: #5b4a40">{g.info}</p></div>{g.beeld && <button type="button" onClick={g.zesKlik} aria-pressed={g.zes} aria-label={`Zeshoek van ${g.naam} op de startpagina`} title={g.zes ? 'Staat in de zeshoeken. Klik om weg te halen.' : 'Klik om een zeshoek te kiezen.'} style="width: 48px; height: 44px; padding: 0; border: 0; background: none; display: grid; place-items: center"><ZesTeken aan={g.zes} groot /></button>}{g.zes && <button type="button" class="rand" onClick={g.pas} aria-label={`Beeld van ${g.naam} aanpassen`}>Pas aan</button>}<button type="button" class={g.kijk ? 'vol' : 'rand'} aria-pressed={g.kijk} onClick={g.kijker}>In de kijker</button><button type="button" class="rand" onClick={g.weg}>{g.wegL}</button></div>)}
{$.meer > 0 && <button type="button" class="rand" onClick={$.toonAlle}>Toon ook de andere {$.meer}</button>}
</section>
<section style="flex: 2 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Bijwerken vanuit BoardGameGeek</h2>
<p>Exporteer jullie collectie op BoardGameGeek en kies hier het bestand (collection.csv). Aankoopprijzen en notities worden niet overgenomen.</p>
<p>Nieuwe spellen komen erbij. Wat jullie in de app aanpasten of verwijderden, blijft zo.</p>
<label class="rand fotoknop">Kies het bestand<input type="file" accept=".csv,text/csv" onChange={$.kiesCsv} /></label>
{$.csv && <div class="melding"><p>{$.csv.tekst}</p>{$.csv.nieuw && <p>Nieuw: {$.csv.nieuw}</p>}<div style="display: flex; gap: 8px; margin-top: 8px"><button type="button" class="vol" onClick={$.csvJa}>Neem over</button><button type="button" class="rand" onClick={$.csvNee}>Annuleer</button></div></div>}
<p role="status">{$.csvMeld}</p>
<h2 style="font-size: 28px">Verschillen</h2>
<Verschil v={$.verschil} />
<h2 style="font-size: 28px">Zelf een spel toevoegen</h2>
<label for="gn" style="font-weight: 600">Naam</label><input id="gn" class="veld" maxlength="100" value={$.gn} onInput={$.gnW} style="margin-top: -6px" />
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px"><label>Spelers vanaf<input type="number" min="1" class="veld" value={$.gmin} onInput={$.gminW} /></label><label>Spelers tot<input type="number" min="1" class="veld" value={$.gmax} onInput={$.gmaxW} /></label><label>Minuten<input type="number" min="1" class="veld" value={$.gtijd} onInput={$.gtijdW} /></label></div>
<button type="button" class="vol" onClick={$.spelBij}>Voeg toe</button>
</section>
</div>
</>;
