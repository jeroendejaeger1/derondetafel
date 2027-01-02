// Beheer: computerversie waarin alles ingesteld wordt.
import { useEffect } from 'preact/hooks';
import * as X from './data.js';
import { U, set, veld, doe, zeker } from './ui.js';
import { beeld, verklein } from './beeld.js';
import { gezicht } from './delen.jsx';
import { gevraagd, prijsW, stuur, onderdelen } from './leden.jsx';
import { LIJST, VERKOOP, AGENDA } from './start.js';
import { verschil, inKijker } from './spelbeheer.jsx';
import * as H from './hulp.js';
import * as V from './schermen/beheer-beeld.jsx';

const k = 'var(--k)';
const knop = (v) => ({ aan: v, bg: v ? k : '#ffffff', fg: v ? '#ffffff' : '#2e1c12' });
const schakel = (v) => ({ aan: v, bg: v ? k : '#7d8a8e', kant: v ? 'flex-end' : 'flex-start' });
// De drie zeshoeken in het midden van de startpagina.
function zeshoeken(inst) {
  const z = { ...H.zesInst(inst), ...U.zes }, nr = (o) => set({ zesMeld: '', zes: { ...U.zes, ...o } }), plaatjes = X.aanbod().map((g) => X.zesBeeld(g.id)).filter(Boolean);
  return {
    zes: [['datum', 'Datum'], ['uur', 'Uur'], ['tekst', 'Eigen tekst']].map(([n, naam]) => ({ naam, aan: z[n], kies: () => nr({ [n]: !z[n] }) })), zesTekst: z.tekst,
    zesVelden: ['boven', 'midden', 'onder'].map((n) => ({ n, waarde: z[n], wijzig: (e) => nr({ [n]: e.target.value }) })),
    midden: H.zesToon(z, X.volgende()), middenBeeld: [0, 1, 2].map((i) => plaatjes[i] || beeld('hout')),
    zesBewaar: () => { if (z.tekst && !(z.boven + z.midden + z.onder).trim()) return set({ zesMeld: 'Vul een tekst in, of vink "Eigen tekst" uit.' }); doe(() => X.bewaarInst({ zes: { ...z, boven: z.boven.trim(), midden: z.midden.trim(), onder: z.onder.trim() } }), () => set({ zes: undefined, zesMeld: 'Bewaard. Leden zien het meteen.' })); },
    zesMeld: U.zesMeld
  };
}
// Uitsnede van het beeld van een spel. Leden zien ze pas na het bewaren.
function uitsnede(lijst) {
  const met = lijst.filter((g) => g.beeld), i = met.findIndex((g) => g.id === U.snitId), g = met[i], volgend = met[(i + 1) % met.length];
  const open = (id) => { set({ snitId: id, snit: undefined, snitMeld: '' }); if (id) scrollTo(0, 0); };
  if (!g) return { open };
  const nu = U.snit || X.snit(g.id), zelfde = (a, b) => ['x', 'y', 'z'].every((k) => a[k] === b[k]), gewijzigd = !X.zesGekozen(g.id) || !zelfde(nu, X.snit(g.id)), aan = !!X.zesBeeld(g.id);
  const bewaar = (na) => doe(() => (gewijzigd ? X.bewaarZes(g.id, zelfde(nu, X.GEEN_SNIT) ? null : nu) : Promise.resolve()), na);
  return { open, g: { naam: g.naam, beeld: g.beeld, snit: nu, wijzig: (snit) => set({ snit, snitMeld: '' }), gewijzigd, plaats: `${i + 1} van ${met.length}`, volgend: volgend.naam,
    bewaar: () => bewaar(() => set({ snit: undefined, snitMeld: 'Bewaard. Leden zien het meteen.' })), verder: () => open(volgend.id), bewaarVerder: () => bewaar(() => open(volgend.id)),
    midden: zelfde(nu, X.GEEN_SNIT) ? null : () => set({ snit: { ...X.GEEN_SNIT }, snitMeld: '' }), weg: aan ? () => doe(() => X.zetZes(g.id, false), () => set({ snit: undefined, snitMeld: 'Dit spel komt niet meer in de zeshoeken.' })) : null,
    sluit: () => open(''), meld: U.snitMeld } };
}
const RECHTEN = [['tafel', 'Noteren wat op tafel ligt'], ['komst', 'Zien wie komt'], ['berichten', 'Berichten sturen'], ['agenda', 'Activiteiten toevoegen'], ['tweedehands', '2dehands beheren'], ['spellen', 'Spelbeheer: lijst en kast bijhouden'], ['uitleg', 'Aanduiden wie welk spel kan uitleggen'], ['top5', 'Top 5 kiezen'], ['populariteit', 'Populariteit bekijken']];
const BLOKKEN = [['aankondiging', 'Knop "Ik kom"'], ['voorkeur', 'Voorkeur voor een spel'], ['kijker', 'Spellen in de kijker'], ['marathon', 'Spellenmarathon'], ['loggen', 'Partijen loggen'], ['top5', 'Top 5 van het bestuur'], ['tweedehands', '2dehands'], ['leaderboard', 'Leaderboard']];
const NAV = [['editie', 'Spelavond', 'dobbelsteen', V.EditieV], ['pop', 'Populariteit', 'trofee', V.PopV], ['spellen', 'Spellen', 'kaarten', V.SpellenV], ['agenda', 'Agenda en affiches', 'kalender', V.AgendaV], ['bericht', 'Berichten', 'tekstballon', V.BerichtV], ['tweede', '2dehands', 'prijskaart', V.TweedeV], ['best', 'Bestuur', 'schild', V.BestV], ['leden', 'Leden', 'pionnen', V.LedenV], ['app', 'App aanpassen', 'kist', V.AppV]];
const wissel = (lijst, x) => (lijst.includes(x) ? lijst.filter((y) => y !== x) : [...lijst, x]);
const lees = async (e) => { const f = e.target.files[0]; e.target.value = ''; return f; };

function gegevens() {
  const { D } = X, inst = D.inst, jaarNu = H.clubdag().slice(0, 4), jaar = U.bjaar || jaarNu;
  const jaren = [...new Set([jaarNu, ...Object.values(D.tafels).map((t) => t.datum.slice(0, 4))])].sort().reverse();
  const alles = X.aanbod(), pop = X.populariteit(jaar), P = (id) => pop[id] || { a: 0, k: 0 }, naam = (a, b) => a.naam.localeCompare(b.naam);
  const zk = (q) => alles.filter((g) => H.bevat(g.naam, q || ''));
  const avonden = D.agenda.filter((a) => a.soort !== 'activiteit'), nu = X.speelavond();
  // Toon verleden avonden en de eerstvolgende, nieuwste bovenaan.
  const keuze = avonden.filter((a) => a.datum <= (nu ? nu.datum : H.clubdag())).reverse();
  const av = keuze.find((a) => a.id === U.ed) || keuze.find((a) => a.datum <= H.clubdag() && Object.keys(X.opTafel(a.id)).length) || keuze[0];
  const op = av ? X.opTafel(av.id) : {}, n = (id) => (op[id] ? op[id].n : 0);
  const tl = {}; ((av && D.alleKomst[av.id]) || []).forEach((x) => { if (x.spel) (tl[x.spel] = tl[x.spel] || []).push(x.id); });
  const perAvond = U.maat !== 'keer', meest = U.meest !== false, M = (g) => (perAvond ? [P(g.id).a, P(g.id).k] : [P(g.id).k, P(g.id).a]);
  const max = Math.max(1, ...alles.map((g) => M(g)[0])), rang = (r) => (a, b) => r * (M(b)[0] - M(a)[0] || M(b)[1] - M(a)[1]) || naam(a, b), top = alles.slice().sort(rang(1))[0];
  const sc = {}; (D.allePartijen || []).forEach((p) => { (sc[p.spel] = sc[p.spel] || []).push(p.score); });
  const score = (id) => (sc[id] ? `, score ${(sc[id].reduce((a, b) => a + b, 0) / sc[id].length).toLocaleString('nl-BE', { maximumFractionDigits: 1 })} op 10` : '');
  const uidVan = (m) => Object.keys(D.mails).find((u) => D.mails[u] === m), kijker = X.kijker();
  const perLid = {}; (D.allePartijen || []).forEach((p) => p.spelers.forEach((u) => { perLid[u] = (perLid[u] || 0) + 1; }));
  const bewerk = D.agenda.find((a) => a.id === U.bewerkId);
  const gevonden = zk(U.zoek).sort((a, b) => (n(b.id) > 0) - (n(a.id) > 0) || P(b.id).k - P(a.id).k || naam(a, b));
  const snit = uitsnede([...X.aanbod()].sort(naam));
  const lijst = zk(U.zoek).filter((g) => !U.enkelBeeld || g.beeld).sort((a, b) => kijker.includes(b.id) - kijker.includes(a.id) || naam(a, b));
  return {
    edities: keuze.map((a) => ({ id: a.id, naam: `${a.soort === 'marathon' ? a.titel + ', ' : ''}${H.hoofd(H.datumVol(a.datum))}${a.datum > H.clubdag() ? ', nog niet begonnen' : ''}` })), ed: av ? av.id : '', edWijzig: veld('ed'),
    komend: !!av && av.datum >= H.clubdag(), gevraagd: gevraagd(tl), totaal: alles.length, zoek: U.zoek || '', zoekWijzig: veld('zoek'), leeg: !gevonden.length,
    spellen: av ? gevonden.slice(0, 18).map((g) => { const x = n(g.id) > 0; return { naam: g.naam, aan: x, rand: x ? k : '#b9ced4', bg: x ? '#e2eff3' : '#ffffff', vak: x ? k : '#ffffff', kies: () => doe(() => X.noteer(av, g.id, x ? -n(g.id) : 1)) }; }) : [],
    gekozen: Object.keys(op).filter((id) => n(id) > 0).map((id) => ({ naam: X.spelnaam(id), keer: n(id), minL: X.spelnaam(id) + ' een keer minder', plusL: X.spelnaam(id) + ' een keer meer', min: () => doe(() => X.noteer(av, id, -1)), plus: () => doe(() => X.noteer(av, id, 1)) })).sort(naam), aantal: Object.keys(op).filter((id) => n(id) > 0).length,
    jaar, jaren, jaarW: veld('bjaar'), perAvond, perKeer: !perAvond, perAvondBg: knop(perAvond).bg, perAvondFg: knop(perAvond).fg, perKeerBg: knop(!perAvond).bg, perKeerFg: knop(!perAvond).fg, opAvond: () => set({ maat: 'avond' }), opKeer: () => set({ maat: 'keer' }),
    meest, minst: !meest, meestBg: knop(meest).bg, meestFg: knop(meest).fg, minstBg: knop(!meest).bg, minstFg: knop(!meest).fg, popMeest: () => set({ meest: true }), popMinst: () => set({ meest: false }),
    popTitel: top && P(top.id).k ? top.naam + ' komt het vaakst op tafel' : 'Populariteit',
    kijkNu: inKijker(), popMeer: U.popAlles ? 0 : alles.length - 12, popToon: () => set({ popAlles: true }),
    pop: alles.slice().sort(rang(meest ? 1 : -1)).slice(0, U.popAlles ? undefined : 12).map((g) => ({ id: g.id, naam: g.naam, kijk: inKijker().knop(g), tekst: `${H.aantalAvond(P(g.id).a)}, ${P(g.id).k} keer${score(g.id)}`, pct: Math.max(1, Math.round(M(g)[0] / max * 60)) + '%', bg: top && g.id === top.id && P(g.id).k ? '#c0305a' : k, weinig: Object.keys(pop).length > 0 && P(g.id).k <= 2, label: D.tweede[g.id] ? 'Op 2dehands' : 'Naar 2dehands', verkoop: () => (D.tweede[g.id] ? set({ tab: 'tweede' }) : doe(() => X.teKoop(g.id))) })),
    bewerk, bewerkId: U.bewerkId || 'nieuw', bewerkKlaar: () => set({ bewerkId: '' }),
    agenda: X.komend().map((a) => { const z = zeker('a' + a.id, 'Verwijder', () => doe(() => X.wisActiviteit(a))); return { titel: a.titel, datum: [H.hoofd(H.datumVol(a.datum)), H.uren(a), a.affiche ? 'met affiche' : ''].filter(Boolean).join(', '), wis: z.tik, wisL: z.tekst, wijzig: () => { set({ bewerkId: a.id }); scrollTo(0, 0); } }; }),
    flyer: inst.flyer ? X.afficheVan('flyer', inst.flyer) : '', flyerMeld: U.flyerMeld, wisFlyer: () => doe(X.wisFlyer),
    kiesFlyer: async (e) => { const f = await lees(e); if (!f) return; try { const d = await verklein(f, 1400, 1800, false, 880000); await doe(() => X.zetFlyer(d), () => set({ flyerMeld: 'De nieuwe flyer staat in de app.' })); } catch { set({ flyerMeld: 'Die afbeelding kan ik niet lezen. Kies een jpg of png.' }); } },
    bTitel: U.bTitel || '', bTitelW: veld('bTitel'), bTekst: U.bTekst || '', bTekstW: veld('bTekst'), bMelding: U.bMelding, bStuur: () => stuur('bTitel', 'bTekst', 'bMelding'),
    berichten: D.berichten.map((b) => { const z = zeker('b' + b.id, 'Verwijder', () => doe(() => X.wisBericht(b.id))); return { titel: b.titel, tekst: b.tekst, datum: new Date(b.tijd).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }) + ', door ' + (b.door === X.ikId() ? 'jou' : X.naamVan(b.door)), wis: z.tik, wisL: z.tekst }; }),
    zoekV: U.zoekV || '', zoekVW: veld('zoekV'),
    verkoop: D.spellen.filter((g) => H.bevat(g.naam, U.zoekV || '')).sort((a, b) => !!D.tweede[b.id] - !!D.tweede[a.id] || P(a.id).k - P(b.id).k || naam(a, b)).filter((g, i, l) => i < Math.max(9, l.filter((x) => D.tweede[x.id]).length + 3)).map((g) => {
      const t = D.tweede[g.id], x = !!t;
      return { naam: g.naam, keer: x ? (t.verkocht ? 'Verkocht, niet meer in de spellenlijst' : t.voor ? 'Gereserveerd door ' + X.naamVan(t.voor) : 'Nog vrij') : P(g.id).k + ' keer op tafel', aan: x, vak: x ? k : '#ffffff', kies: () => doe(() => (x ? X.nietTeKoop(g.id) : X.teKoop(g.id))), prijs: x && t.prijs != null ? t.prijs : '', prijsW: prijsW(g.id), verkocht: () => doe(() => X.zetVerkocht(g.id, !t.verkocht)), verkochtL: x && t.verkocht ? 'Toch niet verkocht' : 'Verkocht' };
    }),
    mail: U.mail || '', mailW: veld('mail'), mailMeld: U.mailMeld,
    mailBij: () => { const m = (U.mail || '').trim().toLowerCase(); if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(m)) set({ mailMeld: 'Vul een geldig mailadres in.' }); else if (D.bestuur.includes(m)) set({ mailMeld: 'Dit adres staat al in de lijst.' }); else doe(() => X.zetBestuur(m), () => set({ mail: '', mailMeld: m + ' is toegevoegd.' })); },
    hoofd: D.hoofd, oudeRegels: D.hoofd && D.oudeRegels, kijkOpnieuw: () => X.kijkBeheer(),
    mails: D.bestuur.map((m) => { const u = uidVan(m), bh = D.beheerders.includes(m), zelf = m === (D.user.email || '').toLowerCase(); return { mail: m, beheer: bh || (zelf && D.hoofd), vinkje: D.hoofd && !zelf, magWeg: D.hoofd || !bh, vast: D.oudeRegels, kies: () => doe(() => X.zetBeheerder(m, !bh), () => set({ mailMeld: m + (bh ? ' is geen beheerder meer.' : ' is nu ook beheerder.') })), info: u ? X.lidVan(u).naam + ', al aangemeld' : 'Nog niet aangemeld', wegL: m + ' verwijderen', weg: () => doe(() => X.wisBestuur(m), () => set({ mailMeld: m + ' is verwijderd.' })) }; }),
    volgorde: onderdelen().map(([r, naam, icoon], i, l) => {
      const schuif = (n) => () => { const v = onderdelen().map((o) => o[0]), j = v.indexOf(r); if (j + n < 0 || j + n >= v.length) return; v.splice(j + n, 0, v.splice(j, 1)[0]); doe(() => X.bewaarInst({ volgorde: v })); };
      return { id: r, nr: i + 1, naam, icon: beeld(`icoon-${icoon}-bruin`), uit: (inst.rechtenUit || []).includes(r), op: schuif(-1), neer: schuif(1), eerste: !i, laatste: i === l.length - 1 };
    }), volgordeReset: (inst.volgorde || []).length > 0 && (() => doe(() => X.bewaarInst({ volgorde: [] }))),
    rechten: RECHTEN.map(([r, t]) => ({ naam: t, ...schakel(!(inst.rechtenUit || []).includes(r)), kies: () => doe(() => X.bewaarInst({ rechtenUit: wissel(inst.rechtenUit || [], r) })) })),
    leden: Object.entries(D.leden).filter(([, l]) => l.sinds).sort((a, b) => a[1].naam.localeCompare(b[1].naam)).map(([u, l]) => {
      const m = D.mails[u], b = D.bestuur.includes(m), ik = u === X.ikId(), bh = D.beheerders.includes(m), f = zeker('f' + u, 'Haal foto weg', () => doe(() => X.wisFoto(u))), z = zeker('z' + u, l.geblokkeerd ? 'Deblokkeer' : 'Blokkeer', () => doe(() => X.blokkeer(u, !l.geblokkeerd)));
      return { naam: l.naam, ...gezicht(u), info: `${m || 'mailadres volgt'}, ${perLid[u] || 0} partijen gelogd${l.geblokkeerd ? ', geblokkeerd' : ''}`, ...knop(b || ik), label: ik || bh ? 'Beheer' : b ? 'Bestuur' : 'Lid', vast: ik || bh || !m, kies: () => doe(() => (b ? X.wisBestuur(m) : X.zetBestuur(m))), fotoWeg: !!l.foto && f.tik, fotoWegL: f.tekst, blok: !ik && z.tik, blokL: z.tekst };
    }),
    welkom: U.welkom ?? (inst.titel || ''), welkomW: veld('welkom'), form: U.form ?? (inst.formulier || ''), formW: veld('form'), naarAgenda: () => set({ tab: 'agenda' }), tekstMeld: U.tekstMeld,
    pn: U.pn ?? ((inst.plek || {}).naam || ''), pnW: veld('pn'), pa: U.pa ?? ((inst.plek || {}).adres || ''), paW: veld('pa'), plekMeld: U.plekMeld,
    plekRoute: H.locatie({ soort: 'spelavond' }, { plek: { naam: (U.pn ?? ((inst.plek || {}).naam || '')).trim(), adres: (U.pa ?? ((inst.plek || {}).adres || '')).trim() } }),
    plekOk: () => doe(() => X.bewaarInst({ plek: { naam: (U.pn ?? ((inst.plek || {}).naam || '')).trim(), adres: (U.pa ?? ((inst.plek || {}).adres || '')).trim() } }), () => set({ pn: undefined, pa: undefined, plekMeld: 'Bewaard. Leden zien het meteen.' })),
    bewaarTekst: () => { const f = (U.form ?? (inst.formulier || '')).trim(); if (f && !/^https:\/\/\S+$/.test(f)) return set({ tekstMeld: 'De link moet met https:// beginnen.' }); doe(() => X.bewaarInst({ titel: (U.welkom ?? (inst.titel || '')).trim(), formulier: f }), () => set({ welkom: undefined, form: undefined, tekstMeld: 'Bewaard. Leden zien het meteen.' })); },
    ...zeshoeken(inst), snit: snit.g, enkelBeeld: !!U.enkelBeeld, enkelBeeldW: () => set({ enkelBeeld: !U.enkelBeeld }),
    blokken: BLOKKEN.map(([b, t]) => ({ naam: t, ...schakel(X.toont(b)), kies: () => doe(() => X.bewaarInst({ blokkenUit: wissel(inst.blokkenUit || [], b) })) })), zichtbaar: BLOKKEN.filter(([b]) => X.toont(b)).map((b) => b[1]),
    zesAantal: X.aanbod().filter((g) => X.zesBeeld(g.id)).length,
    kijkerNamen: kijker.length ? kijker.map(X.spelnaam).join(', ') : 'nog geen', meer: U.alleSpellen ? 0 : lijst.length - 25, toonAlle: () => set({ alleSpellen: true }),
    lijst: lijst.slice(0, U.alleSpellen ? undefined : 25).map((g) => { const z = zeker('g' + g.id, 'Verwijder', () => doe(() => X.spelWeg(g.id))), x = kijker.includes(g.id); return { id: g.id, naam: g.naam, info: g.info, beeld: g.beeld, doos: g.doos, zes: !!X.zesBeeld(g.id), pas: () => snit.open(g.id), zesKlik: () => (X.zesBeeld(g.id) ? doe(() => X.zetZes(g.id, false)) : snit.open(g.id)), kijk: x, kijker: () => (x || kijker.length < X.MAXKIJK) && doe(() => X.wisselKijker(g.id)), weg: z.tik, wegL: z.tekst }; }),
    kiesCsv: async (e) => { const f = await lees(e); if (!f) return; try { const l = H.leesCollectie(await f.text()), n = H.bggSamen(D.spellen, D.weg, X.bggLijst(), l); set({ csvMeld: '', csv: { l, tekst: `${l.length} spellen in het bestand. ${n.nieuw.length} nieuw, ${n.bij} met nieuwe gegevens.`, nieuw: n.nieuw.map((g) => g.naam).join(', ') } }); } catch { set({ csv: null, csvMeld: 'Dit lijkt geen collectiebestand van BoardGameGeek.' }); } },
    csv: U.csv, csvNee: () => set({ csv: null }), csvJa: () => doe(() => X.neemBggOver(U.csv.l), () => set({ csv: null, csvMeld: 'De spellenlijst is bijgewerkt.' })), csvMeld: U.csvMeld,
    verschil: verschil(),
    gn: U.gn || '', gnW: veld('gn'), gmin: U.gmin || '', gminW: veld('gmin'), gmax: U.gmax || '', gmaxW: veld('gmax'), gtijd: U.gtijd || '', gtijdW: veld('gtijd'),
    spelBij: () => { const t = (U.gn || '').trim(), a = +U.gmin, b = +U.gmax, m = +U.gtijd; if (!t || !(a > 0) || !(b >= a) || !(m > 0)) return set({ csvMeld: 'Vul een naam, het aantal spelers en de speelduur in.' }); if (X.kentNaam(t)) return set({ csvMeld: t + ' staat al in de lijst.' }); doe(() => X.spelBij({ naam: t, min: a, max: b, kort: m, lang: m }), () => set({ gn: '', gmin: '', gmax: '', gtijd: '', csvMeld: t + ' staat in de lijst.' })); }
  };
}

function Start() {
  const zet = () => { set({ bezig: true }); doe(async () => { const f = new File([await (await fetch(beeld('flyer-2027'))).blob()], 'flyer'); await X.startklaar(LIJST, VERKOOP, AGENDA, await verklein(f, 1400, 1800, false, 880000)); }).finally(() => set({ bezig: false })); };
  return <section style="max-width: 640px; display: flex; flex-direction: column; gap: 16px"><h1 style="font-size: 50px">Welkom in het beheer</h1>
    <p>De app is nog leeg. Met deze knop zet je alles klaar: jullie {LIJST.length} spellen, de speeldata en flyer van 2027, en de {VERKOOP.length} spellen voor 2dehands, nog zonder prijs. Daarna kun je alles aanpassen.</p>
    <button type="button" class="vol groot" disabled={U.bezig} onClick={zet}>{U.bezig ? 'Even geduld' : 'Zet alles klaar'}</button></section>;
}

export function Beheer() {
  const { D } = X, tab = NAV.find((n) => n[0] === U.tab) ? U.tab : 'editie', av = X.speelavond();
  useEffect(() => { X.volgBeheer(); X.volgTafels(); }, []);
  useEffect(() => { if (tab === 'pop' || tab === 'leden') X.haalPartijen(); }, [tab]);
  useEffect(() => { if (av) X.volgAlleKomst(av.id); }, [av && av.id]);
  const Scherm = NAV.find((n) => n[0] === tab)[3];
  return <div class="beheer">
    <aside class="hout">
      <div style="padding: 0 12px; display: flex; align-items: flex-end; gap: 14px"><img src={beeld('logo')} alt="De Ronde Tafel" style="height: 130px; width: 88px; object-fit: contain" /><p class="kop" style="font-size: 28px">Beheer</p></div>
      <nav aria-label="Beheer">{NAV.map(([id, naam, icoon]) => <button type="button" onClick={() => { set({ tab: id, zoek: '', zeker: '' }); scrollTo(0, 0); }} aria-current={tab === id ? 'page' : undefined} style={`background: ${tab === id ? k : 'rgba(255,255,255,.62)'}; color: ${tab === id ? '#ffffff' : '#2e1c12'}`}><img src={beeld(`icoon-${icoon}-${tab === id ? 'wit' : 'bruin'}`)} alt="" />{naam}</button>)}</nav>
      <a href="#" style="margin-top: auto; padding: 12px; color: #2e1c12; font-weight: 700">Naar de app</a>
    </aside>
    <main>{D.fout && <p role="alert" class="fout"><span>{D.fout}</span><button type="button" class="link" onClick={() => X.meld('')}>Sluit</button></p>}{D.inst === undefined ? <p>Even geduld.</p> : D.inst ? Scherm(gegevens()) : <Start />}</main>
  </div>;
}
