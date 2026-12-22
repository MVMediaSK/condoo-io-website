/* Galerie: Großansicht (Klick, Pfeiltasten, Wischen), Video spielt nur im Sichtfeld */
(function(){
  var s=document.getElementById('galerie'); if(!s)return;
  s.classList.add('js-pg');
  var k=[].slice.call(s.querySelectorAll('.pg-t')), d=s.querySelector('dialog'), b=d.querySelector('.pg-buehne'), i=0, x0=null;
  s.querySelector('.pg-mehr button').addEventListener('click',function(){s.classList.add('offen');k[7].focus({preventScroll:true})});
  function zeig(n){
    i=(n+k.length)%k.length; var a=k[i], e, q=a.querySelector('img,video');
    b.textContent='';
    if(a.hasAttribute('data-video')){e=document.createElement('video');e.src=a.href;e.muted=e.loop=e.playsInline=e.autoplay=true;e.setAttribute('aria-label',q.getAttribute('aria-label'))}
    else{e=document.createElement('img');e.src=a.href;e.alt=q.alt;var v=k[(i+1)%k.length];if(!v.hasAttribute('data-video'))new Image().src=v.href}
    b.appendChild(e);
    d.querySelector('figcaption b').textContent=a.querySelector('span').textContent;
    d.querySelector('figcaption i').textContent=(i+1)+' / '+k.length;
  }
  if(d.showModal){
    k.forEach(function(a,n){a.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey)return;e.preventDefault();zeig(n);d.showModal();document.documentElement.style.overflow='hidden'})});
    d.addEventListener('close',function(){b.textContent='';document.documentElement.style.overflow='';k[i].focus({preventScroll:true})});
    d.querySelector('.pg-zu').onclick=function(){d.close()};
    d.querySelector('.pg-v').onclick=function(){zeig(i-1)};
    d.querySelector('.pg-n').onclick=function(){zeig(i+1)};
    d.addEventListener('click',function(e){if(e.target===b||e.target.tagName==='FIGURE')d.close()});
    d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')zeig(i-1);if(e.key==='ArrowRight')zeig(i+1)});
    d.addEventListener('touchstart',function(e){x0=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    d.addEventListener('touchend',function(e){if(x0===null)return;var w=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(w)>50)zeig(i+(w<0?1:-1))},{passive:true});
  }
  var v=s.querySelector('.pg-t video');
  if(v&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches)
    new IntersectionObserver(function(e){if(e[0].isIntersecting){var p=v.play();if(p)p.catch(function(){})}else v.pause()},{threshold:.3}).observe(v);
})();
