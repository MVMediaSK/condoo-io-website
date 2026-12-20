/* Ratgeber: Themenfilter, Vorlagen kopieren, Inhaltsverzeichnis */
(function () {
  var knoepfe = document.querySelectorAll('.rg-filter button');
  knoepfe.forEach(function (k) {
    k.addEventListener('click', function () {
      knoepfe.forEach(function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
      document.querySelectorAll('.rg-liste .rg-karte').forEach(function (c) { c.hidden = !!k.dataset.kat && c.dataset.kat !== k.dataset.kat; });
    });
  });
  document.querySelectorAll('[data-kopieren]').forEach(function (b) {
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.parentNode.querySelector('p').innerText).then(function () {
        b.textContent = 'Kopiert';
        setTimeout(function () { b.textContent = 'Text kopieren'; }, 2000);
      }, function () { b.textContent = 'Bitte von Hand markieren'; });
    });
  });
  var toc = document.querySelector('.rg-toc details');
  if (!toc) return;
  if (matchMedia('(max-width:900px)').matches) toc.open = false;
  var links = [].slice.call(toc.querySelectorAll('a'));
  var ziele = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  function markieren() {
    var n = 0;
    ziele.forEach(function (z, i) { if (z && z.getBoundingClientRect().top < 160) n = i; });
    links.forEach(function (a, i) { a.classList.toggle('an', i === n); });
  }
  addEventListener('scroll', markieren, { passive: true });
  markieren();
})();
