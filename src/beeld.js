const B = import.meta.glob('./beeld/**/*.webp', { eager: true, query: '?url', import: 'default' });
export const beeld = (naam) => B[`./beeld/${naam}.webp`];
// doos/ = de hele voorkant van de doos, spel/ = een oudere, kleine tekening. De doos gaat voor.
// Een foto van de doos die het bestuur zelf toevoegde (data-URL), gaat voor op het bestand in de app.
const eigen = {};
export const zetEigenDoos = (id, data) => { eigen[id] = data; };
export const doosbeeld = (id) => eigen[id] || B[`./beeld/doos/${id}.webp`] || '';
// Kleine versie van de doos voor in de lijsten, zodat de gsm minder moet downloaden.
export const doosKlein = (id) => eigen[id] || B[`./beeld/klein/${id}.webp`] || doosbeeld(id);
export const tekening = (id) => B[`./beeld/spel/${id}.webp`] || '';
export const spelbeeld = (id) => doosbeeld(id) || tekening(id);
// De naam wordt bij het lid bewaard: nooit hernoemen of weghalen, enkel bijvoegen.
export const PIONNEN = {
  Klassiek: ['ridder', 'tovenaar', 'piraat', 'ontdekker', 'koning', 'bril', 'sjaal', 'koptelefoon', 'bloemen', 'detective', 'astronaut', 'kok'],
  Helden: ['viking', 'samoerai', 'brandweer', 'cowboy', 'nar', 'farao', 'duiker', 'piloot', 'superheld', 'schilder', 'afgestudeerd', 'ninja'],
  Dieren: ['vos', 'beer', 'konijn', 'uil', 'kat', 'leeuw', 'wolf', 'panda', 'bij', 'draak', 'eenhoorn', 'inktvis'],
  Spelavond: ['dobbelsteen', 'speelkaarten', 'feesthoed', 'muts', 'zonnebril', 'pet', 'strik', 'snor', 'zweetband', 'strohoed', 'haarstrik', 'slaapmuts']
};

// Verkleint een gekozen of net gemaakte foto in de browser tot een kleine jpeg (data-URL).
export async function verklein(bestand, breed, hoog, vul, max) {
  const url = URL.createObjectURL(bestand);
  try {
    const img = new Image();
    await new Promise((ok, fout) => { img.onload = ok; img.onerror = () => fout(new Error('geen-beeld')); img.src = url; });
    const s = vul ? Math.max(breed / img.width, hoog / img.height) : Math.min(1, breed / img.width, hoog / img.height);
    const w = Math.round(img.width * s), h = Math.round(img.height * s);
    const c = document.createElement('canvas');
    c.width = vul ? breed : w; c.height = vul ? hoog : h;
    const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
    for (let q = 0.85; q > 0.2; q -= 0.1) {
      const d = c.toDataURL('image/jpeg', q);
      if (d.length <= max) return d;
    }
    throw new Error('te-groot');
  } finally { URL.revokeObjectURL(url); }
}
