/* Bestellformular: Höhe passt sich an, sobald das Formular seine Höhe meldet (crm-form-resize). */
(function(){
  var MIN=620; // Platz für Karten-Bestätigung (3-D Secure) im Formular
  addEventListener('message',function(e){
    if(e.origin!=='https://cdn.condoo.io')return;
    var d=e.data; if(typeof d==='string'){try{d=JSON.parse(d)}catch(_){return}}
    if(!d||d.type!=='crm-form-resize'||!d.formId)return;
    var h=Number(d.height); if(!(h>200&&h<4000))return;
    document.querySelectorAll('.checkout-mount iframe').forEach(function(f){
      if(f.src.indexOf(d.formId)<0)return;
      var px=Math.max(MIN,Math.ceil(h)+6)+'px';
      f.style.setProperty('height',px,'important');
      f.style.setProperty('max-height','none','important');
    });
  });
})();
