// Neemt een nieuwe versie van de app vanzelf over. Zonder dit toont een geopende app nog de oude versie,
// terwijl de beelden daarvan al gewist zijn: dan blijft er een zeshoek leeg.
const sw = navigator.serviceWorker, start = Date.now();
let nieuw = false, weg = start;
const bezig = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
function herlaad() {
  let vorige = 0; try { vorige = +sessionStorage.getItem('herladen') || 0; } catch { return; }
  if (Date.now() - vorige < 60000) return;
  sessionStorage.setItem('herladen', Date.now()); location.reload();
}
if (sw && sw.controller) sw.addEventListener('controllerchange', () => { nieuw = true; if (Date.now() - start < 15000 && !bezig()) herlaad(); });
// Kort weg is vaak de camera of de fotokiezer: dan niet herladen.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { weg = Date.now(); return; }
  if (nieuw && Date.now() - weg > 300000) return herlaad();
  if (sw) sw.getRegistration().then((r) => r && r.update()).catch(() => {});
});
// Een eigen beeld dat niet meer bestaat: deze pagina is van een vorige versie.
addEventListener('error', (e) => { const i = e.target; if (i && i.tagName === 'IMG' && i.src.includes('/assets/') && navigator.onLine && !bezig()) herlaad(); }, true);
