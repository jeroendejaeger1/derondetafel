// Toestand van het scherm: welk tabblad, wat er in de velden staat.
import * as X from './data.js';
export const U = { tab: 'start' };
let tik = () => {};
export const opUi = (f) => { tik = f; };
export const set = (o) => { Object.assign(U, o); tik(); };
export const veld = (n) => (e) => set({ [n]: e.target.value });
export const wis = () => { for (const k of Object.keys(U)) delete U[k]; Object.assign(U, { tab: 'start' }); };
// Voert iets uit bij Firebase en toont een duidelijke melding als het mislukt.
export async function doe(werk, na) {
  try { const r = await werk(); if (na) na(r); } catch (e) {
    console.warn(e);
    X.meld(e.code === 'permission-denied' ? 'Dat mag niet met jouw account.' : e.code === 'resource-exhausted' ? 'De app is vandaag aan zijn gratis limiet. Probeer het morgen opnieuw.' : navigator.onLine ? 'Dat lukte niet. Probeer het opnieuw.' : 'Je hebt nu geen internet. Probeer het straks opnieuw.');
  }
}
// Iets verwijderen vraagt twee tikken: de tweede binnen vijf tellen.
export const zeker = (sleutel, tekst, werk) => ({
  tekst: U.zeker === sleutel ? 'Zeker? Tik nog eens' : tekst,
  tik: () => { if (U.zeker === sleutel) { set({ zeker: '' }); werk(); } else { set({ zeker: sleutel }); setTimeout(() => U.zeker === sleutel && set({ zeker: '' }), 5000); } }
});
