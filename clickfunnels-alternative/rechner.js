/* Rechner: nötiger ClickFunnels-Tarif nach Kontakten + Teamgröße vs. condooOS Complete */
(function(){
  var k=document.getElementById('cf-kontakte'), t=document.getElementById('cf-team'); if(!k||!t) return;
  var W=k.dataset.werte.split(',').map(Number);
  var anz=document.getElementById('cf-anzahl'), tz=document.getElementById('cf-teamzahl'),
      preis=document.getElementById('cf-preis'), plan=document.getElementById('cf-plan'), hinweis=document.getElementById('cf-hinweis');
  var P=[
    {n:'Launch',   c:10000,  m:2,  p:'97 US-$',    s:'Tarif „Launch“ · pro Monat'},
    {n:'Scale',    c:75000,  m:5,  p:'197 US-$',   s:'Tarif „Scale“ · pro Monat'},
    {n:'Optimize', c:150000, m:10, p:'297 US-$',   s:'Tarif „Optimize“ · pro Monat'},
    {n:'Dominate', c:400000, m:20, p:'5.997 US-$', s:'Tarif „Dominate“ · pro Jahr, nur jährlich'}
  ];
  function fmt(n){return n.toLocaleString('de-DE');}
  function fill(r){r.style.setProperty('--f',((r.value-r.min)/(r.max-r.min)*100)+'%');}
  function upd(){
    var c=W[+k.value], m=+t.value, x=P.filter(function(p){return c<=p.c&&m<=p.m;})[0];
    anz.textContent=fmt(c); tz.textContent=m;
    k.setAttribute('aria-valuetext',fmt(c)+' Kontakte'); t.setAttribute('aria-valuetext',m+(m==1?' Person':' Personen'));
    preis.textContent=x.p; plan.textContent=x.s;
    var grund=[];
    if(c>10000) grund.push('mehr als 10.000 Kontakten');
    if(m>2) grund.push('mehr als 2 Teammitgliedern');
    hinweis.textContent = x.n==='Launch'
      ? 'Launch reicht bis 10.000 Kontakte und 2 Teammitglieder. Live-Chat-Support gibt es erst ab „Scale“.'
      : 'Wegen '+grund.join(' und ')+' brauchst Du bei ClickFunnels „'+x.n+'“. Bei condooOS bleibt es bei 97 € netto – Kontakte unbegrenzt, bis zu 10 Mitarbeiter je Account.';
    fill(k); fill(t);
    preis.parentNode.classList.remove('sx-puls'); void preis.offsetWidth; preis.parentNode.classList.add('sx-puls');
  }
  k.addEventListener('input',upd); t.addEventListener('input',upd); upd();
})();
