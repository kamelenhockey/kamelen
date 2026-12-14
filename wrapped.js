/* =========================================================
   Kamelen Wrapped: jouw seizoen als verhaal in kaartjes (zoals Spotify Wrapped)
   Tik rechts = verder, links = terug, vasthouden = pauze, × of naar beneden vegen = sluiten.
   Gebruikt uit index.html: DATA, esc, playerData, buildRanking, fmtL, badgeLijst, badgeTelling, isUs
   ========================================================= */
(function () {
  const DUUR = 7000;
  const een = x => (Math.round(x * 10) / 10).toString().replace(".", ",");
  const plekTekst = n => n === 1 ? "de nummer 1" : `${n}e`;

  /* Pas beschikbaar direct na de allerlaatste wedstrijd van het seizoen (aftrap + 2 uur),
     en alleen in de seizoensafsluiting (april t/m augustus), zodat de winterstop niet telt. */
  function laatsteWedstrijd() {
    const ons = [...(DATA.uitslagen || []), ...(DATA.programma || [])].filter(m => isUs(m.thuis + m.uit));
    if (!ons.length) return null;
    return ons.map(m => toDate(m.datum, m.tijd || "12:00")).sort((a, b) => b - a)[0];
  }
  /* Proefversie: met ?wrapped=proef in het adres kun je hem nu al bekijken (alleen jij, op dat apparaat) */
  const PROEF = (() => {
    try {
      if (new URLSearchParams(location.search).get("wrapped") === "proef") sessionStorage.setItem("kamelen-wrapped-proef", "1");
      return sessionStorage.getItem("kamelen-wrapped-proef") === "1";
    } catch { return false; }
  })();
  function beschikbaar() {
    if (PROEF) return true;
    const nu = new Date(), laatst = laatsteWedstrijd();
    if (!laatst || nu.getMonth() < 3 || nu.getMonth() > 7) return false;
    const nogTeSpelen = (DATA.programma || []).some(m => isUs(m.thuis + m.uit) && toDate(m.datum, m.tijd || "12:00") > nu);
    return !nogTeSpelen && nu - laatst > 2 * 3600e3;
  }
  function updateZichtbaarheid() {
    const ok = beschikbaar();
    document.querySelectorAll("[data-wrapped]").forEach(a => { a.style.display = ok ? "" : "none"; });
    const wrap = document.querySelector("#home-banners .wrap");
    let b = document.getElementById("wrapped-banner");
    if (ok && wrap && !b) {
      b = document.createElement("div"); b.id = "wrapped-banner"; b.className = "kz-banner-wrap";
      b.innerHTML = `<a class="kz-banner" href="#" data-wrapped><span>🎁</span><span><b>${PROEF ? "Proef: Kamelen Wrapped" : "Je Kamelen Wrapped staat klaar!"}</b><br><small>${PROEF ? "Alleen voor jou zichtbaar, met de cijfers van nu." : "Het seizoen zit erop. Bekijk jouw seizoen in kaartjes."}</small></span><span class="kz-go">Bekijken</span></a>`;
      wrap.prepend(b);
    } else if (!ok && b) b.remove();
  }
  window.wrappedBeschikbaar = beschikbaar;
  window.updateWrapped = updateZichtbaarheid;
  updateZichtbaarheid();

  function seizoen() { const nu = new Date(), j = nu.getMonth() >= 7 ? nu.getFullYear() : nu.getFullYear() - 1; return `${j}/${String(j + 1).slice(2)}`; }

  /* Rang van naam in een lijst [{naam, waarde}] (hoog is beter tenzij laagBeter) */
  function rang(lijst, naam) {
    const s = [...lijst].sort((a, b) => b.w - a.w);
    const mij = s.find(x => x.naam === naam); if (!mij) return 0;
    return s.filter(x => x.w > mij.w).length + 1;
  }

  function kaarten(naam) {
    const k = [];
    const spelers = playerData().filter(p => !p.invaller);
    const ik = playerData().find(p => p.naam === naam);
    if (!ik) return null;
    const n = spelers.length;

    k.push({ kleur: "k-blauw", html: `<div class="wr-klein">Kamelen Wrapped ${seizoen()}${PROEF ? " · proefversie" : ""}</div>
      <h2 class="wr-groot">${esc(naam)},<br>dit was jouw seizoen</h2>
      <p class="wr-tekst">Het seizoen zit erop. Tik rechts voor verder, links voor terug. Hou vast om te pauzeren.</p><div class="wr-kameel" aria-hidden="true">🐪</div>` });

    /* ---------- Het team ---------- */
    const onze = (DATA.uitslagen || []).filter(m => isUs(m.thuis + m.uit) && /^\d+-\d+$/.test(String(m.score || "")));
    const ONS = onze.length ? (isUs(onze[0].thuis) ? onze[0].thuis : onze[0].uit) : "";
    const vt = m => { const [a, b] = String(m.score).split("-").map(Number); return isUs(m.thuis) ? [a, b] : [b, a]; };
    const tgn = m => isUs(m.thuis) ? m.uit : m.thuis;
    if (onze.length) {
      const w = onze.filter(m => { const [v, t] = vt(m); return v > t; }).length, g = onze.filter(m => { const [v, t] = vt(m); return v === t; }).length;
      const dv = onze.reduce((s, m) => s + vt(m)[0], 0), dt = onze.reduce((s, m) => s + vt(m)[1], 0);
      const st = (DATA.stand || []).find(x => x.team === ONS);
      k.push({ kleur: "k-groen", html: `<div class="wr-klein">Eerst: het team</div>
        <h2 class="wr-groot">${st ? `${st.positie}e plek, ${st.punten} punten` : `${w} keer gewonnen`}</h2>
        <div class="wr-rij"><div><b>${w}</b><span>gewonnen</span></div><div><b>${g}</b><span>gelijk</span></div><div><b>${onze.length - w - g}</b><span>verloren</span></div></div>
        <p class="wr-tekst">${dv} goals gemaakt, ${dt} tegen. ${dv > dt ? `Een doelsaldo van +${dv - dt}.` : "Daar valt nog wat te halen."}</p>` });
      const ruim = [...onze].sort((a, b) => (vt(b)[0] - vt(b)[1]) - (vt(a)[0] - vt(a)[1]));
      const best = ruim[0], slechtst = ruim[ruim.length - 1];
      const gekste = [...onze].sort((a, b) => (vt(b)[0] + vt(b)[1]) - (vt(a)[0] + vt(a)[1]))[0];
      k.push({ kleur: "k-blauw", html: `<div class="wr-klein">Hoogte- en dieptepunten</div>
        <div class="wr-lijst">
          <div><span>🏆 Grootste zege</span><b>${vt(best)[0]}–${vt(best)[1]} tegen ${esc(tgn(best))}</b></div>
          ${vt(slechtst)[0] < vt(slechtst)[1] ? `<div><span>🥶 Pijnlijkste avond</span><b>${vt(slechtst)[0]}–${vt(slechtst)[1]} tegen ${esc(tgn(slechtst))}</b></div>` : ""}
          <div><span>🎢 Meeste goals in één wedstrijd</span><b>${vt(gekste)[0]}–${vt(gekste)[1]} tegen ${esc(tgn(gekste))}</b></div>
        </div>` });
    }
    const alleSp = playerData().filter(p => !p.invaller);
    const tsTeam = [...alleSp].sort((a, b) => (b.goals || []).length - (a.goals || []).length)[0];
    const litAll = buildRanking(DATA.liters || [], {});
    const litTot = litAll.reduce((s, p) => s + p.liters, 0);
    const redenT = new Map(); litAll.forEach(p => p.feiten.forEach(f => { const r = (f.reden || "").trim(); if (r) redenT.set(r, (redenT.get(r) || 0) + 1); }));
    const topReden = [...redenT.entries()].sort((a, b) => b[1] - a[1])[0];
    const kzT = DATA.kzUitslagen || [], kTel = new Map();
    kzT.forEach(r => r.kamelen.forEach(nm => kTel.set(nm, (kTel.get(nm) || 0) + 1)));
    const topK = [...kTel.entries()].sort((a, b) => b[1] - a[1])[0];
    const fotosT = (DATA.fotos || []).length, quotesT = (window.KAMELEN_QUOTES || []).length;
    k.push({ kleur: "k-bier", html: `<div class="wr-klein">Het team in cijfers</div>
      <div class="wr-lijst">
        ${tsTeam && (tsTeam.goals || []).length ? `<div><span>⚽ Topscorer</span><b>${esc(tsTeam.naam)} (${tsTeam.goals.length})</b></div>` : ""}
        ${topK ? `<div><span>🐪 Vaakst kameel</span><b>${esc(topK[0])} (${topK[1]}×)</b></div>` : ""}
        ${litTot ? `<div><span>🍺 Liters in de boetepot</span><b>${fmtL(litTot)} L</b></div>` : ""}
        ${topReden ? `<div><span>🧾 Populairste boete</span><b>${esc(topReden[0])} (${topReden[1]}×)</b></div>` : ""}
        ${fotosT || quotesT ? `<div><span>📸 Foto's en quotes</span><b>${fotosT} ${fotosT === 1 ? "foto" : "foto's"}, ${quotesT} ${quotesT === 1 ? "quote" : "quotes"}</b></div>` : ""}
      </div>` });

    /* Opkomst */
    const o = (DATA.profielOpkomst || new Map()).get(naam);
    if (o && (o.wT || o.tT)) {
      const op = new Map(DATA.profielOpkomst);
      const totP = x => (x.wA + x.tA) / Math.max(1, x.wT + x.tT);
      const r = rang([...op.entries()].filter(([nm]) => spelers.some(s => s.naam === nm)).map(([nm, x]) => ({ naam: nm, w: totP(x) })), naam);
      const p = Math.round(totP(o) * 100);
      k.push({ kleur: "k-groen", html: `<div class="wr-klein">Er zijn</div>
        <div class="wr-getal" data-tel="${p}">${p}%</div><p class="wr-tekst">van alle wedstrijden en trainingen was je erbij.</p>
        <div class="wr-rij"><div><b>${o.wA}/${o.wT}</b><span>wedstrijden</span></div><div><b>${o.tA}/${o.tT}</b><span>trainingen</span></div></div>
        <p class="wr-voet">${r === 1 ? "Niemand was vaker aanwezig. Jij bent het meubilair van het veld." : r <= 3 ? `Daarmee sta je ${r}e van de ${n} Kamelen. Trouw!` : `Plek ${r} van de ${n}. ${p >= 70 ? "Prima, maar het kan altijd vaker." : "Er valt nog wat te winnen."}`}</p>` });
    }

    /* Doelpunten */
    const goals = ik.goals || [];
    const gr = rang(spelers.map(s => ({ naam: s.naam, w: (s.goals || []).length })), naam);
    if (goals.length) {
      const soort = s => goals.filter(g => g.soort === s).length;
      const tegen = new Map(); goals.forEach(g => { const m = g.match; if (!m) return; const t = isUs(m.thuis) ? m.uit : m.thuis; tegen.set(t, (tegen.get(t) || 0) + 1); });
      const fav = [...tegen.entries()].sort((a, b) => b[1] - a[1])[0];
      k.push({ kleur: "k-oranje", html: `<div class="wr-klein">Je schoot</div>
        <div class="wr-getal" data-tel="${goals.length}">${goals.length}</div><p class="wr-tekst">${goals.length === 1 ? "keer raak" : "keer raak"}. ${gr === 1 ? "Niemand scoorde meer: topscorer van de Kamelen!" : `Daarmee ben je ${plekTekst(gr)} op de topscorerslijst.`}</p>
        <div class="wr-rij"><div><b>${soort("veld")}</b><span>uit het veld</span></div><div><b>${soort("sc")}</b><span>strafcorner</span></div><div><b>${soort("sb")}</b><span>strafbal</span></div></div>
        ${fav && fav[1] > 1 ? `<p class="wr-voet">Favoriete slachtoffer: <b>${esc(fav[0])}</b> (${fav[1]} goals).</p>` : ""}` });
    } else {
      k.push({ kleur: "k-oranje", html: `<div class="wr-klein">Doelpunten</div><div class="wr-getal">0</div>
        <p class="wr-tekst">Nog geen goal dit seizoen. Maar zonder jou hadden de anderen er ook geen gemaakt.</p><p class="wr-voet">De eerste is altijd de mooiste. Hij komt eraan.</p>` });
    }

    /* Liters */
    const lit = buildRanking(DATA.liters || [], {}), mijn = lit.find(p => p.naam === naam);
    if (mijn && mijn.liters) {
      const lr = lit.findIndex(p => p.naam === naam) + 1;
      const redenen = new Map(); mijn.feiten.forEach(f => { const r = f.reden || "onbekend"; redenen.set(r, (redenen.get(r) || 0) + 1); });
      const vaak = [...redenen.entries()].sort((a, b) => b[1] - a[1])[0];
      k.push({ kleur: "k-bier", html: `<div class="wr-klein">In de boetepot</div>
        <div class="wr-getal">${fmtL(mijn.liters)}<small> L</small></div>
        <p class="wr-tekst">${lr === 1 ? "Meer dan wie dan ook. Het Liter-incassobureau kent jou bij naam." : `Daarmee sta je ${lr}e in het Liter-incassobureau.`}</p>
        ${vaak ? `<p class="wr-voet">Meest voorkomende reden: <b>${esc(vaak[0])}</b>${vaak[1] > 1 ? ` (${vaak[1]}×)` : ""}.</p>` : ""}
        <p class="wr-voet">${mijn.open ? `Nog <b>${fmtL(mijn.open)} L</b> open. Proost alvast.` : "Alles netjes weggewerkt. Respect."}</p>` });
    } else {
      k.push({ kleur: "k-bier", html: `<div class="wr-klein">In de boetepot</div><div class="wr-getal">0<small> L</small></div>
        <p class="wr-tekst">Geen enkele liter! Een voorbeeld voor het hele team (of je hebt geluk gehad).</p>` });
    }

    /* Kameel & ezel */
    const kz = DATA.kzUitslagen || [];
    if (kz.length) {
      const kt = kz.filter(r => r.kamelen.includes(naam)).length, et = kz.filter(r => r.ezels.includes(naam)).length;
      const ks = kz.reduce((s, r) => s + ((r.k && r.k.get(naam)) || 0), 0), es = kz.reduce((s, r) => s + ((r.e && r.e.get(naam)) || 0), 0);
      k.push({ kleur: "k-zand", html: `<div class="wr-klein">Kameel of ezel?</div>
        <div class="wr-rij groot"><div><b>🐪 ${kt}</b><span>keer kameel van de dag</span></div><div><b>🫏 ${et}</b><span>keer ezel van de dag</span></div></div>
        <p class="wr-tekst">Je kreeg in totaal <b>${ks}</b> ${ks === 1 ? "kameelstem" : "kameelstemmen"} en <b>${es}</b> ${es === 1 ? "ezelstem" : "ezelstemmen"}.</p>
        <p class="wr-voet">${ks > es ? "Je team ziet je vaker als held dan als ezel." : es > ks ? "Het team was soms streng voor je. Volgend seizoen revanche." : "Perfect in balans."}</p>` });
    }

    /* Scorito */
    const tp = DATA.totoProfiel;
    const ts = tp && tp.stand.findIndex(x => x.naam === naam) + 1;
    if (ts) {
      const x = tp.stand[ts - 1];
      k.push({ kleur: "k-paars", html: `<div class="wr-klein">Kamelen-Scorito</div>
        <div class="wr-getal">${ts}<small>e</small></div><p class="wr-tekst">van de ${tp.stand.length} voorspellers, met <b>${x.punten}</b> punten.</p>
        <p class="wr-voet">${x.exact ? `${x.exact}× had je de uitslag precies goed.` : "De exacte uitslag zat er nog niet bij."} ${tp.stand.length > 1 && ts === tp.stand.length ? "Onderaan betekent trakteren…" : ""}</p>` });
    }

    /* Badges */
    try {
      const l = badgeLijst(ik), t = badgeTelling(l), verdiend = l.filter(b => b.ok);
      if (verdiend.length) {
        const telling = new Map();
        spelers.forEach(s => badgeLijst(s).filter(b => b.ok).forEach(b => telling.set(b.naam, (telling.get(b.naam) || 0) + 1)));
        const zeld = [...verdiend].sort((a, b) => (telling.get(a.naam) || 0) - (telling.get(b.naam) || 0))[0];
        k.push({ kleur: "k-goud", html: `<div class="wr-klein">Badges verdiend</div>
          <div class="wr-getal" data-tel="${t.aantal}">${t.aantal}</div>
          <div class="wr-rij"><div><b>🥇 ${t.goud}</b><span>goud</span></div><div><b>🥈 ${t.zilver}</b><span>zilver</span></div><div><b>🥉 ${t.brons}</b><span>brons</span></div></div>
          ${zeld ? `<p class="wr-voet">Je zeldzaamste: <b>${zeld.ic} ${esc(zeld.naam)}</b>${(telling.get(zeld.naam) || 0) === 1 ? ", die heeft verder niemand!" : `, maar ${telling.get(zeld.naam) - 1 === 1 ? "één ander heeft hem" : `${telling.get(zeld.naam) - 1} anderen hebben hem`} ook.`}</p>` : ""}` });
      }
    } catch {}

    /* ---------- Nog meer over jou ---------- */
    /* Geluksbrenger: winstpercentage met en zonder jou */
    const wa = DATA.wedAanwezig || [];
    if (wa.length && onze.length) {
      const met = [], zonder = [];
      onze.forEach(m => { const s = wa.find(x => x.datum === m.datum); if (!s) return; (s.aanwezig.has(naam) ? met : zonder).push(m); });
      const pct = l => l.length ? Math.round(l.filter(m => { const [v, t] = vt(m); return v > t; }).length / l.length * 100) : null;
      const pm = pct(met), pz = pct(zonder);
      if (met.length) {
        const ptn = l => l.reduce((s, m) => { const [v, t] = vt(m); return s + (v > t ? 3 : v === t ? 1 : 0); }, 0);
        k.push({ kleur: "k-groen", html: `<div class="wr-klein">Ben jij een geluksbrenger?</div>
          <div class="wr-getal">${pm}%</div><p class="wr-tekst">van de wedstrijden met jou erbij werd gewonnen (${ptn(met)} punten uit ${met.length} wedstrijden).</p>
          <p class="wr-voet">${pz === null ? "Je hebt geen enkele wedstrijd gemist, dus het team weet niet beter." : pm > pz ? `Zonder jou was dat maar ${pz}%. Talisman!` : pm < pz ? `Zonder jou was het ${pz}%. Toeval natuurlijk…` : `Zonder jou ook ${pz}%. Stabiel.`}</p>` });
      }
    }
    /* Trainingsreeks en trainingsmaatje */
    const tr = DATA.trAanwezig || [];
    if (tr.length) {
      let reeks = 0, max = 0; tr.forEach(x => { reeks = x.aanwezig.has(naam) ? reeks + 1 : 0; max = Math.max(max, reeks); });
      const samen = new Map();
      [...tr, ...wa].forEach(x => { if (!x.aanwezig.has(naam)) return; x.aanwezig.forEach(nm => { if (nm !== naam && alleSp.some(p => p.naam === nm)) samen.set(nm, (samen.get(nm) || 0) + 1); }); });
      const maat = [...samen.entries()].sort((a, b) => b[1] - a[1])[0];
      k.push({ kleur: "k-paars", html: `<div class="wr-klein">Langste reeks</div>
        <div class="wr-getal" data-tel="${max}">${max}</div><p class="wr-tekst">${max === 1 ? "training" : "trainingen"} op rij was je erbij.</p>
        ${maat ? `<p class="wr-voet">Je trouwste maatje: <b>${esc(maat[0])}</b>. Jullie stonden ${maat[1]} keer samen op het veld.</p>` : ""}` });
    }
    /* Foto's en quotes */
    const mijnFotos = (DATA.fotos || []).filter(f => f.door === naam).length;
    const overMij = (window.KAMELEN_QUOTES || []).filter(q => String(q.wie || "").split(/,|&| en /).map(x => x.trim()).includes(naam));
    if (mijnFotos || overMij.length) {
      const q = overMij[0];
      k.push({ kleur: "k-zand", html: `<div class="wr-klein">Vastgelegd</div>
        <div class="wr-rij groot"><div><b>📸 ${mijnFotos}</b><span>${mijnFotos === 1 ? "foto" : "foto's"} gedeeld</span></div><div><b>💬 ${overMij.length}</b><span>${overMij.length === 1 ? "quote" : "quotes"} van jou</span></div></div>
        ${q ? `<blockquote class="wr-quote">“${esc(q.tekst)}”</blockquote>` : `<p class="wr-voet">Nog geen quote van jou. Volgend seizoen iets geks roepen!</p>`}` });
    }
    /* Scorito tegen het model */
    if (ts && DATA.totoProfiel) {
      const mijnV = DATA.totoProfiel.perSpeler.get(naam) || [];
      if (mijnV.length && typeof voorspelWedstrijd === "function") {
        let modelPts = 0;
        mijnV.forEach(x => { const v = voorspelWedstrijd(x.m.thuis, x.m.uit, x.m.datum); if (!v) return; const [h, u] = v.uitslag, wv = isUs(x.m.thuis) ? h : u, wt = isUs(x.m.thuis) ? u : h; modelPts += wv === x.echt[0] && wt === x.echt[1] ? 3 : Math.sign(wv - wt) === Math.sign(x.echt[0] - x.echt[1]) ? 1 : 0; });
        const ik = mijnV.reduce((s, x) => s + x.pts, 0);
        k.push({ kleur: "k-rood", html: `<div class="wr-klein">Jij tegen het Kamelen-model</div>
          <div class="wr-rij groot"><div><b>${ik}</b><span>jouw punten</span></div><div><b>${modelPts}</b><span>🐪 model</span></div></div>
          <p class="wr-tekst">${ik > modelPts ? "Je hebt de computer verslagen. Mens wint!" : ik < modelPts ? "Het model was slimmer. Volgend seizoen revanche." : "Gelijkspel tussen mens en machine."}</p>` });
      }
    }

    /* Jouw Kamelen-type */
    const type = kamelenType({ naam, o, goals: goals.length, gr, mijn, lit, kz, ts, tp });
    k.push({ kleur: "k-blauw", html: `<div class="wr-klein">Jouw Kamelen-type</div>
      <div class="wr-type">${type.ic}</div><h2 class="wr-groot">${type.naam}</h2><p class="wr-tekst">${type.tekst}</p>` });

    /* Slot */
    k.push({ kleur: "k-oranje", slot: true, html: `<div class="wr-klein">Dat was het</div>
      <h2 class="wr-groot">Bedankt voor het seizoen, ${esc(naam)}! Op naar het volgende.</h2>
      <div class="wr-knoppen"><button type="button" class="wr-knop" data-wr="deel">Deel je seizoen</button><button type="button" class="wr-knop ghost" data-wr="opnieuw">Nog een keer</button></div>
      <p class="wr-voet" id="wr-deelstatus"></p>`, deel: deelTekst({ naam, o, goals: goals.length, mijn, kz, ts, type }) });
    return k;
  }

  function kamelenType({ o, goals, gr, mijn, lit, kz, ts, naam }) {
    const opk = o ? (o.wA + o.tA) / Math.max(1, o.wT + o.tT) : 0;
    const lr = mijn ? lit.findIndex(p => p.naam === naam) + 1 : 0;
    const kt = kz.filter(r => r.kamelen.includes(naam)).length, et = kz.filter(r => r.ezels.includes(naam)).length;
    if (goals && gr === 1) return { ic: "🎯", naam: "De Doelpuntenmachine", tekst: "Als er gescoord moet worden, kijkt iedereen naar jou." };
    if (lr === 1) return { ic: "🍺", naam: "De Vaste Klant", tekst: "Het Liter-incassobureau draait op jouw bijdragen. Zonder jou geen derde helft." };
    if (kt >= 2 && kt > et) return { ic: "🐪", naam: "De Kameel der Kamelen", tekst: "Keer op keer de beste van het veld, volgens je eigen teamgenoten." };
    if (et >= 2 && et > kt) return { ic: "🫏", naam: "De Koppige Ezel", tekst: "Je laat je niet kisten, ook niet door een paar ezel-titels." };
    if (opk >= .9) return { ic: "🧱", naam: "Het Meubilair", tekst: "Altijd aanwezig, altijd betrouwbaar. Zonder jou staat het veld leeg." };
    if (ts === 1) return { ic: "🔮", naam: "De Waarzegger", tekst: "Je weet de uitslag al voordat de bal rolt." };
    if (goals >= 2) return { ic: "⚡", naam: "Het Gevaar", tekst: "Niet altijd in beeld, maar als je er bent, gebeurt er iets." };
    if (mijn && !mijn.open && mijn.liters) return { ic: "🧾", naam: "De Nette Betaler", tekst: "Boetes krijg je, maar je werkt ze ook keurig weg." };
    return { ic: "🛡️", naam: "De Stille Kracht", tekst: "Geen grote cijfers, wel onmisbaar. Elk team heeft iemand zoals jij nodig." };
  }

  function deelTekst({ naam, o, goals, mijn, kz, ts, type }) {
    const r = [`🐪 Kamelen Wrapped ${seizoen()} – ${naam}`];
    if (o && o.wT) r.push(`📅 ${o.wA}/${o.wT} wedstrijden, ${o.tA}/${o.tT} trainingen`);
    r.push(`⚽ ${goals} ${goals === 1 ? "goal" : "goals"}`);
    r.push(`🍺 ${mijn ? fmtL(mijn.liters) : 0} L in de boetepot`);
    if (kz.length) r.push(`🐪 ${kz.filter(x => x.kamelen.includes(naam)).length}× kameel · 🫏 ${kz.filter(x => x.ezels.includes(naam)).length}× ezel`);
    if (ts) r.push(`🔮 ${ts}e in de Kamelen-Scorito`);
    r.push(`${type.ic} ${type.naam}`);
    r.push(location.origin + location.pathname);
    return r.join("\n");
  }

  /* ---------- Weergave ---------- */
  let K = [], i = 0, timer = null, start = 0, rest = DUUR, pauze = false, el = null;

  function open() {
    const naam = (window.IK || {}).naam;
    if (!naam || !beschikbaar()) return;
    K = kaarten(naam);
    if (!K) { kamelenMelding("Kamelen Wrapped is alleen voor spelers van de selectie."); return; }
    el = document.createElement("div");
    el.className = "wrapped"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Kamelen Wrapped");
    el.innerHTML = `<div class="wr-balken">${K.map(() => `<span><i></i></span>`).join("")}</div>
      <button type="button" class="wr-sluit" aria-label="Sluiten">×</button>
      <div class="wr-kaart" aria-live="polite"></div>
      <button type="button" class="wr-zone links" aria-label="Vorige"></button><button type="button" class="wr-zone rechts" aria-label="Volgende"></button>
      <div class="wr-muziek"><div id="wr-spotify"></div></div>`;
    document.body.appendChild(el); document.body.classList.add("wrapped-open");
    el.querySelector(".wr-sluit").onclick = sluit;
    el.querySelector(".wr-zone.links").onclick = () => ga(i - 1);
    el.querySelector(".wr-zone.rechts").onclick = () => ga(i + 1);
    const vast = v => () => { if (v) { pauze = true; rest -= performance.now() - start; clearTimeout(timer); } else if (pauze) { pauze = false; plan(); } };
    el.addEventListener("pointerdown", e => { if (!e.target.closest("button:not(.wr-zone), .wr-muziek")) vast(true)(); });
    el.addEventListener("pointerup", vast(false)); el.addEventListener("pointercancel", vast(false));
    let y0 = null; el.addEventListener("touchstart", e => { y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 110) sluit(); y0 = null; }, { passive: true });
    el.addEventListener("click", e => {
      const b = e.target.closest("[data-wr]"); if (!b) return;
      if (b.dataset.wr === "opnieuw") ga(0);
      if (b.dataset.wr === "deel") deel(K[i].deel);
    });
    document.addEventListener("keydown", toets);
    muziekAan();
    ga(0);
  }

  /* ---------- Soundtrack: Karma Chameleon via de officiële Spotify-speler ----------
     Speelt vanzelf als de browser dat toestaat; anders tik je op ▶ in de speler onderin.
     Zonder ingelogd Spotify-account in de browser speelt Spotify een fragment van 30 seconden. */
  const NUMMER = "spotify:track:2wSAWEYUHkt92X4SBAPqZE";
  let spotifyApi = null, speler = null;
  function muziekAan() {
    const maak = api => {
      const plek = document.getElementById("wr-spotify"); if (!plek) return;
      api.createController(plek, { uri: NUMMER, width: "100%", height: 80, theme: "dark" }, c => {
        speler = c;
        c.addListener("ready", () => { try { c.play(); } catch {} });
      });
    };
    if (spotifyApi) return maak(spotifyApi);
    window.onSpotifyIframeApiReady = api => { spotifyApi = api; maak(api); };
    if (!document.getElementById("spotify-api")) {
      const sc = document.createElement("script"); sc.id = "spotify-api"; sc.async = true;
      sc.src = "https://open.spotify.com/embed/iframe-api/v1"; document.head.appendChild(sc);
    }
  }
  function muziekUit() { try { speler?.pause(); speler?.destroy(); } catch {} speler = null; }
  function toets(e) { if (!el) return; if (e.key === "Escape") sluit(); if (e.key === "ArrowRight") ga(i + 1); if (e.key === "ArrowLeft") ga(i - 1); }
  function sluit() {
    clearTimeout(timer); document.removeEventListener("keydown", toets); muziekUit();
    if (el) el.remove(); el = null; document.body.classList.remove("wrapped-open");
  }
  function plan() {
    start = performance.now(); clearTimeout(timer);
    const balk = el.querySelectorAll(".wr-balken i")[i];
    balk.style.transition = "none"; const al = 1 - rest / DUUR; balk.style.width = `${al * 100}%`; void balk.offsetWidth;
    if (K[i].slot) { balk.style.width = "100%"; return; }
    balk.style.transition = `width ${rest}ms linear`; balk.style.width = "100%";
    timer = setTimeout(() => ga(i + 1), rest);
  }
  function ga(n) {
    if (!el) return;
    if (n < 0) n = 0;
    if (n >= K.length) return sluit();
    i = n; rest = DUUR; pauze = false;
    el.querySelectorAll(".wr-balken i").forEach((b, j) => { b.style.transition = "none"; b.style.width = j < i ? "100%" : "0%"; });
    el.className = `wrapped ${K[i].kleur}`;
    const kaart = el.querySelector(".wr-kaart");
    kaart.innerHTML = K[i].html; kaart.classList.remove("in"); void kaart.offsetWidth; kaart.classList.add("in");
    /* Getallen laten optellen */
    kaart.querySelectorAll("[data-tel]").forEach(g => {
      const doel = Number(g.dataset.tel), pct = g.textContent.includes("%"), t0 = performance.now();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || !doel) return;
      const stap = t => { const p = Math.min(1, (t - t0) / 900), v = Math.round(doel * (1 - Math.pow(1 - p, 3))); g.textContent = v + (pct ? "%" : ""); if (p < 1) requestAnimationFrame(stap); };
      requestAnimationFrame(stap);
    });
    plan();
  }
  async function deel(tekst) {
    const st = document.getElementById("wr-deelstatus");
    try {
      if (navigator.share) { await navigator.share({ title: "Kamelen Wrapped", text: tekst }); return; }
      await navigator.clipboard.writeText(tekst); if (st) st.textContent = "Gekopieerd! Plak het in de groepsapp.";
    } catch (e) { if (st && e.name !== "AbortError") st.textContent = "Delen lukte niet."; }
  }

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-wrapped]"); if (!a) return;
    e.preventDefault();
    document.getElementById("more-sheet")?.setAttribute("hidden", ""); document.body.classList.remove("sheet-open");
    open();
  });
  window.openWrapped = open;
})();
