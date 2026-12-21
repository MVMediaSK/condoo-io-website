/* Live-Countdown bis spätestens 5 Minuten (ab Ankunft auf der Seite, über Neuladen hinweg gemerkt) */
(function(){
  var box=document.querySelector('.ck-uhr'); if(!box)return;
  var bar=box.querySelector('.ck-uhr-bar span'), txt=box.querySelector('p'), K='condoo-erfolg-start', D=300000, t0;
  try{t0=+sessionStorage.getItem(K); if(!t0){t0=Date.now(); sessionStorage.setItem(K,t0)}}catch(_){t0=Date.now()}
  function tick(){
    var rest=Math.max(0,D-(Date.now()-t0)), s=Math.ceil(rest/1000);
    bar.style.width=(100-rest/D*100).toFixed(2)+'%';
    if(rest>0){txt.textContent='Noch höchstens '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' Min.';}
    else{txt.innerHTML='Noch keine E-Mail? <a href="#contact-title">Schreib Marco auf WhatsApp</a>';clearInterval(iv)}
  }
  var iv=setInterval(tick,1000); tick();
})();
