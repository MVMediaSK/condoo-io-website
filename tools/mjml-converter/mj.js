/* condooOS Tools – MJML Converter
   HTML → MJML per KI (über /api/mjml.php), Prüfung und Vorschau laufen lokal im Browser (mjml-browser). */
(() => {
  const $ = (id) => document.getElementById(id);
  const input = $("mj-input"), output = $("mj-output"), statusEl = $("mj-status"), statusText = $("mj-status-text");
  let mode = "convert", ctl = null, busy = false, tab = "code", lastHtml = "";

  const kb = (s) => (new Blob([s]).size / 1024).toFixed(1).replace(".", ",") + " KB";
  const nf = new Intl.NumberFormat("de-DE");
  const count = (s) => `${nf.format(s.length)} Zeichen · ${kb(s)}`;
  function setStatus(state, text) { statusEl.dataset.state = state; statusText.textContent = text; }
  function updateSizes() { $("mj-in-size").textContent = count(input.value); syncOut(); }
  function syncOut() {
    const has = !!output.value.trim() || busy;
    $("mj-empty").hidden = !(tab === "code" && !has);
    output.hidden = !(tab === "code" && has);
  }

  // HTML vorab entschlacken: Kommentare/Outlook-Code, Meta-Kram und Leerraum entfernen
  function cleanHtml(src) {
    const notes = [];
    const bg = src.match(/<v:fill[^>]*color="(#[0-9a-fA-F]{3,8})"/);
    if (bg) notes.push("Hintergrundfarbe der gesamten Mail laut Outlook-Code: " + bg[1]);
    const doc = new DOMParser().parseFromString(src.replace(/<!--[\s\S]*?-->/g, ""), "text/html");
    let css = [...doc.querySelectorAll("style")].map((x) => x.textContent).join("\n");
    css = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").trim().slice(0, 14000);
    doc.querySelectorAll("style,script,meta,title,link,xml,noscript").forEach((e) => e.remove());
    doc.body.querySelectorAll("*").forEach((el) => {
      for (const a of [...el.attributes]) {
        if (/^(cellspacing|cellpadding|role|dir|xmlns.*|esd-.*|esdev.*|data-.*|on.*)$/i.test(a.name)) el.removeAttribute(a.name);
      }
    });
    const bodyStyle = doc.body.getAttribute("style") || doc.body.getAttribute("bgcolor");
    if (bodyStyle) notes.push("body-Attribute: " + bodyStyle);
    const html = doc.body.innerHTML.replace(/\s{2,}/g, " ").replace(/>\s+</g, "> <").trim();
    return { html, css, notes };
  }

  function extractMjml(text) {
    const fence = text.match(/```(?:xml|mjml|html)?\s*\n([\s\S]*?)```/);
    if (fence) return fence[1].trim();
    const a = text.indexOf("<mjml"), b = text.lastIndexOf("</mjml>");
    if (a !== -1 && b !== -1) return text.slice(a, b + 7).trim();
    return text.trim();
  }

  // ---------- Prüfen & Kompilieren (lokal) ----------
  // Regeln des condooOS-Builders: Bild/Button allein in der Spalte, keine mj-attributes, alle Angaben am mj-text
  function builderIssues(code) {
    const out = [], re = /<mj-column\b[^>]*>([\s\S]*?)<\/mj-column>/g;
    let m;
    while ((m = re.exec(code))) {
      const tags = m[1].replace(/<!--[\s\S]*?-->/g, "").match(/<mj-(text|image|button|divider|spacer|social|table|raw|carousel|navbar|accordion)\b/g) || [];
      if (tags.length > 1 && tags.some((x) => x === "<mj-image" || x === "<mj-button")) {
        const line = code.slice(0, m.index).split("\n").length;
        out.push({ message: `Builder: Die Spalte ab Zeile ${line} enthält ein Bild oder einen Button zusammen mit anderen Elementen. Bild und Button müssen allein in einer eigenen mj-section/mj-column stehen.` });
      }
    }
    if (/<mj-attributes\b|<mj-class\b/.test(code)) out.push({ message: "Builder: <mj-attributes>/<mj-class> werden vom Builder ignoriert. Alle Angaben direkt an die Elemente schreiben." });
    const need = ["font-family", "font-size", "line-height", "color", "padding"];
    const bare = (code.match(/<mj-text\b[^>]*>/g) || []).filter((tag) => need.some((a) => !new RegExp("\\s" + a + "=").test(tag))).length;
    if (bare) out.push({ message: `Builder: ${bare} mj-text-Blöcke ohne vollständige Angaben (font-family, font-size, line-height, color, padding). Sonst setzt der Builder enge Standardwerte ein.` });
    return out;
  }
  function compile(code) {
    if (typeof window.mjml !== "function") return { html: "", errors: null };
    try {
      const r = window.mjml(code, { validationLevel: "soft", minify: false });
      return { html: r.html || "", errors: (r.errors || []).concat(builderIssues(code)) };
    } catch (e) {
      return { html: "", errors: [{ message: String((e && e.message) || e) }] };
    }
  }
  function renderChecks(code) {
    const box = $("mj-checks");
    box.replaceChildren();
    if (!code.trim()) { lastHtml = ""; return null; }
    const r = compile(code);
    lastHtml = r.html;
    const pill = document.createElement("span");
    if (r.errors === null) { pill.className = "mj-badge warn"; pill.textContent = "Prüfung lädt noch"; box.append(pill); return r; }
    if (!r.errors.length) { pill.className = "mj-badge ok"; pill.textContent = "✓ Gültiges MJML · 0 Fehler"; }
    else { pill.className = "mj-badge bad"; pill.textContent = r.errors.length + " Fehler gefunden"; }
    box.append(pill);
    if (r.errors.length) {
      const ul = document.createElement("ul"); ul.className = "mj-errlist";
      r.errors.slice(0, 12).forEach((e) => { const li = document.createElement("li"); li.textContent = e.formattedMessage || e.message; ul.append(li); });
      box.append(ul);
    }
    if (tab === "preview") showPreview();
    return r;
  }
  function showPreview() {
    const html = lastHtml || '<p style="font:14px sans-serif;color:#667;padding:24px">Noch keine Vorschau – der MJML-Code ist leer oder ungültig.</p>';
    const doc = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<head([^>]*)>/i, '<head$1><base target="_blank">');
    // erst leeren, dann neu setzen – sonst zeichnet der Browser ein vorher verstecktes iframe nicht neu
    const f = $("mj-frame");
    f.srcdoc = "";
    requestAnimationFrame(() => { f.srcdoc = doc; });
  }

  // ---------- Umwandeln (über unseren Server) ----------
  const ERR = {
    "zu-gross": "Die Mail ist zu groß für eine Umwandlung. Entferne große CSS-Blöcke oder teile die Mail auf.",
    "limit-ip": "Du hast das Tageslimit für Umwandlungen erreicht. Morgen geht es wieder.",
    "limit-gesamt": "Der Converter ist heute ausgelastet. Bitte versuch es morgen noch einmal.",
    "ueberlastet": "Der KI-Dienst ist gerade überlastet. Versuch es in ein paar Minuten noch einmal.",
    "zeit": "Die Umwandlung hat zu lange gedauert. Versuch es mit einer kürzeren Mail noch einmal.",
    "abgelehnt": "Diese Anfrage wurde abgelehnt. Prüfe den eingefügten Inhalt.",
    "kein-key": "Der Converter ist gerade nicht eingerichtet. Prüfen und Vorschau funktionieren trotzdem.",
  };
  const errText = (code) => ERR[code] || "Die Umwandlung hat nicht geklappt. Klick noch einmal auf „Umwandeln“.";

  async function ask(payload) {
    ctl = new AbortController();
    let res, data = null;
    try {
      res = await fetch("/api/mjml.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctl.signal });
      data = await res.json().catch(() => null);
    } catch (e) {
      if (e && e.name === "AbortError") throw { code: "cancelled" };
      throw { code: "netz" };
    }
    if (!data || !data.ok) throw { code: (data && data.fehler) || "server" };
    return { code: extractMjml(data.text), truncated: !!data.gekuerzt };
  }
  const errMsgs = (r) => (r && r.errors ? r.errors.map((e) => e.formattedMessage || e.message) : []);

  function setBusy(on) {
    busy = on;
    $("mj-run").disabled = on; $("mj-stop").hidden = !on;
    $("mj-mode-convert").disabled = on; $("mj-mode-repair").disabled = on;
    syncOut();
  }

  async function run() {
    if (busy) return;
    const src = input.value.trim();
    if (!src) { setStatus("warn", mode === "convert" ? "Füge zuerst Dein HTML ein." : "Füge zuerst Deinen MJML-Code ein."); input.focus(); return; }
    const wunsch = $("mj-extra").value.trim();
    if (mode === "convert" && /<mjml[\s>]/i.test(src)) setMode("repair");
    let payload;
    if (mode === "convert") { const c = cleanHtml(src); payload = { modus: "umwandeln", inhalt: c.html, css: c.css, hinweise: c.notes, wunsch }; }
    else payload = { modus: "reparieren", inhalt: src, fehler: errMsgs(compile(src)), wunsch };
    if ((payload.inhalt.length + (payload.css || "").length) > 60000) { setStatus("bad", ERR["zu-gross"]); return; }

    setBusy(true);
    output.value = ""; updateSizes(); showTab("code");
    setStatus("busy", mode === "convert" ? "Wird umgewandelt … (dauert meist 20–60 Sekunden)" : "Wird repariert … (dauert meist 20–60 Sekunden)");
    try {
      let { code, truncated } = await ask(payload);
      output.value = code; updateSizes();
      let r = renderChecks(code);
      // Einmal automatisch nachbessern, falls die Prüfung noch Fehler findet
      if (r && r.errors && r.errors.length) {
        setStatus("busy", `Prüfung meldet ${r.errors.length} Fehler – wird automatisch korrigiert …`);
        ({ code, truncated } = await ask({ modus: "reparieren", inhalt: code, fehler: errMsgs(r), wunsch }));
        output.value = code; updateSizes();
        r = renderChecks(code);
      }
      if (truncated) setStatus("warn", "Die Antwort wurde gekürzt – die Mail ist sehr lang. Prüfe das Ende des Codes.");
      else if (r && r.errors && r.errors.length) setStatus("warn", "Fertig, aber mit Fehlern. Wechsle auf „MJML reparieren“ und starte noch einen Durchgang.");
      else setStatus("ok", `Fertig. ${kb(src)} ${mode === "convert" ? "HTML" : "MJML"} → ${kb(code)} MJML, geprüft und gültig.`);
    } catch (e) {
      if (e && e.code === "cancelled") setStatus("idle", "Abgebrochen.");
      else setStatus("bad", errText(e && e.code));
      updateSizes(); renderChecks(output.value);
    } finally {
      setBusy(false); ctl = null;
    }
  }

  // ---------- Bedienung ----------
  function setMode(m) {
    mode = m;
    $("mj-mode-convert").setAttribute("aria-pressed", String(m === "convert"));
    $("mj-mode-repair").setAttribute("aria-pressed", String(m === "repair"));
    $("mj-in-label").textContent = m === "convert" ? "HTML einfügen" : "MJML einfügen";
    input.placeholder = m === "convert" ? "Füge hier Dein E-Mail-HTML ein …" : "Füge hier Deinen MJML-Code ein …";
    $("mj-run-label").textContent = m === "convert" ? "Umwandeln" : "Reparieren";
  }
  function showTab(t) {
    tab = t === "preview" ? "preview" : "code";
    $("mj-tab-code").setAttribute("aria-selected", String(tab === "code"));
    $("mj-tab-preview").setAttribute("aria-selected", String(tab === "preview"));
    $("mj-preview").hidden = tab !== "preview"; $("mj-devices").hidden = tab !== "preview";
    syncOut();
    if (tab === "preview") showPreview();
  }
  function setDevice(d) {
    $("mj-preview").dataset.device = d;
    $("mj-dev-desktop").setAttribute("aria-pressed", String(d === "desktop"));
    $("mj-dev-mobile").setAttribute("aria-pressed", String(d === "mobile"));
  }
  function clearOut() {
    output.value = ""; lastHtml = ""; $("mj-checks").replaceChildren(); updateSizes();
    if (tab === "preview") showPreview();
    setStatus("idle", mode === "convert" ? "Füge Dein HTML ein und klick auf „Umwandeln“." : "Füge Deinen MJML-Code ein und klick auf „Reparieren“.");
  }
  function loadExample() {
    setMode("convert");
    input.value = $("mj-ex-html").textContent.trim();
    output.value = $("mj-ex-mjml").textContent.trim();
    updateSizes();
    const r = renderChecks(output.value);
    if (r && r.errors && !r.errors.length) setStatus("ok", `Beispiel: ${kb(input.value)} HTML → ${kb(output.value)} MJML, gültig und builder-fertig. Füge Dein eigenes HTML ein und klick auf „Umwandeln“.`);
  }

  $("mj-mode-convert").onclick = () => setMode("convert");
  $("mj-mode-repair").onclick = () => setMode("repair");
  $("mj-run").onclick = run;
  $("mj-stop").onclick = () => ctl && ctl.abort();
  $("mj-load-example").onclick = loadExample;
  $("mj-clear").onclick = () => { input.value = ""; clearOut(); input.focus(); };
  $("mj-tab-code").onclick = () => showTab("code");
  $("mj-tab-preview").onclick = () => showTab("preview");
  $("mj-dev-desktop").onclick = () => setDevice("desktop");
  $("mj-dev-mobile").onclick = () => setDevice("mobile");
  input.addEventListener("input", () => { if (!input.value.trim() && !busy) clearOut(); else updateSizes(); });
  input.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") run(); });
  let t; output.addEventListener("input", () => { updateSizes(); clearTimeout(t); t = setTimeout(() => renderChecks(output.value), 400); });

  $("mj-copy").onclick = async () => {
    const b = $("mj-copy");
    if (!output.value.trim()) return;
    try { await navigator.clipboard.writeText(output.value); b.textContent = "Kopiert ✓"; }
    catch { showTab("code"); output.focus(); output.select(); b.textContent = "Markiert – jetzt kopieren"; }
    setTimeout(() => (b.textContent = "Kopieren"), 2200);
  };
  $("mj-save").onclick = () => {
    if (!output.value.trim()) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([output.value], { type: "text/xml" }));
    a.download = "email.mjml"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  updateSizes();
  if (typeof window.mjml === "function") loadExample(); else window.addEventListener("load", loadExample);
})();
