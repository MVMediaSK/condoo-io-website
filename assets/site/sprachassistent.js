/* condooOS – Sprachassistent (Voice AI) erst auf Klick.
   Bis jemand auf den Knopf klickt, wird nichts geladen und nichts im Browser gespeichert.
   Erst dann laden wir den Voice-Orb von app.condoo.io; das Gespräch startet man dort mit einem Klick auf den Orb. */
(function () {
  if (/^\/checkout-/.test(window.location.pathname)) return; // nicht über den Bestellformularen
  var AGENT = '01a2224c-010b-78ea-b088-bacde93f8db4';
  var KONTO = 'b1b667a7-4198-42b3-b627-1dff16dc49fc';
  var QUELLE = 'https://app.condoo.io/voice-orb.js';

  var css = document.createElement('style');
  css.textContent =
    '.sa-knopf{position:fixed;right:20px;bottom:20px;z-index:900;display:flex;align-items:center;gap:10px;font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;text-align:left;color:#0E1A2B;background:#fff;border:1px solid #E3E8EF;border-radius:999px;padding:6px 18px 6px 6px;box-shadow:0 18px 40px -18px #0e1a2b59;cursor:pointer;transition:transform .2s,box-shadow .2s}' +
    '.sa-knopf:hover{transform:translateY(-2px);box-shadow:0 22px 44px -18px #0e1a2b73}' +
    '.sa-knopf:focus-visible{outline:3px solid #2A4DD1;outline-offset:3px}' +
    '.sa-icon{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#2A4DD1,#4BA2E3 55%,#55B5A6);flex:none}' +
    '.sa-icon svg{width:20px;height:20px}' +
    '.sa-text small{display:block;font-weight:400;font-size:12px;color:#5B6676;margin-top:2px}' +
    '.sa-knopf[aria-busy=true]{cursor:progress;opacity:.85}' +
    '@media (max-width:560px){.sa-knopf{right:12px;bottom:12px;padding:5px}.sa-text{display:none}}' +
    '@media print{.sa-knopf{display:none}}';

  function start(btn) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    btn.querySelector('.sa-text').innerHTML = 'Wird geladen …<small>Gleich auf den Orb klicken</small>';
    var s = document.createElement('script');
    s.src = QUELLE;
    s.setAttribute('data-crm-voice-agent', AGENT);
    s.setAttribute('data-account-id', KONTO);
    s.setAttribute('data-position', 'bottom-right');
    s.onerror = function () {
      btn.removeAttribute('aria-busy');
      btn.querySelector('.sa-text').innerHTML = 'Gerade nicht erreichbar<small>Bitte später noch einmal</small>';
    };
    // Unseren Knopf entfernen, sobald der Orb sich meldet (er schickt beim Start seine Größe).
    // Der Empfänger steht schon, bevor das Skript lädt – so geht kein Signal verloren.
    var weg = function () { window.removeEventListener('message', signal); if (btn.isConnected) btn.remove(); };
    var signal = function (ev) {
      if (ev.origin === 'https://app.condoo.io' && ev.data && ev.data.type === 'crm-voice-orb-resize') setTimeout(weg, 150);
    };
    window.addEventListener('message', signal);
    document.body.appendChild(s);
    // Rückfall: Orb da, aber kein Signal → nach 5 Sekunden trotzdem weg; gar kein Orb nach 15 Sekunden → Hinweis
    setTimeout(function () {
      if (!btn.isConnected) return;
      if (document.querySelector('[id^="crm-voice-orb-"] iframe')) { setTimeout(weg, 2000); return; }
      setTimeout(function () {
        if (!btn.isConnected || document.querySelector('[id^="crm-voice-orb-"] iframe')) { weg(); return; }
        btn.removeAttribute('aria-busy');
        btn.querySelector('.sa-text').innerHTML = 'Gerade nicht erreichbar<small>Bitte später noch einmal</small>';
      }, 12000);
    }, 3000);
  }

  function knopf() {
    document.head.appendChild(css);
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sa-knopf';
    b.setAttribute('aria-label', 'Sprachassistent starten: Fragen zu condooOS stellen');
    b.innerHTML =
      '<span class="sa-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span>' +
      '<span class="sa-text">Fragen? Sprich mit uns<small>Sprachassistent für condooOS</small></span>';
    b.addEventListener('click', function () { start(b); });
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', knopf); else knopf();
})();
