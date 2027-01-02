// Test de beveiliging: npm run test:regels (heeft de Firestore-emulator nodig)
import { readFileSync } from 'node:fs';
import { test, before, after, beforeEach } from 'node:test';
import { initializeTestEnvironment as start, assertFails as nee, assertSucceeds as ja } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, query, where } from 'firebase/firestore';
let env;
const wie = (uid, mail, ok = true) => env.authenticatedContext(uid, { email: mail, email_verified: ok }).firestore();
const A = () => wie('anke', 'anke@x.be'), B = () => wie('bram', 'bram@x.be'), T = () => wie('tom', 'tom@x.be');
const BEH = () => wie('baas', 'baas@x.be');
const lid = (naam) => ({ naam, pion: 'ridder', foto: 0, sinds: 1 });
const foto = 'data:image/jpeg;base64,abc';
before(async () => {
  env = await start({ projectId: 'demo-regels', firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync('firestore.rules', 'utf8').replace("'BEHEER_MAILADRES'", "'baas@x.be'") } });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => {
    const d = c.firestore(), z = (p, v) => setDoc(doc(d, p), v);
    await z('club/instellingen', { rechtenUit: ['agenda'] });
    await z('bestuur/bram@x.be', { sinds: 1 });
    for (const [u, n] of [['anke', 'Anke'], ['bram', 'Bram'], ['tom', 'Tom'], ['baas', 'Baas']]) await z('leden/' + u, lid(n));
    await z('leden/stout', { ...lid('Stout'), geblokkeerd: true });
    await z('prive/anke', { mail: 'anke@x.be' });
    await z('vrienden/anke_bram', { leden: ['anke', 'bram'], van: 'anke', ok: true });
    await z('vrienden/anke_tom', { leden: ['anke', 'tom'], van: 'anke', ok: false });
    await z('komst/a1/leden/anke', { keuze: 'spel', spel: '1' });
    await z('tweedehands/9', { prijs: 8, voor: '' });
    await z('partijen/p', { door: 'anke', spelers: ['anke', 'bram'], spel: '1' });
  });
});
test('niet ingelogd ziet niets', async () => {
  const d = env.unauthenticatedContext().firestore();
  for (const p of ['club/instellingen', 'leden/anke', 'agenda/x', 'partijen/p']) await nee(getDoc(doc(d, p)));
});
test('beheer enkel voor het juiste, bevestigde adres', async () => {
  await ja(getDoc(doc(BEH(), 'beheer/ik')));
  await nee(getDoc(doc(B(), 'beheer/ik')));
  await nee(getDoc(doc(wie('vals', 'baas@x.be', false), 'beheer/ik')));
  await ja(setDoc(doc(BEH(), 'bestuur/anke@x.be'), { sinds: 1 }));
  await nee(setDoc(doc(B(), 'bestuur/tom@x.be'), { sinds: 1 }));
  await nee(getDocs(collection(B(), 'bestuur')));
  await nee(setDoc(doc(B(), 'club/instellingen'), {}));
  await ja(setDoc(doc(BEH(), 'club/instellingen'), {}));
});
test('bestuur: rechten, schakelaars en bevestigd adres', async () => {
  const b = { titel: 't', tekst: 'x', door: 'bram', tijd: 1 };
  await ja(setDoc(doc(B(), 'berichten/1'), b));
  await nee(setDoc(doc(wie('bram', 'bram@x.be', false), 'berichten/2'), b));
  await nee(setDoc(doc(A(), 'berichten/3'), { ...b, door: 'anke' }));
  await nee(setDoc(doc(B(), 'agenda/1'), { titel: 'x' }));
  await ja(setDoc(doc(BEH(), 'agenda/1'), { titel: 'x' }));
  await ja(setDoc(doc(B(), 'tafel/a1'), { spellen: {} }));
  await nee(setDoc(doc(A(), 'tafel/a1'), { spellen: {} }));
  await nee(getDoc(doc(A(), 'tafel/a1')));
  await ja(setDoc(doc(B(), 'top5/bram'), { spellen: ['1'] }));
  await nee(setDoc(doc(B(), 'top5/bram'), { spellen: ['1', '2', '3', '4', '5', '6'] }));
  await nee(setDoc(doc(A(), 'top5/anke'), { spellen: ['1'] }));
});
test('profiel, foto en mailadres', async () => {
  const n = wie('nieuw', 'nieuw@x.be', false);
  await nee(getDocs(collection(n, 'leden')));
  await ja(getDoc(doc(n, 'leden/nieuw')));
  await ja(setDoc(doc(n, 'leden/nieuw'), lid('Nieuw')));
  await ja(getDocs(collection(n, 'leden')));
  await nee(setDoc(doc(n, 'leden/ander'), lid('X')));
  await ja(setDoc(doc(n, 'prive/nieuw'), { mail: 'nieuw@x.be' }));
  await nee(setDoc(doc(n, 'prive/nieuw'), { mail: 'baas@x.be' }));
  await nee(getDoc(doc(B(), 'prive/anke')));
  await ja(getDoc(doc(BEH(), 'prive/anke')));
  await ja(setDoc(doc(A(), 'fotos/anke'), { data: foto }));
  await nee(setDoc(doc(A(), 'fotos/bram'), { data: foto }));
  await nee(setDoc(doc(A(), 'fotos/anke'), { data: 'data:text/html;base64,xxxxxxxx' }));
  await nee(setDoc(doc(A(), 'fotos/anke'), { data: foto + 'a'.repeat(150000) }));
  await nee(deleteDoc(doc(B(), 'fotos/anke')));
  await ja(deleteDoc(doc(BEH(), 'fotos/anke')));
  await nee(updateDoc(doc(A(), 'leden/bram'), { naam: 'X' }));
  await nee(updateDoc(doc(BEH(), 'leden/bram'), { naam: 'X' }));
  await ja(updateDoc(doc(BEH(), 'leden/bram'), { geblokkeerd: true }));
});
test('geblokkeerd lid kan niets en kan zich niet deblokkeren', async () => {
  const s = wie('stout', 'stout@x.be');
  await nee(getDocs(collection(s, 'leden')));
  await nee(updateDoc(doc(s, 'leden/stout'), { geblokkeerd: false }));
  await nee(deleteDoc(doc(s, 'leden/stout')));
  await nee(setDoc(doc(s, 'leden/stout'), lid('Weer')));
});
test('vrienden: vragen en aanvaarden', async () => {
  await ja(getDocs(query(collection(A(), 'vrienden'), where('leden', 'array-contains', 'anke'))));
  await nee(getDocs(query(collection(A(), 'vrienden'), where('leden', 'array-contains', 'tom'))));
  await nee(updateDoc(doc(A(), 'vrienden/anke_tom'), { ok: true }));
  await ja(updateDoc(doc(T(), 'vrienden/anke_tom'), { ok: true }));
  await nee(setDoc(doc(B(), 'vrienden/bram_tom'), { leden: ['bram', 'tom'], van: 'bram', ok: true }));
  await ja(setDoc(doc(B(), 'vrienden/bram_tom'), { leden: ['bram', 'tom'], van: 'bram', ok: false }));
  await nee(setDoc(doc(B(), 'vrienden/tom_bram'), { leden: ['tom', 'bram'], van: 'bram', ok: false }));
  await nee(deleteDoc(doc(T(), 'vrienden/anke_bram')));
});
test('komst: enkel vrienden en bestuur', async () => {
  await ja(getDoc(doc(B(), 'komst/a1/leden/anke')));
  await nee(getDoc(doc(T(), 'komst/a1/leden/anke')));
  await ja(getDoc(doc(A(), 'komst/a1/leden/bram')));
  await ja(getDocs(collection(B(), 'komst/a1/leden')));
  await nee(getDocs(collection(A(), 'komst/a1/leden')));
  await ja(setDoc(doc(T(), 'komst/a1/leden/tom'), { keuze: 'geen', spel: '' }));
  await nee(setDoc(doc(T(), 'komst/a1/leden/anke'), { keuze: 'geen', spel: '' }));
});
test('2dehands reserveren', async () => {
  await ja(updateDoc(doc(A(), 'tweedehands/9'), { voor: 'anke' }));
  await nee(updateDoc(doc(T(), 'tweedehands/9'), { voor: 'tom' }));
  await nee(updateDoc(doc(T(), 'tweedehands/9'), { voor: '' }));
  await nee(updateDoc(doc(A(), 'tweedehands/9'), { prijs: 0 }));
  await ja(updateDoc(doc(A(), 'tweedehands/9'), { voor: '' }));
  await ja(updateDoc(doc(B(), 'tweedehands/9'), { prijs: 5 }));
});
test('partijen', async () => {
  const p = { door: 'anke', spel: '1', datum: '2027-01-08', spelers: ['anke', 'bram'], gasten: ['Oma'], won: 'anke', score: 8 };
  await ja(setDoc(doc(A(), 'partijen/1'), p));
  await nee(setDoc(doc(A(), 'partijen/2'), { ...p, spelers: ['anke', 'tom'] }));
  await nee(setDoc(doc(A(), 'partijen/3'), { ...p, score: 11 }));
  await nee(setDoc(doc(B(), 'partijen/4'), p));
  await ja(getDoc(doc(B(), 'partijen/p')));
  await nee(getDoc(doc(T(), 'partijen/p')));
  await ja(getDocs(query(collection(B(), 'partijen'), where('spelers', 'array-contains', 'bram'))));
  await ja(getDocs(collection(BEH(), 'partijen')));
  await nee(deleteDoc(doc(B(), 'partijen/p')));
  await ja(deleteDoc(doc(A(), 'partijen/p')));
});
test('partij met zeven vrienden blijft binnen de grens van de regels', async () => {
  const v = ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7'];
  await env.withSecurityRulesDisabled(async (c) => { for (const x of v) await setDoc(doc(c.firestore(), 'vrienden/anke_' + x), { leden: ['anke', x], van: x, ok: true }); });
  await ja(setDoc(doc(A(), 'partijen/8'), { door: 'anke', spel: '1', datum: '2027-01-08', spelers: ['anke', ...v], gasten: [], won: '', score: 8 }));
});
test('beheersrechten: enkel de hoofdbeheerder geeft ze, en ze werken', async () => {
  await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), 'prive/baas'), { mail: 'baas@x.be' }); await setDoc(doc(c.firestore(), 'bestuur/tom@x.be'), { sinds: 1 }); });
  await nee(updateDoc(doc(B(), 'bestuur/bram@x.be'), { beheer: true }));
  await nee(getDoc(doc(BEH(), 'beheer/proef')));
  await ja(getDoc(doc(BEH(), 'beheer/hoofd')));
  await ja(updateDoc(doc(BEH(), 'bestuur/bram@x.be'), { beheer: true }));
  // Bram is nu beheerder
  await ja(getDoc(doc(B(), 'beheer/ik')));
  await nee(getDoc(doc(B(), 'beheer/hoofd')));
  await nee(getDoc(doc(wie('bram', 'bram@x.be', false), 'beheer/ik')));
  await ja(setDoc(doc(B(), 'club/instellingen'), { titel: 'x' }, { merge: true }));
  await ja(setDoc(doc(B(), 'agenda/1'), { titel: 'x' }));
  await ja(getDocs(collection(B(), 'bestuur')));
  await ja(getDocs(collection(B(), 'prive')));
  await ja(getDocs(collection(B(), 'partijen')));
  await ja(setDoc(doc(B(), 'bestuur/anke@x.be'), { sinds: 1 }));
  await ja(deleteDoc(doc(B(), 'bestuur/anke@x.be')));
  await ja(updateDoc(doc(B(), 'leden/tom'), { geblokkeerd: true }));
  // maar maakt geen andere beheerders en raakt de hoofdbeheerder niet
  await nee(setDoc(doc(B(), 'bestuur/anke@x.be'), { sinds: 1, beheer: true }));
  await nee(updateDoc(doc(B(), 'bestuur/tom@x.be'), { beheer: true }));
  await nee(updateDoc(doc(B(), 'leden/baas'), { geblokkeerd: true }));
  await ja(updateDoc(doc(BEH(), 'bestuur/tom@x.be'), { beheer: true }));
  await nee(deleteDoc(doc(B(), 'bestuur/tom@x.be')));
  await nee(updateDoc(doc(B(), 'bestuur/tom@x.be'), { beheer: false }));
  await nee(setDoc(doc(B(), 'bestuur/tom@x.be'), { sinds: 2 }));
  await nee(setDoc(doc(T(), 'club/instellingen'), {})); // Tom is beheerder maar geblokkeerd
  // afgenomen: meteen gedaan
  await ja(updateDoc(doc(BEH(), 'bestuur/bram@x.be'), { beheer: false }));
  await nee(getDoc(doc(B(), 'beheer/ik')));
  await nee(setDoc(doc(B(), 'club/instellingen'), {}));
  await ja(setDoc(doc(B(), 'top5/bram'), { spellen: ['1'] }));
});
test('spelbeheer: bestuur houdt lijst, kast en dozen bij; leden niet', async () => {
  const l = { lijst: [{ id: '1', naam: 'x' }], weg: [] }, k = { staat: 'kwijt', door: 'bram', tijd: 1 };
  await ja(setDoc(doc(B(), 'club/spellen'), l));
  await nee(setDoc(doc(A(), 'club/spellen'), l));
  await nee(setDoc(doc(B(), 'club/spellen'), { ...l, x: 1 }));
  await nee(deleteDoc(doc(B(), 'club/spellen')));
  await nee(setDoc(doc(B(), 'club/bgg'), l));
  await nee(setDoc(doc(B(), 'club/instellingen'), l));
  await ja(setDoc(doc(B(), 'kast/1'), k));
  await ja(getDocs(collection(B(), 'kast')));
  await ja(setDoc(doc(B(), 'kast/telling'), { start: 1, klaar: 0, door: 'bram', gezien: {} }));
  await ja(updateDoc(doc(B(), 'kast/telling'), { 'gezien.1': 'bram' }));
  await nee(getDoc(doc(A(), 'kast/1')));
  await nee(setDoc(doc(A(), 'kast/1'), k));
  await ja(setDoc(doc(B(), 'dozen/1'), { data: foto }));
  await nee(setDoc(doc(B(), 'dozen/1'), { data: 'https://x' }));
  await ja(getDoc(doc(A(), 'dozen/1')));
  await nee(setDoc(doc(A(), 'dozen/1'), { data: foto }));
  await ja(setDoc(doc(BEH(), 'club/instellingen'), { rechtenUit: ['spellen'] }));
  await nee(setDoc(doc(B(), 'club/spellen'), l));
  await nee(getDoc(doc(B(), 'kast/1')));
});
test('uitleg: elk bestuurslid enkel voor zichzelf, leden niet', async () => {
  const s = { spellen: ['1'] };
  await ja(setDoc(doc(B(), 'uitleg/bram'), s)); await ja(getDocs(collection(B(), 'uitleg')));
  await nee(setDoc(doc(B(), 'uitleg/anke'), s)); await nee(setDoc(doc(A(), 'uitleg/anke'), s)); await nee(getDoc(doc(A(), 'uitleg/bram')));
  await nee(setDoc(doc(B(), 'uitleg/bram'), { ...s, x: 1 })); await ja(deleteDoc(doc(A(), 'uitleg/anke')));
  await ja(deleteDoc(doc(BEH(), 'uitleg/bram')));
});
