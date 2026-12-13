/* =========================================================
   Kamelen-racen: een kamelenrace om op te wedden, met slokken als inzet.
   - Kies welke kamelen meedoen (vernoemd naar spelers) en wie er gokt.
   - Iedereen zet zoveel slokken in als hij wil op één kameel (geen maximum).
   - De race: willekeurige gebeurtenissen bepalen wie wint.
   - Gewonnen: je mag je inzet × het aantal kamelen uitdelen (de odds).
     Verloren: je drinkt je inzet zelf.
   Alles staat alleen op dit apparaat (een telefoon gaat rond).
   ========================================================= */
(function () {
  const box = document.getElementById("race"); if (!box) return;
  const LS = "kamelen-race", BAAN = 100;
  const laad = () => { try { return JSON.parse(localStorage.getItem(LS)) || null; } catch { return null; } };
  let S = laad() || {};
  S = { kamelen: [], gokkers: [], inzet: {}, fase: "setup", uitslag: null, races: 0, tel: {}, ...S };
  S.tel = S.tel || {};   // per gokker: { gedronken, uitgedeeld } deze avond
  const bewaar = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch {} };
  const groepen = () => window.kamelenNamen ? window.kamelenNamen() : [["Kamelen", typeof ROSTER !== "undefined" ? [...ROSTER] : []]];
  const r = n => Math.floor(Math.random() * n);

  const GEBEURTENISSEN = [
    [n => `${n} struikelt over een hockeybal en verliest 2 meter!`, -2],
    [n => `De coach roept en ${n} krijgt een snelheidsboost!`, 4],
    [n => `${n} stopt even voor een biertje.`, -3],
    [n => `${n} krijgt een groene kaart en staat twee minuten stil.`, -4],
    [n => `${n} heeft de wind mee!`, 3],
    [n => `${n} moet terug voor zijn bitje.`, -2],
    [n => `Strafcorner! ${n} schiet naar voren.`, 5],
    [n => `${n} wordt aangemoedigd door de derde helft.`, 2],
    [n => `${n} is een beetje brak van gisteravond.`, -2],
    [n => `${n} ruikt de bar en versnelt.`, 3],
    [n => `${n} raakt verstrikt in het doelnet.`, -3],
    [n => `${n} krijgt een stille meter opgelegd en loopt wankel.`, -4],
    [n => `${n} spot een pitcher bij de finish!`, 4],
    [n => `${n} maakt een sliding door het zand.`, 2],
    /* Boosts */
    [n => `${n} hoort dat de eerste ronde op de aanvoerder is en sprint weg!`, 5],
    [n => `${n} krijgt een slok Red Bull van de verzorger.`, 4],
    [n => `${n} denkt dat de kantine sluit en zet een tandje bij.`, 4],
    [n => `${n} wordt achterna gezeten door de scheidsrechter en rent voor zijn leven.`, 5],
    [n => `${n} krijgt een fluitje: geen kaart, gewoon doorlopen!`, 2],
    [n => `${n} ziet zijn ex op de tribune en wil indruk maken.`, 4],
    [n => `${n} heeft net een nieuwe stick gekocht en voelt zich onoverwinnelijk.`, 3],
    [n => `${n} wordt aangemoedigd door de dames 1. Turbo!`, 5],
    [n => `${n} ruikt frikandellen bij de finish.`, 3],
    [n => `Een windvlaag duwt ${n} vooruit.`, 2],
    [n => `${n} wordt per ongeluk ingeschakeld als invaller en moet opschieten.`, 3],
    [n => `${n} droomt al van de kameel van de dag.`, 3],
    [n => `${n} heeft gisteren een trainingsbeest-badge gehaald en voelt zich fit.`, 3],
    [n => `Mex! ${n} gooit 21 en rent euforisch verder.`, 4],
    /* Hinders */
    [n => `${n} moet nog een stille meter wegwerken en staat even stil.`, -5],
    [n => `${n} krijgt een gele kaart en moet vijf minuten op de bank.`, -5],
    [n => `${n} is zijn teampas kwijt en moet terug naar de kleedkamer.`, -4],
    [n => `${n} stopt om een selfie te maken voor de fotomuur.`, -3],
    [n => `${n} wordt ezel van de dag en moet eerst een liter trekken.`, -4],
    [n => `${n} krijgt een bal tegen zijn enkel en hinkt verder.`, -3],
    [n => `${n} raakt verdwaald op het Semiveld.`, -3],
    [n => `${n} blijft hangen bij de kantine voor een kroketje.`, -3],
    [n => `${n} krijgt een appje van de Kamelen-Scorito: "Nog niet voorspeld?" en kijkt op zijn telefoon.`, -2],
    [n => `${n} vergeet te stretchen en krijgt kramp in zijn bult.`, -3],
    [n => `${n} gooit "huis" bij het mexen en moet al het bier op tafel opdrinken.`, -6],
    [n => `${n} blijft staan om met de coach te discussiëren over de opstelling.`, -3],
    [n => `${n} ziet zijn eigen bult in een plas en raakt afgeleid.`, -2],
    [n => `${n} rent de verkeerde kant op. Classic.`, -4],
    [n => `${n} wordt aangesproken door het Liter-incassobureau.`, -4],
  ];

  /* Alleen in de eindsprint (laatste kwart): extra grote boosts en hinders */
  const EINDSPRINT = [
    [n => `${n} krijgt een kameel-turbo en vliegt naar de finish!`, 9],
    [n => `${n} ziet een gratis pitcher achter de finish staan. VOLLE GAS!`, 8],
    [n => `De hele tribune scandeert "${n}! ${n}!" en hij gaat los!`, 7],
    [n => `${n} glijdt op een bananenschil en ligt languit in het zand!`, -8],
    [n => `${n} valt in een kuil die de keeper heeft gegraven!`, -9],
    [n => `${n} krijgt een rode kaart en moet even terug naar af… bijna.`, -7],
    [n => `${n} bedenkt zich dat hij nog een liter open heeft en remt af.`, -6],
  ];
  /* Kies een gebeurtenis. Hoe dichter bij de finish (voortgang 0..1), hoe vaker een grote. */
  function kiesGebeurtenis(voortgang) {
    const pool = voortgang > .75 ? GEBEURTENISSEN.concat(EINDSPRINT) : GEBEURTENISSEN;
    const macht = voortgang * 3;   // 0 = alles even vaak, 3 = grote gebeurtenissen veel vaker
    const gewichten = pool.map(([, d]) => Math.pow(Math.abs(d), macht));
    let x = Math.random() * gewichten.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) { x -= gewichten[i]; if (x <= 0) return pool[i]; }
    return pool[pool.length - 1];
  }

  function render() {
    if (S.fase === "setup") return renderSetup();
    if (S.fase === "inzet" || S.fase === "uitslag") return renderInzet();   // na een race: terug naar de inzetten
    renderBaan();
  }

  /* ---------- 1. Wie doet er mee ---------- */
  function renderSetup() {
    /* Kamelen, invallers, oud-Kamelen en zelf toegevoegde namen; gekozen namen die nergens in staan blijven ook zichtbaar */
    const chips = (lijst, veld) => {
      const g = groepen(), alle = g.flatMap(([, l]) => l), los = lijst.filter(n => !alle.includes(n));
      const chip = n => `<button type="button" class="kz-chip ${lijst.includes(n) ? "on" : ""}" data-kies="${veld}" data-n="${esc(n)}">${esc(n)}</button>`;
      return (los.length ? [["Gekozen", los], ...g] : g).map(([kop, l]) => `<div class="rc-groep"><small>${esc(kop)}</small><div class="kz-grid">${l.map(chip).join("")}</div></div>`).join("")
        + `<form class="rc-naam" data-naamvoor="${veld}"><input type="text" name="naam" maxlength="40" placeholder="Naam toevoegen" autocomplete="off" aria-label="Naam toevoegen"><button type="submit" class="btn sm">＋ Toevoegen</button></form>`;
    };
    box.innerHTML = `
      <div class="rc-stap"><h3>1. Welke kamelen racen er?</h3><p class="muted">Kies 3 tot 8 kamelen. Ze zijn vernoemd naar spelers.</p>
        ${chips(S.kamelen, "kamelen")}</div>
      <div class="rc-stap"><h3>2. Wie gokt er mee?</h3><p class="muted">Je zet slokken in, zoveel als je durft.</p>
        ${chips(S.gokkers, "gokkers")}</div>
      <div class="rc-knoppen"><button type="button" class="btn" data-rc="naar-inzet" ${S.kamelen.length >= 3 && S.gokkers.length >= 1 ? "" : "disabled"}>Naar de inzetten</button>
        <span class="muted">${S.kamelen.length} kamelen, ${S.gokkers.length} gokkers</span></div>
      ${scorebord()}`;
  }

  /* ---------- 2. Inzetten ---------- */
  function renderInzet() {
    const n = S.kamelen.length;
    box.innerHTML = `
      <div class="rc-stap"><h3>Plaats je inzet</h3><p class="muted">Kies een kameel en zet zoveel slokken in als je wilt. Wint je kameel, dan mag je je inzet × ${n} uitdelen. Verliest hij, dan drink je je inzet zelf. Geef de telefoon door!</p>
      <div class="rc-inzet">${S.gokkers.map(g => {
        const z = S.inzet[g] || {}, m = z.m || 1;
        return `<div class="rc-gok"><div class="rc-gnaam">${esc(g)}</div>
          <div class="rc-keuze">${S.kamelen.map(k => `<button type="button" class="rc-k ${z.op === k ? "on" : ""}" data-op="${esc(k)}" data-g="${esc(g)}">🐪 ${esc(k)}</button>`).join("")}</div>
          <div class="rc-stake"><button type="button" class="btn sm ghost" data-st="-1" data-g="${esc(g)}" ${m <= 1 ? "disabled" : ""}>−</button><b>${m}</b> <span>${m === 1 ? "slok" : "slokken"}</span><button type="button" class="btn sm ghost" data-st="1" data-g="${esc(g)}">+</button><button type="button" class="btn sm ghost" data-st="5" data-g="${esc(g)}">+5</button>
          <span class="rc-odds">${z.op ? `wint: <b>${m * n}</b> uitdelen · verliest: <b>${m}</b> drinken` : ""}</span></div></div>`;
      }).join("")}</div></div>
      <div class="rc-knoppen"><button type="button" class="btn ghost" data-rc="terug">Terug</button>
        <button type="button" class="btn" data-rc="start" ${S.gokkers.every(g => S.inzet[g]?.op) ? "" : "disabled"}>Start de race!</button></div>`;
  }

  /* ---------- 3. De race ---------- */
  function renderBaan() {
    box.innerHTML = `
      <div class="rc-baan" id="rc-baan">
        <div class="rc-lucht" aria-hidden="true"><span class="rc-zon"></span><span class="rc-wolk w1">☁️</span><span class="rc-wolk w2">☁️</span><span class="rc-cactus c1">🌵</span><span class="rc-cactus c2">🌵</span><span class="rc-cactus c3">🌴</span></div>
        ${S.kamelen.map((k, i) => `
        <div class="rc-lane"><span class="rc-lnaam">${esc(k)}</span><div class="rc-zand"><span class="rc-start" aria-hidden="true"><i></i><i></i></span>
          <span class="rc-kameel" id="rc-k${i}"><span class="rc-kroon" aria-hidden="true">👑</span><span class="rc-plek" aria-hidden="true"></span><span class="rc-sprong"><span class="rc-lijf">🐪</span></span><span class="rc-stof" aria-hidden="true"></span></span>
          <span class="rc-finish"><i class="rc-lint"></i></span></div></div>`).join("")}
        <span class="rc-leeuw" id="rc-leeuw" aria-hidden="true"><span class="rc-leeuw-lijf"><svg viewBox="0 0 96 60" class="rc-leeuw-svg"><defs><linearGradient id="lwLijf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9973c"/><stop offset=".6" stop-color="#c47f2a"/><stop offset="1" stop-color="#a8641c"/></linearGradient><radialGradient id="lwManen" cx=".45" cy=".5" r=".6"><stop offset="0" stop-color="#6b2e0c"/><stop offset=".7" stop-color="#3f1806"/><stop offset="1" stop-color="#1e0a02"/></radialGradient></defs><path d="M20 27 Q8 24 6 12 Q5.5 8 9 6" stroke="#b8732a" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M9 6 q-5 -3 -2 -6 q2 2 4 0 q3 3 0 7 z" fill="#2a1004"/><g class="lw-achter"><path d="M26 34 L20 45 L15 52" stroke="#9c5c1a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M10 52 q4 -3 9 0 v2 h-9 z" fill="#9c5c1a" stroke="#4e2408" stroke-width="1"/></g><g class="lw-voor"><path d="M56 35 L63 44 L67 51" stroke="#9c5c1a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M63 51 q4 -3 9 0 v2 h-9 z" fill="#9c5c1a" stroke="#4e2408" stroke-width="1"/></g><path d="M16 26 Q20 16 38 17 Q52 17 60 22 L62 34 Q50 40 34 38 Q20 37 16 26 Z" fill="url(#lwLijf)" stroke="#5e2e0a" stroke-width="1.4"/><path d="M24 22 q4 -2 8 0 M34 21 q4 -2 8 0" stroke="#a8641c" stroke-width="1.2" fill="none" opacity=".7"/><g class="lw-achter2"><path d="M31 35 L29 46 L26 53" stroke="#c98a34" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M21 53 q4 -3.5 10 0 v2 h-10 z" fill="#c98a34" stroke="#4e2408" stroke-width="1"/><path d="M22 55 l-1.5 2 M25 55 l-.5 2.4 M28 55 l.8 2.2" stroke="#f4ead2" stroke-width="1.1" stroke-linecap="round"/></g><g class="lw-voor2"><path d="M51 35 L53 46 L57 53" stroke="#c98a34" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M53 53 q4 -3.5 10 0 v2 h-10 z" fill="#c98a34" stroke="#4e2408" stroke-width="1"/><path d="M60 55 l1.5 2 M63 54.6 l2 1.8 M57 55 l.6 2.3" stroke="#f4ead2" stroke-width="1.1" stroke-linecap="round"/></g><path d="M66 2 L70 8 L76 3 L77 10 L84 8 L82 15 L89 16 L84 21 L89 26 L82 28 L84 35 L77 33 L75 40 L70 35 L65 41 L62 34 L55 37 L57 30 L50 29 L55 24 L50 18 L57 17 L55 10 L62 11 Z" fill="url(#lwManen)" stroke="#120500" stroke-width="1.3" stroke-linejoin="round"/><path d="M63 22 Q63 13 72 13 Q82 13 83 21 Q84 29 74 31 Q64 31 63 22 Z" fill="#d9973c" stroke="#5e2e0a" stroke-width="1.2"/><path d="M76 19 Q84 18 88 22 L87.5 24.5 Q82 23 76 25 Z" fill="#e3ad5c" stroke="#5e2e0a" stroke-width="1"/><path d="M86 20.6 l2.6 1 -2.2 1.8 z" fill="#1a0a02"/><path d="M75.5 25 Q81 24 87.5 25 L86 31.5 Q80 34 75 29 Z" fill="#5a0d0d" stroke="#2a0404" stroke-width=".9"/><path d="M77 25.2 l1 3.6 1.2 -3.4 M83.4 25.1 l1 3.4 1 -3.3" fill="#fffbe8" stroke="#c9bfa0" stroke-width=".4"/><path d="M78.5 31.6 l1 -3 1 2.9 M83 31.2 l.9 -2.8 1 2.4" fill="#fffbe8" stroke="#c9bfa0" stroke-width=".4"/><path d="M70 15.4 L77.5 18.2" stroke="#1a0a02" stroke-width="2" stroke-linecap="round"/><path d="M71.5 18.6 Q74.5 17.2 77 19.4 Q74 20.6 71.5 18.6 Z" fill="#ffd21f" stroke="#1a0a02" stroke-width=".8"/><ellipse cx="74.6" cy="18.9" rx=".6" ry="1.2" fill="#1a0a02"/><path d="M66 14 l-1 -5 4 3 z" fill="#c47f2a" stroke="#3f1806" stroke-width=".9"/><path d="M68 25 q2 1 4 0 M67 27.5 q2 1 4 .2" stroke="#7a3c0e" stroke-width=".8" fill="none"/></svg></span></span>
        <span class="rc-jager" id="rc-jager" aria-hidden="true"><span class="rc-jager-lijf"><svg viewBox="0 0 72 64" class="rc-jager-svg"><g class="jg-been2"><path d="M26 38 L22 50 L19 58" stroke="#5f6b30" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M14 57 h10 q3 0 3 3 v1 h-14 z" fill="#8a6a3e" stroke="#4a3418" stroke-width="1.2"/></g><path d="M22 24 Q30 21 37 24 L38 40 Q30 42 23 40 Z" fill="#8f9a52" stroke="#4d5426" stroke-width="1.4"/><path d="M26 27 h5 v5 h-5 z M33 27 h4 v5 h-4z" fill="#7c8746" stroke="#4d5426" stroke-width=".8"/><rect x="22.5" y="37" width="15.5" height="3.2" fill="#4a3418"/><rect x="29" y="37" width="3" height="3.2" fill="#c9a14a"/><g class="jg-been1"><path d="M33 38 L37 49 L36 58" stroke="#6d7a3a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M33 57 h10 q3 0 3 3 v1 h-14 z" fill="#a07a48" stroke="#4a3418" stroke-width="1.2"/></g><g class="jg-geweer"><path d="M24 31 L40 28 L41 31 L28 34 Q25 35 24 33 Z" fill="#8b5a2b" stroke="#4a2e12" stroke-width="1"/><rect x="39" y="27.2" width="31" height="2.6" rx="1" fill="#2d2d2d"/><rect x="42" y="23" width="12" height="3.4" rx="1.6" fill="#1e1e1e"/><rect x="45" y="26" width="2" height="1.8" fill="#1e1e1e"/><rect x="40" y="29.5" width="12" height="2.2" rx="1" fill="#8b5a2b"/></g><path d="M27 26 Q24 31 30 32 L38 31" stroke="#8f9a52" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M35 25 Q42 27 46 29" stroke="#7c8746" stroke-width="4.6" stroke-linecap="round" fill="none"/><circle cx="38.5" cy="31" r="2.4" fill="#eab48c"/><circle cx="46.5" cy="29.6" r="2.3" fill="#eab48c"/><path d="M27 18 Q27 10 33 10 Q39 10 39 17 Q39 23 33 23 Q28 23 27 18 Z" fill="#f2c29b" stroke="#a8724a" stroke-width="1"/><path d="M33.5 19.6 Q36.5 17.8 39.4 19.2 Q41.4 20 42 18.4 Q42.2 21.6 38.8 21.2 Q36.6 20.8 34.6 21.6 Q32.6 21.6 33.5 19.6 Z" fill="#b8742a" stroke="#6e420f" stroke-width=".7"/><circle cx="36" cy="15.6" r="1.2" fill="#2b4a7a"/><path d="M34.2 13.6 l3.6 -.6" stroke="#6b4518" stroke-width="1.2" stroke-linecap="round"/><path d="M39 16.5 q1.6 .8 0 2" stroke="#a8724a" stroke-width="1" fill="none"/><ellipse cx="32.5" cy="11.2" rx="11" ry="2.6" fill="#e3d6b4" stroke="#8a7a52" stroke-width="1"/><path d="M25 11 Q25 2 32.5 2 Q40 2 40 11 Z" fill="#efe4c6" stroke="#8a7a52" stroke-width="1"/><path d="M25.3 9.4 Q32.5 7.6 39.7 9.4 L39.9 10.8 Q32.5 9.2 25.1 10.8 Z" fill="#8a6a3e"/></svg></span></span>
        <div class="rc-aftel" id="rc-aftel" aria-live="assertive"></div></div>
      <div class="rc-feed" id="rc-feed" aria-live="polite"></div>

      <div class="rc-knoppen" id="rc-afbreken"><button type="button" class="btn sm ghost" data-rc="afbreken">Race afbreken</button><button type="button" class="btn sm ghost" data-rc="muziek">${muziekAan() ? "🎵 Muziek aan" : "🔇 Muziek uit"}</button></div>
      <div id="rc-uitslag"></div>`;
  }

  /* Geluid: alleen een schot en een brul, zelf gemaakt met Web Audio */
  let AC = null;
  const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); return AC; } catch { return null; } };
  const ruis = (c, sec) => { const b = c.createBuffer(1, Math.floor(c.sampleRate * sec), c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
  function piep(lang) {
    const c = ac(); if (!c) return; const t = c.currentTime, d = lang ? .9 : .2;
    const o = c.createOscillator(), g = c.createGain(); o.type = "square"; o.frequency.value = lang ? 880 : 587;
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 2200;
    g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.16, t + .01); g.gain.setValueAtTime(.16, t + d - .05); g.gain.linearRampToValueAtTime(.001, t + d);
    o.connect(f).connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02);
  }
  function schotGeluid() {
    const c = ac(); if (!c) return; const t = c.currentTime;
    const s = ruis(c, .6), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "lowpass"; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(300, t + .5);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.001, t + .55);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
    const o = c.createOscillator(), g2 = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .2);
    g2.gain.setValueAtTime(.9, t); g2.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g2).connect(c.destination); o.start(t); o.stop(t + .3);
  }
  /* Echte leeuwenbrul: opname van Wikimedia Commons ("Lion raring-sound1TamilNadu178.ogg",
     eigen werk van த*உழவன், vrij te gebruiken met naamsvermelding). We spelen het luidste stuk af.
     Lukt het laden niet (offline), dan valt hij terug op de nagemaakte brul hieronder. */
  const BRUL_URLS = [
    "https://upload.wikimedia.org/wikipedia/commons/transcoded/7/7d/Lion_raring-sound1TamilNadu178.ogg/Lion_raring-sound1TamilNadu178.ogg.mp3",
    "https://upload.wikimedia.org/wikipedia/commons/7/7d/Lion_raring-sound1TamilNadu178.ogg"
  ];
  let brulBuffer = null, brulStart = 0, brulLaden = null;
  function laadBrul() {
    const c = ac(); if (!c || brulBuffer || brulLaden) return brulLaden;
    brulLaden = (async () => {
      for (const u of BRUL_URLS) {
        try {
          const r = await fetch(u, { mode: "cors" }); if (!r.ok) continue;
          const buf = await c.decodeAudioData(await r.arrayBuffer());
          /* zoek waar de brul echt begint: eerste stuk boven 45% van het hardste */
          const d = buf.getChannelData(0), stap = Math.floor(buf.sampleRate * .05), rms = [];
          for (let i = 0; i + stap < d.length; i += stap) { let s = 0; for (let j = i; j < i + stap; j++) s += d[j] * d[j]; rms.push(Math.sqrt(s / stap)); }
          const max = Math.max(...rms), k = rms.findIndex(v => v > max * .45);
          brulStart = Math.max(0, k * .05 - .15); brulBuffer = buf; return buf;
        } catch {}
      }
      brulLaden = null; return null;
    })();
    return brulLaden;
  }
  function brulGeluid() {
    const c = ac(); if (!c) return;
    if (!brulBuffer) return nepBrul();
    const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime, duur = Math.min(4, brulBuffer.duration - brulStart);
    s.buffer = brulBuffer; g.gain.setValueAtTime(1.4, t); g.gain.setValueAtTime(1.4, t + duur - .6); g.gain.linearRampToValueAtTime(.0001, t + duur);
    s.connect(g).connect(c.destination); s.start(t, brulStart, duur);
  }
  function nepBrul() {
    const c = ac(); if (!c) return; const t = c.currentTime + .02, d = 2.3;
    const uit = c.createGain(); uit.gain.value = .9;
    /* grofheid: vervorming */
    const vorm = c.createWaveShaper(), kromme = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; kromme[i] = Math.tanh(x * 3.2); }
    vorm.curve = kromme;
    /* toonhoogte: kort aanzwellen, dan lang wegzakken */
    const toon = (o, f) => { o.frequency.setValueAtTime(f * .7, t); o.frequency.linearRampToValueAtTime(f * 1.25, t + .35); o.frequency.linearRampToValueAtTime(f, t + .9); o.frequency.exponentialRampToValueAtTime(f * .45, t + d); };
    const bron = c.createGain(); bron.gain.value = .5;
    [[165, "sawtooth", .55], [167.5, "sawtooth", .45], [82, "sawtooth", .5], [41, "sine", .6]].forEach(([f, type, v]) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type; toon(o, f); g.gain.value = v; o.connect(g).connect(bron); o.start(t); o.stop(t + d + .05);
    });
    /* ruwe stembanden: amplitude schokt onregelmatig */
    const ruw = c.createGain(); ruw.gain.value = .55;
    const mod = ruis(c, d), modF = c.createBiquadFilter(), modG = c.createGain(); modF.type = "lowpass"; modF.frequency.value = 45; modG.gain.value = 1.6;
    mod.connect(modF).connect(modG).connect(ruw.gain); mod.start(t);
    bron.connect(ruw).connect(vorm);
    /* klankkleur van een keel: drie formanten */
    const mix = c.createGain(); mix.gain.value = 1;
    [[320, 2.5, 1], [780, 3.5, .7], [1700, 5, .35]].forEach(([f, q, v]) => { const bp = c.createBiquadFilter(), g = c.createGain(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q; g.gain.value = v; vorm.connect(bp).connect(g).connect(mix); });
    const laag = c.createBiquadFilter(); laag.type = "lowpass"; laag.frequency.value = 220; vorm.connect(laag).connect(mix);
    /* adem */
    const adem = ruis(c, d), aF = c.createBiquadFilter(), aG = c.createGain(); aF.type = "bandpass"; aF.frequency.value = 900; aF.Q.value = .7; aG.gain.value = .35;
    adem.connect(aF).connect(aG).connect(mix); adem.start(t);
    /* omhullende */
    const env = c.createGain();
    env.gain.setValueAtTime(.0001, t); env.gain.exponentialRampToValueAtTime(1, t + .22); env.gain.setValueAtTime(1, t + .7); env.gain.linearRampToValueAtTime(.6, t + 1.5); env.gain.exponentialRampToValueAtTime(.0001, t + d);
    mix.connect(env).connect(uit).connect(c.destination);
  }


  /* ---------- Saloonmuziek: honky-tonk piano (The Entertainer van Scott Joplin, 1902, publiek domein) ---------- */
  const muziekAan = () => { try { return localStorage.getItem("kamelen-race-muziek") !== "uit"; } catch { return true; } };
  const NOOT = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); const i = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (i - 9) / 12 + (Number(m[3]) - 4)); };
  /* melodie in zestienden: [noot, lengte] */
  const MELODIE = [
    ["D5",1],["D#5",1],["E5",1],["C6",2],["E5",1],["C6",2],["E5",1],["C6",6],["C6",1],["D6",1],["D#6",1],["E6",1],["C6",1],["D6",1],["E6",2],["B5",1],["D6",2],["C6",6],
    ["D5",1],["D#5",1],["E5",1],["C6",2],["E5",1],["C6",2],["E5",1],["C6",6],["A5",2],["G5",1],["F#5",1],["A5",1],["C6",1],["E6",2],["D6",1],["C6",1],["A5",1],["D6",6],
    ["D5",1],["D#5",1],["E5",1],["C6",2],["E5",1],["C6",2],["E5",1],["C6",6],["C6",1],["D6",1],["D#6",1],["E6",1],["C6",1],["D6",1],["E6",2],["B5",1],["D6",2],["C6",8],
    ["C6",1],["D6",1],["E6",1],["C6",1],["D6",1],["E6",2],["C6",1],["D6",1],["C6",1],["E6",1],["C6",1],["D6",1],["E6",2],["C6",1],["D6",1],["C6",1],["E6",1],["C6",1],["D6",1],["E6",2],["B5",1],["D6",2],["C6",4]
  ];
  /* oempa-bas per maat van 8 zestienden: [grondtoon, akkoord] */
  const C = ["C3", ["E4","G4","C5"]], G7 = ["G2", ["F4","G4","B4"]], D7 = ["D3", ["F#4","A4","C5"]], F = ["F2", ["F4","A4","C5"]];
  const BAS = [C, C, G7, C, C, D7, D7, G7, C, C, G7, C, C, F, G7, C];
  let muziekTimer = null, muziekUit = null;
  function piano(c, uit, f, t, d, v) {
    [[-7, "triangle"], [8, "square"]].forEach(([cent, type], k) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; o.detune.value = cent;
      const vol = v * (k ? .35 : 1);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(vol * .35, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(.2, d + .15));
      o.connect(g).connect(uit); o.start(t); o.stop(t + d + .2);
    });
  }
  function startMuziek() {
    stopMuziek(true);
    if (!muziekAan()) return;
    const c = ac(); if (!c) return;
    const uit = c.createGain(), filter = c.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 2600;
    uit.gain.value = .0001; uit.gain.exponentialRampToValueAtTime(.32, c.currentTime + .6);
    uit.connect(filter).connect(c.destination); muziekUit = uit;
    const Z = .105;                        // seconden per zestiende
    const melLen = MELODIE.reduce((s, [, l]) => s + l, 0);
    let t0 = c.currentTime + .1, mi = 0, mt = t0 - Z * 2, bi = 0, bt = t0;   // opmaat
    const plan = () => {
      const tot = c.currentTime + .6;
      while (mt < tot) { const [n, l] = MELODIE[mi]; piano(c, uit, NOOT(n), mt, l * Z * .9, .16); mt += l * Z; mi = (mi + 1) % MELODIE.length; }
      while (bt < tot) {
        const [g, akk] = BAS[Math.floor(bi / 4) % BAS.length], tel = bi % 4;
        if (tel % 2 === 0) piano(c, uit, NOOT(g) * (tel === 2 ? 1.5 : 1), bt, Z * 1.6, .13);
        else akk.forEach(n => piano(c, uit, NOOT(n), bt, Z * 1.4, .05));
        bt += Z * 2; bi++;
      }
    };
    plan(); muziekTimer = setInterval(plan, 150);
  }
  function stopMuziek(direct) {
    clearInterval(muziekTimer); muziekTimer = null;
    const g = muziekUit; muziekUit = null; if (!g || !AC) return;
    const t = AC.currentTime; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.exponentialRampToValueAtTime(.0001, t + (direct ? .05 : 2.5)); } catch {}
    setTimeout(() => { try { g.disconnect(); } catch {} }, direct ? 100 : 2700);
  }

  let loper = null, teller = null;
  function stopTimers() { cancelAnimationFrame(loper); clearTimeout(teller); loper = teller = null; stopMuziek(true); }

  /* De race draait op requestAnimationFrame: elke frame een klein stapje, dus vloeiend.
     Gebeurtenissen geven geen sprong maar een duw die in ~0,7 s wordt verwerkt. */
  function race() {
    stopTimers();
    S.fase = "race"; bewaar(); render();
    document.getElementById("rc-baan")?.scrollIntoView({ behavior: "smooth", block: "center" });
    const N = S.kamelen.length;
    const pos = Array(N).fill(0), duw = Array(N).fill(0);
    const basis = S.kamelen.map(() => 6.2 + Math.random() * 1.2);            // meter per seconde
    const fase = S.kamelen.map(() => [Math.random() * 6, Math.random() * 6]);   // voor golvende snelheid
    const feed = document.getElementById("rc-feed"), baan = document.getElementById("rc-baan"), aftel = document.getElementById("rc-aftel");
    const els = S.kamelen.map((_, i) => document.getElementById("rc-k" + i));
    let breedte = 0;
    const meet = () => { const z = baan.querySelector(".rc-zand"), k = els[0]; breedte = z && k ? z.clientWidth - k.offsetWidth - 6 : 300; };
    meet(); addEventListener("resize", meet);
    const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* De jager: rent achter de kamelen aan en schiet er altijd precies één neer */
    const jager = document.getElementById("rc-jager"), lanes = [...baan.querySelectorAll(".rc-zand")];
    let doelwit = r(N), jagerLaan = r(N), jagerFase = 0, aanleggenTot = 0, wisselOm = 1.5;
    const doden = new Map();   // index -> "neergeschoten" | "doodgebeten"
    const schotMoment = .62 + Math.random() * .18;   // in het laatste derde van de race
    const levend = i => !doden.has(i);
    /* De leeuw rent altijd mee, maar valt alleen soms aan: vaker naarmate er meer kamelen racen (3: 20%, 5: ~45%, 6: ~55%, 8: ~80%) */
    const leeuw = document.getElementById("rc-leeuw");
    const leeuwValtAan = Math.random() < Math.min(.82, .2 + (N - 3) * .12);
    const leeuwMoment = leeuwValtAan ? .66 + Math.random() * .2 : 2;   // 2 = nooit
    let leeuwFase = 0, leeuwLaan = r(N), leeuwWissel = 2, leeuwProoi = -1, leeuwX = 0, sprongTot = 0;
    /* De leeuw scheurt zijn prooi in stukken en blijft eten, ook als de race al voorbij is */
    const verscheur = i => {
      const el = els[i]; if (!el) return;
      el.classList.add("verscheurd");
      el.insertAdjacentHTML("beforeend", `<span class="rc-plas" aria-hidden="true"></span><span class="rc-stukken" aria-hidden="true"><span class="rc-stuk s1">🐪</span><span class="rc-stuk s2">🐪</span><span class="rc-stuk s3">🐪</span></span>`);
      leeuw.classList.remove("bijt"); leeuw.classList.add("eet");
      let vlekken = 0;
      const spat = (veel) => {
        if (!el.isConnected) return clearInterval(tik);
        for (let k = 0; k < (veel ? 7 : 2); k++) {
          const d = document.createElement("span"); d.className = "rc-spat";
          const s = 3 + Math.random() * 5; d.style.width = d.style.height = s + "px";
          el.appendChild(d);
          const hoek = Math.random() * Math.PI * 2, afst = 14 + Math.random() * 30, dx = Math.cos(hoek) * afst, dy = Math.sin(hoek) * afst * .6 - 6;
          d.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: `translate(${dx}px,${dy - 10}px) scale(1.1)`, offset: .5 }, { transform: `translate(${dx * 1.2}px,${dy + 8}px) scale(.9)`, opacity: .9 }],
            { duration: 500 + Math.random() * 300, easing: "ease-out", fill: "forwards" }).onfinish = () => {
              if (vlekken < 40) { vlekken++; d.classList.add("vlek"); } else d.remove();
            };
        }
      };
      spat(true);
      const tik = setInterval(() => spat(false), 260);
    };
    /* Kogelspoor van de jager (aan de start) naar de kameel */
    const kogel = i => {
      const b = baan.getBoundingClientRect(), j = jager.getBoundingClientRect(), k = els[i]?.getBoundingClientRect(); if (!k) return;
      const x1 = j.right - b.left - 2, y1 = j.top - b.top + j.height * .46, x2 = k.left - b.left + k.width * .5, y2 = k.top - b.top + k.height * .5;
      const l = document.createElement("span"); l.className = "rc-kogel";
      l.style.left = x1 + "px"; l.style.top = y1 + "px"; l.style.width = Math.hypot(x2 - x1, y2 - y1) + "px"; l.style.rotate = Math.atan2(y2 - y1, x2 - x1) + "rad";
      baan.appendChild(l); setTimeout(() => l.remove(), 450);
      const f = document.createElement("span"); f.className = "rc-mondvuur"; f.style.left = x1 + "px"; f.style.top = y1 + "px"; baan.appendChild(f); setTimeout(() => f.remove(), 300);
    };
    const dood = (i, hoe) => {
      doden.set(i, hoe); duw[i] = 0;
      const el = els[i]; el?.classList.remove("doelwit", "hop", "val", "leider"); el?.classList.add("dood", hoe.startsWith("verscheurd") ? "gebeten" : "geschoten");
      const fx = document.createElement("span"); fx.className = "rc-pang"; fx.textContent = hoe.startsWith("verscheurd") ? "🩸" : "💥"; el?.appendChild(fx);
      baan.querySelectorAll(".rc-lane")[i]?.classList.add("dood");
      try { navigator.vibrate?.([60, 40, 200]); } catch {}
    };
    const zetDier = (wie, hx, laan) => {
      const z = lanes[laan]; if (!z || !wie) return;
      wie.style.transform = `translate3d(${(z.offsetLeft + hx / BAAN * breedte - 6).toFixed(1)}px,${(z.offsetTop + z.offsetHeight / 2).toFixed(1)}px,0) translateY(-50%)`;
    };

    const melding = (t, soort = "") => { const p = document.createElement("p"); p.textContent = t; if (soort) p.className = soort; feed.prepend(p); while (feed.children.length > 4) feed.lastChild.remove(); };
    const ballon = (i, d) => {
      const el = els[i]; if (!el) return;
      const b = document.createElement("span"); b.className = "rc-pop " + (d > 0 ? "plus" : "min");
      b.textContent = (d > 0 ? "+" : "−") + Math.abs(d) + "m " + (d > 0 ? "⚡" : "💥"); el.appendChild(b);
      setTimeout(() => b.remove(), 1100);
      el.classList.remove("hop", "val"); void el.offsetWidth; el.classList.add(d > 0 ? "hop" : "val");
    };
    const teken = () => {
      const rang = pos.map((p, i) => [doden.has(i) ? -1 : p, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
      els.forEach((el, i) => {
        if (!el) return;
        const x = Math.min(pos[i], BAAN) / BAAN * breedte;
        el.style.transform = `translate3d(${x.toFixed(1)}px,-50%,0)`;
        const plek = rang.indexOf(i) + 1;
        el.classList.toggle("leider", plek === 1 && pos[i] > 3 && levend(i));
        const pl = el.querySelector(".rc-plek"); if (pl) pl.textContent = doden.has(i) ? "✝" : pos[i] > 3 ? plek : "";
      });
    };

    /* Aftellen */
    const tellen = ["3", "2", "1", "Start!"]; let k = 0;
    const tel = () => {
      if (rustig || k >= tellen.length) { aftel.className = "rc-aftel"; aftel.textContent = ""; return lopen(); }
      aftel.textContent = tellen[k]; aftel.className = "rc-aftel"; void aftel.offsetWidth; aftel.className = "rc-aftel toon" + (k === 3 ? " go" : "");
      if (k === 3) { baan.classList.add("open"); setTimeout(startMuziek, 600); }
      piep(k === 3);
      try { navigator.vibrate?.(k === 3 ? 120 : 30); } catch {}
      k++; teller = setTimeout(tel, k === 4 ? 250 : 1000);
    };

    const lopen = () => {
      baan.classList.add("rent");
      melding("En ze zijn vertrokken!", "groot");
      let vorige = performance.now(), tijd = 0, volgendEvent = 1.1, laatsteLeider = -1, finale = false, slowmo = false, klaar = false;
      const frame = nu => {
        let dt = Math.min(.05, (nu - vorige) / 1000); vorige = nu;
        if (rustig) dt *= 6;
        const voor = Math.max(...pos.filter((_, i) => levend(i))), voortgang = Math.min(1, voor / BAAN);
        /* Fotofinish in slow motion: koploper bijna binnen en de nummer twee zit er vlak achter */
        const sorted = pos.filter((_, i) => levend(i)).sort((a, b) => b - a);
        const spannend = voor > BAAN * .9 && sorted[0] - sorted[1] < 4;
        if (spannend !== slowmo) { slowmo = spannend; baan.classList.toggle("slowmo", slowmo); if (slowmo) melding("Fotofinish! Het is nek aan nek!", "groot"); }
        const sdt = slowmo ? dt * .35 : dt;
        tijd += sdt;
        for (let i = 0; i < N; i++) {
          if (!levend(i)) continue;
          const golf = 1 + .18 * Math.sin(tijd * 2.1 + fase[i][0]) + .1 * Math.sin(tijd * 5.3 + fase[i][1]);
          const stap = Math.sign(duw[i]) * Math.min(Math.abs(duw[i]), 9 * sdt);    // duw wordt geleidelijk verwerkt
          duw[i] -= stap;
          pos[i] = Math.max(0, pos[i] + basis[i] * golf * sdt + stap);
        }
        /* Gebeurtenissen: hoe verder, hoe vaker en hoe groter */
        if (tijd >= volgendEvent) {
          volgendEvent = tijd + (1.15 - voortgang * .6) * (.8 + Math.random() * .4);
          const alive = [...Array(N).keys()].filter(levend), i = alive[r(alive.length)];
          const [tekst, b] = kiesGebeurtenis(voortgang), d = Math.round(b * (1 + voortgang * .8));
          duw[i] += d; ballon(i, d);
          melding(tekst(S.kamelen[i]), (d > 0 ? "plus" : "min") + (Math.abs(d) >= 7 ? " mega" : ""));
        }
        /* Jager */
        if (jager && jagerFase < 3) {
          const achter = Math.min(...pos.filter((_, i) => levend(i)));
          if (jagerFase === 0) {
            if (tijd > wisselOm) { wisselOm = tijd + 1.6 + Math.random() * 1.6; jagerLaan = r(N); }
            if (voortgang >= schotMoment && leeuwFase !== 1) {
              if (!levend(doelwit)) doelwit = [...Array(N).keys()].filter(levend)[r(N - doden.size)];
              jagerFase = 1; aanleggenTot = tijd + 1; jagerLaan = doelwit;
              jager.classList.add("richt"); els[doelwit]?.classList.add("doelwit");
              melding(`De jager legt aan op ${S.kamelen[doelwit]}…`, "min");
            }
            zetDier(jager, 0, jagerLaan);
          } else if (jagerFase === 1) {
            zetDier(jager, 0, jagerLaan);
            if (tijd >= aanleggenTot) {
              jagerFase = 2; kogel(doelwit); dood(doelwit, "neergeschoten"); schotGeluid();
              jager.classList.remove("richt"); jager.classList.add("schiet");
              melding(`PANG! ${S.kamelen[doelwit]} is neergeschoten en blijft liggen.`, "min mega");
              setTimeout(() => { jager.classList.add("weg"); jagerFase = 3; }, 1300);
            }
          }
        }
        /* Leeuw */
        if (leeuw && leeuwFase < 3) {
          const achter = Math.min(...pos.filter((_, i) => levend(i)));
          if (leeuwFase === 0) {
            if (tijd > leeuwWissel) { leeuwWissel = tijd + 1 + Math.random() * 1.5; leeuwLaan = r(N); }
            leeuwX = Math.max(0, achter - 14);
            const kandidaten = [...Array(N).keys()].filter(i => levend(i) && !(jagerFase === 1 && i === doelwit));
            if (voortgang >= leeuwMoment && jagerFase !== 1 && kandidaten.length > 1) {
              leeuwFase = 1; leeuwProoi = kandidaten[r(kandidaten.length)]; leeuwLaan = leeuwProoi; sprongTot = tijd + .8;
              leeuw.classList.add("sprint");
              melding(`Er rent een leeuw achter ${S.kamelen[leeuwProoi]} aan!`, "min");
            }
            zetDier(leeuw, leeuwX, leeuwLaan);
          } else if (leeuwFase === 1) {
            const doelX = pos[leeuwProoi] - 4;
            leeuwX += (doelX - leeuwX) * Math.min(1, sdt * 6);
            zetDier(leeuw, Math.max(0, leeuwX), leeuwLaan);
            if (tijd >= sprongTot) {
              leeuwFase = 2; dood(leeuwProoi, "verscheurd door de leeuw"); brulGeluid(); zetDier(leeuw, Math.max(0, pos[leeuwProoi] - 3), leeuwLaan);
              leeuw.classList.remove("sprint"); leeuw.classList.add("bijt");
              melding(`GRAUW! De leeuw grijpt ${S.kamelen[leeuwProoi]} en scheurt hem aan stukken.`, "min mega");
              leeuwFase = 3; verscheur(leeuwProoi);
            }
          }
        }
        const leider = pos.indexOf(voor);
        if (leider !== laatsteLeider && tijd > 2.5) { if (laatsteLeider >= 0) melding(`${S.kamelen[leider]} neemt de leiding!`, "leiding"); laatsteLeider = leider; }
        if (!finale && voortgang > .8) { finale = true; baan.classList.add("finale"); melding("De laatste meters! Wie pakt het?", "groot"); }
        teken();
        if (voor >= BAAN && !klaar) {
          klaar = true; loper = null;
          removeEventListener("resize", meet);
          baan.classList.remove("rent", "finale", "slowmo"); baan.classList.add("flits");
          const volgorde = pos.map((p, i) => [doden.has(i) ? -1 : p, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => S.kamelen[i]);
          els[S.kamelen.indexOf(volgorde[0])]?.classList.add("winnaar");
          baan.querySelectorAll(".rc-lane")[S.kamelen.indexOf(volgorde[0])]?.classList.add("win");
          const gs = pos.filter((_, i) => levend(i)).sort((a, b) => b - a), marge = gs.length > 1 ? gs[0] - gs[1] : 99;
          const verschil = marge < .6 ? "met een neuslengte" : marge < 1.5 ? "met een halve bult" : marge < 4 ? `met ${marge.toFixed(1).replace(".", ",")} meter voorsprong` : "met een straatlengte voorsprong";
          melding(`FINISH! ${volgorde[0]} wint ${verschil}!`, "groot");
          document.getElementById("rc-afbreken")?.remove();
          setTimeout(() => stopMuziek(false), 2500);
          try { window.schietConfetti?.(); } catch {}
          setTimeout(() => afrekenen(volgorde, Object.fromEntries([...doden].map(([i, hoe]) => [S.kamelen[i], hoe]))), 1100);
          return;
        }
        loper = requestAnimationFrame(frame);
      };
      loper = requestAnimationFrame(frame);
    };
    teken(); tel();
  }

  /* ---------- 4. Afrekenen ---------- */
  function afrekenen(volgorde, neer = {}) {
    const winnaar = volgorde[0], n = S.kamelen.length;
    const regels = S.gokkers.filter(g => S.inzet[g]?.op).map(g => {
      const op = S.inzet[g].op, m = S.inzet[g].m || 1, t = S.tel[g] = S.tel[g] || { gedronken: 0, uitgedeeld: 0 };
      if (op === winnaar) { t.uitgedeeld += m * n; return { g, op, m, uitdelen: m * n, drinken: 0 }; }
      t.gedronken += m; return { g, op, m, uitdelen: 0, drinken: m };
    });
    S.races++; S.fase = "uitslag"; S.uitslag = { volgorde, regels, winnaar }; bewaar();
    try { navigator.vibrate?.([80, 60, 160]); } catch {}
    const el = document.getElementById("rc-uitslag");
    el.innerHTML = `<div class="rc-res">
      <div class="rc-win">🏆 <b>${esc(winnaar)}</b> wint de race!</div>
      <ol class="rc-volg">${volgorde.map((k, i) => `<li>${neer[k] ? "✝ " : i === 0 ? "🥇 " : i === 1 ? "🥈 " : i === 2 ? "🥉 " : ""}${esc(k)}${neer[k] ? ` (${neer[k]})` : ""}</li>`).join("")}</ol>
      <table class="rc-tabel"><thead><tr><th>Gokker</th><th>Op</th><th class="r">Inzet</th><th class="r">Uitdelen</th><th class="r">Drinken</th></tr></thead><tbody>
      ${regels.map(x => `<tr><td>${esc(x.g)}</td><td>🐪 ${esc(x.op)}</td><td class="r">${x.m}</td><td class="r">${x.uitdelen ? `<b class="gd-pos">${x.uitdelen}</b>` : "–"}</td><td class="r">${x.drinken ? `<b class="gd-neg">${x.drinken}</b>` : "–"}</td></tr>`).join("")}</tbody></table>
      <p class="muted">Gewonnen: inzet × ${n} (het aantal kamelen) uitdelen. Verloren: je inzet zelf opdrinken. Met <b>Speel opnieuw</b> start meteen een nieuwe race met dezelfde mensen en dezelfde inzetten.</p>
      <div class="rc-knoppen"><button type="button" class="btn" data-rc="zelfde">🔁 Speel opnieuw</button><button type="button" class="btn ghost" data-rc="opnieuw">Nieuwe inzetten</button><button type="button" class="btn ghost" data-rc="setup">Kamelen of gokkers wijzigen</button></div></div>`;
  }

  function scorebord() {
    const rij = Object.entries(S.tel).sort((a, b) => b[1].gedronken - a[1].gedronken);
    if (!rij.length) return "";
    return `<div class="mx-score"><h3 class="sub-h">Deze avond${S.races ? ` · ${S.races} ${S.races === 1 ? "race" : "races"}` : ""}</h3>
      <table><thead><tr><th>Gokker</th><th class="r">Gedronken</th><th class="r">Uitgedeeld</th></tr></thead><tbody>${rij.map(([n, t]) => `<tr><td>${esc(n)}</td><td class="r">${t.gedronken}</td><td class="r">${t.uitgedeeld}</td></tr>`).join("")}</tbody></table>
      <button type="button" class="btn sm ghost" data-rc="reset">Nieuwe avond (tellers op 0)</button></div>`;
  }

  box.addEventListener("submit", e => {
    const f = e.target.closest("[data-naamvoor]"); if (!f) return; e.preventDefault();
    const n = window.kamelenNaamErbij ? window.kamelenNaamErbij(f.naam.value) : f.naam.value.trim(); if (!n) return;
    const l = S[f.dataset.naamvoor]; if (!l.includes(n) && (f.dataset.naamvoor !== "kamelen" || l.length < 8)) l.push(n);
    bewaar(); render(); const nieuw = box.querySelector(`[data-naamvoor="${f.dataset.naamvoor}"] input`); if (nieuw) nieuw.focus();
  });
  document.addEventListener("kamelen-namen", () => { if (S.fase === "setup" && document.body.dataset.page === "race") render(); });
  box.addEventListener("click", e => {
    const k = e.target.closest("[data-kies]");
    if (k) { const l = S[k.dataset.kies], n = k.dataset.n, i = l.indexOf(n); if (i >= 0) l.splice(i, 1); else if (k.dataset.kies !== "kamelen" || l.length < 8) l.push(n); bewaar(); return render(); }
    const op = e.target.closest("[data-op]");
    if (op) { const g = op.dataset.g; S.inzet[g] = { op: op.dataset.op, m: S.inzet[g]?.m || 1 }; bewaar(); return render(); }
    const st = e.target.closest("[data-st]");
    if (st) { const g = st.dataset.g, z = S.inzet[g] || { m: 1 }; z.m = Math.max(1, (z.m || 1) + Number(st.dataset.st)); S.inzet[g] = z; bewaar(); return render(); }
    const b = e.target.closest("[data-rc]"); if (!b) return;
    const a = b.dataset.rc;
    if (a === "naar-inzet") S.fase = "inzet";
    if (a === "terug" || a === "setup") S.fase = "setup";
    if (a === "start") { ac(); laadBrul(); return race(); }
    if (a === "zelfde") { if (!S.gokkers.every(g => S.inzet[g]?.op && S.kamelen.includes(S.inzet[g].op))) { S.fase = "inzet"; bewaar(); return render(); }
      stopTimers(); ac(); laadBrul(); return race(); }
    if (a === "muziek") { const aan = !muziekAan(); try { localStorage.setItem("kamelen-race-muziek", aan ? "aan" : "uit"); } catch {} b.textContent = aan ? "🎵 Muziek aan" : "🔇 Muziek uit"; if (aan && S.fase === "race") startMuziek(); else stopMuziek(true); return; }
    if (a === "afbreken") { stopTimers(); S.fase = "inzet"; }
    if (a === "opnieuw") { S.inzet = {}; S.fase = "inzet"; }
    if (a === "reset") { S.tel = {}; S.races = 0; S.inzet = {}; }
    bewaar(); render();
  });

  /* Een race die halverwege werd onderbroken (pagina ververst) gaat terug naar de inzetten */
  window.renderRace = () => {
    if ((S.fase === "race" && !loper && !teller) || S.fase === "uitslag") S.fase = "inzet";
    if (S.fase !== "race") render();
  };
  window.renderRace();
})();
