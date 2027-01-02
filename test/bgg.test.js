// Een nieuwe lijst van BoardGameGeek mag het werk van het bestuur nooit ongedaan maken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bggSamen, bggVerschil } from '../src/hulp.js';
const g = (id, naam = 'Spel ' + id, o = {}) => ({ id, naam, min: 2, max: 4, kort: 30, lang: 30, w: 2, uit: [], ...o });
const ids = (l) => l.map((x) => x.id).join();
test('nieuw op BGG komt erbij', () => { const n = bggSamen([g('1')], [], [g('1')], [g('1'), g('2')]); assert.equal(ids(n.lijst), '1,2'); assert.equal(ids(n.nieuw), '2'); });
test('verwijderd in de app komt niet terug, ook niet na opnieuw toevoegen op BGG', () => { assert.equal(ids(bggSamen([g('1')], [g('2')], [g('1')], [g('1'), g('2')]).lijst), '1'); });
test('weggehaald voor deze versie bestond: BGG gaf het al eerder', () => { assert.equal(ids(bggSamen([g('1')], [], [g('1'), g('2')], [g('1'), g('2')]).lijst), '1'); });
test('aangepast in de app blijft, de rest krijgt nieuwe gegevens', () => {
  const n = bggSamen([g('1', 'Mijn naam', { vast: true }), g('2')], [], [], [g('1'), g('2', 'Beter', { max: 6 })]);
  assert.equal(n.lijst[0].naam, 'Mijn naam'); assert.equal(n.lijst[1].max, 6); assert.equal(n.bij, 1);
});
test('verdwenen op BGG blijft staan en wordt gemeld', () => { const n = bggSamen([g('1'), g('2')], [], [], [g('1')]); assert.equal(ids(n.lijst), '1,2'); assert.equal(ids(bggVerschil(n.lijst, [g('1')]).enkelApp), '2'); });
test('zelf toegevoegd met dezelfde naam geeft geen dubbel en geen verschil', () => {
  const l = [g('eigen1', 'Khora')], b = [g('9', 'Khôra')]; assert.equal(bggSamen(l, [], [], b).lijst.length, 1);
  const v = bggVerschil(l, b); assert.equal(v.enkelApp.length + v.enkelBgg.length, 0);
});
