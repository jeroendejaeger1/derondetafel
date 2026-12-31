// De Ronde Tafel: houdt een Google Agenda en de agenda van de clubapp gelijk, in beide richtingen.
// 1. Vul hieronder de naam van je agenda in, precies zoals in Google Agenda. Het mailadres van de agenda mag ook.
// 2. Voer eerst "stap1_voorbeeld" uit: dat toont wat er zou gebeuren en wijzigt niets.
// 3. Klopt het? Voer dan "stap2_start" uit. Daarna loopt alles vanzelf, om het kwartier.
// Een afspraak die in Google Agenda op "Prive" staat, komt nooit in de app.
var AGENDA_NAAM = 'De Ronde Tafel';

var PROJECT = 'derondetafel-c4800', ZONE = 'Europe/Brussels', DAGEN = 400, MAX_WEG = 3;
var VELDEN = ['titel', 'datum', 'van', 'tot', 'plaats', 'tekst'];

function stap1_voorbeeld() { gelijkzetten(true); }
function stap2_start() {
  gelijkzetten(false);
  stop();
  ScriptApp.newTrigger('elkKwartier').timeBased().everyMinutes(15).create();
  Logger.log('Klaar. Agenda en app worden nu om het kwartier gelijkgezet.');
}
function stop() { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'elkKwartier') ScriptApp.deleteTrigger(t); }); }
function elkKwartier() { gelijkzetten(false); }

function gelijkzetten(proef) {
  var slot = LockService.getScriptLock();
  if (!slot.tryLock(1000)) return;
  try { zetGelijk(proef); } finally { slot.releaseLock(); }
}

function zetGelijk(proef) {
  var cal = zoekAgenda(), nu = new Date(), vandaag = dag(nu), P = PropertiesService.getScriptProperties();
  var app = haalApp(), ag = haalAgenda(cal, nu), band = {}, plan = [];
  var alles = P.getProperties();
  Object.keys(alles).forEach(function (k) { if (k.indexOf('b_') === 0) band[k.slice(2)] = JSON.parse(alles[k]); });
  // Een andere agenda dan vorige keer: begin opnieuw, wis niets.
  if (alles.agenda && alles.agenda !== cal) { band = {}; if (!proef) Object.keys(alles).forEach(function (k) { if (k.indexOf('b_') === 0) P.deleteProperty(k); }); }
  var bewaar = function (id, b) { P.setProperty('b_' + id, JSON.stringify(b)); }, vergeet = function (id) { P.deleteProperty('b_' + id); };
  var doe = function (tekst, f, weg) { plan.push({ tekst: tekst, f: f, weg: weg }); };
  var gekend = {};

  Object.keys(band).forEach(function (id) {
    var b = band[id], a = app[id], e = ag[b.ev];
    gekend[b.ev] = true;
    if (a) a.gekend = true;
    var oud = b.app.datum < vandaag;
    if (!e && !(oud && (!a || a.w.datum < vandaag))) e = haalEen(cal, b.ev);
    if (oud && (!a || a.w.datum < vandaag) && (!e || e.w.datum < vandaag)) { doe('', function () { vergeet(id); }); return; }
    if (!a && !e) { doe('', function () { vergeet(id); }); return; }
    if (!a) return doe('Agenda: verwijder ' + naam(e.w), function () { Calendar.Events.remove(cal, b.ev); vergeet(id); }, true);
    if (!e) return doe('App: verwijder ' + naam(a.w), function () { wisApp(id, a.affiche); vergeet(id); }, true);
    var naarApp = {}, naarAg = {};
    VELDEN.forEach(function (v) {
      var ca = a.w[v] !== b.app[v], ce = e.w[v] !== b.ag[v];
      if (ca && ce && a.w[v] !== e.w[v]) { if (a.tijd > e.tijd) ce = false; else ca = false; }
      if (ca && a.w[v] !== e.w[v]) naarAg[v] = a.w[v]; else if (ce && a.w[v] !== e.w[v]) naarApp[v] = e.w[v];
    });
    var nA = Object.keys(naarApp).length, nE = Object.keys(naarAg).length;
    if (!nA && !nE) { if (JSON.stringify([a.w, e.w]) !== JSON.stringify([b.app, b.ag])) doe('', function () { bewaar(id, { ev: b.ev, app: a.w, ag: e.w }); }); return; }
    doe((nA ? 'App' : 'Agenda') + (nA && nE ? ' en agenda' : '') + ': wijzig ' + naam(nA ? e.w : a.w), function () {
      var na = meng(a.w, naarApp), ne = e.w;
      if (nA) zetApp(id, naarApp);
      if (nE) {
        ne = meng(e.w, naarAg);
        // Zonder einduur in de app krijgt de afspraak drie uur; dat schuift mee met het beginuur.
        if (!na.tot && (naarAg.van !== undefined || naarAg.tot !== undefined)) ne.tot = '';
        ne = lees(Calendar.Events.patch(naarEvent(ne, naarAg), cal, b.ev)).w;
      }
      bewaar(id, { ev: b.ev, app: na, ag: ne });
    });
  });

  var losApp = Object.keys(app).filter(function (id) { return !app[id].gekend && app[id].w.datum >= vandaag; });
  Object.keys(ag).forEach(function (ev) {
    if (gekend[ev]) return;
    var e = ag[ev];
    if (e.w.datum < vandaag) return;
    var zelfde = losApp.filter(function (id) { var a = app[id]; return a.w.datum === e.w.datum && (plat(a.w.titel) === plat(e.w.titel) || (a.soort !== 'activiteit' && a.soort === soort(e.w.titel)) || (a.w.van && a.w.van === e.w.van)); })[0];
    if (zelfde) {
      losApp.splice(losApp.indexOf(zelfde), 1);
      var a = app[zelfde], vul = {};
      ['tot', 'plaats', 'tekst'].forEach(function (v) { if (!a.w[v] && e.w[v] && (v !== 'tot' || a.w.van === e.w.van)) vul[v] = e.w[v]; });
      return doe('Koppel: ' + naam(e.w) + ' staat al in beide' + (a.w.van !== e.w.van ? '. LET OP: in de app begint het om ' + (a.w.van || 'geen uur') : ''), function () { if (Object.keys(vul).length) zetApp(zelfde, vul); bewaar(zelfde, { ev: ev, app: meng(a.w, vul), ag: e.w }); });
    }
    doe('App: nieuw ' + naam(e.w), function () {
      var id = 'g' + Utilities.getUuid().replace(/-/g, ''), w = meng(e.w, { soort: soort(e.w.titel), affiche: 0 });
      zetApp(id, w); bewaar(id, { ev: ev, app: e.w, ag: e.w });
    });
  });
  losApp.forEach(function (id) {
    var a = app[id];
    doe('Agenda: nieuw ' + naam(a.w), function () { var e = lees(Calendar.Events.insert(naarEvent(a.w), cal)); bewaar(id, { ev: e.id, app: a.w, ag: e.w }); });
  });

  var weg = plan.filter(function (p) { return p.weg; });
  plan.forEach(function (p) { if (p.tekst) Logger.log(p.tekst); });
  if (!plan.some(function (p) { return p.tekst; })) Logger.log('Alles is al gelijk.');
  if (weg.length > MAX_WEG && !proef) throw new Error('Er zouden ' + weg.length + ' activiteiten tegelijk verdwijnen. Uit voorzorg is er niets gewijzigd. Klopt het toch? Zet MAX_WEG bovenaan tijdelijk hoger.');
  if (proef) { Logger.log('Dit was een voorbeeld: er is niets gewijzigd.'); return; }
  P.setProperty('agenda', cal);
  plan.forEach(function (p) { p.f(); });
}

// ---- Google Agenda ----
function zoekAgenda() {
  var lijst = Calendar.CalendarList.list({ maxResults: 250 }).items || [], n = plat(AGENDA_NAAM);
  var g = lijst.filter(function (c) { return plat(c.summaryOverride || c.summary) === n || plat(c.summary) === n || plat(c.id) === n; });
  if (g.length !== 1) throw new Error((g.length ? 'Er zijn meerdere agenda\'s' : 'Ik vind geen agenda') + ' met de naam "' + AGENDA_NAAM + '". Jouw agenda\'s: ' + lijst.map(function (c) { return c.summary; }).join(', '));
  if (g[0].accessRole !== 'owner' && g[0].accessRole !== 'writer') throw new Error('Je mag deze agenda alleen bekijken, niet wijzigen.');
  return g[0].id;
}
function haalAgenda(cal, nu) {
  var uit = {}, blad;
  do {
    var r = Calendar.Events.list(cal, { singleEvents: true, maxResults: 250, pageToken: blad, timeMin: new Date(nu.getTime() - 864e5).toISOString(), timeMax: new Date(nu.getTime() + DAGEN * 864e5).toISOString() });
    (r.items || []).forEach(function (e) { if (mee(e)) uit[e.id] = lees(e); });
    blad = r.nextPageToken;
  } while (blad);
  return uit;
}
function haalEen(cal, id) {
  try { var e = Calendar.Events.get(cal, id); return mee(e) ? lees(e) : null; }
  catch (f) { if (/not found|404|410|deleted/i.test(String(f))) return null; throw f; }
}
function mee(e) { return e.status !== 'cancelled' && e.visibility !== 'private' && e.visibility !== 'confidential' && (!e.eventType || e.eventType === 'default'); }
function lees(e) {
  var s = e.start, t = e.end || {}, heel = !!s.date;
  return { id: e.id, tijd: Date.parse(e.updated) || 0, w: {
    titel: (e.summary || 'Zonder naam').trim().slice(0, 80), datum: heel ? s.date : dag(new Date(s.dateTime)),
    van: heel ? '' : uur(new Date(s.dateTime)), tot: heel || !t.dateTime ? '' : uur(new Date(t.dateTime)),
    plaats: (e.location || '').trim().slice(0, 80), tekst: schoon(e.description || '').slice(0, 500) } };
}
function naarEvent(w, enkel) {
  var e = {}, wil = function (v) { return !enkel || enkel[v] !== undefined; };
  if (wil('titel')) e.summary = w.titel;
  if (wil('plaats')) e.location = w.plaats;
  if (wil('tekst')) e.description = w.tekst;
  if (wil('datum') || wil('van') || wil('tot')) {
    if (!w.van) { e.start = { date: w.datum, dateTime: null, timeZone: null }; e.end = { date: later(w.datum, 1), dateTime: null, timeZone: null }; }
    else {
      var tot = w.tot && w.tot !== w.van ? w.tot : ('0' + (+w.van.slice(0, 2) + 3) % 24).slice(-2) + w.van.slice(2);
      e.start = { dateTime: w.datum + 'T' + w.van + ':00', timeZone: ZONE, date: null };
      e.end = { dateTime: later(w.datum, tot < w.van ? 1 : 0) + 'T' + tot + ':00', timeZone: ZONE, date: null };
    }
  }
  return e;
}

// ---- de app (Firestore) ----
function vraag(pad, methode, inhoud) {
  var o = { method: methode || 'get', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROJECT } };
  if (inhoud) { o.contentType = 'application/json'; o.payload = JSON.stringify(inhoud); }
  var r = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/' + pad, o);
  if (r.getResponseCode() >= 300) throw new Error('De app antwoordt met fout ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 400));
  return JSON.parse(r.getContentText() || '{}');
}
function haalApp() {
  var uit = {}, blad = '';
  do {
    var r = vraag('agenda?pageSize=300' + (blad ? '&pageToken=' + encodeURIComponent(blad) : ''));
    (r.documents || []).forEach(function (d) {
      var f = d.fields || {}, w = {};
      VELDEN.forEach(function (v) { w[v] = (f[v] && f[v].stringValue) || ''; });
      uit[d.name.split('/').pop()] = { w: w, soort: (f.soort || {}).stringValue, affiche: +((f.affiche || {}).integerValue || 0), tijd: Date.parse(d.updateTime) };
    });
    blad = r.nextPageToken;
  } while (blad);
  return uit;
}
function zetApp(id, w) {
  var f = {}, k = Object.keys(w);
  k.forEach(function (v) { f[v] = typeof w[v] === 'number' ? { integerValue: String(w[v]) } : { stringValue: w[v] }; });
  vraag('agenda/' + encodeURIComponent(id) + '?' + k.map(function (v) { return 'updateMask.fieldPaths=' + v; }).join('&'), 'patch', { fields: f });
}
function wisApp(id, affiche) { if (affiche) vraag('affiches/' + encodeURIComponent(id), 'delete'); vraag('agenda/' + encodeURIComponent(id), 'delete'); }

// ---- hulp ----
function dag(d) { return Utilities.formatDate(d, ZONE, 'yyyy-MM-dd'); }
function uur(d) { return Utilities.formatDate(d, ZONE, 'HH:mm'); }
function later(datum, n) { var d = new Date(datum + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function plat(s) { return String(s || '').trim().toLowerCase(); }
function soort(t) { return /marathon/i.test(t) ? 'marathon' : /spel(len)?avond|clubavond|spellenclub/i.test(t) ? 'spelavond' : 'activiteit'; }
function naam(w) { return w.titel + ' (' + w.datum + (w.van ? ' om ' + w.van : '') + ')'; }
function meng(a, b) { var u = {}; [a, b].forEach(function (o) { Object.keys(o).forEach(function (k) { u[k] = o[k]; }); }); return u; }
function schoon(h) { return h.replace(/<br\s*\/?>|<\/p>|<\/li>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim(); }
