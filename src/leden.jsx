// Ledenversie en bestuursversie op de gsm.
import { useEffect } from 'preact/hooks';
import * as X from './data.js';
import { U, set, veld, doe, zeker } from './ui.js';
import { beeld, spelbeeld, verklein } from './beeld.js';
import { gezicht, Installeren, isApp } from './delen.jsx';
import * as H from './hulp.js';
import * as L from './schermen/leden-beeld.jsx';
import * as B from './schermen/bestuur-beeld.jsx';
import { spelbeheer, inKijker, spelInfo, SPVIEW } from './spelbeheer.jsx';
import { uitleg, uitInfo, UitlegV, wieLegtUit } from './uitleg.jsx';

const k = 'var(--k)', INKT = '#2e1c12';
const aan = (v) => ({ aan: v, bg: v ? k : '#ffffff', fg: v ? '#ffffff' : INKT });
const PLEK = [[73, 0], [73, 248], [181, 310], [181, -62], [289, 124], [-35, 62], [289, 0], [289, 248], [-35, 186], [-35, -62], [-35, 310]];
// Bij elke opening van de app komen er andere spelbeelden in de zeshoeken, zonder dubbels op één scherm.
// Ook een app die op de gsm op de achtergrond stond, schudt opnieuw; dat gebeurt terwijl niemand kijkt.
let lot = {};
const schud = (l) => l.map((g) => [lot[g.id] ??= Math.random(), g]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
document.addEventListener('visibilitychange', () => { if (document.hidden) { lot = {}; set({}); } });
const FILTER = { Alles: () => true, 'Met 2': (g) => g.min <= 2 && g.max >= 2, 'Met 5 of meer': (g) => g.max >= 5, 'Tot 45 min': (g) => g.lang <= 45 };
export const ga = (tab, o = {}) => { set({ tab, zeker: '', ...o }); const m = document.querySelector('main'); if (m) m.scrollTop = 0; };
const jaar = () => H.clubdag().slice(0, 4);
const gelezenTot = () => +(localStorage.getItem('gelezen:' + X.ikId()) || 0);
const spelers = (p) => [...p.spelers, ...p.gasten.map((g) => 'gast:' + g)];
const wieNaam = (w) => (w.startsWith('gast:') ? w.slice(5) : X.naamVan(w));
const won = (p, wie) => p.won === wie || p.won === 'samen';
const wonZin = (p) => (p.won === 'samen' ? 'Samen gewonnen' : !p.won ? 'Niemand won' : wieNaam(p.won) + ' won');
const vandaagOf = (d) => (d === H.kalenderdag() ? 'Vandaag' : H.datumKort(d));
const toonLog = (p, u) => { const met = spelers(p).filter((s) => s !== u).map(wieNaam); return { spel: X.spelnaam(p.spel), info: vandaagOf(p.datum) + (met.length ? ', met ' + met.join(', ') : ''), winst: wonZin(p), score: p.door === u ? p.score : '' }; };
const kaart = (g) => ({ ...g, open: () => ga('detail', { spel: g.id, terugNaar: U.tab === 'detail' ? U.terugNaar : U.tab }) });
const zoekLijst = (q) => X.aanbod().filter((g) => H.bevat(g.naam, q || ''));

function leden() {
  const { D } = X, u = X.ikId(), v = X.volgende(), m = X.marathon(), inst = D.inst || {};
  const lijst0 = X.aanbod(), metBeeld = lijst0.filter((g) => X.zesBeeld(g.id)), vr = X.vriendIds(), kom = D.komst;
  const geschud = schud(metBeeld), spelbeeldNr = (i) => (geschud.length ? X.zesBeeld(geschud[i % geschud.length].id) : beeld('hout'));
  const kijkIds = X.kijker();
  const topIds = [...new Set(Object.values(D.top5).flat())].filter((id) => lijst0.some((g) => g.id === id));
  const vriendWens = Object.values(D.vriendKomst).map((x) => x.spel).filter(Boolean);
  const wensen = (U.wz || '').trim() ? zoekLijst(U.wz) : [...new Set([...vriendWens, ...kijkIds, ...topIds, ...metBeeld.map((g) => g.id)])].map(X.SPEL).filter(Boolean);
  const kv = Object.entries(D.vriendKomst), voorkeur = X.toont('voorkeur');
  const lijst = zoekLijst(U.zoek).filter(FILTER[U.filter || 'Alles']).map(kaart);
  const sub = (U.sub === 'top' && !X.toont('top5')) || (U.sub === 'tweede' && !X.toont('tweedehands')) ? 'lijst' : U.sub || 'lijst';
  const d = X.SPEL(U.spel) || lijst0[0] || { naam: '', info: '', uit: [], min: 1, max: 1 };
  const fav = Object.keys(D.top5).filter((x) => D.top5[x].includes(d.id)).map((x) => (x === u ? 'jou' : X.naamVan(x)));
  // loggen
  const met = (U.met || []).filter((x) => vr.includes(x)), gasten = U.gasten || [];
  const tafel = [u, ...met, ...gasten.map((g) => 'gast:' + g)], winKeuze = [...tafel, 'samen', ''];
  const w = winKeuze.includes(U.won) ? U.won : u, score = U.score || 8, logSpel = lijst0.some((g) => g.id === U.logSpel) ? U.logSpel : (lijst0[0] || {}).id;
  // leaderboard
  const dit = D.partijen.filter((p) => p.datum.startsWith(jaar()));
  const bord = [u, ...vr].map((x) => ({ uid: x, naam: X.naamVan(x), n: dit.filter((p) => won(p, x) && p.spelers.includes(x)).length })).sort((a, b) => b.n - a.n || a.naam.localeCompare(b.naam));
  const max = Math.max(1, ...bord.map((b) => b.n));
  const samen = D.partijen.filter((p) => p.spelers.includes(U.vriend));
  const mijn = D.partijen, unieke = new Set(mijn.map((p) => p.spel)).size, mensen = new Set(mijn.flatMap((p) => p.spelers)).size - (mijn.length ? 1 : 0), gewonnen = mijn.filter((p) => won(p, u)).length;
  const MED = [['Vlammende speler', 'partijen gelogd', mijn.length, 10, 'vlam'], ['Ontdekkingsreiziger', 'verschillende spellen gespeeld', unieke, 5, 'dozen'], ['Tafelgenoot', 'verschillende medespelers', mensen, 5, 'handdruk'], ['Wijze uil', 'verschillende spellen gespeeld', unieke, 10, 'uil'], ['Drakendoder', 'partijen gewonnen', gewonnen, 10, 'draak']];
  const vz = (U.vz || '').trim(), gevonden = vz.length > 1 ? Object.entries(D.leden).filter(([id, l]) => id !== u && !l.weg && !l.geblokkeerd && H.bevat(l.naam, vz)) : [];
  const accWeg = zeker('account', 'Verwijder mijn account', () => { if (!X.magNuWeg()) return set({ profielMeld: 'Log voor de zekerheid eerst uit en weer in. Verwijder daarna je account binnen de vier minuten.' }); doe(X.verwijderAccount); });
  return {
    titel: v ? inst.titel || 'Volgende spelavond' : 'De Ronde Tafel', ondertitel: v ? `${H.hoofd(H.datumLang(v.datum))}, ${kom ? 'tot dan!' : 'kom je ook?'}` : 'De volgende spelavond volgt snel.',
    zeshoeken: PLEK.map(([x, y], i) => ({ x, y, src: spelbeeldNr(i + 3) })),
    midden: H.zesToon(H.zesInst(inst), v), middenBeeld: [0, 1, 2].map(spelbeeldNr),
    kanKomen: !!v && X.toont('aankondiging'), kom: !!kom, komLabel: kom ? 'Je komt. Tik om te annuleren' : 'Ik kom', komToggle: () => { set({ wv: false, wz: '' }); doe(() => (kom ? X.komNiet() : X.kom())); },
    heeftKomst: !!v && ((!!kom && voorkeur) || kv.length > 0),
    wensVraag: voorkeur && !!kom && !kom.keuze && !U.wv, wensJa: () => set({ wv: true }), wensNee: () => doe(() => X.kom('geen')), wensKies: voorkeur && !!kom && U.wv && !kom.keuze, wz: U.wz || '', wzW: veld('wz'),
    wensLijst: wensen.slice(0, 8).map((g) => ({ naam: g.naam, kies: () => { set({ wv: false, wz: '' }); doe(() => X.kom('spel', g.id)); } })), wensLeeg: !wensen.length,
    wensHeeft: voorkeur && !!kom && !!kom.keuze, wensKop: kom && kom.spel ? 'Jij speelt graag' : 'Jouw keuze', wensTekst: kom && kom.spel ? X.spelnaam(kom.spel) : 'Geen specifieke voorkeur', wensWis: () => doe(() => X.kom()),
    vHeeft: kv.length > 0, vKomen: kv.map(([id, x]) => ({ naam: X.naamVan(id), ...gezicht(id), info: x.spel ? 'Speelt graag ' + X.spelnaam(x.spel) : x.keuze === 'geen' ? 'Geen specifieke voorkeur' : 'Koos nog geen spel', kan: voorkeur && !!x.spel && !(kom && kom.spel === x.spel), meeL: 'Ik speel ook graag ' + X.spelnaam(x.spel), mee: () => doe(() => X.kom('spel', x.spel)) })),
    kijker: X.toont('kijker') ? kijkIds.slice(0, 3).map((id) => kaart(X.SPEL(id))) : [],
    marathon: X.toont('marathon') && m && { titel: m.titel, info: [H.hoofd(H.datumVol(m.datum)), H.uren(m)].filter(Boolean).join(', ') + '.', plek: H.locatie(m, inst) }, plek: v && H.locatie(v, inst), formulier: /^https:\/\//.test(inst.formulier || '') ? inst.formulier : '',
    agenda: X.komend().map((a) => ({ dag: +a.datum.slice(8), maand: H.maandKort(a.datum), titel: a.titel, info: [H.hoofd(H.datumLang(a.datum).split(' ')[0]), H.uren(a)].filter(Boolean).join(', '), plek: H.locatie(a, inst), tekst: a.tekst, affiche: a.affiche ? X.afficheVan(a.id, a.affiche) : '', bg: { marathon: '#c0305a', activiteit: '#5c3a26' }[a.soort] || '#1e7090', fg: '#ffffff' })),
    flyer: inst.flyer ? X.afficheVan('flyer', inst.flyer) : '',
    lijstAan: sub === 'lijst', topAan: sub === 'top', tweedeAan: sub === 'tweede', topMag: X.toont('top5'), tweedeMag: X.toont('tweedehands'),
    lijstBg: sub === 'lijst' ? '#ffffff' : 'transparent', topBg: sub === 'top' ? '#ffffff' : 'transparent', tweedeBg: sub === 'tweede' ? '#ffffff' : 'transparent',
    toonLijst: () => set({ sub: 'lijst' }), toonTop: () => set({ sub: 'top' }), toonTweede: () => set({ sub: 'tweede' }),
    zoek: U.zoek || '', zoekWijzig: veld('zoek'), lijst, leeg: !lijst.length, aantalSpellen: lijst0.length,
    filters: Object.keys(FILTER).map((f) => ({ label: f, ...aan((U.filter || 'Alles') === f), kies: () => set({ filter: f }) })),
    toppers: Object.entries(D.top5).filter(([, s]) => s.length).map(([id, s]) => ({ naam: X.naamVan(id), ...gezicht(id), spellen: s.map((g, i) => ({ nr: i + 1, naam: X.spelnaam(g), open: () => X.SPEL(g) && kaart(X.SPEL(g)).open() })) })),
    tweede: Object.values(D.tweede).filter((t) => !t.verkocht && X.SPEL(t.id)).map((t) => ({ naam: X.spelnaam(t.id), prijs: t.prijs == null ? 'Prijs volgt' : '€ ' + t.prijs, ...aan(!t.voor), dicht: !!t.voor && t.voor !== u, label: !t.voor ? 'Reserveer' : t.voor === u ? 'Voor jou. Annuleer' : 'Gereserveerd', kies: () => doe(() => X.reserveer(t.id, t.voor ? '' : u)) })).sort((a, b) => a.naam.localeCompare(b.naam)),
    d: { ...d, uitbr: d.uit.length ? 'Ook in onze kast: ' + d.uit.join(', ') : '', fav: X.toont('top5') && fav.length ? 'In de top 5 van ' + fav.join(' en ') : '' }, terug: () => ga(U.terugNaar || 'spellen'), logDit: () => ga('log', { logSpel: d.id, bewaard: '' }),
    lijktOp: lijst0.filter((g) => g.id !== d.id).sort((a, b) => H.verschil(d, a) - H.verschil(d, b)).slice(0, 3).map(kaart),
    namen: lijst0, logSpel, logSpelWijzig: veld('logSpel'), bewaard: U.bewaard,
    spelers: vr.map((id) => ({ naam: X.naamVan(id), ...aan(met.includes(id)), kies: () => set({ met: met.includes(id) ? met.filter((x) => x !== id) : [...met, id].slice(0, 7) }) })),
    gast: U.gast || '', gastW: veld('gast'), gasten: gasten.map((g) => ({ naam: g, weg: () => set({ gasten: gasten.filter((x) => x !== g) }) })), gastBij: () => { const n = (U.gast || '').trim(); if (n && !gasten.includes(n) && gasten.length < 8) set({ gasten: [...gasten, n], gast: '' }); },
    winnaars: winKeuze.map((x) => ({ naam: x === 'samen' ? 'Allemaal samen' : x === '' ? 'Niemand' : wieNaam(x), aan: x === w, bg: x === w ? '#c0305a' : '#ffffff', fg: x === w ? '#ffffff' : INKT, kies: () => set({ won: x }) })),
    scores: Array.from({ length: 10 }, (_, i) => ({ n: i + 1, aan: score === i + 1, bg: score === i + 1 ? k : '#e2eff3', fg: score === i + 1 ? '#ffffff' : INKT, kies: () => set({ score: i + 1 }) })),
    bewaar: () => logSpel && doe(() => X.bewaarPartij({ spel: logSpel, datum: H.kalenderdag(), spelers: [u, ...met], gasten, won: w, score }), () => ga('log', { bewaard: X.spelnaam(logSpel) + ' is bewaard.' })),
    logs: mijn.slice(0, 50).map((p) => { const z = zeker('p' + p.id, 'Verwijder', () => doe(() => X.wisPartij(p.id))); return { ...toonLog(p, u), wis: p.door === u && z.tik, wisL: z.tekst }; }),
    jaar: jaar(), bordMag: X.toont('leaderboard'), vragen: D.vrienden.filter((x) => !x.ok && x.van !== u).map((x) => ({ naam: X.naamVan(x.wie), ...gezicht(x.wie), ja: () => doe(() => X.aanvaard(x.id)), nee: () => doe(() => X.geenVriend(x.id)) })),
    bord: X.toont('leaderboard') ? bord.map((b, i) => ({ naam: b.naam, n: b.n, ...gezicht(b.uid), medaille: b.n && i < 3 ? beeld('medaille-' + ['goud', 'zilver', 'brons'][i]) : '', plaats: b.n && i < 3 ? '' : i + 1, pct: Math.round(b.n / max * 100) + '%', bg: b.uid === u ? '#c0305a' : k, open: () => (b.uid === u ? ga('profiel') : ga('vriend', { vriend: b.uid })) })) : [],
    vz: U.vz || '', vzWijzig: veld('vz'), zoekHint: vz.length < 2 ? 'Typ minstens twee letters.' : '', geenLid: vz.length > 1 && D.alleLeden && !gevonden.length,
    zoekLeden: gevonden.slice(0, 12).map(([id, l]) => { const x = D.vrienden.find((y) => y.wie === id); return { naam: l.naam, ...gezicht(id), ...aan(!x || (!x.ok && x.van !== u)), label: !x ? 'Voeg toe' : x.ok ? 'Vriend' : x.van === u ? 'Gevraagd' : 'Aanvaard', kies: () => (!x ? doe(() => X.vraagVriend(id)) : x.ok ? ga('vriend', { vriend: id }) : x.van === u ? doe(() => X.geenVriend(x.id)) : doe(() => X.aanvaard(x.id))) }; }),
    naarBord: () => ga('vrienden'),
    v: U.vriend ? { titel: 'Jij en ' + X.naamVan(U.vriend), leeg: !samen.length, logs: samen.map((p) => toonLog(p, u)), stand: [[samen.length, 'samen', '#5c3a26'], [samen.filter((p) => won(p, u)).length, 'jij won', '#c0305a'], [samen.filter((p) => won(p, U.vriend)).length, X.naamVan(U.vriend).split(' ')[0] + ' won', '#1e7090']].map((x) => ({ n: x[0], label: x[1], bg: x[2] })) } : {},
    vriendWeg: zeker('vriend', 'Verwijder deze vriend', () => { const x = D.vrienden.find((y) => y.wie === U.vriend); if (x) doe(() => X.geenVriend(x.id), () => ga('vrienden')); }),
    berichten: D.berichten.map((b) => ({ titel: b.titel, tekst: b.tekst, van: X.naamVan(b.door) + ', ' + new Date(b.tijd).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' }) })),
    pion: beeld('pion-' + D.lid.pion), foto: X.fotoVan(u), heeftFoto: !!D.lid.foto, geenFoto: !D.lid.foto, wisFoto: () => doe(() => X.wisFoto()),
    pionNu: D.lid.pion, kiesPion: (n) => doe(async () => { await X.wijzigProfiel({ pion: n }); if (D.lid.foto) await X.wisFoto(); }),
    kiesFoto: async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; set({ profielMeld: 'Je foto wordt bewaard.' }); let data; try { data = await verklein(f, 360, 312, true, 145000); } catch { return set({ profielMeld: 'Die foto kan ik niet lezen. Kies een andere.' }); } await doe(() => X.zetFoto(data)); set({ profielMeld: '' }); },
    mijnNaam: U.mijnNaam ?? D.lid.naam, mijnNaamW: veld('mijnNaam'), bewaarNaam: () => { const n = (U.mijnNaam ?? D.lid.naam).trim(); if (n) doe(() => X.wijzigProfiel({ naam: n }), () => set({ mijnNaam: undefined, profielMeld: 'Je naam is bewaard.' })); }, profielMeld: U.profielMeld,
    nietBevestigd: !D.mailOk, bevestigd: () => doe(X.controleerMail, (ok) => set({ profielMeld: ok ? 'Je mailadres is bevestigd.' : 'Nog niet bevestigd. Klik eerst op de link in de mail.' })), mailOpnieuw: () => doe(X.stuurBevestiging, () => set({ profielMeld: 'De mail is opnieuw verstuurd.' })),
    medailles: MED.map((q) => ({ naam: q[0], src: beeld('medaille-' + q[4]), op: q[2] >= q[3] ? 1 : 0.35, info: q[2] >= q[3] ? `Behaald: ${q[3]} ${q[1]}` : `Nog niet behaald: ${q[2]} van ${q[3]} ${q[1]}` })),
    naarBeheer: D.beheer && (() => { location.hash = '#beheer'; }), naarInstallatie: !isApp() && (() => ga('installeren')), uitloggen: () => X.uitloggen(), accountWeg: accWeg.tik, accountWegL: accWeg.tekst
  };
}

// Onderdelen van het bestuur: [recht, naam, icoon] in de standaardvolgorde. In het beheer kies je een andere.
const ONDERDEEL = [['tafel', 'Wat ligt op tafel?', 'tafel'], ['komst', 'Wie komt er?', 'hand'], ['berichten', 'Bericht sturen', 'megafoon'], ['agenda', 'Activiteit toevoegen', 'kalenderplus'], ['tweedehands', '2dehands', 'prijskaart'], ['spellen', 'Spelbeheer', 'rek'], ['uitleg', 'Wie kan wat uitleggen?', 'uitleg'], ['top5', 'Mijn top 5', 'hart'], ['populariteit', 'Populariteit', 'trofee']];
// Een onderdeel dat later bijkomt, staat nog niet in de gekozen volgorde en komt achteraan.
export const onderdelen = () => { const v = (X.D.inst && X.D.inst.volgorde) || [], plek = (o) => (v.includes(o[0]) ? v.indexOf(o[0]) : v.length + ONDERDEEL.indexOf(o)); return ONDERDEEL.slice().sort((a, b) => plek(a) - plek(b)); };

function bestuur() {
  const { D } = X, u = X.ikId(), v = X.volgende(), av = X.speelavond(), op = av ? X.opTafel(av.id) : {};
  const alle = (v && D.alleKomst[v.id]) || [], tl = {};
  alle.forEach((x) => { if (x.spel) (tl[x.spel] = tl[x.spel] || []).push(x.id); });
  const pop = X.populariteit(jaar()), P = (id) => pop[id] || { a: 0, k: 0 }, naam = (a, b) => a.naam.localeCompare(b.naam);
  const noteer = (g, x) => { const nu = (op[g.id] ? op[g.id].n : 0) + x; set({ bz: '', bNoot: nu > 0 ? `${g.naam}: ${nu} keer genoteerd` : g.naam + ' is weggehaald' }); doe(() => X.noteer(av, g.id, x)); };
  const gevonden = zoekLijst(U.bz), ligt = gevonden.filter((g) => op[g.id] && op[g.id].n > 0).sort((a, b) => op[b.id].om - op[a.id].om), nog = av ? gevonden.filter((g) => !(op[g.id] && op[g.id].n > 0)).sort((a, b) => P(b.id).k - P(a.id).k || naam(a, b)) : [];
  const top = D.top5[u] || [], meest = U.meest !== false, opAvond = U.maat !== 'keer', max = Math.max(1, ...Object.values(pop).map((x) => (opAvond ? x.a : x.k)));
  const M = (g) => (opAvond ? [P(g.id).a, P(g.id).k] : [P(g.id).k, P(g.id).a]);
  const koop = Object.values(D.tweede).filter((t) => !t.verkocht && X.SPEL(t.id));
  const TAAK = { tafel: ['b-ed', 'Noteer tijdens de clubavond'], komst: ['b-kom', 'En wat spelen ze graag'], berichten: ['b-msg', 'Naar alle leden'], agenda: ['b-ag', 'Met affiche of flyer'], tweedehands: ['b-tw', koop.length + ' spellen te koop'], spellen: ['b-sp', spelInfo()], uitleg: ['b-uit', uitInfo()], top5: ['b-top', top.length + ' van 5 gekozen'], populariteit: ['b-pop', 'Wat ligt vaak op tafel?'] };
  return {
    naarBestuur: () => ga('bestuur'), aantalSpellen: X.aanbod().length, jaar: jaar(),
    bVolgende: v ? `Volgende spelavond: ${H.datumLang(v.datum)}.` : 'Er staat nog geen spelavond in de agenda.', bDatum: v ? H.datumKort(v.datum) : 'de volgende spelavond',
    bAvond: !av ? 'Er staat nog geen spelavond in de agenda.' : av.datum === H.clubdag() ? `${av.titel} van vandaag` : `Vandaag is er geen clubavond. Je noteert nu voor ${H.datumLang(av.datum)}.`,
    taken: onderdelen().filter(([r]) => X.mag(r)).map(([r, naam, icoon]) => ({ naam, info: TAAK[r][1], icon: beeld(`icoon-${icoon}-bruin`), ga: () => ga(TAAK[r][0], { bz: '', bNoot: '', bMeld: '', bTwMeld: '' }) })),
    bAantal: Object.values(op).filter((x) => x.n > 0).length, bKomen: alle.length,
    gevraagd: gevraagd(tl), komers: alle.map((x) => ({ naam: X.naamVan(x.id), ...gezicht(x.id), info: x.spel ? 'Speelt graag ' + X.spelnaam(x.spel) : x.keuze === 'geen' ? 'Geen specifieke voorkeur' : 'Koos nog geen spel' })).sort(naam),
    bz: U.bz || '', bzW: veld('bz'), bNoot: U.bNoot, bLeeg: !gevonden.length, bHeeft: ligt.length > 0, bNogHeeft: nog.length > 0,
    bLigt: ligt.map((g) => ({ naam: g.naam, keer: op[g.id].n, info: `Laatst om ${H.klok(op[g.id].om)}, door ${op[g.id].door === u ? 'jou' : X.naamVan(op[g.id].door)}`, minL: g.naam + ' een keer minder', plusL: g.naam + ' nog een keer noteren', plus: () => noteer(g, 1), min: () => noteer(g, -1) })),
    bSpellen: nog.slice(0, 12).map((g) => ({ naam: g.naam, kies: () => noteer(g, 1) })),
    bt: U.bt || '', btW: veld('bt'), bx: U.bx || '', bxW: veld('bx'), bMeld: U.bMeld,
    bStuur: () => stuur('bt', 'bx', 'bMeld'),
    bBer: D.berichten.map((b) => { const z = zeker('b' + b.id, 'Verwijder', () => doe(() => X.wisBericht(b.id))); return { titel: b.titel, datum: new Date(b.tijd).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' }) + ', door ' + (b.door === u ? 'jou' : X.naamVan(b.door)), wis: (b.door === u || D.beheer) && z.tik, wisL: z.tekst }; }),
    bVerkoop: koop.map((t) => { const z = zeker('v' + t.id, 'Verkocht', () => doe(() => X.zetVerkocht(t.id, true), () => set({ bTwMeld: X.spelnaam(t.id) + ' is verkocht en verdwijnt uit de lijst.' }))); const w = zeker('w' + t.id, 'Haal uit 2dehands', () => doe(() => X.nietTeKoop(t.id), () => set({ bTwMeld: X.spelnaam(t.id) + ' staat niet meer te koop.' }))); return { weg: w.tik, wegL: w.tekst, naam: X.spelnaam(t.id), info: t.voor ? 'Gereserveerd door ' + (t.voor === u ? 'jou' : X.naamVan(t.voor)) : 'Nog vrij', prijs: t.prijs ?? '', prijsW: prijsW(t.id), verkocht: z.tik, verkochtL: z.tekst }; }).sort(naam), bVerkocht: Object.values(D.tweede).filter((t) => t.verkocht).map((t) => ({ naam: X.spelnaam(t.id), terug: () => doe(() => X.zetVerkocht(t.id, false), () => set({ bTwMeld: X.spelnaam(t.id) + ' staat weer te koop.' })) })).sort(naam), bTwMeld: U.bTwMeld,
    btwz: U.btwz || '', btwzW: veld('btwz'), bTwKeuze: (U.btwz || '').trim() ? zoekLijst(U.btwz).filter((g) => !D.tweede[g.id]).slice(0, 8).map((g) => ({ naam: g.naam, kies: () => doe(() => X.teKoop(g.id), () => set({ btwz: '', bTwMeld: g.naam + ' staat nu te koop. Vul de prijs in.' })) })) : [],
    bTop: top.map((id, i) => ({ nr: i + 1, naam: X.spelnaam(id), opL: X.spelnaam(id) + ' hoger zetten', wegL: X.spelnaam(id) + ' wissen', op: () => { if (i) { const t = top.slice(); t[i] = t[i - 1]; t[i - 1] = id; doe(() => X.zetTop5(t)); } }, weg: () => doe(() => X.wisselTop5(id)) })),
    bTopMeld: top.length < 5 ? `Je kunt er nog ${5 - top.length} kiezen.` : 'Je top 5 is volledig.', btz: U.btz || '', btzW: veld('btz'),
    bTopLeeg: Array.from({ length: Math.max(0, 5 - top.length) }, (_, i) => top.length + i + 1),
    bTopFilters: Object.keys(FILTER).map((f) => ({ label: f, ...aan((U.tfilter || 'Alles') === f), kies: () => set({ tfilter: f }) })),
    bTopKeuze: zoekLijst(U.btz).filter(FILTER[U.tfilter || 'Alles']).map((g) => { const n = top.indexOf(g.id) + 1; return { ...g, gekozen: n > 0, vol: !n && top.length >= 5, label: n ? 'Nummer ' + n : 'Kies', kies: () => doe(() => X.wisselTop5(g.id)) }; }),
    meest, minst: !meest, meestBg: meest ? '#ffffff' : 'transparent', minstBg: meest ? 'transparent' : '#ffffff', popMeest: () => set({ meest: true }), popMinst: () => set({ meest: false }),
    perAvond: opAvond, perKeer: !opAvond, avBg: opAvond ? '#ffffff' : 'transparent', keBg: opAvond ? 'transparent' : '#ffffff', opAvond: () => set({ maat: 'avond' }), opKeer: () => set({ maat: 'keer' }),
    kijk: inKijker(), popMeer: U.popAlles ? 0 : X.aanbod().length - 15, popToon: () => set({ popAlles: true }),
    bPop: X.aanbod().slice().sort((a, b) => (meest ? 1 : -1) * (M(b)[0] - M(a)[0] || M(b)[1] - M(a)[1]) || naam(a, b)).slice(0, U.popAlles ? undefined : 15).map((g) => ({ id: g.id, naam: g.naam, kijk: inKijker().knop(g), tekst: `${H.aantalAvond(P(g.id).a)}, ${P(g.id).k} keer`, pct: Math.round(M(g)[0] / max * 100) + '%' }))
  };
}
export const gevraagd = (tl) => Object.keys(tl).sort((a, b) => tl[b].length - tl[a].length || X.spelnaam(a).localeCompare(X.spelnaam(b))).map((g) => ({ naam: X.spelnaam(g), wie: tl[g].map(X.naamVan).join(', '), legt: wieLegtUit(g), n: tl[g].length }));
export const prijsW = (id) => (e) => { const p = e.target.value === '' ? null : Math.max(0, Math.round(parseFloat(e.target.value) * 100) / 100); if (p === null || !isNaN(p)) doe(() => X.zetPrijs(id, p)); };
export const stuur = (t, x, m) => ((U[t] || '').trim() && (U[x] || '').trim() ? doe(() => X.stuurBericht(U[t].slice(0, 120), U[x].slice(0, 4000)), () => set({ [t]: '', [x]: '', [m]: 'Verstuurd. Leden zien het in de app.' })) : set({ [m]: 'Vul een titel en een bericht in.' }));

const VIEW = { start: L.StartV, agenda: L.AgendaV, spellen: L.SpellenV, log: L.LogV, vrienden: L.VriendenV, berichten: L.BerichtenV, detail: L.DetailV, vriend: L.VriendV, profiel: L.ProfielV };
const BVIEW = { bestuur: B.BestuurV, 'b-ed': B.BEdV, 'b-kom': B.BKomV, 'b-msg': B.BMsgV, 'b-tw': B.BTwV, 'b-top': B.BTopV, 'b-pop': B.BPopV, 'b-ag': B.BAgV, ...SPVIEW, 'b-uit': UitlegV };
const RECHT = { 'b-ed': 'tafel', 'b-kom': 'komst', 'b-msg': 'berichten', 'b-tw': 'tweedehands', 'b-top': 'top5', 'b-pop': 'populariteit', 'b-ag': 'agenda', ...Object.fromEntries(Object.keys(SPVIEW).map((t) => [t, 'spellen'])), 'b-uit': 'uitleg' };

export function Gsm() {
  const { D } = X, best = X.isBestuur(), v = X.volgende();
  let tab = U.tab;
  if (BVIEW[tab] && (!best || (RECHT[tab] && !X.mag(RECHT[tab])))) tab = 'start';
  if (tab === 'log' && !X.toont('loggen')) tab = 'start';
  if (!VIEW[tab] && !BVIEW[tab] && tab !== 'installeren') tab = 'start'; // tabblad van het beheer
  useEffect(() => { if (tab === 'vrienden' || BVIEW[tab]) X.haalLeden(); if (BVIEW[tab]) { if (v && X.mag('komst')) X.volgAlleKomst(v.id); if (X.mag('tafel') || X.mag('populariteit')) X.volgTafels(); if (X.mag('spellen')) X.volgKast(); if (X.mag('uitleg')) X.volgUitleg(); } }, [tab, v && v.id]);
  const $ = tab === 'b-uit' ? uitleg() : SPVIEW[tab] ? spelbeheer() : BVIEW[tab] ? bestuur() : leden(), V = VIEW[tab] || BVIEW[tab], g = gezicht(X.ikId());
  const nieuw = D.berichten.filter((b) => b.tijd > gelezenTot() && b.door !== X.ikId()).length;
  const actief = { detail: 'spellen', vriend: 'vrienden' }[tab] || (tab.startsWith('b-') ? 'bestuur' : tab);
  const vragen = D.vrienden.filter((x) => !x.ok && x.van !== X.ikId()).length;
  const NAV = [['start', 'Start', 'schild'], ['agenda', 'Agenda', 'kalender'], ['spellen', 'Spellen', 'dobbelsteen'], ...(X.toont('loggen') ? [['log', 'Loggen', 'kaarten']] : []), ['vrienden', 'Vrienden', 'pionnen'], ...(best ? [['bestuur', 'Bestuur', 'kist']] : [])];
  const berichten = () => { ga('berichten'); if (D.berichten[0]) localStorage.setItem('gelezen:' + X.ikId(), D.berichten[0].tijd); };
  return <div class="hout gsm">
    <header>
      <img src={beeld('logo')} alt="De Ronde Tafel" style="height: 84px; width: 57px; object-fit: contain" />
      <div style="display: flex; align-items: center; gap: 10px">
        {best && <span class="kop" style="font-size: 24px; margin-right: 2px">Bestuur</span>}
        {$.plek && <a href={$.plek.route} target="_blank" rel="noopener" aria-label={`Route naar ${$.plek.naam}`} title={`Route naar ${$.plek.naam}`} class="rond"><img src={beeld('icoon-speld-bruin')} alt="" style="height: 28px" /></a>}
        <button type="button" onClick={berichten} aria-label={nieuw ? nieuw + (nieuw === 1 ? ' nieuw bericht' : ' nieuwe berichten') : 'Berichten'} title="Berichten" class="rond"><img src={beeld('icoon-tekstballon-bruin')} alt="" style="width: 26px; height: 24px; object-fit: contain" />{nieuw > 0 && <span class="teller">{nieuw > 9 ? '9+' : nieuw}</span>}</button>
        <button type="button" onClick={() => ga('profiel')} aria-label="Jouw profiel" style="width: 48px; height: 48px; padding: 0; border: 3px solid #ffffff; border-radius: 24px; overflow: hidden; background: #e2eff3">{g.foto ? <img src={g.foto} alt="" style="width: 100%; height: 100%; object-fit: cover; display: block" /> : <img src={beeld('pion-' + g.pion)} alt="" style="width: 38px; height: 38px; margin: 2px; object-fit: contain; display: block" />}</button>
      </div>
    </header>
    <main style={`background: ${tab === 'start' ? 'transparent' : '#ffffff'}`}>
      {tab === 'installeren' ? <Installeren terug={() => ga('profiel')} /> : V($)}
      {tab === 'vriend' && <p style="padding: 0 20px 24px"><button type="button" class="link" onClick={$.vriendWeg.tik}>{$.vriendWeg.tekst}</button></p>}
      {tab === 'start' && !isApp() && !localStorage.getItem('tip') && <section class="melding" style="margin: 0 20px 20px; background: #ffffff"><p style="font-weight: 700; display: flex; align-items: center; gap: 12px"><img src={beeld('icoon-gsm-bruin')} alt="" style="height: 36px" />Zet de app als icoon op je gsm, dan vind je hem altijd terug.</p><div style="display: flex; gap: 8px; margin-top: 8px"><button type="button" class="vol" onClick={() => ga('installeren')}>Toon hoe</button><button type="button" class="rand" onClick={() => { localStorage.setItem('tip', '1'); set({}); }}>Niet nu</button></div></section>}
    </main>
    {D.fout && <p role="alert" class="fout"><span>{D.fout}</span><button type="button" class="link" onClick={() => X.meld('')}>Sluit</button></p>}
    <nav aria-label="Hoofdmenu" style={`grid-template-columns: repeat(${NAV.length}, minmax(0, 1fr))`}>
      {NAV.map(([id, naam, icoon]) => <button type="button" onClick={() => ga(id, id === 'log' ? { bewaard: '' } : {})} aria-current={actief === id ? 'page' : undefined} style={`font-size: ${NAV.length > 5 ? 13 : 14}px; background: ${actief === id ? '#e2eff3' : 'transparent'}; color: ${actief === id ? k : '#5b4a40'}`}><img src={beeld(`icoon-${icoon}-bruin`)} alt="" style={`opacity: ${actief === id ? 1 : 0.72}`} />{naam}{id === 'vrienden' && vragen > 0 && <span class="stip" aria-label={vragen + ' verzoeken'}>{vragen}</span>}</button>)}
    </nav>
  </div>;
}
