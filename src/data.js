// Alles wat de app van Firebase leest of ernaar schrijft.
import {
  onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut, deleteUser
} from 'firebase/auth';
import {
  doc, collection, onSnapshot, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc, query, where, orderBy, limit,
  increment, deleteField, writeBatch, runTransaction, arrayUnion, arrayRemove, clearIndexedDbPersistence, terminate
} from 'firebase/firestore';
import { auth, db } from './firebase.js';
import { spelbeeld, doosbeeld, tekening, zetEigenDoos } from './beeld.js';
import { clubdag, verrijk, sorteer, zoekNorm, bggSamen, bggVerschil } from './hulp.js';
import { LIJST } from './start.js';

const leeg = () => ({
  gestart: false, user: null, lid: undefined, beheer: false, bestuurslid: false, mailOk: false,
  inst: undefined, spellen: [], agenda: [], berichten: [], tweede: {}, vrienden: [], leden: {}, alleLeden: false, fotos: {}, affiches: {},
  partijen: [], allePartijen: null, komst: null, vriendKomst: {}, alleKomst: {}, tafels: {}, top5: {}, bestuur: [], beheerders: [], hoofd: false, oudeRegels: false, mails: {}, fout: '',
  weg: [], bgg: null, kast: {}, telling: null, kastOud: false, uitleg: {}, uitlegOud: false
});
export let D = leeg();
let tik = () => {};
export const opWijziging = (f) => { tik = f; };
const zet = (o) => { Object.assign(D, o); tik(); };
export const meld = (fout) => zet({ fout });

const R = (...p) => doc(db, ...p), C = (...p) => collection(db, ...p);
const rij = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }));
let subs = {};
function luister(sleutel, ref, cb, opties = {}, fout = () => {}) {
  if (subs[sleutel]) return;
  subs[sleutel] = onSnapshot(ref, opties, cb, (e) => { delete subs[sleutel]; if (e.code !== 'permission-denied') console.warn(sleutel, e.code); else fout(); });
}
function stop(sleutel) { if (subs[sleutel]) { subs[sleutel](); delete subs[sleutel]; } }
const vraagtOp = new Set();

export const ikId = () => D.user && D.user.uid;
export const paar = (a, b) => (a < b ? a + '_' + b : b + '_' + a);

// ---------- inloggen ----------
onAuthStateChanged(auth, async (user) => {
  Object.values(subs).forEach((f) => f()); subs = {}; vraagtOp.clear();
  D = leeg();
  if (!user) return zet({ gestart: true });
  // Wie het mailadres net bevestigde, heeft soms nog een oud inlogbewijs (tot een uur). De regels
  // kijken daarnaar en weigeren dan alles van het bestuur, dus eerst vernieuwen.
  if (user.emailVerified) {
    try { if (!(await user.getIdTokenResult()).claims.email_verified) await user.getIdToken(true); } catch { /* geen internet: later opnieuw */ }
    if (auth.currentUser !== user) return;
  }
  zet({ user, mailOk: user.emailVerified });
  rollen();
  luister('ik', R('leden', user.uid), (s) => {
    if (!s.exists() && s.metadata.fromCache) return;
    // Een nieuw profiel telt pas als de server het heeft: eerder weigeren de regels alles.
    if (s.metadata.hasPendingWrites && !D.lid) return;
    const lid = s.exists() ? s.data() : null;
    zet({ lid, gestart: true, leden: lid ? { ...D.leden, [user.uid]: lid } : D.leden });
    if (lid && !lid.geblokkeerd) alsLid();
  }, { includeMetadataChanges: true });
  luister('inst', R('club', 'instellingen'), (s) => { if (s.exists() || !s.metadata.fromCache) zet({ inst: s.exists() ? s.data() : null }); });
  luister('spellen', R('club', 'spellen'), (s) => {
    const d = s.exists() ? s.data() : { lijst: [] };
    lijstNu = d.lijst; zet({ weg: d.weg || [] }); tekenSpellen(); haalDozen();
  });
});
let lijstNu = [];
const tekenSpellen = () => zet({ spellen: lijstNu.map(verrijk(spelbeeld, doosbeeld)) });
// Foto's van dozen die het bestuur zelf toevoegde.
function haalDozen() {
  if (D.lid) for (const g of lijstNu) {
    const k = 'd' + g.id + ':' + g.foto;
    if (!g.foto || vraagtOp.has(k)) continue;
    vraagtOp.add(k);
    getDoc(R('dozen', g.id)).then((s) => { if (s.exists()) { zetEigenDoos(g.id, s.data().data); tekenSpellen(); } }, () => vraagtOp.delete(k));
  }
}
async function rollen() {
  const u = auth.currentUser; if (!u) return;
  let vlag = false;
  kijkBeheer();
  if (u.email) luister('rol', R('bestuur', u.email.toLowerCase()), (s) => {
    zet({ bestuurslid: s.exists() });
    // Beheer gekregen of verloren terwijl de app open is.
    const nu = s.exists() && !!s.data().beheer; if (nu !== vlag) { vlag = nu; kijkBeheer(); }
  });
}
// De database zegt wie beheerder is, en wie hoofdbeheerder: enkel die geeft beheersrechten.
export async function kijkBeheer() {
  const u = auth.currentUser, mag = (id) => getDoc(R('beheer', id)).then(() => true, () => false);
  const [beheer, hoofd, oud] = await Promise.all(['ik', 'hoofd', 'proef'].map(mag));
  // Oude regels (van voor de beheersrechten) laten elke naam toe, dus ook "proef".
  if (auth.currentUser === u) zet({ beheer, hoofd: beheer && hoofd, oudeRegels: beheer && oud });
}
function alsLid() {
  const u = ikId(); haalDozen();
  const m = (D.user.email || '').toLowerCase();
  if (localStorage.getItem('mail:' + u) !== m) setDoc(R('prive', u), { mail: m }).then(() => localStorage.setItem('mail:' + u, m), () => {});
  luister('agenda', query(C('agenda'), orderBy('datum')), (s) => { zet({ agenda: rij(s) }); volgKomst(); });
  luister('berichten', query(C('berichten'), orderBy('tijd', 'desc'), limit(30)), (s) => zet({ berichten: rij(s) }));
  luister('tweede', C('tweedehands'), (s) => zet({ tweede: Object.fromEntries(rij(s).map((x) => [x.id, x])) }));
  luister('top5', C('top5'), (s) => {
    const top5 = Object.fromEntries(rij(s).map((x) => [x.id, x.spellen]));
    if (top5Bezig && D.top5[u]) top5[u] = D.top5[u]; // een verlate melding mag de nieuwste keuze niet terugdraaien
    zet({ top5 });
  });
  luister('vrienden', query(C('vrienden'), where('leden', 'array-contains', u)), (s) => { zet({ vrienden: s.docs.map((d) => { const v = d.data(); return { ...v, id: d.id, wie: v.leden.find((x) => x !== u), wacht: d.metadata.hasPendingWrites }; }) }); volgKomst(); }, { includeMetadataChanges: true });
  luister('partijen', query(C('partijen'), where('spelers', 'array-contains', u)), (s) => zet({ partijen: rij(s).sort((a, b) => b.datum.localeCompare(a.datum)) }));
}
export const google = () => signInWithPopup(auth, new GoogleAuthProvider());
export const inloggen = (m, w) => signInWithEmailAndPassword(auth, m.trim(), w);
export async function registreer(m, w) { const r = await createUserWithEmailAndPassword(auth, m.trim(), w); await sendEmailVerification(r.user).catch(() => {}); }
export const nieuwWachtwoord = (m) => sendPasswordResetEmail(auth, m.trim());
export const stuurBevestiging = () => sendEmailVerification(auth.currentUser);
export async function controleerMail() {
  await auth.currentUser.reload(); await auth.currentUser.getIdToken(true);
  zet({ mailOk: auth.currentUser.emailVerified });
  if (D.mailOk) { stop('rol'); await rollen(); }
  return D.mailOk;
}
export async function uitloggen() {
  Object.values(subs).forEach((f) => f()); subs = {};
  await signOut(auth);
  // Op een gedeeld toestel blijft niets achter.
  await terminate(db).then(() => clearIndexedDbPersistence(db)).catch(() => {});
  location.reload();
}

// ---------- rollen en instellingen ----------
export const isBestuur = () => D.beheer || (D.bestuurslid && D.mailOk);
export const mag = (r) => D.beheer || (isBestuur() && !((D.inst && D.inst.rechtenUit) || []).includes(r));
export const toont = (blok) => !((D.inst && D.inst.blokkenUit) || []).includes(blok);
export const bewaarInst = (o) => setDoc(R('club', 'instellingen'), o, { merge: true });

// Uitsnede van een spelbeeld in de zeshoek: x en y in procent, z is de zoom. Staat los van de spellenlijst,
// zodat ze blijft bestaan als die vanuit BoardGameGeek wordt bijgewerkt. Het beeld zelf verandert nooit.
export const GEEN_SNIT = { x: 50, y: 50, z: 1 };
// Een doos krijgt een eigen sleutel: de uitsnede van de oude tekening past daar niet op.
const snitNr = (id) => (doosbeeld(id) ? 'd' + id : id);
export const snit = (id) => ({ ...GEEN_SNIT, ...((D.inst && D.inst.snit) || {})[snitNr(id)] });
export const snitVan = (src) => {
  const g = src && D.spellen.find((s) => s.beeld === src || tekening(s.id) === src);
  return !g ? GEEN_SNIT : g.beeld === src ? snit(g.id) : { ...GEEN_SNIT, ...((D.inst && D.inst.snit) || {})[g.id] };
};
// Welk beeld van dit spel mag in de zeshoeken van de startpagina? Een doos pas als ze in het beheer gekozen is.
// Zolang er niets gekozen is, blijft de oude tekening meedoen.
const zesKeuze = (id) => ((D.inst && D.inst.zesSpel) || {})[id];
export const zesGekozen = (id) => zesKeuze(id) === true;
export const zesBeeld = (id) => (zesKeuze(id) === false ? '' : zesKeuze(id) ? spelbeeld(id) : tekening(id));
export const zetZes = (id, aan) => bewaarInst({ zesSpel: { [id]: aan } });
export const bewaarZes = (id, s) => bewaarInst({ zesSpel: { [id]: true }, snit: { [snitNr(id)]: s ? { x: s.x, y: s.y, z: s.z } : deleteField() } });

// ---------- afgeleide gegevens ----------
export const SPEL = (id) => D.spellen.find((g) => g.id === id);
export const spelnaam = (id) => (SPEL(id) || {}).naam || 'Een spel dat niet meer in onze lijst staat';
// Verkochte spellen verdwijnen uit het aanbod.
export const aanbod = () => D.spellen.filter((g) => !(D.tweede[g.id] && D.tweede[g.id].verkocht));
export const komend = () => D.agenda.filter((a) => a.datum >= clubdag());
export const volgende = () => komend().find((a) => a.soort === 'spelavond');
export const marathon = () => komend().find((a) => a.soort === 'marathon');
// De avond waarvoor het bestuur noteert: vandaag als er iets is, anders de volgende spelavond.
export const speelavond = () => D.agenda.find((a) => a.datum === clubdag() && a.soort !== 'activiteit') || volgende();
export const vriendIds = () => D.vrienden.filter((v) => v.ok).map((v) => v.wie);

// ---------- leden en foto's ----------
export function lidVan(uid) {
  if (D.leden[uid]) return D.leden[uid];
  if (!vraagtOp.has('l' + uid)) {
    vraagtOp.add('l' + uid);
    getDoc(R('leden', uid)).then((s) => zet({ leden: { ...D.leden, [uid]: s.exists() ? s.data() : { naam: 'Oud-lid', pion: 'ridder', foto: 0, weg: true } } }), () => {});
  }
  return { naam: '…', pion: 'ridder', foto: 0 };
}
export const naamVan = (uid) => (uid === ikId() ? 'Jij' : lidVan(uid).naam);
export function fotoVan(uid) {
  const l = lidVan(uid); if (!l.foto) return '';
  const k = uid + l.foto;
  if (D.fotos[k]) return D.fotos[k];
  if (!vraagtOp.has('f' + k)) { vraagtOp.add('f' + k); getDoc(R('fotos', uid)).then((s) => s.exists() && zet({ fotos: { ...D.fotos, [k]: s.data().data } }), () => {}); }
  return '';
}
export function haalLeden() {
  luister('leden', C('leden'), (s) => zet({ alleLeden: true, leden: { ...D.leden, ...Object.fromEntries(s.docs.map((d) => [d.id, d.data()])) } }));
}
export const maakProfiel = (naam, pion) => setDoc(R('leden', ikId()), { naam: naam.trim(), pion, foto: 0, sinds: Date.now() });
export const wijzigProfiel = (o) => updateDoc(R('leden', ikId()), o);
export async function zetFoto(data) {
  const u = ikId(), v = Date.now();
  await setDoc(R('fotos', u), { data });
  D.fotos = { ...D.fotos, [u + v]: data };
  await wijzigProfiel({ foto: v });
}
export async function wisFoto(uid = ikId()) { await updateDoc(R('leden', uid), { foto: 0 }); await deleteDoc(R('fotos', uid)); }
export const magNuWeg = () => Date.now() - new Date(D.user.metadata.lastSignInTime).getTime() < 4 * 60e3;
export async function verwijderAccount() {
  const u = ikId(), user = auth.currentUser;
  const weg = [R('fotos', u), R('prive', u), ...(D.top5[u] ? [R('top5', u)] : []), ...D.vrienden.map((v) => R('vrienden', v.id)), ...D.agenda.filter((a) => a.soort === 'spelavond').map((a) => R('komst', a.id, 'leden', u))];
  for (const t of Object.values(D.tweede)) if (t.voor === u && !t.verkocht) await updateDoc(R('tweedehands', t.id), { voor: '' });
  for (const p of D.partijen) if (p.door === u) weg.push(R('partijen', p.id));
  for (const r of weg) await deleteDoc(r);
  await deleteDoc(R('uitleg', u)).catch(() => {});
  await deleteDoc(R('leden', u));
  await deleteUser(user);
}

// ---------- vrienden, komst, partijen ----------
export const vraagVriend = (uid) => { const u = ikId(); return setDoc(R('vrienden', paar(u, uid)), { leden: [u, uid].sort(), van: u, ok: false }); };
export const aanvaard = (id) => updateDoc(R('vrienden', id), { ok: true });
export const geenVriend = (id) => deleteDoc(R('vrienden', id));
let volgt = '';
function volgKomst() {
  const a = volgende(); if (!a) return;
  if (volgt !== a.id) { for (const k of Object.keys(subs)) if (k.startsWith('k:')) stop(k); volgt = a.id; D.komst = null; D.vriendKomst = {}; }
  // Pas volgen als de server de vriendschap kent, anders weigert ze en blijft de vriend onzichtbaar.
  const vr = D.vrienden.filter((v) => v.ok && !v.wacht).map((v) => v.wie);
  luister('k:ik', R('komst', a.id, 'leden', ikId()), (s) => zet({ komst: s.exists() ? s.data() : null }));
  for (const k of Object.keys(subs)) if (k.startsWith('k:v:') && !vr.includes(k.slice(4))) { stop(k); const n = { ...D.vriendKomst }; delete n[k.slice(4)]; zet({ vriendKomst: n }); }
  for (const v of vr) luister('k:v:' + v, R('komst', a.id, 'leden', v), (s) => { const n = { ...D.vriendKomst }; if (s.exists()) n[v] = s.data(); else delete n[v]; zet({ vriendKomst: n }); });
}
export const kom = (keuze = '', spel = '') => setDoc(R('komst', volgende().id, 'leden', ikId()), { keuze, spel });
export const komNiet = () => deleteDoc(R('komst', volgende().id, 'leden', ikId()));
export const bewaarPartij = (p) => addDoc(C('partijen'), { ...p, door: ikId() });
export const wisPartij = (id) => deleteDoc(R('partijen', id));
export const reserveer = (id, voor) => updateDoc(R('tweedehands', id), { voor });

// ---------- bestuur ----------
export const volgAlleKomst = (avond) => avond && luister('ak:' + avond, C('komst', avond, 'leden'), (s) => zet({ alleKomst: { ...D.alleKomst, [avond]: rij(s) } }));
export const volgTafels = () => luister('tafels', C('tafel'), (s) => zet({ tafels: Object.fromEntries(rij(s).map((t) => [t.id, t])) }));
export const opTafel = (avond) => (D.tafels[avond] && D.tafels[avond].spellen) || {};
// x = 1 of -1; een grotere aftrek haalt het spel helemaal weg.
export function noteer(avond, spel, x) {
  const nu = opTafel(avond.id)[spel];
  if (x < 0 && !nu) return Promise.resolve();
  const v = x < 0 && nu.n + x <= 0 ? deleteField() : x < 0 ? { n: increment(-1) } : { n: increment(1), om: Date.now(), door: ikId() };
  return setDoc(R('tafel', avond.id), { datum: avond.datum, spellen: { [spel]: v } }, { merge: true });
}
export function populariteit(jaar) {
  const p = {};
  for (const t of Object.values(D.tafels)) if (t.datum.startsWith(jaar)) for (const [id, s] of Object.entries(t.spellen || {})) if (s.n > 0) { p[id] = p[id] || { a: 0, k: 0 }; p[id].a++; p[id].k += s.n; }
  return p;
}
export const stuurBericht = (titel, tekst) => addDoc(C('berichten'), { titel: titel.trim(), tekst: tekst.trim(), door: ikId(), tijd: Date.now() });
export const wisBericht = (id) => deleteDoc(R('berichten', id));
export async function zetActiviteit(a, affiche, id) {
  const r = id ? R('agenda', id) : doc(C('agenda'));
  if (affiche) await setDoc(R('affiches', r.id), { data: affiche });
  await setDoc(r, { ...a, affiche: affiche ? Date.now() : a.affiche || 0 });
}
export async function wisActiviteit(a) { if (a.affiche) await deleteDoc(R('affiches', a.id)); await deleteDoc(R('agenda', a.id)); }
export function afficheVan(id, v) {
  const k = id + v; if (D.affiches[k]) return D.affiches[k];
  if (!vraagtOp.has('a' + k)) { vraagtOp.add('a' + k); getDoc(R('affiches', id)).then((s) => s.exists() && zet({ affiches: { ...D.affiches, [k]: s.data().data } }), () => {}); }
  return '';
}
export async function zetFlyer(data) { await setDoc(R('affiches', 'flyer'), { data }); await bewaarInst({ flyer: Date.now() }); }
export const wisFlyer = async () => { await bewaarInst({ flyer: 0 }); await deleteDoc(R('affiches', 'flyer')); };
export const teKoop = (id) => setDoc(R('tweedehands', id), { prijs: null, voor: '', verkocht: false });
export const nietTeKoop = (id) => deleteDoc(R('tweedehands', id));
export const zetPrijs = (id, prijs) => updateDoc(R('tweedehands', id), { prijs });
export const zetVerkocht = (id, verkocht) => updateDoc(R('tweedehands', id), { verkocht });
// Meteen tonen en steeds van de laatste stand vertrekken, anders gaat er bij snel tikken een keuze verloren.
let top5Bezig = 0;
export async function zetTop5(spellen) {
  const u = ikId(), vorig = D.top5[u]; top5Bezig++;
  zet({ top5: { ...D.top5, [u]: spellen } });
  try { await setDoc(R('top5', u), { spellen }); } catch (e) { if (ikId() === u) zet({ top5: { ...D.top5, [u]: vorig || [] } }); throw e; } finally { top5Bezig--; }
}
export const wisselTop5 = (id) => { const t = D.top5[ikId()] || []; return t.includes(id) ? zetTop5(t.filter((x) => x !== id)) : t.length < 5 ? zetTop5([...t, id]) : Promise.resolve(); };

// ---------- spelbeheer ----------
// De lijst staat in één document. Alles gaat via een transactie, zodat twee bestuursleden elkaars werk niet overschrijven.
// vast = in de app aangepast, BoardGameGeek blijft er dan af. weg = in de app verwijderd, komt niet vanzelf terug.
const kaal = ({ id, naam, min, max, kort, lang, w, uit, vast, foto, kijk }) => ({ id, naam, min, max, kort, lang, w: w ?? 2, uit: uit || [], ...(vast ? { vast: true } : {}), ...(foto ? { foto } : {}), ...(kijk === undefined ? {} : { kijk }) });
const opLijst = (f) => runTransaction(db, async (t) => {
  const s = await t.get(R('club', 'spellen')), o = s.exists() ? s.data() : {}, weg = o.weg || [], n = f(o.lijst || [], weg);
  t.set(R('club', 'spellen'), { lijst: sorteer(n.lijst).map(kaal), weg: (n.weg || weg).map(kaal) });
  return n;
});
// In de kijker: bij het spel zelf bewaard (tijdstip, of 0 voor niet), zodat het hele bestuur het kan kiezen.
// Spellen zonder dat veld volgen de oude keuze uit de instellingen.
export const MAXKIJK = 3;
const kijkTijd = (g) => g.kijk ?? ((D.inst && D.inst.kijker) || []).indexOf(g.id) + 1;
const inKijker = (l) => l.filter((g) => kijkTijd(g) > 0).sort((a, b) => kijkTijd(a) - kijkTijd(b));
export const kijker = () => inKijker(aanbod()).slice(0, MAXKIJK).map((g) => g.id);
export const wisselKijker = (id) => opLijst((l) => {
  const verkocht = (g) => D.tweede[g.id] && D.tweede[g.id].verkocht, nu = inKijker(l.filter((g) => !verkocht(g))).map((g) => g.id), aan = nu.includes(id);
  if (!aan && nu.length >= MAXKIJK) return { lijst: l, vol: true };
  return { lijst: l.map((g) => (g.id === id ? { ...g, kijk: aan ? 0 : Date.now() } : g)) };
});
// Zonder eerdere import is de startlijst wat BoardGameGeek ons het laatst gaf.
export const bggLijst = () => (D.bgg ? D.bgg.lijst : LIJST);
export const verschillen = () => bggVerschil(aanbod(), bggLijst());
export function volgKast() {
  luister('bgg', R('club', 'bgg'), (s) => zet({ bgg: s.exists() ? s.data() : null }));
  luister('kast', C('kast'), (s) => { const k = Object.fromEntries(rij(s).map((x) => [x.id, x])), { telling, ...kast } = k; zet({ kast, telling: telling || null, kastOud: false }); }, {}, () => zet({ kastOud: true }));
}
const zelfdeNaam = (n) => (g) => zoekNorm(g.naam) === zoekNorm(n);
export const kentNaam = (naam, behalve) => D.spellen.find((g) => g.id !== behalve && zelfdeNaam(naam)(g));
export async function spelBij(o, foto) {
  // Kennen we het spel al van BoardGameGeek, dan houdt het zijn nummer en dus ook zijn afbeelding.
  const oud = D.weg.find(zelfdeNaam(o.naam)) || bggLijst().find(zelfdeNaam(o.naam)) || { id: 'eigen' + Date.now(), w: 2, uit: [] };
  const extra = foto ? await bewaarDoos(oud.id, foto) : {};
  await opLijst((l, weg) => ({ lijst: [...l.filter((g) => g.id !== oud.id), { ...oud, ...o, ...extra, vast: true }], weg: weg.filter((g) => g.id !== oud.id) }));
  return oud.id;
}
async function bewaarDoos(id, data) { await setDoc(R('dozen', id), { data }); return { foto: Date.now() }; }
export async function spelWijzig(id, o, foto) {
  const extra = foto ? await bewaarDoos(id, foto) : {};
  return opLijst((l) => ({ lijst: l.map((g) => (g.id === id ? { ...g, ...o, ...extra, vast: true } : g)) }));
}
export const spelWeg = (id) => opLijst((l, weg) => ({ lijst: l.filter((g) => g.id !== id), weg: [...weg.filter((g) => g.id !== id), ...l.filter((g) => g.id === id)] }));
export const spelTerug = (id) => opLijst((l, weg) => {
  const g = weg.find((x) => x.id === id) || bggLijst().find((x) => x.id === id);
  return { lijst: g && !l.some((x) => x.id === id) ? [...l, { ...g, vast: true }] : l, weg: weg.filter((x) => x.id !== id) };
});
export async function neemBggOver(bgg) {
  const vorig = bggLijst();
  const n = await opLijst((l, weg) => bggSamen(l, weg, vorig, bgg));
  await setDoc(R('club', 'bgg'), { lijst: bgg.map(kaal), tijd: Date.now() });
  return n;
}
export const zetKast = (id, o) => setDoc(R('kast', id), { ...o, door: ikId(), tijd: Date.now() }, { merge: true });
export const startTelling = () => setDoc(R('kast', 'telling'), { start: Date.now(), klaar: 0, door: ikId(), gezien: {} });
export async function zetGezien(id, ja) {
  await updateDoc(R('kast', 'telling'), { ['gezien.' + id]: ja ? ikId() : deleteField() });
  if (ja && D.kast[id] && D.kast[id].staat === 'kwijt') await zetKast(id, { staat: '' });
}
export const sluitTelling = () => updateDoc(R('kast', 'telling'), { klaar: Date.now() });

// Wie van het bestuur kan welk spel uitleggen: één document per persoon.
export const volgUitleg = () => luister('uitleg', C('uitleg'), (s) => zet({ uitleg: Object.fromEntries(rij(s).map((x) => [x.id, x.spellen || []])), uitlegOud: false }), {}, () => zet({ uitlegOud: true }));
export const uitleggers = (id) => Object.keys(D.uitleg).filter((u) => D.uitleg[u].includes(id));
export const wisselUitleg = (id) => setDoc(R('uitleg', ikId()), { spellen: (D.uitleg[ikId()] || []).includes(id) ? arrayRemove(id) : arrayUnion(id) }, { merge: true });

// ---------- beheer ----------
export function volgBeheer() {
  volgKast();
  haalLeden();
  luister('bestuurslijst', C('bestuur'), (s) => zet({ bestuur: rij(s).map((x) => x.id).sort(), beheerders: rij(s).filter((x) => x.beheer).map((x) => x.id) }));
  luister('mails', C('prive'), (s) => zet({ mails: Object.fromEntries(rij(s).map((x) => [x.id, x.mail])) }));
}
export const haalPartijen = () => getDocs(query(C('partijen'), orderBy('datum', 'desc'), limit(3000))).then((s) => zet({ allePartijen: rij(s) }), () => {});
export const zetBestuur = (mail) => setDoc(R('bestuur', mail), { sinds: Date.now() });
export const zetBeheerder = (mail, beheer) => updateDoc(R('bestuur', mail), { beheer });
export async function wisBestuur(mail) {
  await deleteDoc(R('bestuur', mail));
  const uid = Object.keys(D.mails).find((u) => D.mails[u] === mail);
  if (uid && D.top5[uid]) await deleteDoc(R('top5', uid));
  if (uid) await deleteDoc(R('uitleg', uid)).catch(() => {});
}
export const blokkeer = (uid, geblokkeerd) => updateDoc(R('leden', uid), { geblokkeerd });
export async function startklaar(lijst, verkoop, agenda, flyer) {
  const b = writeBatch(db);
  b.set(R('club', 'spellen'), { lijst });
  agenda.forEach((a) => b.set(R('agenda', a.datum + '-' + a.soort), a));
  verkoop.forEach((id) => b.set(R('tweedehands', id), { prijs: null, voor: '', verkocht: false }));
  b.set(R('affiches', 'flyer'), { data: flyer });
  b.set(R('club', 'instellingen'), { titel: 'Volgende spelavond', formulier: '', inkom: '€ 2', flyer: Date.now(), kijker: [], rechtenUit: [], blokkenUit: [] });
  await b.commit();
}
