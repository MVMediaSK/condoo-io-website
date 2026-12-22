// condoo.Paws – Unterstützer-Formular: Fenster öffnen, prüfen, an /api/unterstuetzen.php senden
// Direktlink, der das Fenster gleich öffnet: /condoo-paws/#helfen
(function () {
  const w = document.getElementById('uf'), f = document.getElementById('uf-form'), auf = document.getElementById('uf-auf');
  if (!w || !f || !auf) return;
  const err = f.querySelector('.uf-err'), los = f.querySelector('.uf-los'), wahl = f.querySelector('.uf-wahl'), fertig = w.querySelector('.uf-fertig');
  let t0 = 0;
  const oeffnen = () => {
    if (w.open) return;
    if (!fertig.hidden) { f.reset(); f.hidden = false; fertig.hidden = true; los.disabled = false; los.textContent = 'Absenden'; }
    err.hidden = true; t0 = Date.now(); w.showModal(); w.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
  };
  auf.addEventListener('click', oeffnen);
  const hash = () => { if (location.hash === '#helfen') oeffnen(); };
  addEventListener('hashchange', hash); hash();
  w.querySelector('.uf-zu').addEventListener('click', () => w.close());
  w.querySelector('.uf-ende').addEventListener('click', () => w.close());
  w.addEventListener('close', () => {
    document.documentElement.style.overflow = '';
    if (location.hash === '#helfen') history.replaceState(null, '', location.pathname + location.search);
  });

  const zeig = html => { err.innerHTML = html; err.hidden = false; err.scrollIntoView({ block: 'nearest' }); };
  f.addEventListener('input', e => { e.target.classList.remove('bad'); if (e.target.name === 'art') wahl.classList.remove('bad'); });
  f.addEventListener('submit', async e => {
    e.preventDefault(); if (los.disabled) return; err.hidden = true;
    const el = f.elements, pflicht = [el.vorname, el.nachname, el.email];
    const bad = pflicht.filter(x => !x.value.trim() || !x.checkValidity());
    pflicht.forEach(x => x.classList.toggle('bad', bad.includes(x)));
    const ohneWahl = !el.art.value; wahl.classList.toggle('bad', ohneWahl);
    if (ohneWahl || bad.length) {
      zeig(ohneWahl ? 'Bitte wähle aus, ob Du monatlich oder einmalig unterstützen möchtest.'
        : bad.length === 1 && bad[0] === el.email && el.email.value.trim() ? 'Bitte prüf Deine E-Mail-Adresse.' : 'Bitte fülle die markierten Felder aus.');
      (ohneWahl ? el.art[0] : bad[0]).focus(); return;
    }
    const daten = Object.fromEntries(new FormData(f));
    los.disabled = true; los.textContent = 'Wird gesendet …';
    try {
      // Der Server verwirft alles unter 3 Sekunden als Spam: schnelle echte Besucher kurz warten lassen
      const rest = 3200 - (Date.now() - t0); if (rest > 0) await new Promise(r => setTimeout(r, rest));
      daten.dauer = Date.now() - t0;
      const r = await fetch('/api/unterstuetzen.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(daten) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.fehler || r.status);
      w.querySelector('.uf-name').textContent = ', ' + daten.vorname.trim();
      f.hidden = true; fertig.hidden = false; w.scrollTop = 0; fertig.focus();
    } catch (x) {
      zeig('Das hat leider nicht geklappt. Bitte versuch es gleich noch einmal oder schreib uns direkt an <a href="mailto:kontakt@condoo.systems">kontakt@condoo.systems</a>.');
      los.disabled = false; los.textContent = 'Absenden';
    }
  });
})();
