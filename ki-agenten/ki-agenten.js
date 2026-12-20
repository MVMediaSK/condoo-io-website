/* Seite KI-Agenten: Beispielgespräche abspielen, Reiter, Test-Agent auf Klick laden. Speichert nichts. */
(() => {
  'use strict';
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nachrichten erscheinen nacheinander
  const uhren = new WeakMap();
  function spielen(ges) {
    if (ruhig || !ges) return;
    (uhren.get(ges) || []).forEach(clearTimeout);
    const teile = [...ges.children];
    teile.forEach(t => t.classList.remove('da'));
    ges.classList.add('spielt');
    let zeit = 250;
    uhren.set(ges, teile.map(t => {
      const u = setTimeout(() => t.classList.add('da'), zeit);
      zeit += 700 + Math.min(900, t.textContent.length * 11);
      return u;
    }));
  }
  const sehen = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { sehen.unobserve(e.target); spielen(e.target); }
  }), { threshold: .25 });
  if (!ruhig) document.querySelectorAll('.ka-ges[data-auto], .ka-tafel:not([hidden]) .ka-ges').forEach(g => { g.classList.add('spielt'); sehen.observe(g); });

  // Reiter
  const reiter = [...document.querySelectorAll('.ka-reiter [role=tab]')];
  function waehlen(r, fokus) {
    reiter.forEach(x => {
      const an = x === r;
      x.setAttribute('aria-selected', an); x.tabIndex = an ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !an;
    });
    if (fokus) r.focus({ preventScroll: true });
    const leiste = r.parentNode;
    if (leiste.scrollWidth > leiste.clientWidth) leiste.scrollTo({ left: r.offsetLeft - leiste.offsetLeft - 20, behavior: ruhig ? 'auto' : 'smooth' });
    spielen(document.querySelector('#' + r.getAttribute('aria-controls') + ' .ka-ges'));
  }
  reiter.forEach((r, i) => {
    r.addEventListener('click', () => waehlen(r));
    r.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); waehlen(reiter[(i + d + reiter.length) % reiter.length], true); }
    });
  });

  // Test-Agent: iFrame erst nach Klick laden
  const slot = document.querySelector('.ka-slot'), adresse = slot.dataset.agentUrl.trim();
  if (/^https:\/\//.test(adresse)) {
    slot.querySelector('[data-titel]').textContent = 'Hallo! Wollen wir schreiben?';
    slot.querySelector('[data-text]').textContent = 'Ich bin der Test-Agent von condooOS, eine KI. Frag mich, was Du willst.';
    slot.querySelector('[data-hinweis]').hidden = false;
    const start = slot.querySelector('[data-start]');
    start.hidden = false;
    start.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = adresse; f.title = slot.dataset.agentTitel; f.allow = 'microphone; clipboard-write';
      slot.replaceChildren(f);
      f.focus();
    });
  }

  // „Lieber sprechen“ startet den vorhandenen Sprachassistenten unten rechts
  const info = document.querySelector('.ka-voiceinfo');
  document.querySelector('[data-voice]').addEventListener('click', () => {
    const knopf = document.querySelector('.sa-knopf');
    if (knopf) knopf.click();
    info.textContent = 'Unten rechts erscheint gleich der Sprach-Orb. Klick ihn an und sprich los.';
  });
})();
