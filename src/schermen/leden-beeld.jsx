import { beeld } from '../beeld.js';
import { Gezicht } from '../delen.jsx';

export const StartV = ($) => <>
<section style="padding: 0 0 22px; display: flex; flex-direction: column; gap: 14px">
<div style="padding: 0 20px; display: flex; flex-direction: column"><h1 style="font-size: 40px; color: #2e1c12">{$.titel}</h1><p style="font-family: Caveat, cursive; font-weight: 700; font-size: 24px; line-height: 1.1; color: #2e1c12">{$.ondertitel}</p></div>
<div style="height: 366px; overflow: hidden"><div style="position: relative; width: 390px; height: 366px; left: 50%; margin-left: -195px">
{$.zeshoeken.map((z) => <div class="hex" style={`position: absolute; left: ${z.x}px; top: ${z.y}px; width: 136px; height: 118px`}><img src={z.src} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /></div>)}
<div class="hex tekst" style="left: 73px; top: 124px; background: #c0305a"><span style="font-size: 56px; color: #ffffff">{$.dag}</span><span style={`font-size: ${$.maand.length > 8 ? 21 : 25}px; color: #ffffff`}>{$.maand}</span></div>
{$.uurGroot && <div class="hex tekst" style="left: 181px; top: 62px; background: #ffffff"><span style="font-size: 19px; color: #2e1c12">Vanaf</span><span style="font-size: 42px; color: #1e7090">{$.uurGroot}</span><span style="font-size: 19px; color: #2e1c12">uur</span></div>}
{$.inkom && <div class="hex tekst" style="left: 181px; top: 186px; background: #ffffff"><span style="font-size: 19px; color: #2e1c12">Inkom</span><span style={`font-size: ${$.inkom.length > 5 ? 26 : 42}px; color: #1e7090`}>{$.inkom}</span></div>}
</div></div>
{$.kanKomen && <button type="button" onClick={$.komToggle} aria-pressed={$.kom} style="margin: 0 20px; min-height: 52px; border: 0; border-radius: 12px; background: #1e7090; color: #ffffff; font-weight: 800; font-size: 18px">{$.komLabel}</button>}
</section>
{$.heeftKomst && <section style="background: #ffffff; padding: 22px 20px 4px; display: flex; flex-direction: column; gap: 12px">
{$.wensVraag && <><h2 style="font-size: 26px">Heb je dan interesse in een specifiek spel uit ons aanbod?</h2>
<div style="display: flex; gap: 10px"><button type="button" onClick={$.wensJa} style="flex: 1; min-height: 48px; border: 2px solid var(--k); border-radius: 12px; font-weight: 700; font-size: 17px; background: var(--k); color: #ffffff">Ja</button><button type="button" onClick={$.wensNee} style="flex: 1; min-height: 48px; border: 2px solid var(--k); border-radius: 12px; font-weight: 700; font-size: 17px; background: #ffffff">Neen</button></div></>}
{$.wensKies && <><h2 style="font-size: 28px">Welk spel?</h2>
<p>Duid één spel aan. Je vrienden en het bestuur zien je keuze.</p>
<label for="wens" style="font-weight: 600">Zoek een spel</label><input id="wens" type="search" value={$.wz} onInput={$.wzW} style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff; font-size: 16px; margin-top: -6px" />
<div style="display: flex; flex-wrap: wrap; gap: 8px">{$.wensLijst.map((w) => <><button type="button" onClick={w.kies} style="min-height: 44px; padding: 0 16px; border: 2px solid var(--k); border-radius: 22px; background: #ffffff; font-weight: 600">{w.naam}</button></>)}</div>
{$.wensLeeg && <><p>Geen spel gevonden in onze lijst.</p></>}</>}
{$.wensHeeft && <><div style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 14px; background: #e2eff3"><div style="flex: 1; min-width: 0"><p>{$.wensKop}</p><strong style="font-size: 20px">{$.wensTekst}</strong></div><button type="button" onClick={$.wensWis} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Wijzig</button></div></>}
{$.vHeeft && <><h2 style="font-size: 28px">Je vrienden komen ook</h2></>}
{$.vKomen.map((v) => <><div style="display: flex; align-items: center; gap: 12px; min-height: 52px"><span class="hex" aria-hidden="true" style="width: 55px; height: 48px; flex: none; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={v} /></span><div style="flex: 1; min-width: 0"><strong style="font-size: 17px">{v.naam}</strong><p style="color: #5b4a40">{v.info}</p></div>{v.kan && <><button type="button" onClick={v.mee} aria-label={v.meeL} style="min-height: 44px; padding: 0 14px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Ik ook</button></>}</div></>)}
</section>}
{$.kijker.length > 0 && <section style="background: #ffffff; padding: 22px 20px; display: flex; flex-direction: column; gap: 12px">
<h2 style="font-size: 28px">Spellen in de kijker</h2>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">
{$.kijker.map((g) => <>
<button type="button" onClick={g.open} style="border: 0; padding: 0; background: none; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px"><span class="hex" aria-hidden="true" style={`width: 108px; height: 94px; display: grid; place-items: center; font-size: 52px; font-family: 'Londrina Solid', Impact, sans-serif; color: #ffffff; background: ${g.kleur}`}>{g.beeld && <><img src={g.beeld} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /></>}{g.letter}</span><span style="font-weight: 600">{g.naam}</span></button>
</>)}
</div>
</section>}
{$.marathon && <section style="margin: 20px; padding: 20px; border-radius: 16px; background: #c0305a; color: #ffffff; display: flex; flex-direction: column; gap: 10px">
<h2 style="font-size: 34px; color: #ffffff">{$.marathon.titel}</h2>
<p>{$.marathon.info}</p>
{$.formulier ? <a href={$.formulier} target="_blank" rel="noopener" style="min-height: 48px; border-radius: 12px; background: #ffffff; color: #b02a51; font-weight: 800; display: grid; place-items: center; text-decoration: none">Schrijf je in</a> : <p style="font-weight: 700">Inschrijven kan binnenkort.</p>}
</section>}
</>;

export const AgendaV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
<h1 style="font-size: 40px">Agenda</h1>
{$.agenda.map((a) => <>
<article style="display: flex; gap: 14px; align-items: center; padding-bottom: 14px; border-bottom: 1px solid #d8e3e6">
<div class="hex" style={`width: 85px; height: 74px; flex: none; font-family: 'Londrina Solid', Impact, sans-serif; background: ${a.bg}; color: ${a.fg}; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1`}><span style="font-size: 32px; line-height: 0.95">{a.dag}</span><span style="text-transform: uppercase">{a.maand}</span></div>
<div><h2 style="font-size: 23px">{a.titel}</h2><p style="color: #5b4a40">{a.info}</p>{a.tekst && <p>{a.tekst}</p>}</div>
</article>{a.affiche && <img src={a.affiche} alt={`Affiche van ${a.titel}`} style="width: 100%; border-radius: 12px; display: block" />}
</>)}
{!$.agenda.length && <p>Er staan nog geen activiteiten in de agenda.</p>}
{$.flyer && <><h2 style="font-size: 27px; margin-top: 6px">Onze flyer</h2>
<a href={$.flyer} download="flyer.jpg"><img src={$.flyer} alt="Flyer van de club" style="width: 100%; height: auto; border-radius: 12px; display: block" /></a></>}
</section>
</>;

export const SpellenV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
<h1 style="font-size: 40px">Spellen</h1>
<div style="display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 4px; padding: 4px; border-radius: 14px; background: #e2eff3">
<button type="button" onClick={$.toonLijst} aria-pressed={$.lijstAan} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.lijstBg}; padding: 0`}>Onze lijst</button>
{$.topMag && <button type="button" onClick={$.toonTop} aria-pressed={$.topAan} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.topBg}; padding: 0`}>Top 5</button>}
{$.tweedeMag && <button type="button" onClick={$.toonTweede} aria-pressed={$.tweedeAan} style={`min-height: 44px; border: 0; border-radius: 10px; font-weight: 600; background: ${$.tweedeBg}`}>2dehands</button>}
</div>
{$.lijstAan && <>
<label for="zoek" style="font-weight: 600">Zoek in onze {$.aantalSpellen} spellen</label>
<input id="zoek" type="search" value={$.zoek} onInput={$.zoekWijzig} placeholder="Bijvoorbeeld Azul" style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff; font-size: 16px; margin-top: -8px" />
<div style="display: flex; flex-wrap: wrap; gap: 8px">
{$.filters.map((f) => <><button type="button" onClick={f.kies} aria-pressed={f.aan} style={`min-height: 44px; padding: 0 14px; border-radius: 22px; border: 2px solid var(--k); background: ${f.bg}; color: ${f.fg}; font-weight: 500`}>{f.label}</button></>)}
</div>
{$.lijst.map((g) => <>
<button type="button" onClick={g.open} style="display: flex; gap: 14px; align-items: center; text-align: left; border: 0; background: none; padding: 0; min-height: 60px"><span class="hex" aria-hidden="true" style={`width: 64px; height: 56px; flex: none; display: grid; place-items: center; font-size: 30px; font-family: 'Londrina Solid', Impact, sans-serif; color: #ffffff; background: ${g.kleur}`}>{g.beeld && <><img src={g.beeld} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /></>}{g.letter}</span><span style="display: flex; flex-direction: column"><strong style="font-size: 17px">{g.naam}</strong><span style="color: #5b4a40">{g.info}</span></span></button>
</>)}
{$.leeg && <><div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 8px 0"><img src={beeld("tafereel-zoeken")} alt="" style="width: 230px; height: auto; display: block" /><p>Geen spel gevonden. Probeer een andere naam of filter.</p></div></>}
</>}
{$.topAan && <>
<p>De favoriete clubspellen van het bestuur.</p>{!$.toppers.length && <p>Het bestuur koos nog geen favorieten.</p>}
{$.toppers.map((t) => <>
<article style="padding: 16px; border-radius: 16px; background: #e2eff3; display: flex; flex-direction: column; gap: 6px">
<div style="display: flex; align-items: center; gap: 12px"><span class="hex" aria-hidden="true" style="width: 64px; height: 56px; flex: none; display: grid; place-items: center; background: #ffffff"><Gezicht wie={t} /></span><h2 style="font-size: 27px">{t.naam}</h2></div>
{t.spellen.map((g) => <><button type="button" onClick={g.open} style="min-height: 44px; border: 0; background: none; padding: 0; display: flex; align-items: center; gap: 12px; text-align: left"><span style="width: 26px; font-family: 'Londrina Solid', Impact, sans-serif; font-size: 26px; color: #c0305a">{g.nr}</span><strong>{g.naam}</strong></button></>)}
</article>
</>)}
</>}
{$.tweedeAan && <>
<p>De club verkoopt deze spellen. Je reserveert hier en betaalt op de spelavond.</p>{!$.tweede.length && <p>Er zijn nu geen spellen te koop.</p>}
{$.tweede.map((t) => <>
<div style="display: flex; gap: 12px; align-items: center; padding-bottom: 14px; border-bottom: 1px solid #d8e3e6"><div style="flex: 1"><strong style="font-size: 17px">{t.naam}</strong><p style="font-size: 22px; font-weight: 700">{t.prijs}</p></div><button type="button" onClick={t.kies} style={`min-height: 44px; padding: 0 16px; border-radius: 12px; border: 2px solid var(--k); background: ${t.bg}; color: ${t.fg}; font-weight: 600`} disabled={t.dicht}>{t.label}</button></div>
</>)}
</>}
</section>
</>;

export const LogV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
<h1 style="font-size: 40px">Spel loggen</h1>
{$.bewaard && <p role="status" class="melding">{$.bewaard}</p>}
<label for="logspel" style="font-weight: 600">Welk spel speelde je?</label>
<select id="logspel" value={$.logSpel} onChange={$.logSpelWijzig} style="min-height: 48px; padding: 0 12px; border: 2px solid #6f929d; border-radius: 12px; background: #ffffff; font-size: 16px; margin-top: -8px">{$.namen.map((n) => <><option value={n.id}>{n.naam}</option></>)}</select>
<p style="font-weight: 600">Met wie?</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: -8px">{$.spelers.map((s) => <><button type="button" onClick={s.kies} aria-pressed={s.aan} style={`min-height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid var(--k); background: ${s.bg}; color: ${s.fg}; font-weight: 500`}>{s.naam}</button></>)}</div>
{!$.spelers.length && <p>Voeg eerst vrienden toe bij Vrienden. Iemand zonder app zet je hieronder bij.</p>}
<label for="gast" style="font-weight: 600">Iemand zonder app erbij?</label>
<div style="display: flex; gap: 8px; margin-top: -8px"><input id="gast" type="text" maxlength="30" value={$.gast} onInput={$.gastW} placeholder="Naam" class="veld" /><button type="button" class="rand" onClick={$.gastBij}>Voeg toe</button></div>
{$.gasten.length > 0 && <div style="display: flex; flex-wrap: wrap; gap: 8px">{$.gasten.map((g) => <button type="button" class="rand" onClick={g.weg} aria-label={`${g.naam} weghalen`}>{g.naam} ×</button>)}</div>}
<p style="font-weight: 600">Wie heeft gewonnen?</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: -8px">{$.winnaars.map((s) => <><button type="button" onClick={s.kies} aria-pressed={s.aan} style={`min-height: 44px; padding: 0 16px; border-radius: 22px; border: 2px solid #c0305a; background: ${s.bg}; color: ${s.fg}; font-weight: 600`}>{s.naam}</button></>)}</div>
<p style="font-weight: 600">Hoe goed vond je het, op 10?</p>
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: -8px">{$.scores.map((s) => <><button type="button" onClick={s.kies} aria-pressed={s.aan} style={`min-height: 46px; border: 0; border-radius: 10px; background: ${s.bg}; color: ${s.fg}; font-weight: 700; font-size: 18px`}>{s.n}</button></>)}</div>
<button type="button" onClick={$.bewaar} style="min-height: 52px; border: 0; border-radius: 12px; background: var(--k); color: #ffffff; font-weight: 700; font-size: 17px">Bewaar partij</button>
<h2 style="font-size: 27px; margin-top: 6px">Jouw partijen</h2>
{$.logs.map((l) => <><div style="display: flex; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid #d8e3e6"><div><strong>{l.spel}</strong><p style="color: #5b4a40">{l.info}</p><p>{l.winst}</p></div><strong style="font-size: 22px">{l.score}</strong></div>{l.wis && <button type="button" class="link" onClick={l.wis}>{l.wisL}</button>}</>)}
{!$.logs.length && <p>Je logde nog geen partijen.</p>}
</section>
</>;

export const VriendenV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 14px">
{$.vragen.length > 0 && <><h2 style="font-size: 27px">Vriendschapsverzoeken</h2>{$.vragen.map((v) => <div style="display: flex; align-items: center; gap: 10px"><span class="hex" aria-hidden="true" style="width: 55px; height: 48px; flex: none; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={v} /></span><strong style="flex: 1; font-size: 17px">{v.naam}</strong><button type="button" class="vol" onClick={v.ja}>Aanvaard</button><button type="button" class="rand" onClick={v.nee}>Weiger</button></div>)}</>}
{$.bordMag && <><h1 style="font-size: 40px">Leaderboard</h1>
<p>Overwinningen in jullie partijen in {$.jaar}. Tik op een vriend voor jullie onderlinge stand.</p></>}
{$.bord.map((b) => <><button type="button" onClick={b.open} style="display: grid; grid-template-columns: 38px 46px 58px minmax(0, 1fr) 24px; gap: 8px; align-items: center; min-height: 52px; border: 0; background: none; padding: 0; text-align: left"><span style="display: grid; place-items: center; font-family: 'Londrina Solid', Impact, sans-serif; font-size: 24px">{b.medaille && <><img src={b.medaille} alt="" style="width: 38px; height: 42px; object-fit: contain; display: block" /></>}{b.plaats}</span><span class="hex" aria-hidden="true" style="width: 46px; height: 40px; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={b} /></span><span style="font-weight: 700">{b.naam}</span><div style="height: 30px; border-radius: 8px; background: #e2eff3"><div style={`height: 30px; border-radius: 8px; width: ${b.pct}; background: ${b.bg}`}></div></div><strong style="text-align: right">{b.n}</strong></button></>)}
<h2 style="font-size: 27px; margin-top: 8px">Vrienden zoeken</h2>
<label for="vriend" style="font-weight: 600">Naam van een clublid</label>
<input id="vriend" type="search" value={$.vz} onInput={$.vzWijzig} style="min-height: 48px; box-sizing: border-box; width: 100%; padding: 0 14px; border: 2px solid #6f929d; border-radius: 12px; font-size: 16px; margin-top: -8px" />
{$.zoekHint && <p>{$.zoekHint}</p>}
{$.zoekLeden.map((v) => <><div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span style="flex: 1; display: flex; align-items: center; gap: 12px"><span class="hex" aria-hidden="true" style="width: 55px; height: 48px; display: grid; place-items: center; background: #e2eff3"><Gezicht wie={v} /></span><strong style="font-size: 17px">{v.naam}</strong></span><button type="button" onClick={v.kies} style={`min-height: 44px; padding: 0 16px; border-radius: 12px; border: 2px solid var(--k); background: ${v.bg}; color: ${v.fg}; font-weight: 600`}>{v.label}</button></div></>)}
{$.geenLid && <><div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 8px 0"><img src={beeld("tafereel-zwaaien")} alt="" style="width: 230px; height: auto; display: block" /><p>Niemand gevonden met die naam. Is je vriend al lid van de app?</p></div></>}
</section>
</>;

export const BerichtenV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 16px">
<h1 style="font-size: 40px">Berichten</h1>
{$.berichten.map((b) => <article style="padding: 18px; border-radius: 16px; background: #e2eff3"><h2 style="font-size: 24px">{b.titel}</h2><p style="white-space: pre-wrap; overflow-wrap: anywhere">{b.tekst}</p><p style="color: #5b4a40; margin-top: 8px">{b.van}</p></article>)}
<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 8px 0"><img src={beeld("tafereel-slapen")} alt="" style="width: 200px; height: auto; display: block" /><p>{$.berichten.length ? 'Meer berichten zijn er niet.' : 'Er zijn nog geen berichten.'}</p></div>
</section>
</>;

export const DetailV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.terug} style="align-self: flex-start; min-height: 44px; padding: 0 16px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar de lijst</button>
<div class="hex" aria-hidden="true" style={`width: 240px; height: 208px; align-self: center; display: grid; place-items: center; font-size: 130px; font-family: 'Londrina Solid', Impact, sans-serif; color: #ffffff; background: ${$.d.kleur}`}>{$.d.beeld && <><img src={$.d.beeld} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /></>}{$.d.letter}</div>
<h1 style="font-size: 34px; line-height: 1.05">{$.d.naam}</h1>
<p style="font-size: 18px">{$.d.info}</p>
{$.d.uitbr && <><p>{$.d.uitbr}</p></>}
{$.d.fav && <><p style="padding: 10px 14px; border-radius: 12px; background: #e2eff3; font-weight: 700">{$.d.fav}</p></>}
<button type="button" onClick={$.logDit} style="min-height: 52px; border: 0; border-radius: 12px; background: var(--k); color: #ffffff; font-weight: 700; font-size: 17px">Log een partij</button>
<h2 style="font-size: 27px; margin-top: 6px">Lijkt op, uit onze lijst</h2>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px">{$.lijktOp.map((g) => <><button type="button" onClick={g.open} style="border: 0; padding: 0; background: none; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 6px"><span class="hex" aria-hidden="true" style={`width: 97px; height: 84px; display: grid; place-items: center; font-size: 42px; color: #ffffff; font-family: 'Londrina Solid', Impact, sans-serif; background: ${g.kleur}`}>{g.beeld && <><img src={g.beeld} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /></>}{g.letter}</span><strong>{g.naam}</strong></button></>)}</div>
</section>
</>;

export const VriendV = ($) => <>
<section style="padding: 16px 20px 24px; display: flex; flex-direction: column; gap: 14px">
<button type="button" onClick={$.naarBord} style="align-self: flex-start; min-height: 44px; padding: 0 16px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 600">Terug naar het leaderboard</button>
<h1 style="font-size: 40px">{$.v.titel}</h1>
<div style="display: flex; justify-content: center; gap: 8px">{$.v.stand.map((x) => <><div class="hex" style={`width: 112px; height: 97px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: ${x.bg}; color: #ffffff; font-family: 'Londrina Solid', Impact, sans-serif; line-height: 1`}><span style="font-size: 38px">{x.n}</span><span style="font-size: 16px; text-transform: uppercase">{x.label}</span></div></>)}</div>
<h2 style="font-size: 27px">Samen gespeeld</h2>
{$.v.logs.map((l) => <><div style="padding-bottom: 10px; border-bottom: 1px solid #d8e3e6"><strong>{l.spel}</strong><p style="color: #5b4a40">{l.info}</p><p>{l.winst}</p></div></>)}
{$.v.leeg && <><div style="display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 8px 0"><img src={beeld("tafereel-tafel")} alt="" style="width: 230px; height: auto; display: block" /><p>Jullie speelden nog niet samen. Tijd voor een eerste partij!</p></div></>}
</section>
</>;

export const ProfielV = ($) => <>
<section style="padding: 22px 20px; display: flex; flex-direction: column; gap: 16px">
<h1 style="font-size: 40px">Jouw profiel</h1>
{$.nietBevestigd && <div class="melding"><p>Je mailadres is nog niet bevestigd. Klik op de link in de mail die je kreeg. Kijk ook bij ongewenste mail.</p><div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px"><button type="button" class="rand" onClick={$.bevestigd}>Ik heb bevestigd</button><button type="button" class="rand" onClick={$.mailOpnieuw}>Stuur de mail opnieuw</button></div></div>}
<div class="hex" style="width: 240px; height: 208px; align-self: center; background: #e2eff3; display: grid; place-items: center">{$.heeftFoto && <><img src={$.foto} alt="Jouw foto" style="width: 240px; height: 208px; object-fit: cover; display: block" /></>}{$.geenFoto && <><img src={$.pion} alt="" style="width: 180px; height: 180px; object-fit: contain; display: block" /></>}</div>
<label for="mijnnaam" style="font-weight: 600">Jouw naam in de app</label>
<div style="display: flex; gap: 8px; margin-top: -10px"><input id="mijnnaam" type="text" maxlength="40" value={$.mijnNaam} onInput={$.mijnNaamW} class="veld" /><button type="button" class="rand" onClick={$.bewaarNaam}>Bewaar</button></div>
{$.profielMeld && <p role="status" class="melding">{$.profielMeld}</p>}
<h2 style="font-size: 27px">Kies je pion</h2>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">{$.pionnen.map((q) => <><button type="button" onClick={q.kies} aria-pressed={q.aan} aria-label={q.naam} style={`height: 84px; padding: 0; border: 3px solid ${q.rand}; border-radius: 14px; background: #e2eff3; display: grid; place-items: center`}><img src={q.src} alt="" style="width: 66px; height: 66px; object-fit: contain; display: block" /></button></>)}</div>
<h2 style="font-size: 27px">Of een eigen foto</h2>
<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px"><label class="fotoknop" style="position: relative; min-height: 52px; border-radius: 12px; display: grid; place-items: center; text-align: center; font-weight: 700; overflow: hidden; background: var(--k); color: #ffffff">Maak een foto<input type="file" accept="image/*" capture="user" onChange={$.kiesFoto} style="position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0" /></label><label class="fotoknop" style="position: relative; min-height: 52px; border-radius: 12px; display: grid; place-items: center; text-align: center; font-weight: 700; overflow: hidden; border: 2px solid var(--k); box-sizing: border-box; background: #ffffff">Kies een foto<input id="foto" type="file" accept="image/*" onChange={$.kiesFoto} style="position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; font-size: 0" /></label></div>
<p>Je foto is zichtbaar voor andere clubleden, bijvoorbeeld in het leaderboard. Je kunt ze altijd weer weghalen.</p>
{$.heeftFoto && <><button type="button" onClick={$.wisFoto} style="min-height: 48px; border: 2px solid var(--k); border-radius: 12px; background: #ffffff; font-weight: 700">Haal foto weg</button></>}
<h2 style="font-size: 27px; margin-top: 6px">Jouw medailles</h2>
{$.medailles.map((q) => <><div style="display: flex; align-items: center; gap: 14px"><img src={q.src} alt="" style={`width: 66px; height: 72px; flex: none; opacity: ${q.op}; object-fit: contain; display: block`} /><div><strong style="font-size: 18px">{q.naam}</strong><p style="color: #5b4a40">{q.info}</p></div></div></>)}
<h2 style="font-size: 27px; margin-top: 6px">Jouw account</h2>
{$.naarBeheer && <button type="button" class="vol" onClick={$.naarBeheer}>Open het beheer</button>}
{$.naarInstallatie && <button type="button" class="rand" onClick={$.naarInstallatie}>Zet de app op je gsm</button>}
<button type="button" class="rand" onClick={$.uitloggen}>Log uit</button>
<button type="button" class="link" onClick={$.accountWeg}>{$.accountWegL}</button>
<p style="font-size: 14px; color: #5b4a40">Andere leden zien je naam en je pion of foto. Wie met je meespeelde, ziet die partij. De beheerder ziet je mailadres en gelogde partijen.</p>
</section>
</>;
