// Eerste gegevens voor een lege database: de collectie en de speeldata van de flyer voor 2027.
import start from './startlijst.json';
const avond = (datum) => ({ soort: 'spelavond', titel: 'Spelavond', datum, van: '20:00', tot: '', plaats: '', tekst: '', affiche: 0 });
export const LIJST = start.spellen, VERKOOP = start.verkoop;
export const AGENDA = [
  ...['01-08', '02-05', '03-05', '04-02', '06-04', '09-03', '10-01', '11-05', '12-03'].map((d) => avond('2027-' + d)),
  { soort: 'marathon', titel: 'Spellenmarathon', datum: '2027-05-01', van: '14:00', tot: '00:00', plaats: 'nieuwe bib van Zomergem', tekst: '', affiche: 0 }
];
