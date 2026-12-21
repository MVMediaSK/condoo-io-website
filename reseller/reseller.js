/* Reseller-Rechenbeispiel */
(function(){
  var n=document.getElementById('rs-n'),p=document.getElementById('rs-p');
  if(!n||!p)return;
  var o=document.getElementById('rs-n-out'),ein=document.getElementById('rs-ein'),plan=document.getElementById('rs-plan'),rest=document.getElementById('rs-rest');
  var f=new Intl.NumberFormat('de-DE',{maximumFractionDigits:0});
  function eur(x){return f.format(x)+' €'}
  function calc(){
    var k=+n.value||0,pr=Math.max(0,Math.min(9999,+p.value||0));
    var e=k*pr,pl=k<=10?297:397;
    o.textContent=k;
    ein.textContent=eur(e);
    plan.textContent=(k<=10?'Reseller 10':'Reseller Unlimited')+' · '+eur(pl);
    rest.textContent=(e-pl<0?'− ':'')+eur(Math.abs(e-pl));
  }
  n.addEventListener('input',calc);p.addEventListener('input',calc);calc();
})();

/* Plus/Minus-Knöpfe + Ergebnis-Puls */
(function(){
  var box=document.getElementById("rechner"); if(!box)return;
  var sum=box.querySelector(".rs-sum dd");
  function puls(){if(!sum)return;sum.classList.remove("ax-puls");void sum.offsetWidth;sum.classList.add("ax-puls");}
  [].slice.call(box.querySelectorAll("input")).forEach(function(el){
    el.addEventListener("input",puls);
    if(el.type!=="number")return;
    var st=(+el.max>=500)?5:1;
    function mk(t,d,l){var b=document.createElement("button");b.type="button";b.className="ax-st";b.textContent=t;b.setAttribute("aria-label",l);
      b.addEventListener("click",function(e){e.preventDefault();var v=Math.max(+el.min||0,Math.min(+el.max||9999,(Math.round(+el.value)||0)+d*st));el.value=v;el.dispatchEvent(new Event("input",{bubbles:true}));});return b;}
    el.parentNode.insertBefore(mk("−",-1,"Weniger"),el); el.parentNode.insertBefore(mk("+",1,"Mehr"),el.nextSibling);
  });
})();
