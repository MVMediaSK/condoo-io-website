/* Wichtel-Werkstatt der Startseite: Wichtel tragen acht einzelne Tools in einen condooOS-Sack.
   Läuft nur, wenn <html> die Klasse "xmas" trägt (Enddatum steht im Kopf der index.html). Speichert nichts, lädt nichts nach.
   Spielt einmal durch und bleibt dann ruhig stehen; ein Klick auf den Sack startet neu. */
(() => {
  'use strict';
  if (!document.documentElement.classList.contains('xmas')) return;
  // Mütze auf dem Sechseck im Logo oben
  const logo = document.querySelector('.nav a[href="/"] img');
  if (logo) {
    logo.parentNode.classList.add('wk-logo');
    logo.insertAdjacentHTML('afterend', '<svg class="wk-muetze" viewBox="0 0 60 46" aria-hidden="true"><path d="M8 35C11 15 26 5 40 9c9 2 14 11 14 21-5-6-10-8-13-6 3 4 5 8 6 12z" fill="#D8344A"/><path d="M41 24c3 4 5 8 6 12l-9-1c1-5 1-8 3-11z" fill="#B9263C"/><rect x="3" y="32" width="48" height="11" rx="5.500" fill="#fff" stroke="#CFDBEA" stroke-width="1.500"/><circle cx="53.500" cy="31" r="5.800" fill="#fff" stroke="#CFDBEA" stroke-width="1.500"/></svg>');
  }

  const platz = document.querySelector('.db-wrap'), fenster = platz && platz.querySelector('.db');
  if (!platz || !fenster || !fenster.animate) return;
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dieselben acht Tools wie im Abschnitt „Acht Tools. Acht Logins.“
  const TOOLS = [
    ['Funnel-Builder', '#2A4DD1', '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>'],
    ['CRM', '#2F8F7E', '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-5 15-5 16 0"/>'],
    ['Terminbuchung', '#D9662B', '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'],
    ['Newsletter', '#6B4FE0', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>'],
    ['Automationen', '#B9810F', '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>'],
    ['Rechnungen', '#1F7FC4', '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'],
    ['Kursplattform', '#C23B62', '<path d="M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5"/>'],
    ['Community', '#3E8E4B', '<path d="M4 5h16v11H11l-4 4v-4H4z"/>']
  ];
  const KLEIDER = [['#2A4DD1', '#1F3BA6'], ['#3D9C8C', '#2C7A6D'], ['#7A5AE0', '#5C40BC'], ['#2F87C9', '#2069A0']];
  const SPRUECHE = [
    'Keine Zeit! Das muss noch in den Sack.',
    'Uff. Da hängt noch ein eigenes Login dran.',
    'Acht Tools schleppen? Nie wieder!',
    'Vorsicht, frisch aus dem Tool-Chaos!',
    'Psst: Wir wohnen bis zum 6. Januar hier.'
  ];

  const wichtelBild = i => {
    const [c, d] = KLEIDER[i], zopf = i % 2;
    return `<svg viewBox="0 0 80 116" aria-hidden="true">
      <g class="bein l"><path d="M33 90v15" stroke="#fff" stroke-width="9"/><path d="M33 93v3m0 4v3" stroke="#D8344A" stroke-width="9"/><path d="M27 104h12v4c5 0 8 3 8 8H27z" fill="#5A3A28"/></g>
      <g class="bein r"><path d="M47 90v15" stroke="#fff" stroke-width="9"/><path d="M47 93v3m0 4v3" stroke="#D8344A" stroke-width="9"/><path d="M41 104h12v4c5 0 8 3 8 8H41z" fill="#6B4632"/></g>
      <g class="hoch"><path d="M27 75C10 66 7 46 11 24M53 75c17-9 20-29 16-51" stroke="${d}" stroke-width="9" stroke-linecap="round"/><circle cx="11" cy="21" r="5.500" fill="#fff"/><circle cx="69" cy="21" r="5.500" fill="#fff"/><path d="M6 24q5 3 10 0M64 24q5 3 10 0" stroke="#D5DEEA" stroke-width="1.500"/></g>
      <path d="M28 66h24c6 8 9 18 10 28-14 5-30 5-44 0 1-10 4-20 10-28z" fill="${c}"/>
      <path d="M18.500 92c14 5 29 5 43 0" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M21 82c12 4 26 4 38 0" stroke="#3A2A1E" stroke-width="5"/><rect x="35" y="80" width="10" height="8" rx="2" fill="#F2C14E"/>
      <g class="runter"><path d="M28 73c-9 3-13 9-12 17M52 73c9 3 13 9 12 17" stroke="${d}" stroke-width="9" stroke-linecap="round"/><circle cx="16" cy="92" r="5.500" fill="#fff"/><circle cx="64" cy="92" r="5.500" fill="#fff"/></g>
      <path d="M24 53c-8-5-14-5-18-2 3 6 10 10 18 9zM56 53c8-5 14-5 18-2-3 6-10 10-18 9z" fill="#F3B995"/>
      ${zopf ? '<path d="M23 56c-5 6-5 14-1 20M57 56c5 6 5 14 1 20" stroke="#C8762F" stroke-width="8" stroke-linecap="round"/><path d="M18 73h9M53 73h9" stroke="#F2C14E" stroke-width="3" stroke-linecap="round"/>' : ''}
      <circle cx="40" cy="54" r="18" fill="#FBD0AE"/>
      ${zopf ? '' : '<path d="M22 55c0 16 8 26 18 28 10-2 18-12 18-28-4 5-10 6-18 6s-14-1-18-6z" fill="#fff"/><path d="M32 70c2 4 4 6 8 8 4-2 6-4 8-8" stroke="#D5DEEA" stroke-width="1.800" stroke-linecap="round"/>'}
      <circle cx="28" cy="60" r="3.500" fill="#F58A8A" opacity=".65"/><circle cx="52" cy="60" r="3.500" fill="#F58A8A" opacity=".65"/>
      <g class="augen"><ellipse cx="33" cy="53" rx="3" ry="3.800" fill="#2A1A16"/><ellipse cx="47" cy="53" rx="3" ry="3.800" fill="#2A1A16"/><circle cx="34" cy="51.600" r="1.100" fill="#fff"/><circle cx="48" cy="51.600" r="1.100" fill="#fff"/></g>
      <path d="M36 65q4 4 8 0" stroke="#9A4A3A" stroke-width="2" stroke-linecap="round"/>
      <circle cx="40" cy="59" r="4.200" fill="#F09A78"/>
      <g class="zipfel"><path d="M21 44C22 28 32 19 43 20c10 1 15 11 16 24z" fill="#D8344A"/><path d="M43 20C30 14 17 17 11 33c7-5 14-5 19 0 2-6 7-11 13-13z" fill="#B9263C"/><circle cx="11" cy="35" r="5.500" fill="#fff" stroke="#E3E8EF"/></g>
      <rect x="18" y="39" width="44" height="10" rx="5" fill="#fff" stroke="#E3E8EF"/>
    </svg>`;
  };

  const neu = (tag, klasse, html = '') => { const e = document.createElement(tag); e.className = klasse; e.innerHTML = html; return e; };

  fenster.insertAdjacentHTML('beforeend', '<svg class="wk-haube" viewBox="0 0 1150 26" preserveAspectRatio="none" aria-hidden="true"><path d="M3 17C5 8 16 6 34 7c60 3 110-4 190-2 90 2 140 3 230 0 90-2 150 3 240 1 100-3 160-2 250 1 70 2 120-3 175 0 18 1 27 5 28 11 0 6-9 7-16 3-9-4-13 4-24 4-12 0-14-7-30-7s-20 9-38 8-18-7-40-7-30 4-60 3-40-5-80-4-36 6-62 5-30-5-66-4-40 4-80 3-46-6-74-5-30 8-54 7-26-7-60-6-50 4-90 4-54-5-84-4-30 5-58 5-40-6-72-5-34 4-50 3-18-6-34-5-18 8-32 7-14-5-24-4c-8 1-11 4-11-2z" fill="#fff" stroke="#CFDBEA" stroke-width="1.200" vector-effect="non-scaling-stroke"/></svg>');

  const wk = neu('div', 'wk'), buehne = neu('div', 'wk-buehne');
  buehne.setAttribute('aria-hidden', 'true');
  const hinten = neu('div', 'sack-ebene', '<div class="sack-hinten"><svg viewBox="0 0 160 156"><g class="offen"><ellipse cx="80" cy="37" rx="52" ry="15" fill="#070E1A"/></g></svg></div>');
  const sack = neu('button', 'sack', `<span class="sack-vorn"><svg viewBox="0 0 160 156" aria-hidden="true">
      <defs><linearGradient id="wk-stoff" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B4474"/><stop offset=".6" stop-color="#182A4B"/><stop offset="1" stop-color="#0E1A2B"/></linearGradient></defs>
      <g class="offen"><path d="M28 37C14 66 4 98 8 130c2 18 16 25 72 25s70-7 72-25c4-32-6-64-20-93-8 19-96 19-104 0z" fill="url(#wk-stoff)"/><path d="M27 35c-3 10 3 16 12 20 22 9 60 9 82 0 9-4 15-10 12-20-9 21-97 21-106 0z" fill="#4A68A6"/></g>
      <g class="zu"><path d="M66 34C50 14 44 10 40 4c14 4 22-4 40-1 18-3 26 5 40 1-4 6-10 10-26 30z" fill="#3A5690"/><path d="M62 33C26 52 2 94 8 130c2 18 16 25 72 25s70-7 72-25c6-36-18-78-54-97z" fill="url(#wk-stoff)"/><path d="M60 34q20 8 40 0" stroke="#F2C14E" stroke-width="7" stroke-linecap="round"/><path d="M80 37c-14-12-24-2-18 5 5 5 13 0 18-5 14-12 24-2 18 5-5 5-13 0-18-5zM78 39l-8 16M82 39l8 16" stroke="#F2C14E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
      <path d="M22 84c-5 18-7 34-4 48M140 90c4 16 5 28 3 40" stroke="#fff" stroke-opacity=".18" stroke-width="4" stroke-linecap="round"/>
    </svg><img class="sack-logo" src="/assets/condooos-logo-light.svg" alt="" width="132" height="39"><span class="sack-zahl"></span></span>`);
  sack.type = 'button';
  sack.setAttribute('aria-label', 'Wichtel-Werkstatt: Acht Tools wandern in einen condooOS-Sack. Noch einmal abspielen');
  const blase = neu('p', 'wk-blase'); blase.setAttribute('aria-hidden', 'true');
  const wichtel = KLEIDER.map((_, i) => neu('div', 'wi', `<div class="wi-in"><div class="wi-k">${wichtelBild(i)}</div></div>`));
  buehne.append(hinten, ...wichtel);
  wk.append(buehne, sack, blase);
  platz.append(wk);

  const vorn = sack.querySelector('.sack-vorn'), rueck = hinten.querySelector('.sack-hinten'), zahl = sack.querySelector('.sack-zahl');
  const drin = w => w.querySelector('.wi-in');
  const ende = a => a.finished.catch(() => {});
  const warte = ms => ende(buehne.animate({ order: [0, 0] }, ms));   // Pausen laufen als Animation, damit sie mit anhalten

  function fuellen(n) {
    const s = (.8 + n / TOOLS.length * .2).toFixed(3);
    [vorn, rueck].forEach(e => e.style.setProperty('--voll', s));
    zahl.textContent = n + ' / ' + TOOLS.length;
  }
  function schliessen(ja) {
    [sack, hinten].forEach(e => e.classList.toggle('ist-zu', ja));
    if (ja) zahl.textContent = '1 System';
  }
  let blaseUhr;
  function sagen(text, mitte, ms) {
    clearTimeout(blaseUhr);
    blase.textContent = text;
    const b = blase.offsetWidth, x = Math.max(0, Math.min(wk.clientWidth - b, mitte - b / 2));
    blase.style.left = x + 'px';
    blase.style.setProperty('--px', Math.max(16, Math.min(b - 16, mitte - x)) + 'px');
    blase.classList.add('da');
    blaseUhr = setTimeout(() => blase.classList.remove('da'), ms);
  }
  const mitteVon = e => { const a = e.getBoundingClientRect(), b = wk.getBoundingClientRect(); return a.left + a.width / 2 - b.left; };

  function flocken(x, y, menge, weit) {
    for (let i = 0; i < menge; i++) {
      const f = neu('i', 'wk-flocke'), g = 3 + Math.random() * 5, w = Math.PI * (1.05 + Math.random() * .9), k = weit * (.4 + Math.random() * .7);
      f.style.cssText = `width:${g}px;height:${g}px;background:${['#BFD4F2', '#8FC3EE', '#F2C14E', '#A9E0D5'][i % 4]}`;
      buehne.append(f);
      const dx = Math.cos(w) * k, dy = Math.sin(w) * k;
      ende(f.animate([
        { transform: `translate(${x}px,${y}px)`, opacity: 1, easing: 'ease-out' },
        { transform: `translate(${x + dx}px,${y + dy}px)`, opacity: 1, offset: .45, easing: 'ease-in' },
        { transform: `translate(${x + dx * 1.25}px,${y + dy + 70}px)`, opacity: 0 }
      ], 1000 + Math.random() * 700)).then(() => f.remove());
    }
  }

  const raus = w => { w.classList.add('steht'); return ende(drin(w).animate({ translate: ['0 190px', '0 -12px', '0 0'], offset: [0, .7, 1], easing: 'ease-out' }, 620)); };
  const runter = w => ende(drin(w).animate({ translate: ['0 0', '0 -22px', '0 190px'], offset: [0, .3, 1], easing: ['ease-out', 'ease-in'] }, 560)).then(() => { w.className = 'wi'; });

  let fertigZahl = 0;
  async function tragen(i) {
    const w = wichtel[i % wichtel.length], [name, farbe, bild] = TOOLS[i];
    const tool = neu('span', 'wk-tool', `<i><svg viewBox="0 0 24 24">${bild}</svg></i>${name}`);
    tool.style.setProperty('--c', farbe);
    w.querySelector('.wi-k').append(tool);
    const schmal = wk.clientWidth < 700, bw = w.offsetWidth, start = schmal ? bw * .55 : wk.clientWidth * .05;
    const ziel = sack.offsetLeft - bw - (schmal ? 2 : 12);
    w.style.left = start + 'px';
    w.classList.add('traegt');
    await raus(w);
    w.classList.add('geht');
    const weg = w.animate({ left: [start + 'px', ziel + 'px'] }, { duration: (ziel - start) / (schmal ? 85 : 165) * 1000, fill: 'forwards' });
    w.weg = weg;
    await ende(weg);
    w.weg = null; w.style.left = ziel + 'px'; weg.cancel();
    w.classList.remove('geht');
    await ende(drin(w).animate({ scale: ['1 1', '1.08 .86', '1 1'], transformOrigin: ['50% 100%', '50% 100%', '50% 100%'] }, 260));
    // Wurf: hoch im Bogen, dann hinter der Vorderseite in den Sack
    const b = buehne.getBoundingClientRect(), t = tool.getBoundingClientRect(), s = sack.getBoundingClientRect();
    const x0 = t.left - b.left, y0 = t.top - b.top, x1 = s.left - b.left + s.width / 2 - t.width / 2, y1 = s.top - b.top + s.height * .42;
    tool.classList.add('fliegt'); buehne.append(tool);
    w.classList.remove('traegt');
    const bogen = [];
    for (let k = 0; k <= 12; k++) {
      const p = k / 12, y = y0 + (y1 - y0) * p - 4 * 62 * p * (1 - p);
      bogen.push({ transform: `translate(${x0 + (x1 - x0) * Math.min(1, p * 1.15)}px,${y}px) rotate(${p * 14}deg) scale(${1 - p * p * .45})` });
    }
    const flug = ende(tool.animate(bogen, { duration: 640, fill: 'forwards' }));
    await warte(180);
    const weg2 = runter(w);
    await flug;
    tool.remove();
    fuellen(++fertigZahl);
    flocken(x1 + t.width / 2, s.top - b.top + s.height * .28, 6, 48);
    await weg2;
  }

  function aufstellen() {           // Schlussbild: Wichtel neben dem vollen Sack
    const bw = wichtel[0].offsetWidth, l = sack.offsetLeft, schmal = wk.clientWidth < 700;
    const orte = schmal ? [l - bw * 1.02, l - bw * 2.1] : [l - bw - 10, l - bw * 2.25, l + sack.offsetWidth + 4];
    return orte.map((x, i) => { wichtel[i].style.left = x + 'px'; return wichtel[i]; });
  }

  let laeuft = false;
  async function abspielen() {
    if (laeuft) return;
    laeuft = true; fertigZahl = 0;
    const alte = wichtel.filter(w => w.classList.contains('steht'));
    schliessen(false); fuellen(0);
    await Promise.all(alte.map(runter));
    const touren = [];
    for (let i = 0; i < TOOLS.length; i++) {
      touren.push(tragen(i));
      await warte(wk.clientWidth < 700 ? 2600 : 2100);
      if (i >= 3) await touren[i - 3];   // derselbe Wichtel muss erst zurück sein
    }
    await Promise.all(touren);
    schliessen(true);
    ende(vorn.animate({ scale: ['1 1', '1.1 .86', '.95 1.07', '1 1'], transformOrigin: Array(4).fill('50% 100%') }, 520));
    const b = buehne.getBoundingClientRect(), s = sack.getBoundingClientRect();
    flocken(s.left - b.left + s.width / 2, s.top - b.top + 14, 26, 130);
    const gruppe = aufstellen();
    await Promise.all(gruppe.map((w, i) => warte(i * 160).then(() => { w.classList.add('jubelt'); return raus(w); })));
    sagen('Alles drin. Frohe Weihnachten!', mitteVon(gruppe[1]), 6500);
    await Promise.all(gruppe.map((w, i) => warte(i * 130).then(() => ende(drin(w).animate({ translate: ['0 0', '0 -20px', '0 0'], easing: 'ease-out' }, { duration: 420, iterations: 4 })))));
    gruppe.forEach((w, i) => { if (i) w.classList.remove('jubelt'); });
    laeuft = false;
  }

  let spruch = 0;
  wichtel.forEach(w => w.addEventListener('click', () => {
    if (ruhig) return;
    const text = SPRUECHE[spruch++ % SPRUECHE.length], weg = w.weg;
    sagen(text, mitteVon(w), 2600);
    if (weg) {
      weg.pause(); w.classList.remove('geht');
      setTimeout(() => { if (w.weg === weg) { w.classList.add('geht'); weg.play(); } }, 1500);
    } else if (!laeuft) drin(w).animate({ translate: ['0 0', '0 -22px', '0 0'], easing: 'ease-out' }, 420);
  }));
  sack.addEventListener('click', () => {
    if (ruhig) return;
    vorn.animate({ rotate: ['0deg', '-4deg', '4deg', '-2deg', '0deg'] }, 420);
    if (!laeuft) { blase.classList.remove('da'); abspielen(); }
  });
  addEventListener('resize', () => { if (!laeuft && wichtel[0].classList.contains('steht')) aufstellen(); });

  fuellen(0);
  if (ruhig) {
    fuellen(TOOLS.length); schliessen(true);
    aufstellen().forEach(w => w.classList.add('steht'));
    return;
  }
  // Startet, sobald die Werkstatt zu sehen ist, und hält außerhalb des Bildes an
  let gestartet = false, angehalten = [];
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      angehalten.forEach(a => a.play()); angehalten = [];
      if (!gestartet) { gestartet = true; setTimeout(abspielen, 900); }
    } else if (gestartet) {
      angehalten = wk.getAnimations({ subtree: true }).filter(a => a.playState === 'running');
      angehalten.forEach(a => a.pause());
    }
  }, { threshold: .15 }).observe(wk);
})();
