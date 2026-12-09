/* =========================================================
   Proefversie "Strak" (alleen met ?strak=1, uit met ?strak=0)
   Maakt de hele app consequenter zonder de gewone code te veranderen:
   1. hoeken: 4 / 8 / 16 / rond          2. schaduwen: 3 niveaus
   3. lettergroottes: vaste reeks        4. bijna-gelijke kleuren -> vaste kleuren
   8. lettertype via de vaste instelling 11. afstanden in stappen van 4 px
   5. eigen bevestigingsvenster en meldingen in plaats van de browser-popups
   6. woestijnfoto's als lichte WebP     12. statusbalk in de kleur van de bovenkant
   13. één soort iconen in knoppen       (9, 10, 14 staan in strak.css)
   ========================================================= */
(() => {
  const H = document.documentElement;
  if (!H.classList.contains("strak")) return;

  /* ---------- 1-4, 8, 11: waarden in alle stijlregels gelijktrekken ---------- */
  const px = v => { const m = /^(-?[\d.]+)(px|rem)$/.exec(v.trim()); return m ? (m[2] === "rem" ? +m[1] * 16 : +m[1]) : null; };
  const hoek = v => v.split(/\s+/).map(d => {
    if (/%$/.test(d) || d === "0") return d;
    const p = px(d); if (p == null) return d;
    return p <= 0 ? d : p <= 4 ? "4px" : p <= 11 ? "8px" : p <= 26 ? "16px" : "999px";
  }).join(" ");
  const SCHAAL = [11.5, 12.8, 14, 16, 18, 22, 28, 36, 48];
  const grootte = v => {
    const p = px(v); if (p == null || p > 52) return v;
    let best = SCHAAL[0]; for (const s of SCHAAL) if (Math.abs(Math.log(s / p)) < Math.abs(Math.log(best / p))) best = s;
    return +(best / 16).toFixed(3) + "rem";
  };
  const afstand = v => v.split(/\s+/).map(d => {
    const m = /^(-?[\d.]+)(px|rem)$/.exec(d); if (!m) return d;
    const p = m[2] === "rem" ? +m[1] * 16 : +m[1];
    if (Math.abs(p) < 3) return d;
    const s = Math.round(p / 4) * 4; return m[2] === "rem" ? +(s / 16).toFixed(3) + "rem" : s + "px";
  }).join(" ");
  const S1 = "0 1px 2px rgba(22,54,80,.06),0 2px 8px -2px rgba(22,54,80,.12)";
  const S2 = "0 1px 2px rgba(22,54,80,.06),0 12px 28px -16px rgba(22,54,80,.42)";
  const S3 = "0 2px 6px rgba(22,54,80,.08),0 28px 56px -22px rgba(10,30,50,.55)";
  const schaduw = v => {
    if (!v || v === "none" || /inset|var\(/.test(v)) return v;
    /* gekleurde gloed (oranje, goud, groen…) blijft: die is een effect, geen diepte */
    for (const m of v.matchAll(/rgba?\(([^)]+)\)|#([0-9a-f]{6})/gi)) {
      const c = m[1] ? m[1].split(",").map(Number) : [0, 2, 4].map(i => parseInt(m[2].substr(i, 2), 16));
      if (c[0] > c[2] + 30 || c[1] > c[2] + 40) return v;
    }
    const lagen = v.split(/,(?![^(]*\))/), blur = Math.max(...lagen.map(l => { const n = l.replace(/rgba?\([^)]*\)|#[0-9a-f]+/gi, "").trim().split(/\s+/).map(px); return n[2] ?? 0; }));
    const ring = lagen.every(l => { const n = l.replace(/rgba?\([^)]*\)|#[0-9a-f]+/gi, "").trim().split(/\s+/).map(px); return !n[2] && (n[3] ?? 0) > 0; });
    if (ring || blur === 0 || /transparent|rgba\([^)]*,\s*0\)/.test(v)) return v;   /* randringen, harde randen en lege schaduwen laten staan */
    return blur < 12 ? S1 : blur <= 30 ? S2 : S3;
  };
  /* vaste kleuren; alles wat er bijna op lijkt (maar net anders is) wordt die kleur */
  const VAST = ["#163650", "#5e6f7c", "#f2f5f7", "#ffffff", "#e2e8ec", "#b9d8e8", "#e8f2f8", "#f08c1c", "#b85a08", "#fff2e2", "#f2b233", "#2f8a57", "#8b9298", "#c94430", "#2f4f73", "#5b7898", "#f0a51e", "#c97c06"];
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const lab = ([r, g, b]) => { r = lin(r); g = lin(g); b = lin(b);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  const hexRgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
  const VLAB = VAST.map(h => [h, lab(hexRgb(h))]);
  const kleur = v => {
    const m = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(v.trim()) || /^#([0-9a-f]{6})$/i.exec(v.trim());
    if (!m) return v;
    const rgb = m.length > 2 ? [+m[1], +m[2], +m[3]] : hexRgb("#" + m[1]), a = m[4];
    if (a != null && +a < 1) return v;
    const L = lab(rgb); let best = null, bd = 1e9;
    for (const [h, k] of VLAB) { const d = Math.hypot(L[0] - k[0], L[1] - k[1], L[2] - k[2]) * 100; if (d < bd) { bd = d; best = h; } }
    return bd > .5 && bd < 4.5 ? best : v;
  };
  const font = v => /DM Serif/.test(v) ? "var(--font-display)" : /DM Sans/.test(v) ? "var(--font-body)" : v;
  const AFST = ["padding-top", "padding-right", "padding-bottom", "padding-left", "margin-top", "margin-right", "margin-bottom", "margin-left", "row-gap", "column-gap"];
  const KLEUR = ["color", "background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color"];
  const HOEK = ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"];
  function zet(st, prop, f) {
    const v = st.getPropertyValue(prop); if (!v) return;
    const n = f(v); if (n !== v) st.setProperty(prop, n, st.getPropertyPriority(prop));
  }
  function stijl(st) {
    if (!st || !st.length) return;
    for (const p of HOEK) zet(st, p, hoek);
    zet(st, "box-shadow", schaduw);
    zet(st, "font-size", grootte);
    zet(st, "font-family", font);
    for (const p of AFST) zet(st, p, afstand);
    for (const p of KLEUR) zet(st, p, kleur);
  }
  const gezien = new WeakSet();
  function regels(lijst) {
    for (const r of lijst) {
      if (r.style) stijl(r.style);
      if (r.cssRules) regels(r.cssRules);
    }
  }
  function bladen() {
    for (const s of document.styleSheets) {
      if (gezien.has(s)) continue;
      try { regels(s.cssRules); gezien.add(s); } catch { /* ander domein: overslaan */ }
    }
  }
  bladen();
  document.querySelectorAll("[style]").forEach(el => stijl(el.style));

  /* ---------- 13: één soort iconen in knoppen en menu's ---------- */
  const I = (d, extra = "") => `<svg class="sk-ic" viewBox="0 0 24 24" aria-hidden="true"${extra}>${d}</svg>`;
  const ICON = {
    "🔔": I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    "📸": I('<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>'),
    "📱": I('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),
    "💬": I('<path d="M4 5h16v11H9l-5 4Z"/>'),
    "🛠️": I('<path d="M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3l8-8a4 4 0 0 0-2-2Z"/>'),
    "🔑": I('<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9M17 5l2 2M15 7l2 2"/>'),
    "🔍": I('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    "✏️": I('<path d="M15 4l5 5L9 20H4v-5Z"/>'),
    "📝": I('<path d="M5 4h10l4 4v12H5Z"/><path d="M8 12h8M8 16h5"/>'),
    "📅": I('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'),
    "📋": I('<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 3h6v4H9ZM9 12h6M9 16h4"/>'),
    "📎": I('<path d="M20 11 12 19a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>'),
    "🔇": I('<path d="M4 9h4l5-4v14l-5-4H4ZM17 9l5 6M22 9l-5 6"/>'),
    "📜": I('<path d="M7 4h11v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2h11"/><path d="M10 8h5M10 12h5"/>'),
    "👥": I('<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3 6"/>'),
    "📚": I('<path d="M5 4h4v16H5ZM10 4h4v16h-4ZM15 5l3.5-1 3 15.5-3.5 1Z"/>'),
    "💡": I('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3Z"/>'),
    "❌": I('<path d="M6 6l12 12M18 6 6 18"/>'),
    "✕": I('<path d="M6 6l12 12M18 6 6 18"/>'),
    "☰": I('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    "✓": I('<path d="m5 12 5 5 9-10"/>')
  };
  const RE = new RegExp("(" + Object.keys(ICON).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\uFE0F?", "g");
  const DOEL = "button, a, summary, label, .chip, .btn, .tab, nav, [role=button], [role=tab], h2, h3, .nav-more-menu";
  const NIET = ".spel-tegel, .spellen, #view-rad, #view-mex, #view-pong, #view-race, .quote, .lb-reacties, .reacties, .idee, textarea, input, [contenteditable]";
  function iconen(wortel) {
    if (!wortel || wortel.nodeType !== 1) return;
    const lijst = [];
    const w = document.createTreeWalker(wortel, NodeFilter.SHOW_TEXT, { acceptNode: t => {
      RE.lastIndex = 0; if (!RE.test(t.data)) return NodeFilter.FILTER_REJECT;
      const p = t.parentElement; if (!p || !p.closest(DOEL) || p.closest(NIET) || p.closest("svg,script,style,option")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT; } });
    while (w.nextNode()) lijst.push(w.currentNode);
    for (const t of lijst) {
      const span = document.createElement("span"); span.className = "sk-icwrap";
      span.innerHTML = t.data.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c])).replace(RE, (_, e) => ICON[e]);
      t.replaceWith(...span.childNodes);
    }
  }

  /* ---------- 6: woestijnfoto's als lichte WebP in de juiste maat ---------- */
  function foto(img) {
    const m = /woestijn\/(\d+)\.jpg/.exec(img.getAttribute("src") || ""); if (!m) return;
    const b = `woestijn/${m[1]}`;
    if (img.dataset.skFoto === b) return; img.dataset.skFoto = b;
    img.sizes = "100vw"; img.srcset = `${b}-800.webp 800w, ${b}-1600.webp 1600w`;
  }

  /* ---------- nieuwe inhoud (pagina's die later getekend worden) ---------- */
  let wacht = null; const nieuw = new Set();
  const mo = new MutationObserver(lijst => {
    for (const r of lijst) {
      if (r.type === "attributes") { if (r.target.matches?.("img.hero-foto")) foto(r.target); continue; }
      for (const n of r.addedNodes) if (n.nodeType === 1) { nieuw.add(n); if (n.tagName === "STYLE" || n.tagName === "LINK") setTimeout(bladen, 50); }
    }
    if (!wacht && nieuw.size) wacht = requestAnimationFrame(() => {
      wacht = null; const lijst = [...nieuw]; nieuw.clear();
      for (const n of lijst) { if (!n.isConnected) continue;
        if (n.style) stijl(n.style); n.querySelectorAll?.("[style]").forEach(el => stijl(el.style)); iconen(n); }
    });
  });
  const start = () => {
    bladen(); iconen(document.body);
    document.querySelectorAll("img.hero-foto").forEach(foto);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    mo.observe(document.head, { childList: true });
    knop(); statusbalk();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  addEventListener("load", bladen);

  /* ---------- 5: eigen bevestigingsvenster en meldingen ---------- */
  window.kamelenVraag = (tekst, { ja = "Ja", nee = "Annuleren", gevaar = /weg|verwijder|nul|afgelast/i.test(tekst) } = {}) => new Promise(klaar => {
    const d = document.createElement("dialog"); d.className = "sk-vraag";
    d.innerHTML = `<p></p><div class="sk-vraag-knoppen"><button type="button" class="btn ghost" value="0"></button><button type="button" class="btn ${gevaar ? "sk-gevaar" : ""}" value="1"></button></div>`;
    d.querySelector("p").textContent = tekst;
    const [b0, b1] = d.querySelectorAll("button"); b0.textContent = nee; b1.textContent = ja;
    let antwoord = false;
    d.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { antwoord = b.value === "1"; d.close(); } else if (e.target === d) d.close(); });
    d.addEventListener("close", () => { d.classList.add("weg"); setTimeout(() => d.remove(), 200); klaar(antwoord); });
    document.body.appendChild(d); d.showModal(); (gevaar ? b0 : b1).focus();
  });
  const melding = tekst => {
    let box = document.querySelector(".sk-meldingen");
    if (!box) { box = document.createElement("div"); box.className = "sk-meldingen"; box.setAttribute("role", "status"); document.body.appendChild(box); }
    const m = document.createElement("div"); m.className = "sk-melding"; m.textContent = String(tekst ?? "");
    const x = document.createElement("button"); x.type = "button"; x.setAttribute("aria-label", "Sluiten"); x.innerHTML = ICON["✕"]; x.onclick = () => m.remove();
    m.appendChild(x); box.appendChild(m);
    setTimeout(() => { m.classList.add("weg"); setTimeout(() => m.remove(), 300); }, Math.min(9000, 3500 + String(tekst).length * 40));
  };
  window.alert = melding;

  /* ---------- 12: statusbalk in de kleur van wat er bovenaan staat ---------- */
  function statusbalk() {
    let meta = document.querySelector('meta[name="theme-color"]'); if (!meta) return;
    const cv = document.createElement("canvas"); cv.width = 8; cv.height = 2; const cx = cv.getContext("2d", { willReadFrequently: true });
    let vorige = "";
    const bepaal = () => {
      let k = "";
      const el = document.elementFromPoint(innerWidth / 2, 2);
      const img = el && (el.matches?.("img.hero-foto") ? el : el.closest?.(".hero")?.querySelector("img.hero-foto"));
      if (img && scrollY < 40 && !(img.complete && img.naturalWidth)) { img.decode?.().then(bepaal, () => {}); }
      if (img && img.complete && img.naturalWidth && scrollY < 40) {
        try { cx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight * .06, 0, 0, 8, 2); const d = cx.getImageData(0, 0, 8, 2).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; k = `rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`; } catch {}
      }
      if (!k) { let e = el; while (e && e !== document.documentElement) { const bg = getComputedStyle(e).backgroundColor; if (bg && !/rgba\(.*, 0\)|transparent/.test(bg)) { k = bg; break; } e = e.parentElement; } }
      if (!k) k = getComputedStyle(document.body).backgroundColor;
      if (k !== vorige) { vorige = k; meta.setAttribute("content", k); }
    };
    let rust = false; const plan = () => { if (!rust) { rust = true; requestAnimationFrame(() => { rust = false; bepaal(); }); } };
    addEventListener("scroll", plan, { passive: true }); addEventListener("hashchange", () => setTimeout(bepaal, 120));
    document.querySelector("img.hero-foto")?.addEventListener("load", bepaal); setTimeout(bepaal, 300);
  }

  /* ---------- knopje om de proef uit te zetten ---------- */
  function knop() {
    const w = document.createElement("div"); w.className = "sk-wissel";
    w.innerHTML = `<span>Proef: strak</span><button type="button" aria-label="Terug naar de gewone versie">${ICON["✕"]} Uit</button>`;
    w.querySelector("button").onclick = () => { try { localStorage.removeItem("kamelen-strak"); } catch {} location.href = location.pathname + location.hash; };
    document.body.appendChild(w);
  }
})();
