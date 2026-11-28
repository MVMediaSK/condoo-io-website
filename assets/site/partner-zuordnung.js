/* condooOS – Partner-Zuordnung (AffiliateSpot), cookiefrei.
   Kein Banner, kein Cookie, kein Local/Session Storage: Es wird nichts auf dem Gerät gespeichert.
   Kommt jemand über einen Partner-Link (?am_id= / ?ref= / ?affiliate=), bleibt das Kennzeichen nur
   in der Adresse und wird an Links dieser Website und an das Bestellformular weitergereicht.
   Nach einer Bestellung meldet unser Server den Lead an AffiliateSpot (/api/partner-lead.php).
   Ohne Partner-Link prüft der Server, ob im Bestellformular ein Partner-Code angegeben wurde. */
(function () {
  var PARAMS = ['am_id', 'ref', 'affiliate'];
  var TRACK = 'https://degfgtywafsbuoavsycx.supabase.co/functions/v1/track-click';
  var GUELTIG = /^[A-Za-z0-9_.-]{1,64}$/;

  function refAusUrl() {
    var q = new URLSearchParams(window.location.search);
    for (var i = 0; i < PARAMS.length; i++) { var v = q.get(PARAMS[i]); if (v && GUELTIG.test(v)) return v; }
    return '';
  }
  var ref = refAusUrl();

  if (ref) {
    // Klick einmal melden – nur beim Einstieg von außen, nicht bei jedem Seitenwechsel auf condoo.io
    var vonAussen = true;
    try { vonAussen = !document.referrer || new URL(document.referrer).hostname !== window.location.hostname; } catch (e) {}
    if (vonAussen) {
      try {
        fetch(TRACK, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
          body: JSON.stringify({ am_id: ref, account: 'condoo', referrer: document.referrer, page_url: window.location.href })
        }).catch(function () {});
      } catch (e) {}
    }

    // Kennzeichen an eigene Links und an das Bestellformular hängen
    function mitRef(href) {
      try {
        var u = new URL(href, window.location.href);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
        if (u.hostname !== window.location.hostname && u.hostname !== 'cdn.condoo.io') return null;
        if (u.searchParams.get('am_id') === ref) return null;
        u.searchParams.set('am_id', ref);
        return u.toString();
      } catch (e) { return null; }
    }
    function weiterreichen() {
      document.querySelectorAll('a[href]').forEach(function (a) { var n = mitRef(a.getAttribute('href')); if (n) a.href = n; });
      document.querySelectorAll('iframe[src*="cdn.condoo.io/forms/"]').forEach(function (f) { var n = mitRef(f.getAttribute('src')); if (n) f.src = n; });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', weiterreichen); else weiterreichen();
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (a) { var n = mitRef(a.getAttribute('href')); if (n) a.href = n; }
    }, true);
  }

  // Nach einer Bestellung im eingebetteten condooOS-Formular: Lead über unseren Server melden.
  // Auch ohne Partner-Link, denn der Partner-Code kann im Formular selbst stehen.
  if (!/^\/checkout-/.test(window.location.pathname)) return;
  window.addEventListener('message', function (ev) {
    var m = ev.data;
    if (ev.origin !== 'https://cdn.condoo.io' || !m || m.type !== 'crm-form-submitted' || !m.contactId || !m.formId) return;
    var daten = JSON.stringify({ kontakt: m.contactId, formular: m.formId, einreichung: m.submissionId || '', am_id: ref });
    var ok = false;
    try { ok = navigator.sendBeacon && navigator.sendBeacon('/api/partner-lead.php', new Blob([daten], { type: 'text/plain' })); } catch (e) {}
    if (!ok) { try { fetch('/api/partner-lead.php', { method: 'POST', body: daten, keepalive: true }); } catch (e) {} }
  });
})();
