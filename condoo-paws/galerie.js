/* Galerie: Großansicht (Klick, Pfeiltasten, Wischen), Videos dort in voller Länge mit Ton, Videos und Bewegung nur im Sichtfeld */
(function(){
  var s=document.getElementById('galerie'); if(!s)return;
  s.classList.add('js-pg');
  var k=[].slice.call(s.querySelectorAll('.pg-t')), d=s.querySelector('dialog'), b=d.querySelector('.pg-buehne'), i=0, x0=null;
  s.querySelector('.pg-mehr button').addEventListener('click',function(){s.classList.add('offen');k[8].focus({preventScroll:true})});
  function zeig(n){
    i=(n+k.length)%k.length; var a=k[i], e, q=a.querySelector('img,video');
    b.textContent='';
    if(a.hasAttribute('data-video')){e=document.createElement('video');e.src=a.href;e.playsInline=e.controls=true;e.setAttribute('aria-label',q.getAttribute('aria-label'))}
    else{e=document.createElement('img');e.src=a.href;e.alt=q.alt;var v=k[(i+1)%k.length];if(!v.hasAttribute('data-video'))new Image().src=v.href}
    b.appendChild(e);
    if(e.play)e.play().catch(function(){e.muted=true;e.play().catch(function(){})});
    d.querySelector('figcaption b').textContent=a.querySelector('span').textContent;
    d.querySelector('figcaption i').textContent=(i+1)+' / '+k.length;
  }
  if(d.showModal){
    k.forEach(function(a,n){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();zeig(n);d.showModal();s.querySelectorAll('.pg-t video').forEach(function(v){v.pause()});document.documentElement.style.overflow='hidden'})});
    d.addEventListener('close',function(){b.textContent='';document.documentElement.style.overflow='';k[i].focus({preventScroll:true})});
    d.querySelector('.pg-zu').onclick=function(){d.close()};
    d.querySelector('.pg-v').onclick=function(){zeig(i-1)};
    d.querySelector('.pg-n').onclick=function(){zeig(i+1)};
    d.addEventListener('click',function(e){if(e.target===b||e.target.tagName==='FIGURE')d.close()});
    d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')zeig(i-1);if(e.key==='ArrowRight')zeig(i+1)});
    d.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    d.addEventListener('touchend',function(e){if(x0===null)return;var w=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(w)>50)zeig(i+(w<0?1:-1))},{passive:true});
  }
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    var still=false, r=s.querySelector('.pg-ruhe');
    s.classList.add('pg-lebt'); r.hidden=false;
    function lauf(a){var v=a.querySelector('video'); if(!v)return; if(a.classList.contains('sicht')&&!still&&!d.open){var p=v.play();if(p)p.catch(function(){})}else v.pause()}
    var o=new IntersectionObserver(function(l){
      l.forEach(function(e,n){var a=e.target;
        if(e.isIntersecting&&!a.classList.contains('da')){a.style.setProperty('--dl',Math.min(n,6)*.08+'s');a.classList.add('da')}
        a.classList.toggle('sicht',e.isIntersecting);lauf(a)});
    },{threshold:.12});
    k.forEach(function(a){o.observe(a)});
    d.addEventListener('close',function(){k.forEach(lauf)});
    r.addEventListener('click',function(){still=!still;s.classList.toggle('still',still);r.setAttribute('aria-pressed',still);r.textContent=still?'Bewegung starten':'Bewegung anhalten';k.forEach(lauf)});
  }
})();
