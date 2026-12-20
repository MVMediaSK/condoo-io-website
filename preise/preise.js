// Preise: Zahlweise-Schalter
(function () {
  const set = (sel, txt) => document.querySelectorAll(sel).forEach(el => { el.textContent = txt; });
  const buttons = [...document.querySelectorAll('[data-billing]')];
  const update = (period) => {
    const year = period === 'year';
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.billing === period)));
    set('[data-amount]', year ? '970 €' : '97 €');
    set('[data-period]', year ? '/ Jahr' : '/ Monat');
    set('[data-saving]', year ? '194 € pro Jahr sparen · entspricht 80,83 € / Monat' : 'Flexible monatliche Zahlung · monatlich kündbar');
    set('[data-trial]', year ? '10 Tage entdecken. Danach 970 € / Jahr zzgl. USt., jährlich abgerechnet.' : '10 Tage entdecken. Danach 97 € / Monat zzgl. USt.');
    set('[data-final]', year ? '10 Tage kostenlos testen. Danach 970 € / Jahr zzgl. USt. · kündbar zum Ende des Abojahres' : '10 Tage kostenlos testen. Danach 97 € / Monat zzgl. USt. · monatlich kündbar');
  };
  buttons.forEach(b => b.addEventListener('click', () => update(b.dataset.billing)));

})();
