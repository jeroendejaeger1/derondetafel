// Test de koppeling met Google Agenda: een nagebootste agenda tegen de Firestore-testdatabase.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const BASIS = 'http://127.0.0.1:8080';
let ev, props, log, G, n, klok;
const fetchSync = (url, o) => {
  const a = ['-s', '-X', (o.method || 'get').toUpperCase(), '-w', '\n%{http_code}', '-H', 'Authorization: Bearer owner', '-H', 'content-type: application/json', '-g'];
  if (o.payload) a.push('-d', o.payload);
  const t = execFileSync('curl', [...a, url.replace('https://firestore.googleapis.com', BASIS)]).toString(), i = t.lastIndexOf('\n');
  return { getResponseCode: () => +t.slice(i + 1), getContentText: () => t.slice(0, i) };
};
const zet = (id, o) => { const u = JSON.parse(JSON.stringify({ ...(ev[id] || {}), ...o })); for (const k of ['start', 'end']) if (u[k]) { for (const x in u[k]) if (u[k][x] === null) delete u[k][x]; if (u[k].dateTime && !/Z|\+/.test(u[k].dateTime)) u[k].dateTime += zone(u[k].dateTime); } ev[id] = { status: 'confirmed', ...u, id, updated: new Date(klok += 1000).toISOString() }; return ev[id]; };
const zone = (s) => (/-(04|05|06|07|08|09|10)-/.test(s) ? '+02:00' : '+01:00');
const fmt = (d, z, p) => { const x = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((q) => [q.type, q.value])); return p === 'HH:mm' ? `${x.hour}:${x.minute}` : `${x.year}-${x.month}-${x.day}`; };
const over = (d) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
const app = () => G.haalApp();
const run = (proef = false) => { log = []; G.gelijkzetten(proef); return log; };
beforeEach(async () => {
  await fetch(`${BASIS}/emulator/v1/projects/derondetafel-c4800/databases/(default)/documents`, { method: 'DELETE' });
  ev = {}; props = {}; log = []; n = 0; klok = Date.now();
  G = vm.createContext({
    Logger: { log: (t) => log.push(t) }, LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => ({ ...props }), setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    ScriptApp: { getOAuthToken: () => 'x' }, UrlFetchApp: { fetch: fetchSync }, Utilities: { formatDate: fmt, getUuid: () => 'id-' + ++n },
    Calendar: { CalendarList: { list: () => ({ items: [{ id: 'c', summary: 'De Ronde Tafel', accessRole: 'owner' }] }) }, Events: {
      list: (c, o) => ({ items: Object.values(ev).filter((e) => e.status !== 'cancelled' && (e.start.date || e.start.dateTime.slice(0, 10)) >= o.timeMin.slice(0, 10)) }),
      get: (c, id) => { if (!ev[id]) throw new Error('Not Found'); return ev[id]; }, insert: (e) => zet('nieuw' + ++n, e), patch: (e, c, id) => zet(id, e), remove: (c, id) => { ev[id].status = 'cancelled'; } } }
  });
  vm.runInContext(readFileSync('agenda/agenda.gs', 'utf8'), G);
});
const A = over(20), avond = (id, o = {}) => G.zetApp(id, { soort: 'spelavond', titel: 'Spelavond', datum: A, van: '20:00', tot: '', plaats: '', tekst: '', affiche: 0, ...o });
const T = (d, u) => ({ dateTime: `${d}T${u}:00${zone(d)}` });

test('agenda zoeken op naam of mailadres', () => { for (const x of ['de ronde tafel', 'C']) { G.AGENDA_NAAM = x; assert.equal(G.zoekAgenda(), 'c'); } G.AGENDA_NAAM = 'Anders'; assert.throws(() => G.zoekAgenda(), /Ik vind geen agenda/); });
test('voorbeeld wijzigt niets', () => { avond('a'); zet('e', { summary: 'Quiz', start: { date: over(5) }, end: { date: over(6) } }); assert.equal(run(true).length, 3); assert.equal(Object.keys(app()).length, 1); assert.equal(Object.keys(ev).length, 1); assert.deepEqual(props, {}); });
test('nieuw in beide richtingen, daarna rustig', () => {
  avond('a'); zet('e', { summary: 'Quiz', location: 'Bib', description: '<b>Leuk</b><br>Kom &amp; speel', start: T(over(5), '19:30'), end: T(over(5), '22:00') });
  run(); const q = Object.values(app()).find((x) => x.w.titel === 'Quiz');
  assert.deepEqual({ ...q.w }, { titel: 'Quiz', datum: over(5), van: '19:30', tot: '22:00', plaats: 'Bib', tekst: 'Leuk\nKom & speel' }); assert.equal(q.soort, 'activiteit');
  const e = Object.values(ev).find((x) => x.summary === 'Spelavond'); assert.ok(e.start.dateTime.startsWith(A + 'T20:00')); assert.ok(e.end.dateTime.startsWith(A + 'T23:00'));
  assert.deepEqual(run(), ['Alles is al gelijk.']); assert.equal(app().a.w.tot, '');
});
test('bestaande dubbele wordt gekoppeld', () => { avond('a'); zet('e', { summary: 'Clubavond januari', location: 'Zaal', start: T(A, '20:00'), end: T(A, '23:30') }); run(); assert.equal(Object.keys(app()).length, 1); assert.equal(Object.keys(ev).length, 1); assert.equal(app().a.w.plaats, 'Zaal'); assert.equal(app().a.w.titel, 'Spelavond'); assert.deepEqual(run(), ['Alles is al gelijk.']); });
test('wijzigingen op verschillende velden blijven allebei', () => {
  avond('a', { affiche: 7 }); run(); const id = Object.keys(ev)[0];
  zet(id, { location: 'Nieuwe zaal' }); G.zetApp('a', { van: '19:00' }); run();
  assert.equal(app().a.w.plaats, 'Nieuwe zaal'); assert.equal(app().a.affiche, 7); assert.equal(app().a.w.tot, ''); assert.ok(ev[id].start.dateTime.includes('T19:00')); assert.ok(ev[id].end.dateTime.includes('T22:00')); assert.deepEqual(run(), ['Alles is al gelijk.']);
});
test('zelfde veld: laatste wijziging telt', () => { avond('a'); run(); const id = Object.keys(ev)[0]; G.zetApp('a', { titel: 'App' }); klok = Date.now() + 60000; zet(id, { summary: 'Agenda' }); run(); assert.equal(app().a.w.titel, 'Agenda'); klok = Date.now() - 60000; zet(id, { summary: 'Oud' }); G.zetApp('a', { titel: 'Nieuwst' }); run(); assert.equal(ev[id].summary, 'Nieuwst'); });
test('verwijderen in beide richtingen', () => { avond('a'); avond('b', { datum: over(30) }); run(); const e = (d) => Object.values(ev).find((x) => x.start.dateTime.startsWith(d)); e(A).status = 'cancelled'; G.wisApp('b', 0); run(); assert.deepEqual(Object.keys(app()), []); assert.equal(e(over(30)).status, 'cancelled'); });
test('veel tegelijk weg: niets gewijzigd', () => { for (const i of [1, 2, 3, 4]) avond('a' + i, { datum: over(20 + i) }); run(); for (const e of Object.values(ev)) e.status = 'cancelled'; assert.throws(() => run(), /4 activiteiten tegelijk/); assert.equal(Object.keys(app()).length, 4); });
test('prive blijft weg, marathon na middernacht en hele dag kloppen', () => {
  zet('p', { summary: 'Dokter', visibility: 'private', start: T(A, '09:00'), end: T(A, '10:00') }); avond('m', { soort: 'marathon', titel: 'Spellenmarathon', van: '14:00', tot: '00:00' }); avond('h', { soort: 'activiteit', titel: 'Uitstap', van: '' });
  run(); assert.equal(Object.keys(app()).length, 2); const m = Object.values(ev).find((x) => x.summary === 'Spellenmarathon'); assert.ok(m.end.dateTime.startsWith(over(21) + 'T00:00')); assert.equal(Object.values(ev).find((x) => x.summary === 'Uitstap').end.date, over(21));
  G.zetApp('h', { van: '10:00' }); run(); assert.ok(Object.values(ev).find((x) => x.summary === 'Uitstap').start.dateTime); assert.deepEqual(run(), ['Alles is al gelijk.']);
});
test('voorbij blijft staan in de app', () => { avond('oud', { datum: over(-40) }); run(); assert.deepEqual(Object.keys(ev), []); assert.equal(Object.keys(app()).length, 1); });
test('de echte clubagenda: niets dubbel, verschil in uur gemeld', () => {
  avond('a'); avond('m', { soort: 'marathon', titel: 'Spellenmarathon', datum: over(30), van: '14:00', tot: '00:00' });
  zet('x', { summary: 'Spellenclub De Ronde Tafel', start: T(A, '20:00'), end: T(A, '23:30') }); zet('y', { summary: 'Spellenmarathon De Ronde Tafel', start: T(over(30), '13:00'), end: T(over(30), '23:00') });
  const l = run(); assert.equal(l.length, 2); assert.match(l.join(), /LET OP: in de app begint het om 14:00/); assert.equal(Object.keys(app()).length, 2); assert.equal(Object.keys(ev).length, 2); assert.deepEqual(run(), ['Alles is al gelijk.']);
  zet('y', { start: T(over(30), '14:00') }); run(); assert.deepEqual(run(), ['Alles is al gelijk.']); assert.equal(app().m.w.van, '14:00'); assert.equal(app().m.w.tot, '00:00');
});
