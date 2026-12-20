// Megamenü „Funktionen“: Maus, Finger und Tastatur
(function () {
  const mm = document.querySelector('.nav .mm');
  if (!mm) return;
  const link = mm.querySelector('.mm-a'), btn = mm.querySelector('.mm-btn');
  const breit = window.matchMedia('(min-width:861px)');
  let timer, finger = false;
  const set = auf => {
    clearTimeout(timer);
    mm.classList.toggle('open', auf);
    btn.setAttribute('aria-expanded', auf);
    btn.setAttribute('aria-label', auf ? 'Funktionen zuklappen' : 'Funktionen aufklappen');
  };
  const spaeter = (auf, ms) => { clearTimeout(timer); timer = setTimeout(() => set(auf), ms); };
  mm.addEventListener('pointerenter', e => { if (breit.matches && e.pointerType === 'mouse') spaeter(true, 90); });
  mm.addEventListener('pointerleave', e => { if (breit.matches && e.pointerType === 'mouse') spaeter(false, 220); });
  btn.addEventListener('click', () => set(!mm.classList.contains('open')));
  // Tablet: erster Tipp öffnet das Menü, zweiter führt zur Seite
  link.addEventListener('pointerdown', e => { finger = e.pointerType !== 'mouse'; });
  link.addEventListener('click', e => {
    if (breit.matches && finger && !mm.classList.contains('open')) { e.preventDefault(); set(true); }
    finger = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mm.classList.contains('open')) { const drin = mm.contains(document.activeElement); set(false); if (drin) btn.focus(); }
  });
  mm.addEventListener('focusout', e => { if (breit.matches && e.relatedTarget && !mm.contains(e.relatedTarget)) set(false); });
  document.addEventListener('pointerdown', e => { if (breit.matches && !mm.contains(e.target)) set(false); });
  // Nach der Auswahl alles schließen (wichtig, wenn man schon auf der Funktionen-Seite ist)
  mm.querySelectorAll('.mm-pan a').forEach(a => a.addEventListener('click', () => {
    set(false);
    const t = document.querySelector('.nav-toggle');
    if (t && t.getAttribute('aria-expanded') === 'true') t.click();
  }));
})();
