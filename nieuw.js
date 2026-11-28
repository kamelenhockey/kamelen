/* =========================================================
   PROEFDESIGN "Clubhuis" (alleen met ?design=nieuw, uit met ?design=oud)
   Andere opbouw dan de gewone app:
   - Home is een startscherm met tegels (zoals een telefoon) in plaats van een lange pagina
   - Geen tabbalk of menubalk: elke tegel opent een onderdeel als eigen scherm met een terugknop
   - Laptop: tegels vast links, het gekozen onderdeel rechts ernaast
   Alle functies blijven hetzelfde: dit bestand verplaatst en voegt alleen schermelementen toe.
   ========================================================= */
(() => {
  if (!document.documentElement.classList.contains("nieuw")) return;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TITEL = { home: "Clubhuis", wedstrijden: "Wedstrijden", stand: "Stand", topscorers: "Topscorers", liters: "Liters", statistieken: "Statistieken",
    voorspeller: "Voorspeller", spelers: "Spelers", fotos: "Foto's", quotes: "Quotes", regels: "Kamelen-regels", toto: "Scorito", stemmen: "Kameel & ezel",
    spellen: "Spellen", rad: "Kamelen-rad", race: "Kamelen-racen", mex: "Mex", pong: "Pongen", beheer: "Beheer", ideeen: "Ideeënbus" };
  const pagina = () => document.body.dataset.page || (location.hash.slice(1) || "home");

  /* ---------- Bovenbalk: logo + groet op home, terugknop + titel elders ---------- */
  const balk = document.createElement("header");
  balk.className = "nw-balk";
  balk.innerHTML = `<a class="nw-terug" href="#home" aria-label="Terug naar het clubhuis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
    <a class="nw-logo" href="#home" aria-label="Clubhuis"><img src="logo.png" alt=""></a>
    <div class="nw-titels"><small class="nw-boven"></small><b class="nw-titel"></b></div>
    <div class="nw-acties"></div>`;
  document.body.prepend(balk);
  const acties = document.querySelector(".hero-acties");
  if (acties) balk.querySelector(".nw-acties").appendChild(acties);   // zoeken, verversen en profiel verhuizen mee (functies blijven werken)

  const groet = () => { const u = new Date().getHours(); return u < 6 ? "Goedenacht" : u < 12 ? "Goedemorgen" : u < 18 ? "Goedemiddag" : "Goedenavond"; };
  const ik = () => { try { return JSON.parse(localStorage.getItem("kamelen-login") || "{}").naam || ""; } catch { return ""; } };
  function zetTitel() {
    const p = pagina(), home = p === "home";
    balk.classList.toggle("op-home", home);
    balk.querySelector(".nw-boven").textContent = home ? "Kamelen · GCHC Heren 13" : "Kamelen";
    balk.querySelector(".nw-titel").textContent = home ? `${groet()}${ik() ? ", " + ik() : ""}` : (TITEL[p] || p);
    document.title = home ? "Kamelen" : `${TITEL[p] || p} · Kamelen`;
    document.querySelectorAll(".nw-tegel").forEach(t => t.classList.toggle("aan", t.dataset.p === p || (t.dataset.p === "wedstrijden" && p === "stand" && false)));
  }

  /* ---------- Startscherm met tegels ---------- */
  const start = document.createElement("section");
  start.className = "nw-start"; start.id = "nw-start"; start.setAttribute("aria-label", "Onderdelen");
  const banners = document.getElementById("home-banners") || document.getElementById("view-home");
  banners.after(start);
  const md = document.getElementById("wedstrijd"); if (md) start.after(md);   // volgende wedstrijd onder de tegels

  const ons = () => ((typeof DATA !== "undefined" && DATA.stand) || []).find(t => isUs(t.team));
  const tegel = (p, kleur, groot, inhoud, label) => `<a class="nw-tegel k-${kleur}${groot ? " " + groot : ""}" href="#${p}" data-p="${p}" aria-label="${esc(label || TITEL[p])}">${inhoud}</a>`;
  function render() {
    if (typeof DATA === "undefined" || !DATA.stand) return;
    const t = ons() || {}, stand = DATA.stand || [];
    const uit = (DATA.uitslagen || []).filter(m => isUs(m.thuis) || isUs(m.uit)).sort((a, b) => b.datum.localeCompare(a.datum));
    const laatste = uit[0];
    const res = m => { if (!m) return ""; const [a, b] = String(m.score).split("-").map(Number), wij = isUs(m.thuis) ? a : b, zij = isUs(m.thuis) ? b : a; return wij > zij ? "W" : wij === zij ? "G" : "V"; };
    const tegen = m => m ? (isUs(m.thuis) ? m.uit : m.thuis).replace(/ H\d+$/, "") : "";
    const vorm = uit.slice(0, 5).reverse().map(res);
    const i = stand.findIndex(x => isUs(x.team)), rond = stand.slice(Math.max(0, Math.min(i - 1, stand.length - 3)), Math.max(0, Math.min(i - 1, stand.length - 3)) + 3);
    let top = [], lit = [];
    try { top = playerData().map(p => ({ naam: p.naam, g: (p.goals || []).length })).sort((a, b) => b.g - a.g).filter(p => p.g); } catch {}
    try { lit = buildRanking(DATA.liters || [], DATA.naamCorrecties || {}); } catch {}
    const openTot = lit.reduce((s, x) => s + (x.open || 0), 0), schuld = [...lit].sort((a, b) => (b.open || 0) - (a.open || 0))[0];
    const fmtL = n => String(Math.round(n * 100) / 100).replace(".", ",");
    const w = uit.filter(m => res(m) === "W").length, g = uit.filter(m => res(m) === "G").length, v = uit.filter(m => res(m) === "V").length;

    start.innerHTML = `
      <div class="nw-raster">
        ${tegel("stand", "geel", "breed", `<span class="nw-k">Stand</span>
          <div class="nw-stand"><b class="nw-groot">${t.positie || "–"}<small>e</small></b>
          <ol class="nw-mini">${rond.map(x => `<li class="${isUs(x.team) ? "wij" : ""}"><span>${x.positie}</span><span>${esc(isUs(x.team) ? "Kamelen" : x.team)}</span><span>${x.punten}</span></li>`).join("")}</ol></div>
          <span class="nw-voet">${t.punten ?? "–"} punten · doelsaldo ${t.doelsaldo > 0 ? "+" : ""}${t.doelsaldo ?? "–"}</span>`)}
        ${tegel("wedstrijden", "blauw", "", `<span class="nw-k">Laatste uitslag</span><b class="nw-groot">${laatste ? esc(laatste.score) : "–"}</b><span class="nw-voet">${laatste ? `${res(laatste) === "W" ? "Gewonnen" : res(laatste) === "G" ? "Gelijk" : "Verloren"} tegen ${esc(tegen(laatste))}` : ""}</span>
          <span class="nw-vorm">${vorm.map(r => `<i class="r-${r}">${r}</i>`).join("")}</span>`)}
        ${tegel("topscorers", "wit", "", `<span class="nw-k">Topscorer</span><b class="nw-naam">${top[0] ? esc(top[0].naam) : "–"}</b><span class="nw-voet">${top[0] ? `${top[0].g} goals${top[1] && top[1].g === top[0].g ? ` · gedeeld met ${esc(top[1].naam)}` : ""}` : ""}</span><span class="nw-ic" aria-hidden="true">🏑</span>`)}
        ${tegel("liters", "bier", "", `<span class="nw-k">Liters open</span><b class="nw-groot">${fmtL(openTot)}<small> L</small></b><span class="nw-voet">${schuld ? `Meeste open: ${esc(schuld.naam)} (${fmtL(schuld.open)} L)` : ""}</span><span class="nw-ic" aria-hidden="true">🍺</span>`)}
        ${tegel("toto", "paars", "", `<span class="nw-k">Scorito</span><b class="nw-naam">Voorspel</b><span class="nw-voet">De volgende uitslag en de bonusvraag</span><span class="nw-ic" aria-hidden="true">🔮</span>`)}
        ${tegel("stemmen", "zand", "", `<span class="nw-k">Kameel &amp; ezel</span><b class="nw-naam">Stemmen</b><span class="nw-voet">Wie was de kameel van de dag?</span><span class="nw-ic" aria-hidden="true">🐪</span>`)}
        ${tegel("statistieken", "wit", "", `<span class="nw-k">Statistieken</span><b class="nw-groot">${w}-${g}-${v}</b><span class="nw-voet">winst · gelijk · verlies</span>`)}
        ${tegel("spellen", "rood", "breed", `<span class="nw-k">Spellen</span><b class="nw-naam">Speel een drankspel</b><span class="nw-spel"><i>🎡</i><i>🐪</i><i>🎲</i><i>🏓</i></span>`)}
        ${tegel("fotos", "nacht", "", `<span class="nw-k">Foto's</span><b class="nw-naam">Album</b><span class="nw-voet">Wedstrijden en derde helften</span><span class="nw-ic" aria-hidden="true">📸</span>`)}
        ${tegel("spelers", "wit", "", `<span class="nw-k">Team</span><b class="nw-naam">Spelers</b><span class="nw-voet">Doelpunten, liters, badges</span><span class="nw-ic" aria-hidden="true">👥</span>`)}
        ${tegel("voorspeller", "blauw", "breed", `<span class="nw-k">Voorspeller</span><b class="nw-naam">Eindstand</b><span class="nw-voet">Wie wordt kampioen?</span><span class="nw-ic" aria-hidden="true">📈</span>`)}
      </div>
`;
    meerEl.innerHTML = `<h2 class="nw-kop">Meer</h2>
      <div class="nw-lijst">
        <a href="#quotes" data-p="quotes" class="nw-tegel nw-rij">💬 <span>Quotes</span></a>
        <a href="#regels" data-p="regels" class="nw-tegel nw-rij">📜 <span>Kamelen-regels</span></a>
        <a href="#ideeen" data-p="ideeen" class="nw-tegel nw-rij">💡 <span>Ideeënbus</span></a>
        ${document.querySelector("[data-beheer-link]:not([hidden])") ? `<a href="#beheer" data-p="beheer" class="nw-tegel nw-rij">🛠️ <span>Beheer</span></a>` : `<a href="#beheer" class="nw-rij" data-beheer-login>🔑 <span>Inloggen als beheerder</span></a>`}
        <a href="#push-card" class="nw-rij" data-push-link>🔔 <span>Meldingen</span></a>
        <a href="#" class="nw-rij" data-widget-uitleg>📱 <span>Widget op je iPhone</span></a>
        <a href="#" class="nw-rij" data-archief-open>📚 <span>Vorige seizoenen</span></a>
        <a href="#" class="nw-rij" data-wrapped>🎁 <span>Kamelen Wrapped</span></a>
        <a href="#" class="nw-rij" data-uitloggen>👋 <span>Uitloggen</span></a>
      </div>`;
    plaatsMeer();
    zetTitel();
  }
  /* "Meer" staat op de telefoon onder de volgende wedstrijd, op de laptop onderaan de tegels */
  const meerEl = document.createElement("div"); meerEl.className = "nw-meer";
  const breed = matchMedia("(min-width:1000px)");
  /* Laptop: tegels buiten Home zetten zodat ze op elk scherm links blijven staan */
  function plaatsStart() { if (breed.matches) { if (start.parentElement !== document.body) document.body.appendChild(start); } else if (start.previousElementSibling !== banners) banners.after(start); const md = document.getElementById("wedstrijd"); if (md && !breed.matches) start.after(md); }
  function plaatsMeer() { plaatsStart(); if (breed.matches) { if (meerEl.parentElement !== start) start.appendChild(meerEl); } else { const md = document.getElementById("wedstrijd"); (md || start).after(meerEl); } }
  breed.addEventListener("change", plaatsMeer);
  window.nwRender = render;

  /* Opnieuw tekenen als de gegevens binnen zijn of veranderen */
  let pogingen = 0; const wacht = setInterval(() => { render(); if (++pogingen > 30 || (typeof DATA !== "undefined" && DATA.stand && start.children.length && pogingen > 4)) clearInterval(wacht); }, 500);
  new MutationObserver(() => { zetTitel(); if (pagina() === "home") render(); naarBoven(); }).observe(document.body, { attributes: true, attributeFilter: ["data-page"] });
  addEventListener("hashchange", zetTitel);
  /* Nieuw scherm: bovenaan beginnen en kort laten inschuiven */
  let vorige = pagina();
  function naarBoven() { const p = pagina(); if (p === vorige) return; const terug = p === "home"; vorige = p;
    document.body.classList.remove("nw-in", "nw-uit"); void document.body.offsetWidth; document.body.classList.add(terug ? "nw-uit" : "nw-in");
    if (innerWidth < 1000) scrollTo({ top: 0 }); }
  zetTitel();
})();
