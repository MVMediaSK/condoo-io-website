/* Startseite: „Lenas Weg“ – das Fenster rechts wechselt mit dem Abschnitt, der gerade gelesen wird. */
(() => {
  const lw = document.querySelector('.lw');
  if (!lw || !('IntersectionObserver' in window)) return;
  const s = [...lw.children];
  lw.classList.add('laeuft');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) s.forEach(x => x.classList.toggle('an', x.firstElementChild === e.target));
  }), { rootMargin: '-50% 0px -50% 0px' });
  s.forEach(x => io.observe(x.firstElementChild));
})();
