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

/* Die drei großen Videos: großes Play-Symbol, Klick aufs Bild startet und pausiert */
(function(){
  var alle=[].slice.call(document.querySelectorAll('.vid video'));
  alle.forEach(function(v){
    var b=document.createElement('div'), k=document.createElement('button');
    b.className='vid-b'; k.className='vid-play'; k.type='button';
    k.setAttribute('aria-label','Video abspielen: '+v.getAttribute('aria-label'));
    k.innerHTML='<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.200c0-1 1.100-1.600 2-1.100l11.300 7.800c.8.500.8 1.700 0 2.200L9 20.900c-.9.600-2 0-2-1.100z"/></svg></i>';
    v.parentNode.insertBefore(b,v); b.appendChild(v); b.appendChild(k); v.controls=false;
    k.addEventListener('click',function(){
      if(v.ended)v.currentTime=0;
      alle.forEach(function(x){if(x!==v)x.pause()});
      b.classList.add('an'); v.controls=true;
      var p=v.play(); if(p)p.catch(function(){b.classList.remove('an');v.controls=false});
      v.focus({preventScroll:true});
    });
    function ruhe(){ if(v.seeking&&!v.ended)return; b.classList.remove('an'); v.controls=false }
    v.addEventListener('pause',function(){setTimeout(function(){if(v.paused)ruhe()},250)});
    v.addEventListener('play',function(){b.classList.add('an');v.controls=true});
  });
})();

// Film im Kopfbereich: Klick öffnet das Video groß und startet es mit Ton (Direktlink: /condoo-paws/#film)
(function () {
  const w = document.getElementById('pfilm'), auf = document.getElementById('pfilm-auf');
  if (!w || !auf) return;
  const v = w.querySelector('video');
  const oeffnen = () => {
    if (w.open) return;
    document.querySelectorAll('.vid video').forEach(x => x.pause());
    w.showModal(); document.documentElement.style.overflow = 'hidden';
    v.muted = false; const p = v.play(); if (p) p.catch(() => {}); // beim Direktlink erlaubt der Browser evtl. keinen Ton-Start: dann Play-Knopf im Video
  };
  auf.addEventListener('click', oeffnen);
  const hash = () => { if (location.hash === '#film') oeffnen(); };
  addEventListener('hashchange', hash); hash();
  w.querySelector('.pfilm-zu').addEventListener('click', () => w.close());
  w.addEventListener('click', e => { if (e.target === w) w.close(); });
  w.addEventListener('close', () => {
    v.pause(); if (v.ended) v.currentTime = 0;
    document.documentElement.style.overflow = '';
    if (location.hash === '#film') history.replaceState(null, '', location.pathname + location.search);
  });
})();
