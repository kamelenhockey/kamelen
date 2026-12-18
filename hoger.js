/* =========================================================
   Hoger of lager: raad of het volgende getal hoger of lager is.
   Kaarten = cijfers uit de app (goals, liters, opkomst, kameel/ezel, Scorito, stand)
   plus nagezochte weetjes over Groningen, hockey, kamelen en bier.
   Eén telefoon, om de beurt; fout = 1 bak. Gaat door tot je stopt.
   Gebruikt uit index.html: esc, DATA, buildRanking, kamelenNamen, kamelenNaamErbij
   ========================================================= */
(function () {
  const box = document.getElementById("hl-game");
  if (!box) return;
  const KEY = "kamelen-hoger";

  /* ---------- Vaste weetjes (nagezocht; bron erbij) ---------- */
  const W = (t, v, e, bron, cat) => ({ t, v, e, bron, cat });
  const WEETJES = [
    /* Groningen */
    W("Hoogte van de Martinitoren", 97, "meter", "Martinikerk / DagjeWeg", "gr"),
    W("Treden in de Martinitoren", 251, "treden", "DagjeWeg", "gr"),
    W("Jaar waarin de bouw van de Martinitoren begon", 1469, "", "Wikipedia", "gr"),
    W("Inwoners van de gemeente Groningen (2025)", 244441, "inwoners", "CBS", "gr"),
    W("Studenten aan de RUG (2025-2026)", 32473, "studenten", "RUG-jaarverslag", "gr"),
    W("Oprichtingsjaar van de RUG", 1614, "", "RUG", "gr"),
    W("Bouwjaar van het Academiegebouw", 1909, "", "RUG", "gr"),
    W("Plaatsen in de Euroborg", 22550, "plaatsen", "FC Groningen", "gr"),
    W("Openingsjaar van de Euroborg", 2006, "", "Wikipedia", "gr"),
    W("Oprichtingsjaar van FC Groningen", 1971, "", "Wikipedia", "gr"),
    W("Oprichtingsjaar van Hooghoudt", 1888, "", "NOS", "gr"),
    W("Oprichtingsjaar van GCHC", 1929, "", "Huygens Databank sport", "gr"),
    W("Wedstrijdleden van GCHC (ruim)", 600, "leden", "ACLO", "gr"),
    W("Kracht van de aardbeving bij Huizinge (2012)", 3.6, "op de schaal van Richter", "KNMI", "gr"),
    W("Openingsjaar van het Groninger Museum (huidig gebouw)", 1994, "", "Groninger Museum", "gr"),
    W("Jaar waarin Groningen werd bevrijd", 1945, "", "Wikipedia", "gr"),
    /* Hockey */
    W("Lengte van een hockeyveld", 91.4, "meter", "FIH-spelregels", "ho"),
    W("Breedte van een hockeyveld", 55, "meter", "FIH-spelregels", "ho"),
    W("Breedte van een hockeydoel", 366, "cm", "FIH-spelregels", "ho"),
    W("Hoogte van een hockeydoel", 214, "cm", "FIH-spelregels", "ho"),
    W("Straal van de cirkel", 14.63, "meter", "FIH-spelregels", "ho"),
    W("Maximaal gewicht van een hockeybal", 163, "gram", "FIH-spelregels", "ho"),
    W("Maximaal gewicht van een hockeystick", 737, "gram", "FIH-spelregels", "ho"),
    W("Speelduur van een hockeywedstrijd", 60, "minuten", "FIH-spelregels", "ho"),
    W("Spelers per team in het veld", 11, "spelers", "FIH-spelregels", "ho"),
    W("Verdedigers (met keeper) achter de lijn bij een strafcorner", 5, "verdedigers", "FIH-spelregels", "ho"),
    W("Olympische titels van de Nederlandse hockeymannen", 3, "keer goud", "NOC*NSF", "ho"),
    W("Olympische titels van de Nederlandse hockeyvrouwen", 5, "keer goud", "NOC*NSF", "ho"),
    W("Jaar waarin hockey voor het eerst op de Spelen stond", 1908, "", "IOC", "ho"),
    W("Jaar van het laatste WK-goud van de hockeymannen", 1998, "", "NOS", "ho"),
    W("Leden van de KNHB (2020)", 250000, "leden", "Statista / KNHB", "ho"),
    /* Kamelen */
    W("Liters water die een dorstige dromedaris in 10 minuten drinkt", 100, "liter", "Animal Diversity Web", "ka"),
    W("Topsnelheid van een kameel (sprint)", 65, "km/u", "Wikipedia", "ka"),
    W("Snelheid die een kameel lang volhoudt", 40, "km/u", "Wikipedia", "ka"),
    W("Schofthoogte van een dromedaris", 2, "meter", "Animal Diversity Web", "ka"),
    W("Gewicht van een zware dromedaris", 600, "kg", "Animal Diversity Web", "ka"),
    W("Levensduur van een dromedaris (maximaal)", 50, "jaar", "Animal Diversity Web", "ka"),
    W("Draagtijd van een dromedaris", 13, "maanden", "Animal Diversity Web", "ka"),
    W("Wilde kamelen in Australië (schatting 2008)", 1000000, "kamelen", "CSIRO", "ka"),
    /* Bier en kroeg */
    W("Liters in een krat bier (24 × 30 cl)", 7.2, "liter", "CBS", "bi"),
    W("Flesjes in een krat", 24, "flesjes", "CBS", "bi"),
    W("Centiliter in een vaasje", 25, "cl", "Nederlandse Brouwers", "bi"),
    W("Alcoholpercentage van Heineken", 5, "%", "Heineken", "bi"),
    W("Oprichtingsjaar van Heineken", 1864, "", "Heineken", "bi"),
    W("Promillage waarboven je niet meer mag fietsen", 0.5, "promille", "Rijksoverheid", "bi"),
    W("Liters bier per volwassen Nederlander per jaar", 83, "liter", "CBS", "bi"),
    /* Willekeurig met een link */
    W("Hoogte van de Euromast", 185, "meter", "Euromast", "nl"),
    W("Lengte van de Elfstedentocht", 200, "km", "Vereniging De Friesche Elf Steden", "nl"),
    W("Keren dat de Elfstedentocht is verreden", 15, "keer", "Vereniging De Friesche Elf Steden", "nl"),
    W("Jaar van de Olympische Spelen in Amsterdam", 1928, "", "IOC", "nl"),
  ];

  /* ---------- Kaarten uit de app zelf (vullen zich elke week) ---------- */
  function appKaarten() {
    const D = (typeof DATA !== "undefined" && DATA) || {}, k = [];
    const A = (t, v, e) => { if (Number.isFinite(v) && v > 0) k.push({ t, v, e, bron: "Kamelen-app", cat: "app" }); };
    try { /* goals */
      const g = new Map();
      (D.doelpunten || []).forEach(w => (w.goals || []).forEach(x => { const p = g.get(x.wie) || { t: 0, veld: 0, sc: 0 }; p.t++; if (x.soort === "veld") p.veld++; if (x.soort === "sc") p.sc++; g.set(x.wie, p); }));
      g.forEach((p, n) => { A(`Goals van ${n} dit seizoen`, p.t, p.t === 1 ? "goal" : "goals"); if (p.sc) A(`Strafcornergoals van ${n}`, p.sc, "goals"); if (p.veld && p.veld !== p.t) A(`Veldgoals van ${n}`, p.veld, "goals"); });
      const tot = [...g.values()].reduce((s, p) => s + p.t, 0); A("Goals van de Kamelen dit seizoen", tot, "goals");
    } catch (e) {}
    try { /* liters */
      const l = typeof buildRanking === "function" ? buildRanking(D.liters || [], D.naamCorrecties || {}) : [];
      l.forEach(p => { A(`Liters van ${p.naam} dit seizoen`, p.liters, "liter"); if (p.open) A(`Openstaande liters van ${p.naam}`, p.open, "liter"); });
      A("Liters die het team samen moet drinken", l.reduce((s, p) => s + p.liters, 0), "liter");
    } catch (e) {}
    try { /* opkomst (alleen of iemand er was, nooit redenen) */
      (D.profielOpkomst || new Map()).forEach((p, n) => { A(`Trainingen waarbij ${n} er was`, p.tA, "trainingen"); A(`Wedstrijden die ${n} speelde`, p.wA, "wedstrijden"); if (p.laat) A(`Keer dat ${n} te laat kwam`, p.laat, "keer"); });
    } catch (e) {}
    try { /* kameel en ezel van de dag */
      const kz = new Map();
      (D.kzUitslagen || []).forEach(r => { (r.kamelen || []).forEach(n => { const x = kz.get(n) || { k: 0, e: 0 }; x.k++; kz.set(n, x); }); (r.ezels || []).forEach(n => { const x = kz.get(n) || { k: 0, e: 0 }; x.e++; kz.set(n, x); }); });
      kz.forEach((x, n) => { A(`Keer dat ${n} kameel van de dag werd`, x.k, "keer"); A(`Keer dat ${n} ezel van de dag werd`, x.e, "keer"); });
    } catch (e) {}
    try { /* Scorito */
      ((D.totoProfiel && D.totoProfiel.stand) || []).forEach(p => { A(`Scorito-punten van ${p.naam}`, p.punten, "punten"); if (p.exact) A(`Exact goed voorspelde uitslagen van ${p.naam}`, p.exact, "keer"); });
    } catch (e) {}
    try { /* competitie */
      (D.stand || []).forEach(t => { A(`Punten van ${t.team} in de stand`, t.punten, "punten"); });
      const ons = /gchc/i;
      (D.uitslagen || []).filter(m => ons.test(m.thuis + m.uit) && m.score).forEach(m => {
        const [a, b] = String(m.score).split("-").map(Number), wij = ons.test(m.thuis) ? a : b, tegen = ons.test(m.thuis) ? m.uit : m.thuis;
        const d = new Date(m.datum).toLocaleDateString("nl-NL", { day: "numeric", month: "short" });
        A(`Goals van de Kamelen tegen ${tegen} (${d})`, wij, "goals");
      });
    } catch (e) {}
    return k;
  }

  /* ---------- Toestand ---------- */
  let S = lees() || nieuw();
  function nieuw() { return { fase: "setup", spelers: [], beurt: 0, links: null, rechts: null, stapel: [], reeks: 0, beste: 0, bakken: {}, goed: {}, uitslag: null, gespeeld: 0 }; }
  function lees() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
  const schud = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function nieuweStapel() { return schud([...WEETJES, ...appKaarten()]); }
  /* Volgende kaart: liefst een getal van ongeveer dezelfde grootte (anders is het te makkelijk) */
  function trek(tegen) {
    if (S.stapel.length < 4) S.stapel = [...S.stapel, ...nieuweStapel()];
    const ok = c => c.t !== tegen.t && c.v !== tegen.v;
    const dichtbij = c => { const r = Math.max(c.v, tegen.v) / Math.max(1e-9, Math.min(c.v, tegen.v)); return r <= 4; };
    let i = S.stapel.findIndex(c => ok(c) && dichtbij(c) && c.cat !== tegen.cat);
    if (i < 0) i = S.stapel.findIndex(c => ok(c) && dichtbij(c));
    if (i < 0) i = S.stapel.findIndex(ok);
    if (i < 0) i = 0;
    return S.stapel.splice(i, 1)[0];
  }

  function start() {
    S.stapel = nieuweStapel(); S.links = S.stapel.shift(); S.rechts = trek(S.links);
    S.beurt = 0; S.reeks = 0; S.beste = 0; S.gespeeld = 0; S.uitslag = null;
    S.bakken = Object.fromEntries(S.spelers.map(n => [n, 0])); S.goed = Object.fromEntries(S.spelers.map(n => [n, 0]));
    S.fase = "spel"; bewaar(); teken();
  }
  function raad(hoger) {
    if (S.uitslag) return;
    const wie = S.spelers[S.beurt % S.spelers.length], a = S.links.v, b = S.rechts.v;
    const goed = b === a || (hoger ? b > a : b < a);
    S.gespeeld++;
    if (goed) { S.reeks++; S.beste = Math.max(S.beste, S.reeks); S.goed[wie] = (S.goed[wie] || 0) + 1; }
    else { S.reeks = 0; S.bakken[wie] = (S.bakken[wie] || 0) + 1; }
    S.uitslag = { goed, wie, hoger, gelijk: b === a };
    bewaar(); teken(true);
    try { navigator.vibrate && navigator.vibrate(goed ? 30 : [60, 40, 60]); } catch {}
  }
  function volgende() {
    S.links = S.rechts; S.rechts = trek(S.links); S.uitslag = null; S.beurt++;
    bewaar(); teken();
  }

  /* ---------- Weergave ---------- */
  const fmt = (v, jaar) => jaar ? String(v) : Number(v).toLocaleString("nl-NL", { maximumFractionDigits: 2 });
  const CATS = { gr: "Groningen", ho: "Hockey", ka: "Kamelen", bi: "Bier & kroeg", nl: "Nederland", app: "Uit de app" };
  const kaart = (c, open, extra = "") => `
    <div class="hl-kaart hl-${c.cat}${extra}">
      <span class="hl-cat">${CATS[c.cat] || ""}</span>
      <p class="hl-t">${esc(c.t)}</p>
      ${open ? `<p class="hl-v"><b class="num" data-tel="${c.v}"${c.e ? "" : " data-jaar"}>${fmt(c.v, !c.e)}</b>${c.e ? ` <small>${esc(c.e)}</small>` : ""}</p><p class="hl-bron">Bron: ${esc(c.bron)}</p>` : `<p class="hl-v hl-vraag">?</p>`}
    </div>`;

  function namenKiezer() {
    const groepen = window.kamelenNamen ? window.kamelenNamen() : [["Kamelen", typeof ROSTER !== "undefined" ? [...ROSTER] : []]];
    return groepen.map(([kop, namen], gi) => `
      <details class="hl-groep"${gi === 0 ? " open" : ""}><summary>${esc(kop)} <small>(${namen.length})</small></summary>
        <div class="hl-chips">${namen.map(n => `<button type="button" class="chip${S.spelers.includes(n) ? " on" : ""}" data-hl-naam="${esc(n)}" aria-pressed="${S.spelers.includes(n)}">${esc(n)}</button>`).join("")}</div>
      </details>`).join("");
  }

  function teken(net) {
    if (S.fase === "setup") {
      box.innerHTML = `
        <div class="hl-setup">
          <h2 class="hl-kop">Wie spelen er mee?</h2>
          <p class="muted">Tik de namen aan in de volgorde waarin jullie zitten. De telefoon gaat rond: raad je fout, dan trek je een bak.</p>
          ${namenKiezer()}
          <form class="hl-erbij" data-hl-erbij><input type="text" maxlength="40" placeholder="Andere naam" aria-label="Andere naam toevoegen"><button class="btn ghost" type="submit">Toevoegen</button></form>
          ${S.spelers.length ? `<p class="hl-volg"><b>Volgorde:</b> ${S.spelers.map(esc).join(" → ")}</p>` : ""}
          <button class="btn hl-start" type="button" data-hl="start"${S.spelers.length ? "" : " disabled"}>${S.spelers.length ? `Start met ${S.spelers.length} ${S.spelers.length === 1 ? "speler" : "spelers"}` : "Kies eerst spelers"}</button>
          <p class="hl-pot muted">${WEETJES.length + appKaarten().length} kaarten in de pot: weetjes over Groningen, hockey, kamelen en bier, plus jullie eigen cijfers uit de app.</p>
        </div>`;
      return;
    }
    if (S.fase === "eind") {
      const rij = [...S.spelers].sort((a, b) => (S.bakken[b] || 0) - (S.bakken[a] || 0));
      box.innerHTML = `
        <div class="hl-eind">
          <h2 class="hl-kop">🏁 Afrekening</h2>
          <p class="muted">${S.gespeeld} kaarten gespeeld · langste reeks ${S.beste}</p>
          <ul class="hl-lijst">${rij.map(n => `<li><b>${esc(n)}</b><span>${S.goed[n] || 0} goed</span><em>${S.bakken[n] || 0} ${S.bakken[n] === 1 ? "bak" : "bakken"}</em></li>`).join("")}</ul>
          <div class="hl-knoppen"><button class="btn" type="button" data-hl="opnieuw">Nog een potje</button><button class="btn ghost" type="button" data-hl="setup">Andere spelers</button></div>
        </div>`;
      return;
    }
    const wie = S.spelers[S.beurt % S.spelers.length], u = S.uitslag, nu = S.spelers[(S.beurt + 1) % S.spelers.length];
    box.innerHTML = `
      <div class="hl-spel">
        <div class="hl-top"><span class="hl-beurt">🎯 <b>${esc(wie)}</b> is aan de beurt</span><span class="hl-reeks" title="Goed op rij">🔥 ${S.reeks}</span></div>
        ${kaart(S.links, true)}
        <p class="hl-vs">Is het volgende getal hoger of lager?</p>
        ${kaart(S.rechts, !!u, u ? (u.goed ? " goed" : " fout") : "")}
        ${u ? `
          <div class="hl-uitslag ${u.goed ? "goed" : "fout"}" role="status">
            ${u.goed ? `<b>${u.gelijk ? "Precies gelijk, telt als goed!" : "Goed!"}</b>` : `<b>Fout! ${esc(u.wie)} trekt een bak 🍺</b>`}
          </div>
          <button class="btn hl-door" type="button" data-hl="volgende">Doorgeven aan ${esc(nu)} ▸</button>`
        : `<div class="hl-knoppen hl-raad"><button class="btn hl-hoger" type="button" data-hl="hoger">▲ Hoger</button><button class="btn hl-lager" type="button" data-hl="lager">▼ Lager</button></div>`}
        <div class="hl-stand">${S.spelers.map(n => `<span class="${n === wie ? "nu" : ""}">${esc(n)} <b>${S.bakken[n] || 0}</b></span>`).join("")}</div>
        <button class="btn ghost hl-stop" type="button" data-hl="stop">Stoppen en afrekenen</button>
      </div>`;
    if (net && u) { /* getal op de nieuwe kaart laten optellen */
      const el = box.querySelectorAll("[data-tel]")[1];
      if (el && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const doel = Number(el.dataset.tel), t0 = performance.now(), dec = String(doel).includes(".");
        const stap = t => { const p = Math.min(1, (t - t0) / 600), w = doel * (1 - Math.pow(1 - p, 3)); const j = el.hasAttribute("data-jaar"); el.textContent = fmt(dec ? Math.round(w * 100) / 100 : Math.round(w), j); if (p < 1) requestAnimationFrame(stap); else el.textContent = fmt(doel, j); };
        requestAnimationFrame(stap);
      }
    }
  }

  box.addEventListener("click", async e => {
    const n = e.target.closest("[data-hl-naam]");
    if (n) { const naam = n.dataset.hlNaam; S.spelers = S.spelers.includes(naam) ? S.spelers.filter(x => x !== naam) : [...S.spelers, naam]; bewaar(); const open = [...box.querySelectorAll("details[open] summary")].map(s => s.textContent); teken(); box.querySelectorAll("details").forEach(d => { if (open.includes(d.querySelector("summary").textContent)) d.open = true; }); return; }
    const b = e.target.closest("[data-hl]"); if (!b) return;
    const w = b.dataset.hl;
    if (w === "start" || w === "opnieuw") start();
    else if (w === "hoger") raad(true);
    else if (w === "lager") raad(false);
    else if (w === "volgende") volgende();
    else if (w === "setup") { S.fase = "setup"; bewaar(); teken(); }
    else if (w === "stop") { if (await (window.kamelenVraag ? kamelenVraag("Stoppen en de afrekening bekijken?", { ja: "Stoppen", gevaar: false }) : true)) { S.fase = "eind"; bewaar(); teken(); } }
  });
  box.addEventListener("submit", e => {
    const f = e.target.closest("[data-hl-erbij]"); if (!f) return; e.preventDefault();
    const naam = (window.kamelenNaamErbij ? kamelenNaamErbij(f.querySelector("input").value) : f.querySelector("input").value.trim());
    if (naam && !S.spelers.includes(naam)) S.spelers.push(naam); bewaar(); teken();
  });
  document.addEventListener("kamelen-namen", () => { if (S.fase === "setup") teken(); });
  window.renderHoger = () => { if (S.fase === "setup") teken(); };
  teken();
})();
