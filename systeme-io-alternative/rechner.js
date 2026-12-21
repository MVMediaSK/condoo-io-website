/* Kontakt-Rechner: systeme.io-Tarif nach Kontaktzahl vs. condooOS Complete */
(function(){
  var r=document.getElementById('sx-kontakte'); if(!r) return;
  var anz=document.getElementById('sx-anzahl'), preis=document.getElementById('sx-preis'),
      plan=document.getElementById('sx-plan'), hinweis=document.getElementById('sx-hinweis');
  var T=[
    {max:2000,  n:'Free',      p:'0 US-$',  h:'Free: kostenlos, aber begrenzt auf 3 Funnels und 1 Automationsregel – und der Verkauf endet bei insgesamt 10.000 US-$ Umsatz. Über 2.000 Kontakte geht es automatisch in „Startup“.'},
    {max:5000,  n:'Startup',   p:'17 US-$', h:'Startup: 10 Funnels und 10 Automationsregeln. Wächst Deine Liste über 5.000 Kontakte, wirst Du automatisch in „Webinar“ hochgestuft.'},
    {max:10000, n:'Webinar',   p:'47 US-$', h:'Webinar: 50 Funnels und 100 Automationsregeln. Über 10.000 Kontakte geht es automatisch in „Unlimited“.'},
    {max:1e9,   n:'Unlimited', p:'97 US-$', h:'Unlimited: keine Kontaktgrenze – zum gleichen Betrag wie condooOS, aber in US-Dollar. WhatsApp, Telefonie, Bewertungen und Double-Opt-in sind dort nicht dokumentiert.'}
  ];
  function fmt(n){return n.toLocaleString('de-DE');}
  function upd(){
    var W=r.dataset.werte.split(',').map(Number), k=W[+r.value], t=T.filter(function(x){return k<=x.max;})[0];
    anz.textContent=fmt(k); r.setAttribute('aria-valuetext',fmt(k)+' Kontakte'); preis.textContent=t.p; plan.textContent='Tarif „'+t.n+'“ · pro Monat'; hinweis.textContent=t.h;
    r.style.setProperty('--f',((k-r.min)/(r.max-r.min)*100)+'%');
    preis.parentNode.classList.remove('sx-puls'); void preis.offsetWidth; preis.parentNode.classList.add('sx-puls');
  }
  r.addEventListener('input',upd); upd();
})();
