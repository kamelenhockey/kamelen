/* =========================================================
   Wedstrijdspel: voetbal of darts op tv, iedereen kiest spelers
   Voetbal: per wedstrijd kies je 1 speler van elk team (elke speler maar door één persoon).
     Goal: bak uitdelen · assist: halve bak uitdelen · geel of rood: bak trekken
     eigen doelpunt: bak trekken · penalty gemist: bak trekken
   Darts: je kiest een darter; wint de ander een leg, dan trek jij een bak.
   Je kunt op meerdere wedstrijden tegelijk meedoen; bovenaan staat je totaal van vandaag.
   Opslag en live-gegevens: het Google-script (type ws-…, en ?ws=1 om op te halen).
   Gebruikt uit index.html: esc
   ========================================================= */
(function () {
  const box = document.getElementById("wspel");
  if (!box) return;
  const CFG = () => window.TOTO_CONFIG || {};
  const ik = () => (window.IK || {}).naam || "";
  const magMee = () => { const i = window.IK || {}; return i.code && i.code !== "gast"; };

  /* ---------- Regels (ook gebruikt om uit te leggen) ---------- */
  const REGELS = {
    goal: { tekst: "Goal", ic: "⚽", uit: 1 },
    assist: { tekst: "Assist", ic: "🅰️", uit: 0.5 },
    geel: { tekst: "Gele kaart", ic: "🟨", trek: 1 },
    rood: { tekst: "Rode kaart", ic: "🟥", trek: 1 },
    eigen: { tekst: "Eigen doelpunt", ic: "🙈", trek: 1 },
    penmis: { tekst: "Penalty gemist", ic: "❌", trek: 1 },
    leg: { tekst: "Leg", ic: "🎯", trek: 1 }
  };
  const bak = x => { const h = Math.floor(x), half = x % 1 >= .5; return `${h || (half ? "" : "0")}${half ? "½" : ""} ${x > 1 ? "bakken" : "bak"}`; };

  /* Gebeurtenis van de koppeling vertalen naar onze soorten (één gebeurtenis kan goal + assist zijn) */
  function vanApi(e) {
    const uit = [];
    if (e.type === "Goal") {
      if (e.detail === "Own Goal") uit.push({ soort: "eigen", speler: e.speler, naam: e.spelerNaam });
      else if (e.detail === "Missed Penalty") uit.push({ soort: "penmis", speler: e.speler, naam: e.spelerNaam });
      else { uit.push({ soort: "goal", speler: e.speler, naam: e.spelerNaam }); if (e.assist) uit.push({ soort: "assist", speler: e.assist, naam: e.assistNaam }); }
    } else if (e.type === "Card") {
      if (/yellow/i.test(e.detail) && !/second/i.test(e.detail)) uit.push({ soort: "geel", speler: e.speler, naam: e.spelerNaam });
      else uit.push({ soort: "rood", speler: e.speler, naam: e.spelerNaam });
    }
    return uit;
  }
  const apiSleutel = e => [e.min, e.extra || 0, e.type, e.detail, e.speler].join("|");

  /* Alle gebeurtenissen van een spel, met wie wat moet doen */
  function tijdlijn(s) {
    const items = [];
    if (s.sport === "voetbal") {
      const thuisId = s.api && s.api.thuis && s.api.thuis.id;
      (s.api && s.api.events || []).forEach(e => {
        const sl = apiSleutel(e);
        vanApi(e).forEach((x, j) => items.push({ ...x, id: sl, sub: j, min: e.min, extra: e.extra, bron: "live", verborgen: (s.verborgen || []).includes(sl), gezien: (s.gezien || {})[sl] || null,
          kant: e.team === thuisId ? "thuis" : "uit" }));
      });
    }
    (s.acties || []).forEach(a => items.push({ soort: a.soort, speler: a.speler, naam: a.naam, kant: a.kant, darter: a.darter, min: a.min, id: a.id, bron: "hand", door: a.door, gezien: a.tijd }));
    /* Wie heeft deze speler/darter gekozen, en sinds wanneer telt het */
    items.forEach(it => {
      it.wie = []; const r = REGELS[it.soort] || {};
      const telt = sinds => !it.gezien || !sinds || new Date(it.gezien) >= new Date(sinds);   /* pas vanaf het moment dat je koos */
      Object.entries(s.keuzes || {}).forEach(([naam, k]) => {
        if (s.sport === "darts") { if (it.soort === "leg" && k.darter != null && k.darter !== it.darter && telt(k.sinds)) it.wie.push({ naam, trek: 1 }); return; }
        const raak = ["thuis", "uit"].some(kant => k[kant] && String(k[kant].id) === String(it.speler) && telt(k[kant].sinds));
        if (raak) it.wie.push({ naam, uit: r.uit || 0, trek: r.trek || 0 });
      });
      if (it.verborgen) it.wie = [];
    });
    return items.sort((a, b) => ((b.min || 0) + (b.extra || 0) / 100) - ((a.min || 0) + (a.extra || 0) / 100) || String(b.gezien).localeCompare(String(a.gezien)));
  }
  function stand(s) {
    const t = {}; Object.keys(s.keuzes || {}).forEach(n => { t[n] = { uit: 0, trek: 0 }; });
    tijdlijn(s).forEach(it => it.wie.forEach(w => { const x = t[w.naam] || (t[w.naam] = { uit: 0, trek: 0 }); x.uit += w.uit || 0; x.trek += w.trek || 0; }));
    return t;
  }
  window.kamelenWsRegels = { tijdlijn, stand, vanApi };   /* voor tests */

  /* ---------- Opslag ---------- */
  let S = { spellen: [], sleutel: true, tegoed: -1, geladen: false }, open = sessionStorage.getItem("ws-open") || null, bezig = false;
  async function post(body) {
    const r = await fetch(CFG().api, { method: "POST", body: JSON.stringify({ code: (window.IK || {}).code || "", ...body }) }).then(x => x.json());
    if (r && r.spel) { const i = S.spellen.findIndex(x => x.id === r.spel.id); if (i >= 0) S.spellen[i] = r.spel; else S.spellen.unshift(r.spel); }
    return r;
  }
  let vorigeMij = null;
  async function laad(stil) {
    if (!CFG().api) return;
    try {
      const r = await fetch(CFG().api + "?ws=1").then(x => x.json());
      if (r && r.ok && !Array.isArray(r.spellen)) { S = { spellen: [], geladen: true, oudScript: true }; teken(); return; }
      if (r && r.ok) { S = { ...r, geladen: true }; try { localStorage.setItem("kamelen-ws", JSON.stringify(r)); } catch {} meldNieuws(); }
    } catch { if (!stil) S.fout = true; }
    teken();
  }
  /* Nieuw voor mij sinds de vorige keer? Even laten weten */
  function meldNieuws() {
    const nu = {}; S.spellen.forEach(s => tijdlijn(s).forEach(it => it.wie.forEach(w => { if (w.naam === ik()) nu[s.id + "|" + it.id + "|" + (it.sub || 0)] = { it, w, s }; })));
    if (vorigeMij) Object.keys(nu).filter(k => !vorigeMij[k]).slice(0, 3).forEach(k => { const { it, w } = nu[k]; toast(`${REGELS[it.soort].ic} ${it.naam || ""}: ${w.uit ? `jij mag ${bak(w.uit)} uitdelen!` : `jij moet ${bak(w.trek)} trekken`}`); try { navigator.vibrate && navigator.vibrate(w.uit ? [80, 60, 80] : [250]); } catch {} });
    vorigeMij = nu;
  }
  function toast(t) {
    const el = document.createElement("div"); el.className = "ws-toast"; el.textContent = t; document.body.appendChild(el);
    setTimeout(() => el.classList.add("weg"), 4200); setTimeout(() => el.remove(), 4700);
  }

  /* ---------- Tekenen ---------- */
  const tijd = iso => { try { return new Date(iso).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
  const statusTekst = s => {
    if (s.sport === "darts") return s.klaar ? "Afgelopen" : "Bezig";
    const a = s.api; if (!a) return s.start ? `Aftrap ${tijd(s.start)}` : (s.fixture ? "Gegevens ophalen…" : "Handmatig");
    if (a.status === "NS" || a.status === "TBD") return `Aftrap ${tijd(a.start)}`;
    if (a.status === "HT") return "Rust";
    if (["FT", "AET", "PEN"].includes(a.status)) return "Afgelopen";
    return a.minuut ? `${a.minuut}′` : a.status;
  };
  const teams = s => s.sport === "darts" ? s.darters : [s.api ? s.api.thuis.naam : s.thuis, s.api ? s.api.uit.naam : s.uit];
  const logo = (s, kant) => s.api && s.api[kant] && s.api[kant].logo ? `<img src="${esc(s.api[kant].logo)}" alt="" width="28" height="28" loading="lazy">` : "";
  const score = s => s.sport === "darts" ? [0, 1].map(d => (s.acties || []).filter(a => a.soort === "leg" && a.darter === d).length).join(" – ")
    : s.api && s.api.score && s.api.score[0] != null ? s.api.score.join(" – ") : "–";

  function totaalVanMij() {
    let uit = 0, trek = 0, n = 0;
    S.spellen.forEach(s => { if (!(s.keuzes || {})[ik()]) return; n++; const t = stand(s)[ik()] || {}; uit += t.uit || 0; trek += t.trek || 0; });
    return { uit, trek, n };
  }

  function teken() {
    if (open && !S.spellen.some(s => s.id === open) && S.geladen) { open = null; sessionStorage.removeItem("ws-open"); }
    box.innerHTML = open ? spelHtml(S.spellen.find(s => s.id === open)) : lobbyHtml();
  }

  function lobbyHtml() {
    if (!S.geladen && !S.spellen.length) return `<div class="sk-wrap" aria-busy="true" aria-label="Laden"><div class="sk-kaart"><div class="sk sk-regel" style="width:70%;height:20px"></div><div class="sk sk-regel" style="width:45%;height:20px"></div></div></div>`;
    if (S.oudScript) return `<p class="ws-leeg">Dit spel werkt zodra het Google-script is bijgewerkt. Vraag Mini even.</p>`;
    const t = totaalVanMij();
    const lopend = S.spellen.filter(s => !s.klaar), klaar = S.spellen.filter(s => s.klaar);
    const kaart = s => { const mijn = (s.keuzes || {})[ik()]; const st = mijn ? stand(s)[ik()] || { uit: 0, trek: 0 } : null; const [a, b] = teams(s);
      return `<button type="button" class="card ws-kaart" data-open="${esc(s.id)}">
        <span class="ws-sport" aria-hidden="true">${s.sport === "darts" ? "🎯" : "⚽"}</span>
        <span class="ws-teams"><b>${esc(a)}</b><span class="ws-score">${esc(score(s))}</span><b>${esc(b)}</b></span>
        <span class="ws-meta">${esc(statusTekst(s))} · ${Object.keys(s.keuzes || {}).length} mee${s.competitie ? ` · ${esc(s.competitie)}` : ""}</span>
        ${mijn ? `<span class="ws-mijn">${st.uit ? `<i class="ws-plus">${bak(st.uit)} uitdelen</i>` : ""}${st.trek ? `<i class="ws-min">${bak(st.trek)} trekken</i>` : ""}${!st.uit && !st.trek ? "<i>Je doet mee</i>" : ""}</span>` : `<span class="ws-mijn"><i class="ws-doe">Doe mee</i></span>`}
      </button>`; };
    return `
      ${t.n ? `<section class="card ws-totaal" aria-label="Jouw stand vandaag"><div><span>Mag je uitdelen</span><b>${bak(t.uit)}</b></div><div><span>Moet je trekken</span><b>${bak(t.trek)}</b></div><small>Over ${t.n} ${t.n === 1 ? "wedstrijd" : "wedstrijden"} van vandaag</small></section>` : ""}
      <div class="ws-nieuw">
        <button type="button" class="ws-start" data-start="voetbal"><span aria-hidden="true">⚽</span><b>Voetbalwedstrijd</b><small>Kies een wedstrijd van vandaag</small></button>
        <button type="button" class="ws-start" data-start="darts"><span aria-hidden="true">🎯</span><b>Darts</b><small>Twee darters, jij tikt de legs aan</small></button>
      </div>
      <div id="ws-maak"></div>
      ${lopend.length ? `<h2 class="ws-kop">Bezig</h2><div class="ws-lijst">${lopend.map(kaart).join("")}</div>` : `<p class="ws-leeg">Nog geen wedstrijd bezig. Start er hierboven een; de rest kan dan meedoen.</p>`}
      ${klaar.length ? `<h2 class="ws-kop">Afgelopen</h2><div class="ws-lijst">${klaar.map(kaart).join("")}</div>` : ""}
      <details class="ws-regels"><summary>Spelregels</summary>
        <p><b>Voetbal:</b> kies van elk team één speler (iedere speler kan maar door één persoon gekozen worden).</p>
        <ul><li>⚽ Jouw speler scoort: <b>bak uitdelen</b></li><li>🅰️ Assist: <b>halve bak uitdelen</b></li><li>🟨 Gele kaart: <b>bak trekken</b></li><li>🟥 Rode kaart: <b>bak trekken</b> (tweede geel telt als één rode)</li><li>🙈 Eigen doelpunt: <b>bak trekken</b></li><li>❌ Penalty gemist: <b>bak trekken</b></li></ul>
        <p>Na de aftrap ligt je keuze vast. Doe je later mee, dan tellen alleen goals en kaarten vanaf het moment dat je kiest.</p>
        <p><b>Darts:</b> kies een darter. Wint de andere darter een leg, dan <b>trek jij een bak</b>.</p>
        <p>Je kunt op meerdere wedstrijden tegelijk meedoen. Goals, assists en kaarten komen vanzelf binnen (om de paar minuten); klopt er iets niet, dan kun je het zelf aanpassen.</p>
      </details>`;
  }

  function kiesLijst(s, kant) {
    const ploeg = s.api && s.api.opstelling && s.api.opstelling[s.api[kant].id];
    const bezet = {}; Object.entries(s.keuzes || {}).forEach(([n, k]) => { if (k[kant]) bezet[String(k[kant].id)] = n; });
    const mijn = ((s.keuzes || {})[ik()] || {})[kant];
    const vast = gestart(s) && !!mijn;
    const knop = p => { const door = bezet[String(p.id)], ikZelf = door === ik();
      return `<button type="button" class="ws-sp${ikZelf ? " gekozen" : ""}" data-kies="${kant}" data-id="${esc(p.id)}" data-naam="${esc(p.naam)}" ${(door && !ikZelf) || (vast && !ikZelf) ? "disabled" : ""} aria-pressed="${ikZelf}">
        ${p.nr != null ? `<span class="ws-nr">${esc(p.nr)}</span>` : ""}<span>${esc(p.naam)}</span>${door && !ikZelf ? `<small>${esc(door)}</small>` : ""}${ikZelf ? "<small>Jij</small>" : ""}</button>`; };
    let lijst;
    if (ploeg) lijst = `<div class="ws-sps">${ploeg.basis.map(knop).join("")}</div>${ploeg.bank.length ? `<details class="ws-bank"><summary>Wissels (${ploeg.bank.length})</summary><div class="ws-sps">${ploeg.bank.map(knop).join("")}</div></details>` : ""}`;
    else {
      const hand = (s.handSpelers || {})[kant] || [];
      lijst = `${s.fixture ? `<p class="ws-uitleg">De opstelling komt meestal een uur voor de aftrap binnen. Tot die tijd kun je zelf een naam invullen.</p>` : ""}
        ${hand.length ? `<div class="ws-sps">${hand.map(knop).join("")}</div>` : ""}
        <form class="ws-hand" data-handspeler="${kant}"><input type="text" name="naam" placeholder="Naam van een speler" maxlength="60" autocomplete="off" aria-label="Speler toevoegen aan ${esc(teams(s)[kant === "thuis" ? 0 : 1])}"><button class="btn ghost" type="submit">Toevoegen</button></form>`;
    }
    return `<div class="ws-team"><h3>${logo(s, kant)}${esc(teams(s)[kant === "thuis" ? 0 : 1])}${mijn ? ` <span class="ws-jij">Jij: ${esc(mijn.naam)}${vast ? " (vast)" : ""}</span>` : ""}</h3>${lijst}</div>`;
  }

  const gestart = s => s.sport === "darts" ? (s.acties || []).some(a => a.soort === "leg") : !!((s.api && !["NS", "TBD"].includes(s.api.status)) || (s.acties || []).length);
  function spelHtml(s) {
    if (!s) return "";
    const [a, b] = teams(s), st = stand(s), lijn = tijdlijn(s), mee = Object.keys(s.keuzes || {});
    const mijn = (s.keuzes || {})[ik()] || {};
    const regel = it => { const r = REGELS[it.soort] || {}; const wie = it.wie.map(w => `<b>${esc(w.naam)}</b> ${w.uit ? `mag ${bak(w.uit)} uitdelen` : `moet ${bak(w.trek)} trekken`}`).join(", ");
      const wat = s.sport === "darts" ? `Leg voor ${esc(s.darters[it.darter])}` : `${r.tekst}: ${esc(it.naam || "onbekend")}`;
      return `<li class="${it.verborgen ? "ws-verborgen" : ""}"><span class="ws-min">${it.min ? `${it.min}${it.extra ? "+" + it.extra : ""}′` : esc(tijd(it.gezien))}</span><span class="ws-ic" aria-hidden="true">${r.ic}</span>
        <span class="ws-wat">${wat}${it.bron === "hand" ? ` <small>door ${esc(it.door)}</small>` : ""}<br><small>${it.verborgen ? "Telt niet mee" : wie || "Niemand had deze gekozen"}</small></span>
        <button type="button" class="ws-weg" data-weg="${esc(it.id)}" aria-label="${it.bron === "hand" ? "Weghalen" : it.verborgen ? "Weer mee laten tellen" : "Niet mee laten tellen"}">${it.bron === "hand" ? "✕" : it.verborgen ? "↺" : "✕"}</button></li>`; };
    const keuze = s.sport === "darts"
      ? `<div class="ws-darters">${s.darters.map((d, i) => `<button type="button" class="ws-darter${mijn.darter === i ? " gekozen" : ""}" data-darter="${i}" aria-pressed="${mijn.darter === i}" ${gestart(s) && mijn.darter != null && mijn.darter !== i ? "disabled" : ""}><b>${esc(d)}</b><small>${mee.filter(n => s.keuzes[n].darter === i).map(esc).join(", ") || "Nog niemand"}</small></button>`).join("")}</div>`
      : `<div class="ws-teams2">${kiesLijst(s, "thuis")}${kiesLijst(s, "uit")}</div>`;
    const invoer = s.sport === "darts"
      ? `<div class="ws-legs">${s.darters.map((d, i) => `<button type="button" class="btn ws-leg" data-leg="${i}">🎯 Leg voor ${esc(d)}</button>`).join("")}</div>`
      : `<details class="ws-zelf"><summary>Zelf iets toevoegen</summary><form id="ws-actie" class="ws-actieform">
          <label>Wat<select name="soort">${["goal", "assist", "geel", "rood", "eigen", "penmis"].map(k => `<option value="${k}">${REGELS[k].ic} ${REGELS[k].tekst}</option>`).join("")}</select></label>
          <label>Speler<select name="speler">${spelerOpties(s)}</select></label>
          <label>Minuut<input name="min" type="number" min="0" max="130" inputmode="numeric"></label>
          <button class="btn" type="submit">Toevoegen</button></form></details>`;
    return `<button type="button" class="ws-terug" data-terug>← Alle wedstrijden</button>
      <section class="card ws-kop2">
        <div class="ws-bord"><span>${logo(s, "thuis")}<b>${esc(a)}</b></span><span class="ws-score groot">${esc(score(s))}</span><span><b>${esc(b)}</b>${logo(s, "uit")}</span></div>
        <p class="ws-meta">${esc(statusTekst(s))}${s.competitie || (s.api && s.api.competitie) ? ` · ${esc(s.competitie || s.api.competitie)}` : ""}${s.api && s.api.bijgewerkt ? ` · bijgewerkt ${esc(tijd(s.api.bijgewerkt))}` : ""}</p>
      </section>
      ${magMee() ? `<section class="card"><h2 class="ws-kop">${s.sport === "darts" ? "Op wie zet jij in?" : "Kies van elk team één speler"}</h2>${keuze}</section>` : `<p class="ws-leeg">Log in met je eigen code om mee te doen.</p>`}
      <section class="card"><h2 class="ws-kop">Wie moet wat</h2>
        ${mee.length ? `<table class="ws-tabel"><thead><tr><th>Naam</th>${s.sport === "darts" ? "<th>Darter</th>" : "<th>Spelers</th>"}<th>Uitdelen</th><th>Trekken</th></tr></thead><tbody>
        ${mee.sort((x, y) => (st[y].uit - st[y].trek) - (st[x].uit - st[x].trek)).map(n => { const k = s.keuzes[n];
          return `<tr${n === ik() ? ' class="ik"' : ""}><th scope="row">${esc(n)}</th><td>${s.sport === "darts" ? esc(s.darters[k.darter] || "–") : [k.thuis, k.uit].map(p => p ? esc(p.naam) : "–").join("<br>")}</td><td>${st[n].uit ? bak(st[n].uit) : "–"}</td><td>${st[n].trek ? bak(st[n].trek) : "–"}</td></tr>`; }).join("")}</tbody></table>` : `<p class="ws-leeg">Nog niemand doet mee.</p>`}
      </section>
      <section class="card"><h2 class="ws-kop">${s.sport === "darts" ? "Legs" : "Gebeurtenissen"}</h2>${invoer}
        ${lijn.length ? `<ol class="ws-lijn">${lijn.map(regel).join("")}</ol>` : `<p class="ws-leeg">${s.sport === "darts" ? "Nog geen legs." : "Nog geen goals of kaarten."}</p>`}
      </section>
      <div class="ws-acties"><button type="button" class="btn ghost" data-klaar>${s.klaar ? "Weer openzetten" : "Wedstrijd is afgelopen"}</button>${s.door === ik() ? `<button type="button" class="btn ghost" data-verwijder>Spel verwijderen</button>` : ""}</div>`;
  }
  function spelerOpties(s) {
    const opt = [];
    ["thuis", "uit"].forEach(kant => { const team = teams(s)[kant === "thuis" ? 0 : 1];
      const ploeg = s.api && s.api.opstelling && s.api.opstelling[s.api[kant].id];
      const lijst = ploeg ? [...ploeg.basis, ...ploeg.bank] : (s.handSpelers || {})[kant] || [];
      Object.values(s.keuzes || {}).forEach(k => { if (k[kant] && !lijst.some(p => String(p.id) === String(k[kant].id))) lijst.push(k[kant]); });
      opt.push(`<optgroup label="${esc(team)}">${lijst.map(p => `<option value="${kant}|${esc(p.id)}|${esc(p.naam)}">${esc(p.naam)}</option>`).join("")}</optgroup>`); });
    return opt.join("");
  }

  /* ---------- Nieuw spel maken ---------- */
  async function maakVoetbal() {
    const m = document.getElementById("ws-maak");
    m.innerHTML = `<section class="card ws-maakkaart"><h2 class="ws-kop">Welke wedstrijd?</h2><p class="ws-uitleg">Wedstrijden van vandaag laden…</p></section>`;
    let r; try { r = await post({ type: "ws-zoek" }); } catch { r = { ok: false }; }
    const hand = `<form class="ws-handform" id="ws-handform"><p class="ws-uitleg">${r && r.fout === "geen-sleutel" ? "De automatische koppeling staat nog niet aan. Vul de teams zelf in; spelers voeg je daarna toe." : "Staat hij er niet tussen? Vul de teams zelf in."}</p>
      <label>Thuis<input name="thuis" required maxlength="40" placeholder="Bijv. Ajax"></label><label>Uit<input name="uit" required maxlength="40" placeholder="Bijv. PSV"></label><button class="btn" type="submit">Start</button></form>`;
    if (!r || !r.ok) { m.querySelector(".ws-maakkaart").innerHTML = `<h2 class="ws-kop">Welke wedstrijd?</h2>${hand}`; return; }
    const lijst = r.wedstrijden.filter(w => !["FT", "AET", "PEN", "CANC", "PST", "ABD"].includes(w.status)).sort((a, b) => new Date(a.start) - new Date(b.start));
    const BEKEND = /Eredivisie|Premier League|La Liga|Serie A|Bundesliga|Ligue 1|Champions League|Europa League|Conference League|KNVB|Keuken|Eerste Divisie|World Cup|Euro|Nations League|FA Cup|DFB|Copa del Rey|Coppa/i;
    const rij = w => `<button type="button" class="ws-wed" data-fixture="${w.id}" data-thuis="${esc(w.thuis)}" data-uit="${esc(w.uit)}" data-comp="${esc(w.competitie)}" data-startt="${esc(w.start)}" data-zoek="${esc((w.thuis + " " + w.uit + " " + w.competitie + " " + w.land).toLowerCase())}">
      <span class="ws-wt">${esc(tijd(w.start))}</span><span><b>${esc(w.thuis)} – ${esc(w.uit)}</b><small>${esc(w.competitie)}${w.land ? ` · ${esc(w.land)}` : ""}</small></span></button>`;
    const top = lijst.filter(w => BEKEND.test(w.competitie)), rest = lijst.filter(w => !BEKEND.test(w.competitie));
    m.querySelector(".ws-maakkaart").innerHTML = `<h2 class="ws-kop">Welke wedstrijd?</h2>
      <input type="search" class="ws-zoek" id="ws-zoek" placeholder="Zoek op team of competitie" aria-label="Zoek een wedstrijd" autocomplete="off">
      <div class="ws-weds" id="ws-weds">${top.map(rij).join("")}${rest.length ? `<details class="ws-meer"><summary>Andere competities (${rest.length})</summary>${rest.map(rij).join("")}</details>` : ""}${!lijst.length ? `<p class="ws-leeg">Vandaag geen wedstrijden meer gevonden.</p>` : ""}</div>${hand}`;
  }
  function maakDarts() {
    document.getElementById("ws-maak").innerHTML = `<section class="card ws-maakkaart"><h2 class="ws-kop">Welke darters?</h2>
      <form class="ws-handform" id="ws-dartform"><label>Darter 1<input name="a" required maxlength="40" placeholder="Bijv. Littler"></label><label>Darter 2<input name="b" required maxlength="40" placeholder="Bijv. Van Gerwen"></label><button class="btn" type="submit">Start</button></form></section>`;
  }
  async function start(body) {
    if (bezig) return; bezig = true;
    try { const r = await post({ type: "ws-start", ...body }); if (r && r.ok) { open = r.spel.id; sessionStorage.setItem("ws-open", open); if (r.bestond) toast("Dit spel liep al: je doet mee"); } else toast("Starten lukte niet. Probeer het zo nog eens."); }
    catch { toast("Geen verbinding. Probeer het zo nog eens."); }
    bezig = false; teken(); scrollTo({ top: 0 });
  }

  /* ---------- Klikken ---------- */
  box.addEventListener("click", async e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.open) { open = t.dataset.open; sessionStorage.setItem("ws-open", open); teken(); scrollTo({ top: 0 }); return; }
    if (t.hasAttribute("data-terug")) { open = null; sessionStorage.removeItem("ws-open"); teken(); return; }
    if (t.dataset.start === "voetbal") { if (!magMee()) return toast("Log in met je eigen code om een spel te starten"); return maakVoetbal(); }
    if (t.dataset.start === "darts") { if (!magMee()) return toast("Log in met je eigen code om een spel te starten"); return maakDarts(); }
    if (t.dataset.fixture) return start({ sport: "voetbal", fixture: t.dataset.fixture, thuis: t.dataset.thuis, uit: t.dataset.uit, competitie: t.dataset.comp, start: t.dataset.startt });
    const s = S.spellen.find(x => x.id === open); if (!s || bezig) return;
    const doe = async body => { bezig = true; t.disabled = true; try { const r = await post({ id: s.id, ...body }); if (r && r.fout === "bezet") toast(`Die speler is al gekozen door ${r.door}`); else if (r && r.fout === "vast") toast("De wedstrijd is begonnen: je keuze ligt vast"); else if (!r || !r.ok) toast("Dat lukte niet. Probeer het nog eens."); } catch { toast("Geen verbinding."); } bezig = false; teken(); };
    if (t.dataset.kies) { const al = ((s.keuzes || {})[ik()] || {})[t.dataset.kies]; const weg = al && String(al.id) === t.dataset.id; if (weg && gestart(s)) return toast("De wedstrijd is begonnen: je keuze ligt vast");
      return doe({ type: "ws-kies", kant: t.dataset.kies, speler: weg ? null : t.dataset.id, naam: t.dataset.naam }); }
    if (t.dataset.darter) return doe({ type: "ws-kies", darter: Number(t.dataset.darter) });
    if (t.dataset.leg) return doe({ type: "ws-actie", soort: "leg", darter: Number(t.dataset.leg) });
    if (t.dataset.weg) return doe({ type: "ws-weg", actie: t.dataset.weg });
    if (t.hasAttribute("data-klaar")) return doe({ type: "ws-klaar" });
    if (t.hasAttribute("data-verwijder")) { const ok = window.kamelenVraag ? await window.kamelenVraag("Dit spel voor iedereen verwijderen?") : confirm("Dit spel voor iedereen verwijderen?"); if (!ok) return;
      await doe({ type: "ws-verwijder" }); S.spellen = S.spellen.filter(x => x.id !== s.id); open = null; sessionStorage.removeItem("ws-open"); teken(); }
  });
  box.addEventListener("submit", e => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
    if (f.id === "ws-handform") return start({ sport: "voetbal", thuis: d.thuis, uit: d.uit });
    if (f.id === "ws-dartform") return start({ sport: "darts", a: d.a, b: d.b });
    const s = S.spellen.find(x => x.id === open); if (!s) return;
    if (f.dataset.handspeler && d.naam.trim()) { bezig = true; post({ type: "ws-speler", id: s.id, kant: f.dataset.handspeler, naam: d.naam }).finally(() => { bezig = false; teken(); }); }
    if (f.id === "ws-actie") { const [kant, speler, naam] = String(d.speler || "").split("|"); if (!speler) return toast("Kies eerst een speler");
      bezig = true; post({ type: "ws-actie", id: s.id, soort: d.soort, kant, speler, naam, min: d.min }).finally(() => { bezig = false; teken(); }); }
  });
  box.addEventListener("input", e => {
    if (e.target.id !== "ws-zoek") return; const q = e.target.value.trim().toLowerCase();
    box.querySelectorAll(".ws-wed").forEach(b => { b.hidden = q && !b.dataset.zoek.includes(q); });
    const meer = box.querySelector(".ws-meer"); if (meer && q) meer.open = true;
  });

  /* ---------- Verversen zolang de pagina open is ---------- */
  try { const c = JSON.parse(localStorage.getItem("kamelen-ws") || "null"); if (c && c.spellen) S = { ...c, geladen: false }; } catch {}
  let klok = null;
  const zichtbaar = () => document.body.dataset.page === "wspel" && !document.hidden;
  function plan() { clearInterval(klok); klok = null; if (zichtbaar()) { laad(true); klok = setInterval(() => { if (zichtbaar() && !bezig && !box.contains(document.activeElement && document.activeElement.matches("input,select") ? document.activeElement : null)) laad(true); }, 30000); } }
  addEventListener("hashchange", () => setTimeout(plan, 50));
  document.addEventListener("visibilitychange", plan);
  teken(); setTimeout(plan, 100);
})();
