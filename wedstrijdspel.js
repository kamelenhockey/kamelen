/* =========================================================
   Wedstrijdspel: voetbal of darts op tv, iedereen kiest spelers
   Voetbal: per wedstrijd kies je spelers van elk team (standaard 1, elke speler maar door één persoon); wordt jouw speler gewisseld, dan krijg je de invaller en trek je een halve bak.
     Goal: bak uitdelen · assist: halve bak uitdelen · geel of rood: bak trekken
     eigen doelpunt: bak trekken · penalty gemist: bak trekken
   Darts: je kiest een darter; wint de ander een set, dan trek jij een bak (bij een partij zonder sets: per leg).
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
    wissel: { tekst: "Wissel", ic: "🔁", trek: 0.5 },
    var: { tekst: "VAR: goal afgekeurd", ic: "📺" },
    leg: { tekst: "Leg", ic: "🎯", trek: 1 },
    set: { tekst: "Set", ic: "🏆", trek: 1 }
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
    } else if (/^subst/i.test(e.type || "")) uit.push({ soort: "wissel", a: e.speler, aNaam: e.spelerNaam, b: e.assist, bNaam: e.assistNaam });
    else if (/^var$/i.test(e.type || "") && /goal/i.test(e.detail || "") && /(cancel|disallow|afgekeurd)/i.test(e.detail || "")) uit.push({ soort: "var", speler: e.speler, naam: e.spelerNaam });
    return uit;
  }
  const apiSleutel = e => [e.min, e.extra || 0, e.type, e.detail, e.speler].join("|");
  const lijstVan = v => !v ? [] : Array.isArray(v) ? v : [v];
  const zelfde = (x, y) => x != null && y != null && String(x) === String(y);

  /* Alles doorrekenen, in volgorde van de wedstrijd:
     - wie heeft bij elke gebeurtenis welke speler (een gewisselde speler gaat over op wie erin kwam)
     - wie moet wat (uitdelen of trekken)
     Keuzes tellen met terugwerkende kracht: ook wie later kiest, krijgt de hele wedstrijd mee. */
  function bereken(s) {
    const items = [];
    const thuisId = s.api && s.api.thuis && s.api.thuis.id;
    if (s.sport === "voetbal") (s.api && s.api.events || []).forEach((e, i) => {
      const sl = apiSleutel(e);
      vanApi(e).forEach((x, j) => items.push({ ...x, id: sl, sub: j, volg: i, min: e.min, extra: e.extra, bron: "live", verborgen: (s.verborgen || []).includes(sl), gezien: (s.gezien || {})[sl] || null,
        kant: e.team === thuisId ? "thuis" : "uit" }));
    });
    if (s.sport === "darts" && telPer(s) === "set") dartsSets(s).forEach((x, i) => items.push({ soort: "set", darter: x.darter, naam: `set voor ${(s.darters || [])[x.darter] || "?"}`, id: x.id, bron: "live", gezien: x.tijd, set: x.set, volg: 400 + i, verborgen: (s.verborgen || []).includes(x.id) }));
    if (!(s.sport === "darts" && telPer(s) === "set")) (s.legsLive || []).forEach((x, i) => items.push({ soort: "leg", darter: x.darter, naam: `leg voor ${(s.darters || [])[x.darter] || "?"}`, id: x.id, bron: "live", gezien: x.tijd, set: x.set, volg: 500 + i, verborgen: (s.verborgen || []).includes(x.id) }));
    (s.acties || []).forEach((x, i) => items.push(x.soort === "wissel"
      ? { soort: "wissel", uitId: x.speler, uitNaam: x.naam, inId: x.speler2, inNaam: x.naam2, kant: x.kant, min: x.min, id: x.id, bron: "hand", door: x.door, gezien: x.tijd, volg: 1000 + i }
      : { soort: x.soort, speler: x.speler, naam: x.soort === "leg" || x.soort === "set" ? `${x.soort} voor ${(s.darters || [])[x.darter] || "?"}` : x.naam, kant: x.kant, darter: x.darter, min: x.min, id: x.id, bron: "hand", door: x.door, gezien: x.tijd, volg: 1000 + i }));
    const tijdWaarde = it => it.min != null && it.min !== "" ? Number(it.min) + (it.extra || 0) / 100 : null;
    items.sort((p, q) => { const a = tijdWaarde(p), b = tijdWaarde(q);
      if (a != null && b != null && a !== b) return a - b;
      if (p.gezien && q.gezien && p.gezien !== q.gezien) return p.gezien < q.gezien ? -1 : 1;
      return p.volg - q.volg; });

    /* Wie staat er op het veld (om bij een wissel te weten wie eruit gaat) */
    /* VAR keurt een goal af: de goal (en de assist erbij) telt niet meer mee */
    items.filter(it => it.soort === "var" && !it.verborgen).forEach(v => {
      const kandidaten = items.filter(g => g.soort === "goal" && g.bron === "live" && !g.varWeg && (g.min || 0) <= (v.min || 0) + 1
        && (v.speler ? zelfde(g.speler, v.speler) : g.kant === v.kant));
      const g = kandidaten[kandidaten.length - 1] || items.filter(x => x.soort === "goal" && x.bron === "live" && !x.varWeg && x.kant === v.kant && (x.min || 0) <= (v.min || 0) + 1).pop();
      if (g) { items.filter(x => x.id === g.id).forEach(x => { x.varWeg = true; }); v.naam = g.naam; v.doel = g.id; }
    });
    const opVeld = new Set();
    if (s.api && s.api.opstelling) Object.values(s.api.opstelling).forEach(t => (t.basis || []).forEach(p => opVeld.add(String(p.id))));
    /* Huidige keuzes per persoon: kopie, met per keuze de speler die je NU hebt */
    const huidig = {}; const t = {};
    Object.entries(s.keuzes || {}).forEach(([naam, k]) => {
      t[naam] = { uit: 0, trek: 0 };
      huidig[naam] = { darter: k.darter, sinds: k.sinds, thuis: lijstVan(k.thuis).map(p => ({ ...p, nu: p.id, nuNaam: p.naam })), uit: lijstVan(k.uit).map(p => ({ ...p, nu: p.id, nuNaam: p.naam })) };
    });
    items.forEach(it => {
      it.wie = []; const r = REGELS[it.soort] || {};
      /* Met terugwerkende kracht: ook wie later kiest, krijgt alles van de hele wedstrijd (goals, kaarten, sets) mee */
      const telt = () => true;
      if (it.soort === "wissel") {
        if (it.bron === "live") {
          /* De koppeling zegt niet altijd duidelijk wie eruit en wie erin gaat: wie op het veld stond, gaat eruit */
          const aOp = opVeld.has(String(it.a)), bOp = opVeld.has(String(it.b));
          const [o, oN, n, nN] = (bOp && !aOp) ? [it.b, it.bNaam, it.a, it.aNaam] : [it.a, it.aNaam, it.b, it.bNaam];
          Object.assign(it, { uitId: o, uitNaam: oN, inId: n, inNaam: nN });
        }
        if (!it.verborgen) { opVeld.delete(String(it.uitId)); opVeld.add(String(it.inId)); }
        it.naam = `${it.inNaam || "?"} voor ${it.uitNaam || "?"}`;
        if (it.verborgen) return;
        Object.entries(huidig).forEach(([naam, k]) => ["thuis", "uit"].forEach(kant => k[kant].forEach(p => {
          if (zelfde(p.nu, it.uitId) && telt(p.sinds)) { p.nu = it.inId; p.nuNaam = it.inNaam; it.wie.push({ naam, trek: r.trek, wissel: it.inNaam }); }
        })));
        return;
      }
      if (it.verborgen || it.varWeg || it.soort === "var") return;
      Object.entries(huidig).forEach(([naam, k]) => {
        if (s.sport === "darts") { if (it.soort === telPer(s) && k.darter != null && k.darter !== it.darter && telt(k.sinds)) it.wie.push({ naam, trek: 1 }); return; }
        ["thuis", "uit"].forEach(kant => k[kant].forEach(p => { if (zelfde(p.nu, it.speler) && telt(p.sinds)) it.wie.push({ naam, uit: r.uit || 0, trek: r.trek || 0 }); }));
      });
    });
    items.forEach(it => it.wie.forEach(w => { const x = t[w.naam] || (t[w.naam] = { uit: 0, trek: 0 }); x.uit += w.uit || 0; x.trek += w.trek || 0; }));
    return { items: items.slice().reverse(), stand: t, huidig };
  }
  const tijdlijn = s => bereken(s).items, stand = s => bereken(s).stand;
  window.kamelenWsRegels = { bereken, vanApi };   /* voor tests */

  /* ---------- Opslag ---------- */
  let S = { spellen: [], sleutel: true, tegoed: -1, geladen: false }, open = sessionStorage.getItem("ws-open") || null, bezig = false;
  /* Alles gaat achter elkaar naar het script (in een wachtrij), zodat je snel achter elkaar kunt tikken.
     Wat je tikt is meteen zichtbaar; het antwoord van het script overschrijft het daarna. */
  let rij = Promise.resolve(), inRij = 0;
  function post(body, lokaal) {
    const s0 = body.id && S.spellen.find(x => x.id === body.id);
    if (s0 && lokaal) { if (lokaal(s0) === false) return Promise.resolve({ ok: false, lokaal: true }); teken(); }
    inRij++;
    const p = rij.then(async () => {
      let r; try { r = await fetch(CFG().api, { method: "POST", body: JSON.stringify({ code: (window.IK || {}).code || "", ...body }) }).then(x => x.json()); } catch { r = { ok: false, fout: "net" }; }
      inRij--;
      if (r && r.spel && inRij === 0) { const i = S.spellen.findIndex(x => x.id === r.spel.id); if (i >= 0) S.spellen[i] = r.spel; else S.spellen.unshift(r.spel); }
      if (r && !r.ok) { meldFout(r); if (inRij === 0 && lokaal) laad(true); }
      if (inRij === 0 && lokaal) teken();
      return r;
    });
    rij = p.catch(() => {});
    return p;
  }
  function meldFout(r) {
    if (r.fout === "bezet") toast(`Die speler is al gekozen door ${r.door}`);
    else if (r.fout === "vast") toast("De wedstrijd is begonnen: die keuze ligt vast");
    else if (r.fout === "vol") toast(`Je hebt al ${r.max} spelers van dit team. Tik er eerst een weg.`);
    else if (r.fout === "net") toast("Geen verbinding. Probeer het zo nog eens.");
    else if (r.fout === "beurt") toast(`${r.wie} is aan de beurt`);
    else if (r.fout === "beurtvast") toast("Bij om de beurt kiezen blijft een gekozen speler staan");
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
    const nu = {}; S.spellen.forEach(s => tijdlijn(s).forEach(it => it.wie.forEach(w => { if (w.naam === ik() || (s.modus === "een" && s.door === ik())) nu[s.id + "|" + it.id + "|" + (it.sub || 0) + "|" + w.naam] = { it, w, s }; })));
    if (vorigeMij) Object.keys(nu).filter(k => !vorigeMij[k]).slice(0, 3).forEach(k => { const { it, w } = nu[k]; const jij = w.naam === ik(); toast(`${REGELS[it.soort].ic} ${it.naam || ""}: ${w.wissel ? `${jij ? "jij krijgt" : w.naam + " krijgt"} ${w.wissel} en ${jij ? "trekt" : "trekt"} ${bak(w.trek)}` : w.uit ? `${jij ? "jij mag" : w.naam + " mag"} ${bak(w.uit)} uitdelen!` : `${jij ? "jij moet" : w.naam + " moet"} ${bak(w.trek)} trekken`}`); try { navigator.vibrate && navigator.vibrate(w.uit ? [80, 60, 80] : [250]); } catch {} });
    vorigeMij = nu;
  }
  function toast(t) {
    const el = document.createElement("div"); el.className = "ws-toast"; el.textContent = t; document.body.appendChild(el);
    setTimeout(() => el.classList.add("weg"), 4200); setTimeout(() => el.remove(), 4700);
  }

  /* ---------- Tekenen ---------- */
  const tijd = iso => { try { return new Date(iso).toLocaleTimeString("nl-NL", { hour: "2-digit", minute: "2-digit" }); } catch { return ""; } };
  const statusTekst = s => {
    if (s.sport === "darts") { const d = s.dstand;
      if (s.klaar || (d && d.status === "finished")) return "Afgelopen";
      if (d && d.status === "scheduled") return s.start ? `Begint ${tijd(s.start)}` : "Nog niet begonnen";
      if (d && d.status === "live" && !dartsAuto(s)) return `Bezig · tik de ${telPer(s) === "set" ? "sets" : "legs"} zelf aan`;
      if (d && d.status === "live") return d.format === "sets" ? `Sets · in de set ${d.hl ?? 0}–${d.al ?? 0}` : (d.tekst || "Bezig");
      return s.flash ? "Gegevens ophalen…" : "Bezig"; }
    const a = s.api; if (!a) return s.start ? `Aftrap ${tijd(s.start)}` : (s.fixture ? "Gegevens ophalen…" : "Handmatig");
    if (a.status === "NS" || a.status === "TBD") return `Aftrap ${tijd(a.start)}`;
    if (a.status === "HT") return "Rust";
    if (["FT", "AET", "PEN"].includes(a.status)) return "Afgelopen";
    return a.minuut ? `${a.minuut}′` : a.status;
  };
  const teams = s => s.sport === "darts" ? s.darters : [s.api ? s.api.thuis.naam : s.thuis, s.api ? s.api.uit.naam : s.uit];
  const logo = (s, kant) => s.api && s.api[kant] && s.api[kant].logo ? `<img src="${esc(s.api[kant].logo)}" alt="" width="28" height="28" loading="lazy">` : "";
  /* Gewonnen sets, afgeleid uit de legs van de koppeling: set k is beslist zodra de stand k sets telt (of de partij klaar is),
     en de winnaar is wie de laatste leg van die set won. Zo telt ook een set die gespeeld werd terwijl niemand de app open had. */
  const dartsSets = s => {
    const L = s.legsLive || [], d = s.dstand || {}, gespeeld = Number(d.hs || 0) + Number(d.as || 0), klaar = d.status === "finished" || s.klaar;
    const uit = [...new Set(L.map(x => x.set || 1))].sort((a, b) => a - b).filter(k => klaar || k <= gespeeld).map(k => {
      const inSet = L.filter(x => (x.set || 1) === k), laatste = inSet[inSet.length - 1];
      return { id: "S" + k, darter: laatste.darter, tijd: laatste.tijd, set: k };
    });
    /* Sets van vóór het aanmaken van het spel (die zag de koppeling niet langskomen) tellen ook, met terugwerkende kracht */
    if (d.format === "sets") [0, 1].forEach(dr => { const mis = Number((dr ? d.as : d.hs) || 0) - uit.filter(x => x.darter === dr).length;
      for (let i = 0; i < mis; i++) uit.unshift({ id: `V${dr}-${i}`, darter: dr, tijd: s.gemaakt, set: null }); });
    return uit;
  };
  /* Bak per set (standaard bij een partij in sets) of per leg; per spel in te stellen */
  const telPer = s => s.telPer || (s.dstand && s.dstand.format === "sets" ? "set" : s.flash ? "leg" : "set");
  const dartsHand = s => [0, 1].map(d => (s.acties || []).filter(a => a.soort === telPer(s) && a.darter === d).length);
  /* Geeft de live-koppeling echt cijfers door? Zo niet, dan tellen we de zelf aangetikte legs */
  const dartsAuto = s => !!(s.flash && s.dstand && !s.dstand.geenScore && (s.dstand.hl != null || s.dstand.hs != null || (s.legsLive || []).length));
  const zelfTellen = s => s.sport === "darts" && (!s.flash || !!(s.dstand && s.dstand.geenScore) || (s.dstand && s.dstand.status === "live" && !dartsAuto(s)));
  const score = s => s.sport === "darts" ? (dartsAuto(s) && s.dstand.status !== "scheduled" ? (s.dstand.format === "sets" ? `${s.dstand.hs ?? 0} – ${s.dstand.as ?? 0}` : `${s.dstand.hl ?? 0} – ${s.dstand.al ?? 0}`) : dartsHand(s).join(" – "))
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
    const lopend = S.spellen.filter(s => !afgelopen(s)), klaar = S.spellen.filter(s => afgelopen(s));
    const kaart = s => { const mijn = (s.keuzes || {})[ik()]; const st = mijn ? stand(s)[ik()] || { uit: 0, trek: 0 } : null; const [a, b] = teams(s);
      return `<button type="button" class="card ws-kaart" data-open="${esc(s.id)}">
        <span class="ws-sport" aria-hidden="true">${s.sport === "darts" ? "🎯" : "⚽"}</span>
        <span class="ws-teams"><b>${esc(a)}</b><span class="ws-score">${esc(score(s))}</span><b>${esc(b)}</b></span>
        <span class="ws-meta">${esc(statusTekst(s))} · ${Object.keys(s.keuzes || {}).length} mee${s.competitie ? ` · ${esc(s.competitie)}` : ""}</span>
        ${mijn ? `<span class="ws-mijn">${st.uit ? `<i class="ws-plus">${bak(st.uit)} uitdelen</i>` : ""}${st.trek ? `<i class="ws-min">${bak(st.trek)} trekken</i>` : ""}${!st.uit && !st.trek ? "<i>Je doet mee</i>" : ""}</span>` : `<span class="ws-mijn"><i class="ws-doe">Doe mee</i></span>`}
      </button>`; };
    return `
      ${t.n ? `<section class="card ws-totaal" aria-label="Jouw stand vandaag"><div><span>Mag je uitdelen</span><b>${bak(t.uit)}</b></div><div><span>Moet je trekken</span><b>${bak(t.trek)}</b></div><small>Over ${t.n} ${t.n === 1 ? "wedstrijd" : "wedstrijden"} van het afgelopen etmaal</small></section>` : ""}
      <div class="ws-nieuw">
        <button type="button" class="ws-start" data-start="voetbal"><span aria-hidden="true">⚽</span><b>Voetbalwedstrijd</b><small>Kies een wedstrijd van vandaag</small></button>
        <button type="button" class="ws-start" data-start="darts"><span aria-hidden="true">🎯</span><b>Darts</b><small>${S.darts && S.darts.sleutel ? "Live sets en legs van vandaag" : "Twee darters, jij tikt de legs aan"}</small></button>
      </div>
      <div id="ws-maak"></div>
      ${lopend.length ? `<h2 class="ws-kop">Bezig</h2><div class="ws-lijst">${lopend.map(kaart).join("")}</div>` : `<p class="ws-leeg">Nog geen wedstrijd bezig. Start er hierboven een; de rest kan dan meedoen.</p>`}
      ${klaar.length ? `<h2 class="ws-kop">Afgelopen</h2><div class="ws-lijst">${klaar.map(kaart).join("")}</div>` : ""}
      <details class="ws-regels"><summary>Spelregels</summary>
        <p><b>Voetbal:</b> kies van elk team één speler (iedere speler kan maar door één persoon gekozen worden).</p>
        <ul><li>⚽ Jouw speler scoort: <b>bak uitdelen</b></li><li>🅰️ Assist: <b>halve bak uitdelen</b></li><li>🟨 Gele kaart: <b>bak trekken</b></li><li>🟥 Rode kaart: <b>bak trekken</b> (tweede geel telt als één rode)</li><li>🙈 Eigen doelpunt: <b>bak trekken</b></li><li>❌ Penalty gemist: <b>bak trekken</b></li><li>🔁 Jouw speler wordt gewisseld: je krijgt de speler die erin komt en <b>trekt een halve bak</b></li></ul>
        <p>Standaard kies je één speler per team; bij het starten kun je er 2 of 3 per team kiezen. Spelen kan ieder op zijn eigen telefoon, of samen op één telefoon (dan kies je per persoon).</p>
        <p>Na de aftrap ligt je keuze vast. Doe je later mee, dan telt alles van de hele wedstrijd ook voor jou, met terugwerkende kracht.</p>
        <p><b>Darts:</b> kies een darter. Wint de andere darter een set, dan <b>trek jij een bak</b>. Bij een partij zonder sets telt elke leg.</p>
        <p>Je kunt op meerdere wedstrijden tegelijk meedoen. Goals, assists en kaarten komen vanzelf binnen (om de paar minuten); klopt er iets niet, dan kun je het zelf aanpassen.</p>
      </details>`;
  }

  /* Voor wie kies je nu? Online: jezelf (of iemand zonder telefoon die je toevoegde). Op één telefoon: wie je aantikt. */
  const voorPer = {};
  function kiesbaar(s) {
    const alle = Object.keys(s.keuzes || {});
    return s.modus === "een" ? alle : [ik(), ...alle.filter(n => n !== ik() && (s.keuzes[n] || {}).los)];
  }
  /* Om de beurt kiezen: eerst wie Kamelen-Chwazi aanwees, daarna heen en weer (1-2-3-3-2-1) */
  function beurt(s) {
    if (s.sport !== "voetbal" || !s.volgorde || !s.volgorde.length) return null;
    const v = s.volgorde, n = v.length, per = (s.perTeam || 1) * 2;
    const gedaan = Object.values(s.keuzes || {}).reduce((a, k) => a + lijstVan(k.thuis).length + lijstVan(k.uit).length, 0) - (s.volgordeStart || 0);
    if (gedaan >= n * per) return null;
    const ronde = Math.floor(gedaan / n), i = gedaan % n;
    return { wie: v[ronde % 2 ? n - 1 - i : i], ronde: ronde + 1, rondes: per, gedaan, totaal: n * per };
  }
  function voor(s) {
    const b = beurt(s); if (b && kiesbaar(s).includes(b.wie)) return b.wie;
    const lijst = kiesbaar(s); let v = voorPer[s.id];
    if (!v || !lijst.includes(v)) v = s.modus === "een" ? (lijst[0] || null) : ik();
    return v;
  }
  const keuzeVan = (s, naam) => (s.keuzes || {})[naam] || {};

  function kiesLijst(s, kant, wie) {
    const ploeg = s.api && s.api.opstelling && s.api.opstelling[s.api[kant].id];
    const bezet = {}; Object.entries(s.keuzes || {}).forEach(([n, k]) => lijstVan(k[kant]).forEach(p => { bezet[String(p.id)] = n; }));
    const mijn = lijstVan(keuzeVan(s, wie)[kant]), max = s.perTeam || 1;
    const vast = gestart(s) && mijn.length >= max;
    const knop = p => { const door = bezet[String(p.id)], vanMij = door === wie;
      const uit = (door && !vanMij) || (vast && !vanMij) || (gestart(s) && vanMij);
      return `<button type="button" class="ws-sp${vanMij ? " gekozen" : ""}" data-kies="${kant}" data-id="${esc(p.id)}" data-naam="${esc(p.naam)}" ${uit && !vanMij ? "disabled" : ""} aria-pressed="${vanMij}">
        ${p.nr != null ? `<span class="ws-nr">${esc(p.nr)}</span>` : ""}<span>${esc(p.naam)}</span>${door ? `<small>${esc(door === ik() ? "Jij" : door)}</small>` : ""}</button>`; };
    let lijst;
    if (ploeg) lijst = `<div class="ws-sps">${ploeg.basis.map(knop).join("")}</div>${ploeg.bank.length ? `<details class="ws-bank"><summary>Wissels (${ploeg.bank.length})</summary><div class="ws-sps">${ploeg.bank.map(knop).join("")}</div></details>` : ""}`;
    else {
      const hand = (s.handSpelers || {})[kant] || [];
      const form = `<form class="ws-hand" data-handspeler="${kant}"><input type="text" name="naam" placeholder="Naam van een speler" maxlength="60" autocomplete="off" aria-label="Speler toevoegen aan ${esc(teams(s)[kant === "thuis" ? 0 : 1])}"><button class="btn ghost" type="submit">Toevoegen</button></form>`;
      lijst = `${hand.length ? `<div class="ws-sps">${hand.map(knop).join("")}</div>` : ""}
        ${s.fixture ? (hand.length ? form : `<details class="ws-bank"><summary>Toch zelf spelers invullen</summary>${form}</details>`) : form}`;
    }
    return `<div class="ws-team"><h3>${logo(s, kant)}${esc(teams(s)[kant === "thuis" ? 0 : 1])} <span class="ws-teller">${mijn.length}/${max}</span></h3>${lijst}</div>`;
  }

  /* Deelnemers kiezen: alle Kamelen, invallers en oud-Kamelen, of een eigen naam */
  /* ---------- Opstelling op een veld ---------- */
  const kortNaam = n => { const d = String(n || "").trim().split(/\s+/); return d.length > 1 && /^[A-Z]\.?$/.test(d[0].replace(".", "")) ? d.slice(1).join(" ") : d.length > 2 ? d.slice(-1)[0] : d.join(" "); };
  const hex = c => /^[0-9a-f]{6}$/i.test(c || "") ? "#" + c : null;
  /* Rijen per team: liefst uit de "grid" van de koppeling (rij:kolom), anders op positie (K, V, M, A) */
  function rijenVan(basis) {
    if (basis.length && basis.every(p => /^\d+:\d+$/.test(p.grid || ""))) {
      const r = {}; basis.forEach(p => { const [a, b] = p.grid.split(":").map(Number); (r[a] = r[a] || []).push({ ...p, kol: b }); });
      return Object.keys(r).map(Number).sort((a, b) => a - b).map(k => r[k].sort((a, b) => a.kol - b.kol));
    }
    const volg = ["G", "D", "M", "F"]; const r = volg.map(v => basis.filter(p => p.pos === v)); const rest = basis.filter(p => !volg.includes(p.pos));
    if (rest.length) r[2] = r[2].concat(rest);
    return r.filter(x => x.length);
  }
  function veldHtml(s, wie) {
    const ops = s.api && s.api.opstelling; if (!ops) return "";
    const b = beurt(s), wacht = !!(b && b.wie !== wie);
    const T = { thuis: ops[s.api.thuis.id], uit: ops[s.api.uit.id] };
    if (!T.thuis || !T.uit) return "";
    const bezet = { thuis: {}, uit: {} }; Object.entries(s.keuzes || {}).forEach(([n, k]) => ["thuis", "uit"].forEach(kant => lijstVan(k[kant]).forEach(p => { bezet[kant][String(p.id)] = n; })));
    const max = s.perTeam || 1, start = gestart(s);
    const speler = (kant, p, x, y, keeper) => {
      const door = bezet[kant][String(p.id)], vanMij = door === wie, mijnAantal = lijstVan(keuzeVan(s, wie)[kant]).length;
      const dicht = (door && !vanMij) || (start && !vanMij && mijnAantal >= max) || (wacht && !vanMij) || (b && vanMij) || (b && !vanMij && mijnAantal >= max);
      const k = (keeper ? T[kant].keeper : T[kant].kleur) || {};
      const shirt = hex(k.shirt) || (kant === "thuis" ? "#163650" : "#f2f5f7"), nr = hex(k.nummer) || (kant === "thuis" ? "#ffffff" : "#163650");
      return `<button type="button" class="ws-man${vanMij ? " gekozen" : ""}${door && !vanMij ? " bezet" : ""}" style="left:${x}%;top:${y}%" data-kies="${kant}" data-id="${esc(p.id)}" data-naam="${esc(p.naam)}" ${dicht ? "disabled" : ""} aria-pressed="${vanMij}" aria-label="${esc(p.naam)}${door ? `, gekozen door ${esc(door)}` : ""}">
        <span class="ws-shirt" style="--shirt:${shirt};--nr:${nr}">${esc(p.nr ?? "")}</span><span class="ws-mnaam">${esc(kortNaam(p.naam))}</span>${door ? `<span class="ws-mdoor">${esc(door === ik() ? "Jij" : door)}</span>` : ""}</button>`;
    };
    /* Thuis onderaan (keeper bij de onderste lijn), uit bovenaan */
    const helft = kant => { const rijen = rijenVan(T[kant].basis), n = rijen.length;
      return rijen.map((rij, i) => { const stap = 38 / Math.max(1, n - 1), y = kant === "thuis" ? 95 - i * stap : 5 + i * stap;
        return rij.map((p, j) => { const x = kant === "thuis" ? (j + .5) / rij.length * 100 : 100 - (j + .5) / rij.length * 100; return speler(kant, p, 6 + x * .88, y, i === 0); }).join(""); }).join(""); };
    const bank = kant => T[kant].bank.length ? `<details class="ws-bank"><summary>Wissels ${esc(teams(s)[kant === "thuis" ? 0 : 1])} (${T[kant].bank.length})</summary><div class="ws-sps">${T[kant].bank.map(p => {
      const door = bezet[kant][String(p.id)], vanMij = door === wie, dicht = (door && !vanMij) || (start && !vanMij && lijstVan(keuzeVan(s, wie)[kant]).length >= max) || (wacht && !vanMij) || (b && vanMij) || (b && !vanMij && lijstVan(keuzeVan(s, wie)[kant]).length >= max);
      return `<button type="button" class="ws-sp${vanMij ? " gekozen" : ""}" data-kies="${kant}" data-id="${esc(p.id)}" data-naam="${esc(p.naam)}" ${dicht ? "disabled" : ""} aria-pressed="${vanMij}"><span class="ws-nr">${esc(p.nr ?? "")}</span><span>${esc(p.naam)}</span>${door ? `<small>${esc(door === ik() ? "Jij" : door)}</small>` : ""}</button>`; }).join("")}</div></details>` : "";
    const kop = kant => `<div class="ws-vkop">${logo(s, kant)}<b>${esc(teams(s)[kant === "thuis" ? 0 : 1])}</b>${T[kant].formatie ? `<span>${esc(T[kant].formatie)}</span>` : ""}<span class="ws-teller">${lijstVan(keuzeVan(s, wie)[kant]).length}/${max}</span></div>`;
    return `<div class="ws-veldwrap">${kop("uit")}
      <div class="ws-veld" role="group" aria-label="Opstellingen: tik op een speler om hem te kiezen">
        <svg class="ws-lijnen" viewBox="0 0 100 166" preserveAspectRatio="none" aria-hidden="true"><rect x="2" y="2" width="96" height="162" rx="1"/><line x1="2" y1="83" x2="98" y2="83"/><circle cx="50" cy="83" r="11"/><rect x="24" y="2" width="52" height="20"/><rect x="38" y="2" width="24" height="7"/><rect x="24" y="144" width="52" height="20"/><rect x="38" y="157" width="24" height="7"/></svg>
        ${helft("uit")}${helft("thuis")}
      </div>${kop("thuis")}</div>${bank("thuis")}${bank("uit")}`;
  }

  const namenLijst = () => window.kamelenNamen ? window.kamelenNamen() : [["Kamelen", typeof ROSTER !== "undefined" ? [...ROSTER] : []]];
  const paneel = {};
  const doetMee = (s, n) => !!(s.keuzes || {})[n] && (s.modus === "een" || (s.keuzes[n].los && n !== ik()));
  function deelnemersHtml(s, wie) {
    const lijst = kiesbaar(s), een = s.modus === "een";
    const isOpen = paneel[s.id] ?? (een && !Object.keys(s.keuzes || {}).length);
    const chip = n => `<button type="button" class="ws-wie${n === wie ? " actief" : ""}" data-voor="${esc(n)}" aria-pressed="${n === wie}">${esc(n === ik() ? `${n} (jij)` : n)}</button>`;
    const toggle = n => { const aan = doetMee(s, n); return `<button type="button" class="ws-naam${aan ? " aan" : ""}" data-deelnemer="${esc(n)}" aria-pressed="${aan}">${aan ? "✓ " : ""}${esc(n)}</button>`; };
    const extra = Object.keys(s.keuzes || {}).filter(n => doetMee(s, n) && !namenLijst().some(([, l]) => l.includes(n)));
    const groepen = (extra.length ? [["Doen mee", extra], ...namenLijst()] : namenLijst()).map(([kop, namen]) => namen.length ? `<div class="ws-namen"><small>${esc(kop)}</small>${namen.filter(n => een || n !== ik()).map(toggle).join("")}</div>` : "").join("");
    const knopTekst = een ? (Object.keys(s.keuzes || {}).length ? "Deelnemers aanpassen" : "Kies wie er meedoen") : "Iemand zonder telefoon laten meedoen";
    return `<div class="ws-deel">
      ${lijst.length > 1 || (een && lijst.length) ? `<div class="ws-wies" role="group" aria-label="Kiezen voor"><small>Kiezen voor</small>${lijst.map(chip).join("")}</div>` : ""}
      <button type="button" class="ws-paneelknop" data-paneel aria-expanded="${!!isOpen}">${isOpen ? "Klaar" : knopTekst}</button>
      ${isOpen ? `<div class="ws-paneel"><p class="ws-uitleg">Tik op namen om ze mee te laten doen (nog een keer tikken = eruit).</p>
        <form class="ws-hand" id="ws-eigennaam"><input type="text" name="naam" placeholder="Andere naam" maxlength="40" autocomplete="off" aria-label="Andere naam toevoegen"><button class="btn" type="submit">＋ Toevoegen</button></form>${groepen}</div>` : ""}
    </div>`;
  }

  /* Afgelopen: met de hand afgesloten, of het eindsignaal kwam binnen via de koppeling */
  const afgelopen = s => !!s.klaar || !!(s.dstand && s.dstand.status === "finished") || !!(s.sport === "voetbal" && s.api && ["FT", "AET", "PEN"].includes(s.api.status));
  const gestart = s => s.sport === "darts" ? ((s.acties || []).some(a => a.soort === "leg" || a.soort === "set") || (s.legsLive || []).length > 0 || !!(s.dstand && s.dstand.status !== "scheduled")) : !!((s.api && !["NS", "TBD"].includes(s.api.status)) || (s.acties || []).length);
  function spelHtml(s) {
    if (!s) return "";
    const [a, b] = teams(s), B = bereken(s), st = B.stand, lijn = B.items, mee = Object.keys(s.keuzes || {});
    const wie = voor(s), k = keuzeVan(s, wie);
    const regel = it => { const r = REGELS[it.soort] || {};
      const wieTekst = it.wie.map(w => `<b>${esc(w.naam)}</b> ${w.wissel ? `krijgt ${esc(w.wissel)} en trekt ${bak(w.trek)}` : w.uit ? `mag ${bak(w.uit)} uitdelen` : `moet ${bak(w.trek)} trekken`}`).join(", ");
      const wat = s.sport === "darts" ? `${it.soort === "set" ? "Set" : "Leg"} voor ${esc(s.darters[it.darter])}${it.set ? ` <small>(set ${it.set})</small>` : ""}` : `${r.tekst}: ${esc(it.naam || "onbekend")}`;
      return `<li class="${it.verborgen || it.varWeg ? "ws-verborgen" : ""}"><span class="ws-min">${it.min ? `${it.min}${it.extra ? "+" + it.extra : ""}′` : esc(tijd(it.gezien))}</span><span class="ws-ic" aria-hidden="true">${r.ic}</span>
        <span class="ws-wat">${wat}${it.bron === "hand" ? ` <small>door ${esc(it.door)}</small>` : ""}<br><small>${it.verborgen ? "Telt niet mee" : it.varWeg ? "Afgekeurd door de VAR, telt niet mee" : it.soort === "var" ? (it.doel ? "De goal hierboven telt niet meer" : "Geen goal gevonden om af te keuren") : wieTekst || "Niemand had deze gekozen"}</small></span>
        <button type="button" class="ws-weg" data-weg="${esc(it.id)}" aria-label="${it.bron === "hand" ? "Weghalen" : it.verborgen ? "Weer mee laten tellen" : "Niet mee laten tellen"}">${it.verborgen ? "↺" : "✕"}</button></li>`; };
    const keuze = !wie ? `<p class="ws-leeg">Voeg eerst deelnemers toe.</p>` : s.sport === "darts"
      ? `<div class="ws-darters">${s.darters.map((d, i) => `<button type="button" class="ws-darter${k.darter === i ? " gekozen" : ""}" data-darter="${i}" aria-pressed="${k.darter === i}" ${gestart(s) && k.darter != null && k.darter !== i ? "disabled" : ""}><b>${esc(d)}</b><small>${mee.filter(n => s.keuzes[n].darter === i).map(esc).join(", ") || "Nog niemand"}</small></button>`).join("")}</div>`
      : (veldHtml(s, wie) || `${s.fixture ? `<div class="ws-wacht"><span aria-hidden="true">⏳</span><p><b>De opstelling is er nog niet.</b> Die komt meestal 20 tot 40 minuten voor de aftrap${s.api && s.api.start ? ` (${esc(tijd(s.api.start))})` : s.start ? ` (${esc(tijd(s.start))})` : ""} binnen. De app haalt hem vanzelf op; daarna kies je je spelers op het veld.${S.fout ? `<br><small>Koppeling: ${esc(S.fout)}</small>` : ""}</p></div>` : ""}<div class="ws-teams2">${kiesLijst(s, "thuis", wie)}${kiesLijst(s, "uit", wie)}</div>`);
    const invoer = s.sport === "darts"
      ? `<div class="ws-legs">${s.darters.map((d, i) => `<button type="button" class="btn ws-leg" data-leg="${i}">${telPer(s) === "set" ? "🏆 Set" : "🎯 Leg"} voor ${esc(d)}</button>`).join("")}</div>`
      : `<details class="ws-zelf"><summary>Zelf iets toevoegen</summary><form id="ws-actie" class="ws-actieform">
          <label>Wat<select name="soort">${["goal", "assist", "geel", "rood", "eigen", "penmis", "wissel"].map(x => `<option value="${x}">${REGELS[x].ic} ${REGELS[x].tekst}</option>`).join("")}</select></label>
          <label><span class="ws-l1">Speler</span><select name="speler">${spelerOpties(s)}</select></label>
          <label class="ws-erin" hidden>Erin<select name="speler2">${spelerOpties(s)}</select></label>
          <label>Minuut<input name="min" type="number" min="0" max="130" inputmode="numeric"></label>
          <button class="btn" type="submit">Toevoegen</button></form></details>`;
    const inst = !gestart(s) ? `<div class="ws-inst">${s.sport === "voetbal" ? `<label>Spelers per team<select data-inst="perTeam">${[1, 2, 3].map(n => `<option value="${n}"${(s.perTeam || 1) === n ? " selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}
      ${s.sport === "darts" ? `<label>Bak per<select data-inst="telPer"><option value="set"${telPer(s) === "set" ? " selected" : ""}>Verloren set</option><option value="leg"${telPer(s) === "leg" ? " selected" : ""}>Verloren leg</option></select></label>` : ""}
      <label>Spelen op<select data-inst="modus"><option value="online"${s.modus !== "een" ? " selected" : ""}>Ieder op eigen telefoon</option><option value="een"${s.modus === "een" ? " selected" : ""}>Eén telefoon</option></select></label></div>` : "";
    const huidigTekst = (n, kant) => { const h = (B.huidig[n] || {})[kant] || []; return h.map(p => esc(p.nuNaam) + (p.nu !== p.id ? ` <small>(voor ${esc(p.naam)})</small>` : "")).join(", ") || "–"; };
    const B2 = beurt(s), magCw = s.sport === "voetbal" && !gestart(s) && mee.length >= 2;
    const beurtHtml = B2 ? `<div class="ws-beurt" role="status"><div><small>Aan de beurt · ronde ${B2.ronde} van ${B2.rondes}</small><b>${esc(B2.wie === ik() ? "Jij!" : B2.wie)}</b></div>
        <ol class="ws-volg">${(B2.ronde % 2 ? s.volgorde : [...s.volgorde].reverse()).map(n => `<li class="${n === B2.wie ? "nu" : ""}">${esc(n)}</li>`).join("")}</ol>
        <p class="ws-uitleg">Kies één speler van een van de twee teams. ${B2.ronde % 2 ? "Met de klok mee" : "Terug, tegen de klok in"}.${B2.wie !== wie && !kiesbaar(s).includes(B2.wie) ? ` Wacht tot ${esc(B2.wie)} gekozen heeft.` : ""}</p>
        <button type="button" class="ws-beurtstop" data-beurtstop>Stoppen met om de beurt kiezen</button></div>`
      : !magCw ? "" : s.volgorde ? `<p class="ws-uitleg ws-beurtklaar">✓ Iedereen heeft om de beurt gekozen.</p>`
      : `<button type="button" class="ws-chwazi" data-chwazi><span aria-hidden="true">☝️</span><span><b>Om de beurt kiezen</b><small>Kamelen-Chwazi wijst aan wie begint, daarna met de klok mee</small></span></button>`;
    const kiezen = magMee() ? `<section class="card"><h2 class="ws-kop">${s.sport === "darts" ? "Op wie zet je in?" : (s.perTeam || 1) > 1 ? `Kies van elk team ${s.perTeam} spelers` : "Kies van elk team één speler"}${wie && wie !== ik() ? ` <span class="ws-voor">voor ${esc(wie)}</span>` : ""}</h2>${deelnemersHtml(s, wie)}${beurtHtml}${keuze}
        ${mee.length ? `<button type="button" class="btn ws-klaarknop" data-dash="1">✓ Klaar met kiezen: naar het dashboard</button>` : ""}</section>` : `<p class="ws-leeg">Log in met je eigen code om mee te doen.</p>`;
    const gebeurt = `<section class="card"><h2 class="ws-kop">${s.sport === "darts" ? (telPer(s) === "set" ? "Sets" : "Legs") : "Gebeurtenissen"}</h2>${invoer}
        ${lijn.length ? `<ol class="ws-lijn">${lijn.map(regel).join("")}</ol>` : `<p class="ws-leeg">${s.sport === "darts" ? (telPer(s) === "set" ? "Nog geen sets." : "Nog geen legs.") : "Nog geen goals of kaarten."}</p>`}</section>`;
    const onder = `<div class="ws-acties">${afgelopen(s) && !s.klaar ? "" : `<button type="button" class="btn ghost" data-klaar>${s.klaar ? "Weer openzetten" : "Wedstrijd is afgelopen"}</button>`}${s.door === ik() ? `<button type="button" class="btn ghost" data-verwijder>Spel verwijderen</button>` : ""}</div>`;
    if (dashboard(s)) return `<button type="button" class="ws-terug" data-terug>← Alle wedstrijden</button>${dashHtml(s, B)}
      ${s.sport === "darts" ? (s.flash && !zelfTellen(s) ? `<details class="card ws-zelf"><summary>Zelf een ${telPer(s) === "set" ? "set" : "leg"} toevoegen (als de koppeling iets mist)</summary>${invoer}</details>` : `<section class="card">${s.flash ? `<p class="ws-uitleg ws-dartsmelding"><b>De live-stand geeft voor deze partij geen stand door.</b> Tik elke gewonnen ${telPer(s) === "set" ? "set" : "leg"} hieronder zelf aan; de rest (wie moet trekken) gaat vanzelf.</p>` : ""}${invoer}</section>`) : ""}
      <section class="card ws-dlijn"><h2 class="ws-kop">${s.sport === "darts" ? (telPer(s) === "set" ? "Sets" : "Legs") : "Gebeurtenissen"}</h2>
        ${lijn.length ? `<ol class="ws-lijn">${lijn.map(regel).join("")}</ol>` : `<p class="ws-leeg">${s.sport === "darts" ? (telPer(s) === "set" ? "Nog geen sets." : "Nog geen legs.") : gestart(s) ? "Nog geen goals, kaarten of wissels." : "Zodra de bal rolt, komen goals, kaarten en wissels hier vanzelf binnen."}</p>`}
        ${s.sport === "darts" ? "" : invoer}</section>
      <div class="ws-acties"><button type="button" class="btn ghost" data-dash="0">✎ Keuzes bekijken of aanpassen</button></div>${onder}`;
    return `<button type="button" class="ws-terug" data-terug>← Alle wedstrijden</button>
      <section class="card ws-kop2">
        <div class="ws-bord"><span>${logo(s, "thuis")}<b>${esc(a)}</b></span><span class="ws-score groot">${esc(score(s))}</span><span><b>${esc(b)}</b>${logo(s, "uit")}</span></div>
        <p class="ws-meta">${esc(statusTekst(s))}${s.competitie || (s.api && s.api.competitie) ? ` · ${esc(s.competitie || s.api.competitie)}` : ""}${s.modus === "een" ? " · op één telefoon" : ""}</p>
        ${inst}
      </section>
      ${kiezen}
      ${mee.length ? `<button type="button" class="ws-naardash" data-dash="1">Naar het dashboard →</button>` : ""}
      ${gebeurt}${onder}`;
  }

  /* ---------- Dashboard: tijd, stand, wie moet wat en de gebeurtenissen ---------- */
  const DASH = "kamelen-ws-dash";
  const dashKeuze = () => { try { return JSON.parse(localStorage.getItem(DASH) || "{}"); } catch { return {}; } };
  function dashboard(s) { const k = dashKeuze()[s.id]; if (k != null) return k; return gestart(s) && Object.keys(s.keuzes || {}).length > 0; }
  function zetDash(s, aan) { const k = dashKeuze(); k[s.id] = aan; try { localStorage.setItem(DASH, JSON.stringify(k)); } catch {} }
  /* Minuut die doortelt tussen twee verversingen in */
  function liveMinuut(s) {
    const a = s.api; if (!a || !a.minuut) return null;
    if (!["1H", "2H", "ET"].includes(a.status)) return a.minuut;
    const erbij = a.bijgewerkt ? Math.floor((Date.now() - new Date(a.bijgewerkt)) / 60000) : 0;
    const m = a.minuut + Math.max(0, Math.min(erbij, 8));
    const grens = a.status === "1H" ? 45 : a.status === "2H" ? 90 : 120;
    return m > grens ? `${grens}+${m - grens}` : String(m);
  }
  function dashHtml(s, B) {
    const [a, b] = teams(s), st = B.stand, a_ = s.api || {};
    let status, live = false;
    const eind = afgelopen(s);
    if (s.sport === "darts") { status = statusTekst(s); live = !eind && (!s.flash || (s.dstand && s.dstand.status === "live")); }
    else if (!s.api) status = s.start ? `Aftrap ${tijd(s.start)}` : "Handmatig";
    else if (["NS", "TBD"].includes(a_.status)) { const min = Math.round((new Date(a_.start) - Date.now()) / 60000); status = min > 0 ? `Aftrap ${tijd(a_.start)} · over ${min < 60 ? min + " min" : Math.floor(min / 60) + " u " + (min % 60) + " min"}` : `Aftrap ${tijd(a_.start)}`; }
    else if (a_.status === "HT") status = "Rust";
    else if (["FT", "AET", "PEN"].includes(a_.status)) status = "Afgelopen";
    else if (["1H", "2H", "ET", "P", "LIVE", "BT"].includes(a_.status)) { status = `${liveMinuut(s) || ""}′`; live = true; }
    else status = a_.status;
    const mee = Object.keys(s.keuzes || {}).sort((x, y) => (st[y].uit - st[y].trek) - (st[x].uit - st[x].trek) || x.localeCompare(y));
    const spelersVan = n => s.sport === "darts" ? esc(s.darters[(s.keuzes[n] || {}).darter] || "–")
      : ["thuis", "uit"].map(k => ((B.huidig[n] || {})[k] || []).map(p => esc(kortNaam(p.nuNaam)) + (String(p.nu) !== String(p.id) ? "*" : "")).join(", ") || "–").join(" · ");
    const recent = eind ? [] : B.items.filter(it => !it.verborgen && it.wie.length && it.gezien && Date.now() - new Date(it.gezien) < 4 * 60000);
    const zin = n => { const x = st[n] || { uit: 0, trek: 0 }; const d = [];
      if (x.uit) d.push(`deelt <b class="plus">${bak(x.uit)}</b> uit`); if (x.trek) d.push(`trekt <b class="min">${bak(x.trek)}</b>`);
      return `<li><b>${esc(n)}</b> ${d.length ? d.join(" en ") : "ging vrijuit"}</li>`; };
    return `<section class="card ws-dash${live ? " live" : ""}">
        <div class="ws-dstatus">${live ? `<span class="ws-livebol" aria-hidden="true"></span><b>LIVE</b> ` : ""}<span>${esc(status)}</span>${s.competitie || a_.competitie ? `<small>${esc(s.competitie || a_.competitie)}</small>` : ""}</div>
        <div class="ws-dbord">
          <div class="ws-dteam">${s.api && s.api.thuis.logo ? `<img src="${esc(s.api.thuis.logo)}" alt="" width="52" height="52">` : `<span class="ws-dlogo" aria-hidden="true">${s.sport === "darts" ? "🎯" : "⚽"}</span>`}<b>${esc(a)}</b></div>
          <div class="ws-dscore" aria-label="Stand ${esc(score(s))}">${esc(score(s))}${s.sport === "darts" && dartsAuto(s) && s.dstand.format === "sets" && s.dstand.status !== "scheduled" ? `<small>sets${s.dstand.status === "live" ? ` · legs ${s.dstand.hl ?? 0}–${s.dstand.al ?? 0}` : ""}</small>` : s.sport === "darts" && s.dstand && s.dstand.status !== "scheduled" ? "<small>legs</small>" : ""}</div>
          <div class="ws-dteam">${s.api && s.api.uit.logo ? `<img src="${esc(s.api.uit.logo)}" alt="" width="52" height="52">` : `<span class="ws-dlogo" aria-hidden="true">${s.sport === "darts" ? "🎯" : "⚽"}</span>`}<b>${esc(b)}</b></div>
        </div>
        ${recent.length ? `<div class="ws-dnieuw" role="status">${recent.slice(0, 2).map(it => `<span>${REGELS[it.soort].ic} ${esc(it.naam || "")}: ${it.wie.map(w => `<b>${esc(w.naam)}</b> ${w.wissel ? "trekt ½" : w.uit ? `deelt ${bak(w.uit)} uit` : `trekt ${bak(w.trek)}`}`).join(", ")}</span>`).join("")}</div>` : ""}
        <p class="ws-dbij">${s.api && s.api.bijgewerkt ? (eind ? `Eindstand · bijgewerkt ${esc(tijd(s.api.bijgewerkt))}` : `Bijgewerkt ${esc(tijd(s.api.bijgewerkt))} · ververst vanzelf`) : ""}</p>
      </section>
      ${eind && mee.length ? `<section class="card ws-eind"><h2 class="ws-kop">🏁 Eindafrekening</h2><ul>${mee.map(zin).join("")}</ul>
        <p class="ws-uitleg">${(() => { const u = mee.reduce((a, n) => a + st[n].uit, 0), t = mee.reduce((a, n) => a + st[n].trek, 0); return `Samen ${bak(u)} uitgedeeld en ${bak(t)} zelf getrokken.`; })()}</p></section>` : ""}
      <section class="card"><h2 class="ws-kop">${eind ? "Per persoon" : "Wie moet wat"}</h2>
        ${mee.length ? `<div class="ws-drink">${mee.map(n => `<div class="ws-dk${n === ik() ? " ik" : ""}"><b class="ws-dknaam">${esc(n)}</b><small>${spelersVan(n)}</small>
          <span class="ws-dkget"><i class="plus" title="Uitdelen">${st[n].uit ? "+" + bak(st[n].uit) : "–"}</i><i class="min" title="Trekken">${st[n].trek ? bak(st[n].trek) : "–"}</i></span></div>`).join("")}</div>
          <p class="ws-uitleg ws-dleg"><i class="plus">groen</i> = uitdelen · <i class="min">rood</i> = zelf trekken${s.sport === "voetbal" ? " · * = invaller overgenomen" : ""}</p>` : `<p class="ws-leeg">Nog niemand doet mee.</p>`}
      </section>`;
  }

  function spelerOpties(s) {
    const opt = [];
    ["thuis", "uit"].forEach(kant => { const team = teams(s)[kant === "thuis" ? 0 : 1];
      const ploeg = s.api && s.api.opstelling && s.api.opstelling[s.api[kant].id];
      const lijst = ploeg ? [...ploeg.basis, ...ploeg.bank] : [...((s.handSpelers || {})[kant] || [])];
      Object.values(s.keuzes || {}).forEach(k => lijstVan(k[kant]).forEach(p => { if (!lijst.some(x => String(x.id) === String(p.id))) lijst.push(p); }));
      opt.push(`<optgroup label="${esc(team)}">${lijst.map(p => `<option value="${kant}|${esc(p.id)}|${esc(p.naam)}">${esc(p.naam)}</option>`).join("")}</optgroup>`); });
    return opt.join("");
  }

  /* ---------- Kamelen-Chwazi: wie mag beginnen met kiezen? ----------
     Iedereen legt een vinger op het scherm; na 3 seconden stilte verdwijnen de bolletjes één voor één,
     tot er één blijft staan. Daarna tik je aan van wie dat bolletje is. De rest gaat met de klok mee (zelf regelen). */
  function chwazi(s) {
    const mee = Object.keys(s.keuzes || {});
    const veld = document.createElement("div"); veld.className = "pong-veld ws-chwazi-veld";
    veld.innerHTML = `<div class="pong-tekst" aria-live="polite"></div><button type="button" class="pong-sluit" aria-label="Sluiten">×</button>
      <div class="pong-balk"><button type="button" class="btn mx-big pong-alt" data-cw="modus">Om de beurt tikken</button></div>`;
    document.body.appendChild(veld); document.body.classList.add("pong-actief");
    const tekst = veld.querySelector(".pong-tekst"), knop = veld.querySelector("[data-cw=modus]");
    const vingers = new Map(); let fase = "wachten", timer = null, modus = "vingers", nr = 0; const volgorde = [];
    const zet = t => { tekst.textContent = t; };
    const stand = () => { if (fase !== "wachten" && fase !== "aftellen") return; const n = vingers.size;
      if (modus === "tikken") { zet(n === 0 ? "Tik om de beurt één keer op het scherm" : `${n} ${n === 1 ? "speler" : "spelers"} · volgende, of tik op Kies`); knop.textContent = "Kies"; knop.disabled = n < 2; return; }
      zet(n === 0 ? "Leg allemaal één vinger op het scherm" : n === 1 ? "Nog minstens één vinger…" : `${n} spelers · niet bewegen…`); };
    const bol = (x, y) => { const el = document.createElement("div"); el.className = "pong-bol";
      el.innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring" cx="60" cy="60" r="54"/></svg><span class="pong-label"></span>`;
      el.style.transform = `translate(${x - 60}px, ${y - 60}px)`; veld.appendChild(el); return el; };
    const herstart = () => { clearTimeout(timer); if (fase !== "wachten" && fase !== "aftellen") return; vingers.forEach(v => v.el.classList.remove("telt"));
      if (vingers.size >= 2) { fase = "aftellen"; void veld.offsetWidth; vingers.forEach(v => v.el.classList.add("telt")); timer = setTimeout(afvallen, 3000); } else fase = "wachten"; stand(); };
    function afvallen() {
      fase = "afvallen"; zet("En de eerste is…"); knop.hidden = true;
      const ids = [...vingers.keys()]; for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      vingers.forEach(v => v.el.classList.remove("telt"));
      const weg = ids.slice(0, -1), blijft = ids[ids.length - 1];
      weg.forEach((id, i) => setTimeout(() => { const v = vingers.get(id); if (v) { v.el.classList.add("cw-weg"); setTimeout(() => v.el.remove(), 450); } try { navigator.vibrate?.(15); } catch {} }, 500 + i * 550));
      setTimeout(() => { const v = vingers.get(blijft); fase = "klaar";
        v.el.classList.add("team"); v.el.style.setProperty("--kleur", "#f08c1c"); v.el.querySelector(".pong-label").textContent = "Jij begint!";
        zet("Van wie is dit bolletje?"); try { navigator.vibrate?.([80, 50, 80]); } catch {}
        const lijst = document.createElement("div"); lijst.className = "ws-cw-namen";
        lijst.innerHTML = mee.map(n => `<button type="button" class="ws-naam" data-cwnaam="${esc(n)}">${esc(n)}</button>`).join("");
        veld.appendChild(lijst); }, 500 + weg.length * 550 + 300);
    }
    function sluit() { clearTimeout(timer); veld.remove(); document.body.classList.remove("pong-actief"); }
    veld.addEventListener("pointerdown", e => {
      if (e.target.closest(".pong-sluit, .pong-balk, .ws-cw-namen")) return;
      e.preventDefault(); if (fase !== "wachten" && fase !== "aftellen") return;
      if (modus === "tikken") {
        for (const [id, v] of vingers) if (Math.hypot(v.x - e.clientX, v.y - e.clientY) < 50) { v.el.remove(); vingers.delete(id); return stand(); }
        if (vingers.size >= 12) return;
        const el = bol(e.clientX, e.clientY); el.classList.add("vast"); el.querySelector(".pong-label").textContent = String(vingers.size + 1);
        vingers.set("t" + (++nr), { x: e.clientX, y: e.clientY, el }); try { navigator.vibrate?.(20); } catch {} return stand();
      }
      if (vingers.size >= 12) return;
      veld.setPointerCapture?.(e.pointerId); vingers.set(e.pointerId, { x: e.clientX, y: e.clientY, el: bol(e.clientX, e.clientY) }); herstart();
    });
    veld.addEventListener("pointermove", e => { if (modus === "tikken") return; const v = vingers.get(e.pointerId); if (!v) return; v.x = e.clientX; v.y = e.clientY; v.el.style.transform = `translate(${v.x - 60}px, ${v.y - 60}px)`; });
    const los = e => { if (modus === "tikken" || fase === "afvallen" || fase === "klaar") return; const v = vingers.get(e.pointerId); if (!v) return; v.el.remove(); vingers.delete(e.pointerId); herstart(); };
    veld.addEventListener("pointerup", los); veld.addEventListener("pointercancel", los); veld.addEventListener("contextmenu", e => e.preventDefault());
    veld.addEventListener("click", async e => {
      if (e.target.closest(".pong-sluit")) return sluit();
      if (e.target.closest("[data-cw=modus]")) {
        if (modus === "vingers") { modus = "tikken"; vingers.forEach(v => v.el.remove()); vingers.clear(); fase = "wachten"; return stand(); }
        if (vingers.size >= 2) { clearTimeout(timer); return afvallen(); }
      }
      const n = e.target.closest("[data-cwnaam]"); if (!n) return;
      const wie = n.dataset.cwnaam;
      if (!volgorde.length) volgorde.push(wie); else if (!volgorde.includes(wie)) volgorde.push(wie);
      const over = mee.filter(x => !volgorde.includes(x));
      if (over.length > 1) {
        zet(`Wie zit er links van ${volgorde[volgorde.length - 1]}? (met de klok mee)`);
        veld.querySelector(".ws-cw-namen").innerHTML = `<p class="ws-cw-volg">${volgorde.map((x, i) => `${i + 1}. ${esc(x)}`).join(" → ")}</p>` + over.map(x => `<button type="button" class="ws-naam" data-cwnaam="${esc(x)}">${esc(x)}</button>`).join("");
        return;
      }
      volgorde.push(...over); sluit();
      const heeft = mee.some(x => lijstVan(keuzeVan(s, x).thuis).length || lijstVan(keuzeVan(s, x).uit).length);
      if (heeft && !(window.kamelenVraag ? await window.kamelenVraag("Om de beurt kiezen begint opnieuw: alle keuzes van dit spel worden gewist. Doorgaan?", { ja: "Doorgaan" }) : confirm("Om de beurt kiezen begint opnieuw: alle keuzes worden gewist. Doorgaan?"))) return;
      await post({ type: "ws-volgorde", id: s.id, volgorde }, sp => { sp.volgorde = [...volgorde]; sp.volgordeStart = 0; sp.begint = volgorde[0]; Object.values(sp.keuzes).forEach(k => { k.thuis = []; k.uit = []; }); });
      toast(`${volgorde[0]} begint · daarna met de klok mee`); teken();
    });
    stand();
  }

  /* ---------- Nieuw spel maken ---------- */
  async function maakVoetbal() {
    const m = document.getElementById("ws-maak");
    m.innerHTML = `<section class="card ws-maakkaart">${instStart("voetbal")}<div class="ws-maakin"><h2 class="ws-kop">Welke wedstrijd?</h2><p class="ws-uitleg">Wedstrijden van vandaag laden…</p></div></section>`;
    let r; try { r = await post({ type: "ws-zoek" }); } catch { r = { ok: false }; }
    const hand = `<form class="ws-handform" id="ws-handform"><p class="ws-uitleg">${r && r.fout === "geen-sleutel" ? "De automatische koppeling staat nog niet aan. Vul de teams zelf in; spelers voeg je daarna toe." : "Staat hij er niet tussen? Vul de teams zelf in."}</p>
      <label>Thuis<input name="thuis" required maxlength="40" placeholder="Bijv. Ajax"></label><label>Uit<input name="uit" required maxlength="40" placeholder="Bijv. PSV"></label><button class="btn" type="submit">Start</button></form>`;
    if (!r || !r.ok) { m.querySelector(".ws-maakin").innerHTML = `<h2 class="ws-kop">Welke wedstrijd?</h2>${hand}`; return; }
    const lijst = r.wedstrijden.filter(w => !["FT", "AET", "PEN", "CANC", "PST", "ABD"].includes(w.status)).sort((a, b) => new Date(a.start) - new Date(b.start));
    const BEKEND = /Eredivisie|Premier League|La Liga|Serie A|Bundesliga|Ligue 1|Champions League|Europa League|Conference League|KNVB|Keuken|Eerste Divisie|World Cup|Euro|Nations League|FA Cup|DFB|Copa del Rey|Coppa/i;
    const rij = w => `<button type="button" class="ws-wed" data-fixture="${w.id}" data-thuis="${esc(w.thuis)}" data-uit="${esc(w.uit)}" data-comp="${esc(w.competitie)}" data-startt="${esc(w.start)}" data-zoek="${esc((w.thuis + " " + w.uit + " " + w.competitie + " " + w.land).toLowerCase())}">
      <span class="ws-wt">${esc(tijd(w.start))}</span><span><b>${esc(w.thuis)} – ${esc(w.uit)}</b><small>${esc(w.competitie)}${w.land ? ` · ${esc(w.land)}` : ""}</small></span></button>`;
    const fav = w => favVoetbal(w), favs = lijst.filter(fav);
    const top = lijst.filter(w => !fav(w) && BEKEND.test(w.competitie)), rest = lijst.filter(w => !fav(w) && !BEKEND.test(w.competitie));
    m.querySelector(".ws-maakin").innerHTML = `<h2 class="ws-kop">Welke wedstrijd?</h2>
      <input type="search" class="ws-zoek" id="ws-zoek" placeholder="Zoek op team of competitie" aria-label="Zoek een wedstrijd" autocomplete="off">
      <div class="ws-weds" id="ws-weds">${favs.length ? `<p class="ws-wkop">⭐ Favorieten</p>${favs.map(rij).join("")}${top.length ? `<p class="ws-wkop">Populair</p>` : ""}` : ""}${top.map(rij).join("")}${rest.length ? `<details class="ws-meer"><summary>Andere competities (${rest.length})</summary>${rest.map(rij).join("")}</details>` : ""}${!lijst.length ? `<p class="ws-leeg">Vandaag geen wedstrijden meer gevonden.</p>` : ""}</div>${hand}`;
  }
  async function maakDarts() {
    const m = document.getElementById("ws-maak");
    const hand = `<form class="ws-handform" id="ws-dartform"><p class="ws-uitleg">${S.darts && S.darts.sleutel ? "Staat hij er niet tussen? Vul de darters zelf in; de legs tik je dan zelf aan." : "Vul de darters in; de legs tik je zelf aan."}</p>
      <label>Darter 1<input name="a" required maxlength="40" placeholder="Bijv. Littler"></label><label>Darter 2<input name="b" required maxlength="40" placeholder="Bijv. Van Gerwen"></label><button class="btn" type="submit">Start</button></form>`;
    if (!(S.darts && S.darts.sleutel)) { m.innerHTML = `<section class="card ws-maakkaart">${instStart("darts")}<h2 class="ws-kop">Welke darters?</h2>${hand}</section>`; return; }
    m.innerHTML = `<section class="card ws-maakkaart">${instStart("darts")}<div class="ws-maakin"><h2 class="ws-kop">Welke partij?</h2><p class="ws-uitleg">Dartswedstrijden van vandaag laden… (dit kan een halve minuut duren)</p></div></section>`;
    let r; try { r = await post({ type: "ws-dartszoek" }); } catch { r = { ok: false }; }
    const plek = m.querySelector(".ws-maakin"); if (!plek) return;
    if (!r || !r.ok) { plek.innerHTML = `<h2 class="ws-kop">Welke darters?</h2>${r && r.fout && r.fout !== "geen-sleutel" ? `<p class="ws-uitleg">Live darts lukte niet: ${esc(r.fout)}</p>` : ""}${hand}`; return; }
    const volg = { live: 0, scheduled: 1 };
    const lijst = r.wedstrijden.filter(w => w.status === "live" || w.status === "scheduled").sort((x, y) => (favDarts(y) - favDarts(x)) || (volg[x.status] - volg[y.status]) || new Date(x.start) - new Date(y.start));
    const rij = w => `<button type="button" class="ws-wed" data-flash="${esc(w.id)}" data-a="${esc(w.a)}" data-b="${esc(w.b)}" data-comp="${esc(w.comp)}" data-startt="${esc(w.start)}" data-zoek="${esc((w.a + " " + w.b + " " + w.comp).toLowerCase())}">
      <span class="ws-wt">${w.status === "live" ? '<b class="ws-livetag">LIVE</b>' : esc(tijd(w.start))}</span><span><b>${favDarts(w) ? "⭐ " : ""}${esc(w.a)} – ${esc(w.b)}</b><small>${esc(w.comp)}${w.status === "live" ? ` · ${w.format === "sets" ? `${w.hs ?? 0}–${w.as ?? 0} in sets` : `${w.hl ?? 0}–${w.al ?? 0} in legs`}` : ""}</small></span></button>`;
    plek.innerHTML = `<h2 class="ws-kop">Welke partij?</h2>
      <input type="search" class="ws-zoek" id="ws-zoek" placeholder="Zoek op darter of toernooi" aria-label="Zoek een dartspartij" autocomplete="off">
      <div class="ws-weds">${lijst.map(rij).join("") || `<p class="ws-leeg">Vandaag geen dartspartijen meer gevonden.</p>`}</div>
      <label class="ws-perset">Legs om een set te winnen (alleen bij sets, WK: 3)<select id="ws-perset"><option>2</option><option selected>3</option><option>4</option></select></label>${hand}`;
  }
  function instStart(sport) {
    return `<div class="ws-inst ws-inststart">
      <label>Spelen op<select id="ws-modus"><option value="online">Ieder op eigen telefoon</option><option value="een">Eén telefoon</option></select></label>
      ${sport === "voetbal" ? `<label>Spelers per team<select id="ws-per"><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>` : ""}</div>`;
  }
  /* ---------- Favorieten: Nederlandse clubs, Oranje, Nederlandse darters, en wat jullie eerder kozen ---------- */
  const FAV = "kamelen-ws-fav";
  const eerder = () => { try { return JSON.parse(localStorage.getItem(FAV) || "[]"); } catch { return []; } };
  const onthoud = namen => { try { const l = eerder(); namen.filter(Boolean).forEach(n => { const i = l.indexOf(n); if (i >= 0) l.splice(i, 1); l.unshift(n); }); localStorage.setItem(FAV, JSON.stringify(l.slice(0, 30))); } catch {} };
  const NL_CLUBS = /\b(Ajax|PSV|Feyenoord|AZ|Twente|Utrecht|Heerenveen|Vitesse|Groningen|Sparta Rotterdam|NEC|Go Ahead Eagles|Heracles|PEC Zwolle|Fortuna Sittard|Willem II|NAC|RKC|Excelsior|Almere City|Cambuur|Roda|De Graafschap|ADO Den Haag|Volendam|Telstar)\b/i;
  function favVoetbal(w) {
    const teams = [w.thuis, w.uit], l = eerder();
    return teams.some(t => /^Netherlands( W)?$/i.test(t) || l.includes(t)) || (w.land === "Netherlands") || teams.some(t => NL_CLUBS.test(t || ""));
  }
  const NL_DARTERS = /(van Gerwen|van Veen|Noppert|van Duijvenbode|Wattimena|Doets|Nijman|Zonneveld|van Barneveld|van der Voort|van der Velde|Jansen D|Kleermaker|Kist|Klaasen|Kuivenhoven|Landman|van der Wal|Dekker C|Pruim|van Leuven|Plaisier|de Zwaan|Hendriks|Vos|Mansell|Geeraets|Meulenkamp|de Vos|van Dongen|Bakker|Langendorf)/i;
  const favDarts = w => (NL_DARTERS.test(w.a || "") || NL_DARTERS.test(w.b || "") || eerder().some(n => n === w.a || n === w.b)) ? 1 : 0;
  async function start(body) {
    onthoud(body.sport === "darts" ? [body.a, body.b] : [body.thuis, body.uit]);
    if (bezig) return; bezig = true;
    body.modus = (document.getElementById("ws-modus") || {}).value || "online";
    body.perTeam = Number((document.getElementById("ws-per") || {}).value || 1);
    try { const r = await post({ type: "ws-start", ...body }); if (r && r.ok) { open = r.spel.id; sessionStorage.setItem("ws-open", open); if (r.bestond) toast("Dit spel liep al: je doet mee"); } else toast("Starten lukte niet. Probeer het zo nog eens."); }
    catch { toast("Geen verbinding. Probeer het zo nog eens."); }
    bezig = false; teken(); scrollTo({ top: 0 });
  }

  /* ---------- Klikken ---------- */
  box.addEventListener("click", async e => {
    const xw = e.target.closest("[data-deelweg]");
    const t = xw || e.target.closest("button"); if (!t) return;
    if (t.dataset.open) { open = t.dataset.open; sessionStorage.setItem("ws-open", open); teken(); scrollTo({ top: 0 }); return; }
    if (t.hasAttribute("data-terug")) { open = null; sessionStorage.removeItem("ws-open"); teken(); return; }
    if (t.dataset.start === "voetbal") { if (!magMee()) return toast("Log in met je eigen code om een spel te starten"); return maakVoetbal(); }
    if (t.dataset.start === "darts") { if (!magMee()) return toast("Log in met je eigen code om een spel te starten"); return maakDarts(); }
    if (t.dataset.flash) return start({ sport: "darts", flash: t.dataset.flash, a: t.dataset.a, b: t.dataset.b, competitie: t.dataset.comp, start: t.dataset.startt, perSet: Number((document.getElementById("ws-perset") || {}).value || 3) });
    if (t.dataset.fixture) return start({ sport: "voetbal", fixture: t.dataset.fixture, thuis: t.dataset.thuis, uit: t.dataset.uit, competitie: t.dataset.comp, start: t.dataset.startt });
    const s = S.spellen.find(x => x.id === open); if (!s || bezig) return;
    if (t.dataset.voor) { voorPer[s.id] = t.dataset.voor; teken(); return; }
    const doe = async body => { bezig = true; t.disabled = true; try { const r = await post({ id: s.id, ...body }); if (r && !r.ok && !r.fout) toast("Dat lukte niet. Probeer het nog eens."); } catch { toast("Geen verbinding."); } bezig = false; teken(); };
    if (t.hasAttribute("data-chwazi")) return chwazi(s);
    if (t.hasAttribute("data-beurtstop")) return doe({ type: "ws-volgorde", volgorde: null });
    if (t.dataset.dash != null) { zetDash(s, t.dataset.dash === "1"); teken(); scrollTo({ top: 0, behavior: "smooth" }); return; }
    if (t.hasAttribute("data-paneel")) { paneel[s.id] = !(paneel[s.id] ?? (s.modus === "een" && !Object.keys(s.keuzes || {}).length)); teken(); return; }
    const wie = voor(s);
    if (t.dataset.kies) { if (!wie) return toast("Voeg eerst deelnemers toe");
      const al = lijstVan(keuzeVan(s, wie)[t.dataset.kies]).some(p => String(p.id) === t.dataset.id); if (al && gestart(s)) return toast("De wedstrijd is begonnen: die keuze ligt vast");
      const kant = t.dataset.kies, id = t.dataset.id; const bb = beurt(s);
      if (bb && bb.wie !== wie) return toast(`${bb.wie} is aan de beurt`);
      if (bb && lijstVan(keuzeVan(s, wie)[kant]).some(p => String(p.id) === id)) return toast("Bij om de beurt kiezen blijft een gekozen speler staan");
      return post({ type: "ws-kies", id: s.id, voor: wie, kant, speler: id, naam: t.dataset.naam }, sp => {
        const k = sp.keuzes[wie] || (sp.keuzes[wie] = {}); let l = lijstVan(k[kant]); const max = sp.perTeam || 1;
        if (l.some(p => String(p.id) === id)) l = l.filter(p => String(p.id) !== id);
        else { const door = Object.keys(sp.keuzes).find(n => n !== wie && lijstVan(sp.keuzes[n][kant]).some(p => String(p.id) === id));
          if (door) { meldFout({ fout: "bezet", door }); return false; }
          if (l.length >= max) { if (max > 1) { meldFout({ fout: "vol", max }); return false; } l = []; }
          l.push({ id, naam: t.dataset.naam, sinds: new Date().toISOString() }); }
        k[kant] = l; }); }
    if (t.dataset.darter) { if (!wie) return toast("Voeg eerst deelnemers toe");
      return post({ type: "ws-kies", id: s.id, voor: wie, darter: Number(t.dataset.darter) }, sp => { const k = sp.keuzes[wie] || (sp.keuzes[wie] = {}); k.darter = Number(t.dataset.darter); k.sinds = new Date().toISOString(); }); }
    if (t.dataset.deelnemer) { const n = t.dataset.deelnemer, weg = doetMee(s, n); paneel[s.id] = true;
      if (weg) { const k = s.keuzes[n]; if (gestart(s) && k && (k.darter != null || lijstVan(k.thuis).length || lijstVan(k.uit).length)) return toast(`${n} heeft al gekozen en de wedstrijd is begonnen`); }
      if (!weg) voorPer[s.id] = n;
      if (weg && voorPer[s.id] === n) delete voorPer[s.id];
      return post({ type: "ws-deelnemer", id: s.id, naam: n, weg }, sp => { if (weg) delete sp.keuzes[n]; else sp.keuzes[n] = sp.keuzes[n] || (n === ik() ? {} : { los: true }); }); }
    if (t.dataset.leg) return doe({ type: "ws-actie", soort: telPer(s), darter: Number(t.dataset.leg) });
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
    if (f.id === "ws-eigennaam" && d.naam.trim()) { const n = window.kamelenNaamErbij ? window.kamelenNaamErbij(d.naam) : d.naam.trim(); voorPer[s.id] = n; paneel[s.id] = true;
      post({ type: "ws-deelnemer", id: s.id, naam: n }, sp => { sp.keuzes[n] = sp.keuzes[n] || (n === ik() ? {} : { los: true }); }).then(() => { const i = box.querySelector("#ws-eigennaam input"); if (i) i.focus(); }); setTimeout(() => { const i = box.querySelector("#ws-eigennaam input"); if (i) i.focus(); }, 30); return; }
    if (f.dataset.handspeler && d.naam.trim()) { bezig = true; post({ type: "ws-speler", id: s.id, kant: f.dataset.handspeler, naam: d.naam }).finally(() => { bezig = false; teken(); }); }
    if (f.id === "ws-actie") { const [kant, speler, naam] = String(d.speler || "").split("|"); if (!speler) return toast("Kies eerst een speler");
      const [, speler2, naam2] = String(d.speler2 || "").split("|");
      if (d.soort === "wissel" && (!speler2 || speler2 === speler)) return toast("Kies wie erin komt");
      bezig = true; post({ type: "ws-actie", id: s.id, soort: d.soort, kant, speler, naam, speler2, naam2, min: d.min }).finally(() => { bezig = false; teken(); }); }
  });
  box.addEventListener("change", e => {
    const el = e.target;
    if (el.name === "soort" && el.form && el.form.id === "ws-actie") { const w = el.value === "wissel"; el.form.querySelector(".ws-erin").hidden = !w; el.form.querySelector(".ws-l1").textContent = w ? "Eruit" : "Speler"; return; }
    if (el.dataset.inst) { const s = S.spellen.find(x => x.id === open); if (!s) return; bezig = true;
      post({ type: "ws-instelling", id: s.id, [el.dataset.inst]: el.dataset.inst === "perTeam" ? Number(el.value) : el.value }).then(r => { if (r && r.fout === "vast") toast("De wedstrijd is al begonnen"); }).finally(() => { bezig = false; teken(); }); }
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
  let snel = null;
  setInterval(() => { /* tijdens om de beurt kiezen elke 5 seconden kijken of jij aan de beurt bent */
    const s = open && S.spellen.find(x => x.id === open); const b = s && beurt(s);
    if (b && zichtbaar() && !bezig && !inRij) { const was = snel; snel = b.wie + b.gedaan; laad(true).then(() => { const n = beurt(S.spellen.find(x => x.id === open) || {}); if (n && n.wie === ik() && was && was !== n.wie + n.gedaan) { toast("Jij bent aan de beurt!"); try { navigator.vibrate && navigator.vibrate([100, 60, 100]); } catch {} } }); }
  }, 5000);
  function plan() { clearInterval(klok); klok = null; if (zichtbaar()) { laad(true); klok = setInterval(() => { if (zichtbaar() && !bezig && !inRij && !box.contains(document.activeElement && document.activeElement.matches("input,select") ? document.activeElement : null)) laad(true); }, 30000); } }
  addEventListener("hashchange", () => setTimeout(plan, 50));
  document.addEventListener("visibilitychange", plan);
  document.addEventListener("kamelen-namen", () => { if (document.body.dataset.page === "wspel") teken(); });
  teken(); setTimeout(plan, 100);
})();
