/* Affiliate-Provisionsrechner */
(function(){
  var ins=[].slice.call(document.querySelectorAll('#rechner input[data-preis]'));
  if(!ins.length)return;
  var f=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
  var g=function(i){return document.getElementById(i)};
  function calc(){
    var k=0,m=0;
    ins.forEach(function(el){var n=Math.max(0,Math.min(999,Math.floor(+el.value||0)));k+=n;m+=n*(+el.dataset.preis)*0.3;});
    var b=k>=200?1000:(k>=100?500:0);
    g('af-k').textContent=f.format(k);
    g('af-b').textContent=b?f.format(b)+' €':'ab 100 Kunden';
    g('af-m').textContent=f.format(m+b)+' €';
    g('af-j').textContent=f.format((m+b)*12)+' €';
  }
  ins.forEach(function(el){el.addEventListener('input',calc)});calc();
})();
/* Plus/Minus-Knöpfe + Ergebnis-Puls */
(function(){
  var box=document.getElementById('rechner'); if(!box)return;
  var sum=document.getElementById('af-m');
  [].slice.call(box.querySelectorAll('input[data-preis]')).forEach(function(el){
    var w=el.parentNode;
    function mk(t,d,l){var b=document.createElement('button');b.type='button';b.className='ax-st';b.textContent=t;b.setAttribute('aria-label',l);
      b.addEventListener('click',function(e){e.preventDefault();var v=Math.max(0,Math.min(999,(Math.floor(+el.value)||0)+d));el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));});return b;}
    w.insertBefore(mk('−',-1,'Einen weniger'),el); w.appendChild(mk('+',1,'Einen mehr'));
    el.addEventListener('input',function(){if(!sum)return;sum.classList.remove('ax-puls');void sum.offsetWidth;sum.classList.add('ax-puls');});
  });
})();
