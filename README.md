# Clubapp De Ronde Tafel

Webapp voor spellenclub De Ronde Tafel, met drie versies: leden (gsm), bestuur (gsm) en beheer (computer, via `#beheer`).

- **Techniek:** Preact en Vite, met Firebase Authentication en Firestore op het gratis plan.
- **Online zetten:** gebeurt vanzelf bij elke wijziging op `main`, via GitHub Pages.
- **Beveiliging:** staat in `firestore.rules`. Plak die in de Firebase-console bij Firestore > Rules, met het adres van de beheerder in plaats van `BEHEER_MAILADRES`. Zet dat adres niet in deze openbare repository.
- **Schermen:** `src/schermen` bevat de opmaak, `src/leden.jsx` en `src/beheer.jsx` de werking, `src/data.js` alles wat met Firebase praat.

```
npm ci
npm run dev          # lokaal bekijken
npm run build        # bouwen
npm run test:regels  # beveiliging testen, met een draaiende Firestore-emulator
```
