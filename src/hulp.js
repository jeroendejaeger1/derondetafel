const MND = ['jan', 'feb', 'maa', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const dag = (iso) => new Date(iso + 'T12:00:00');
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// Een clubavond loopt door na middernacht: de dag wisselt pas om 6 uur.
export const clubdag = () => iso(new Date(Date.now() - 6 * 3600e3));
export const kalenderdag = () => iso(new Date());
export const datumLang = (d) => dag(d).toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long' });
export const datumVol = (d) => dag(d).toLocaleDateString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const datumKort = (d) => dag(d).toLocaleDateString('nl-BE', { day: 'numeric', month: 'long' });
export const maandKort = (d) => MND[+d.slice(5, 7) - 1];
export const maandLang = (d) => dag(d).toLocaleDateString('nl-BE', { month: 'long' });
export const hoofd = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const klok = (ms) => { const d = new Date(ms); return d.getHours() + '.' + String(d.getMinutes()).padStart(2, '0'); };
export const uur = (t) => (t ? (t === '00:00' || t === '24:00' ? 'middernacht' : t.endsWith(':00') ? +t.slice(0, 2) + ' uur' : +t.slice(0, 2) + '.' + t.slice(3) + ' uur') : '');
export const uren = (a) => (a.van ? (a.tot ? `${+a.van.slice(0, 2)}${a.van.endsWith(':00') ? '' : '.' + a.van.slice(3)} uur tot ${uur(a.tot)}` : 'vanaf ' + uur(a.van)) : '');
export const zoekNorm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const bevat = (tekst, zoek) => zoekNorm(tekst).includes(zoekNorm(zoek));
export const aantalAvond = (n) => n + (n === 1 ? ' avond' : ' avonden');

// Spelgegevens die het scherm nodig heeft.
const KLEUR = ['#c0305a', '#1e7090', '#a8500f', '#3f7a55', '#5c3a26'];
export const verrijk = (spelbeeld) => (g, i) => {
  const beeld = spelbeeld(g.id);
  return {
    ...g, uit: g.uit || [], beeld, kleur: KLEUR[i % 5],
    letter: beeld ? '' : (g.naam.replace(/^(The|De|El|Het) /, '')[0] || '?').toUpperCase(),
    info: (g.min === g.max ? g.min : g.min + ' tot ' + g.max) + ' spelers' + (g.lang ? ', ' + (g.kort && g.kort < g.lang ? g.kort + ' tot ' : '') + g.lang + ' min' : '')
  };
};
// De drie zeshoeken in het midden van de startpagina. Datum en uur komen uit de agenda, de woorden uit het beheer.
export const ZESTEKST = { uurBoven: 'Vanaf', uurMidden: '', uurOnder: 'uur', inkomBoven: 'Inkom', inkom: '', inkomOnder: '' };
export const zesTekst = (inst, v) => {
  const t = Object.fromEntries(Object.keys(ZESTEKST).map((k) => [k, inst[k] ?? ZESTEKST[k]]));
  const klok = v && v.van ? (v.van.endsWith(':00') ? '' + +v.van.slice(0, 2) : v.van.replace(':', '.')) : '';
  return { dag: v ? '' + +v.datum.slice(8) : '?', maand: v ? maandLang(v.datum) : '', wit: [[t.uurBoven, t.uurMidden || klok, t.uurOnder], [t.inkomBoven, t.inkom, t.inkomOnder]].map(([boven, midden, onder]) => ({ boven, midden, onder, maat: midden.length > 7 ? 21 : midden.length > 5 ? 26 : 42, toon: !!midden })) };
};
// Hoe kleiner, hoe meer twee spellen op elkaar lijken: moeilijkheid, speelduur en aantal spelers.
export const verschil = (a, b) => 1.5 * Math.abs((a.w || 2) - (b.w || 2)) + Math.abs(Math.log2((a.lang || 45) / (b.lang || 45))) + 0.3 * Math.abs(a.min - b.min) + 0.15 * Math.abs(Math.min(a.max, 10) - Math.min(b.max, 10));

export function csvRijen(t) {
  const rijen = []; let rij = [], v = '', q = false;
  t = t.replace(/^\ufeff/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++; } else q = false; } else v += c; }
    else if (c === '"') q = true;
    else if (c === ',') { rij.push(v); v = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; rij.push(v); if (rij.length > 1 || rij[0]) rijen.push(rij); rij = []; v = ''; }
    else v += c;
  }
  if (v || rij.length) { rij.push(v); rijen.push(rij); }
  return rijen;
}
// Leest een BoardGameGeek-export. Neemt bewust enkel de spelgegevens over, nooit prijzen of notities.
export function leesCollectie(tekst) {
  const [kop, ...rest] = csvRijen(tekst);
  if (!kop || !kop.includes('objectname') || !kop.includes('objectid')) throw new Error('geen-bgg');
  const x = rest.map((r) => Object.fromEntries(kop.map((k, i) => [k, r[i] || '']))).filter((r) => r.objectname && r.own !== '0');
  const n = (v) => parseInt(v, 10) || 0, op = new Map();
  for (const r of x) if (r.itemtype !== 'expansion' && !op.has(r.objectid)) {
    op.set(r.objectid, { id: r.objectid, naam: r.objectname, min: n(r.minplayers), max: n(r.maxplayers), kort: n(r.minplaytime) || n(r.playingtime), lang: n(r.maxplaytime) || n(r.playingtime), w: Math.round((parseFloat(r.avgweight) || 0) * 10) / 10, uit: [] });
  }
  const basis = [...op.values()];
  for (const r of x) if (r.itemtype === 'expansion') {
    const u = r.objectname, l = u.toLowerCase();
    const b = basis.filter((g) => l.startsWith(g.naam.toLowerCase() + ':') || l.startsWith(g.naam.toLowerCase() + ' –')).sort((p, q) => q.naam.length - p.naam.length)[0];
    if (b) b.uit.push(u.slice(b.naam.length).replace(/^(:| –)\s*/, ''));
  }
  if (!basis.length) throw new Error('geen-bgg');
  return sorteer(basis);
}
export const sorteer = (l) => l.slice().sort((a, b) => a.naam.replace(/^(The|De|El|Het) /i, '').localeCompare(b.naam.replace(/^(The|De|El|Het) /i, ''), 'nl'));
