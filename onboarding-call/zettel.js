/* Fragen-Zettel: Themen + Fragen merken und in die Buchungsnotiz übernehmen */
(function(){
  var box=document.querySelector('.ob-zettel'); if(!box) return;
  var ta=document.getElementById('ob-fragen'), st=document.getElementById('ob-z-status'),
      cbs=[].slice.call(box.querySelectorAll('input[type=checkbox]')),
      notiz=document.querySelector('.bk-form [name="notiz"]'), KEY='condoo-ob-zettel', eigen=false;
  try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');cbs.forEach(function(c){c.checked=(d.t||[]).indexOf(c.value)>-1;});ta.value=d.f||'';}catch(e){}
  if(notiz) notiz.addEventListener('input',function(){eigen=true;});
  function text(){
    var t=cbs.filter(function(c){return c.checked;}).map(function(c){return c.value;}), f=ta.value.trim(), out=[];
    if(t.length) out.push('Themen: '+t.join(', '));
    if(f) out.push('Meine Fragen:\n'+f);
    return {t:t,f:ta.value,txt:out.join('\n\n')};
  }
  function upd(){
    var x=text();
    try{localStorage.setItem(KEY,JSON.stringify({t:x.t,f:x.f}));}catch(e){}
    var n=x.t.length, q=x.f.trim()?x.f.trim().split(/\n+/).length:0;
    st.textContent = (!n&&!q) ? 'Noch leer' : (n?n+(n==1?' Thema':' Themen'):'')+(n&&q?' · ':'')+(q?q+(q==1?' Frage':' Fragen'):'')+' · wird übernommen ✓';
    st.classList.toggle('voll',!!(n||q));
    if(notiz && !eigen && x.txt) notiz.value=x.txt.slice(0,2000);
  }
  cbs.forEach(function(c){c.addEventListener('change',upd);}); ta.addEventListener('input',upd); upd();
})();
