/* =====================================================================
   Proefdesign "Beweging"  (alleen met ?design=nieuw, uit met ?design=oud)
   Zelfde site, zelfde kleuren, maar met beweging en kleine effecten:
   intro, voortgangsbalk, blokken die in beeld schuiven, tellende cijfers,
   titels woord voor woord, wordmark-scramble, typemachine voor de quote,
   inkleurende tekst en stapelende kaarten bij de regels, karavaanroute die
   zichzelf tekent, lichtrand om de volgende wedstrijd, aurora en korrel in
   de kop, glazen balken, uitslagenband, 3D-kanteling, spotlight, magnetische
   knoppen en een eigen cursor (laptop), trilletjes (telefoon), vloeiende
   overgangen tussen pagina's, Ctrl/Cmd+K, Meer-menu als veegpaneel, knoppen
   die laden en afvinken, voortgangsringen en een omdraaiende kaart bij
   Hoger of lager.
   Alles werkt bovenop de bestaande site: er wordt niets weggehaald en elke
   knop doet nog precies hetzelfde.
   ===================================================================== */
(function () {
  const root = document.documentElement;
  const rustig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const muis = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const vinger = matchMedia("(pointer: coarse)").matches;
  let gestart = false;

  const veilig = (naam, f) => { try { f(); } catch (e) { console.warn("[beweging]", naam, e); } };
  const pagina = () => document.body.dataset.page || "home";
  const confetti = () => { if (!rustig && typeof schietConfetti === "function") try { schietConfetti(); } catch (e) {} };

  /* Eén scroll-lus voor alles wat op scrollen reageert */
  const opScroll = [];
  let tik = false;
  const plan = () => { if (tik) return; tik = true; requestAnimationFrame(() => { tik = false; opScroll.forEach(f => { try { f(); } catch (e) {} }); }); };

  /* Eén "er is iets nieuws op de pagina"-seintje, rustig getimed */
  const opNieuw = [];
  let nieuwKlok = null;
  const nieuw = () => { clearTimeout(nieuwKlok); nieuwKlok = setTimeout(() => opNieuw.forEach(f => { try { f(); } catch (e) {} }), 160); };

  const opPagina = [];

  function start() {
    if (gestart || !root.classList.contains("bw") || !document.body) return;
    gestart = true;
    if (muis) root.classList.add("bw-muis");
    if (vinger) root.classList.add("bw-vinger");

    veilig("intro", intro);
    veilig("voortgang", voortgang);
    veilig("onthullen", onthullen);
    veilig("tellen", tellen);
    veilig("woorden", woorden);
    veilig("typen", typen);
    veilig("regels", regels);
    veilig("karavaan", karavaan);
    veilig("aurora", aurora);
    veilig("band", band);
    veilig("muis", muiseffecten);
    veilig("haptiek", haptiek);
    veilig("overgangen", overgangen);
    veilig("cmdk", cmdk);
    veilig("veegpaneel", veegpaneel);
    veilig("knoppen", knoppen);
    veilig("ringen", ringen);
    veilig("hoger", hoger);
    veilig("uitzetten", uitzetten);

    addEventListener("scroll", plan, { passive: true });
    addEventListener("resize", plan);
    addEventListener("hashchange", () => setTimeout(() => { opPagina.forEach(f => { try { f(); } catch (e) {} }); plan(); nieuw(); }, 30));
    new MutationObserver(nieuw).observe(document.body, { childList: true, subtree: true });
    opPagina.forEach(f => { try { f(); } catch (e) {} });
    plan(); nieuw();
  }

  /* ---------------- 1. Intro: het logo loopt binnen, "Kamelen" vult zich met de woestijnfoto, het gordijn gaat open ---------------- */
  function intro() {
    const klaar = () => { root.classList.remove("bw-intro-dek"); scramble(); };
    let gehad = false;
    try { gehad = sessionStorage.getItem("bw-intro") === "1"; sessionStorage.setItem("bw-intro", "1"); } catch (e) {}
    if (rustig || gehad || root.classList.contains("op-slot")) return klaar();
    const foto = document.querySelector(".hero .hero-foto");
    const src = foto?.currentSrc || foto?.getAttribute("src") || "";
    const el = document.createElement("div");
    el.className = "bw-intro"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<div class="bw-gordijn boven"></div><div class="bw-gordijn onder"></div>
      <div class="bw-intro-in"><img src="logo.png" alt=""><div class="bw-intro-woord">Kamelen</div><div class="bw-intro-sub">GCHC Heren 13</div></div>`;
    if (src) el.querySelector(".bw-intro-woord").style.setProperty("--foto", `url("${src}")`);
    document.body.appendChild(el);
    let open = false;
    const openen = () => {
      if (open) return; open = true;
      el.classList.add("open"); root.classList.remove("bw-intro-dek");
      setTimeout(() => { el.remove(); scramble(); }, 800);
    };
    el.addEventListener("click", openen);
    setTimeout(openen, 1350);
  }

  /* ---------------- 2. Scramble op de wordmark ---------------- */
  let gescrambled = false;
  function scramble() {
    if (gescrambled || rustig) return; gescrambled = true;
    const h = document.querySelector(".hero .wordmark"); if (!h) return;
    const echt = h.textContent; if (!echt.trim()) return;
    const tekens = "KAMELNHOCKYBIERamelnhockybier";
    h.setAttribute("aria-label", echt);
    const t0 = performance.now(), duur = 750;
    let vorige = echt;
    const stap = t => {
      if (h.textContent !== vorige) return;                 /* de app heeft hem zelf veranderd: stoppen */
      const p = Math.min(1, (t - t0) / duur), vast = Math.floor(p * echt.length);
      const tekst = p >= 1 ? echt : [...echt].map((c, i) => i < vast || c === " " ? c : tekens[(Math.random() * tekens.length) | 0]).join("");
      h.textContent = tekst; vorige = tekst;
      if (p < 1) requestAnimationFrame(stap); else h.removeAttribute("aria-label");
    };
    requestAnimationFrame(stap);
  }

  /* ---------------- 3. Voortgangsbalk bovenaan ---------------- */
  function voortgang() {
    const b = document.createElement("div");
    b.className = "bw-balk"; b.setAttribute("aria-hidden", "true");
    document.body.appendChild(b);
    opScroll.push(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 40 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      b.style.transform = `scaleX(${p})`;
    });
  }

  /* ---------------- 4. Blokken schuiven in beeld als je erbij bent ---------------- */
  function onthullen() {
    if (rustig) return;
    const SEL = ".card, .tile, .spel-tegel, .kz-banner";
    const NIET = "dialog, .matchday, .more-sheet, .zoek-ov, .bw-intro";
    const gevolgd = new WeakSet();
    const io = new IntersectionObserver(entries => {
      entries.filter(e => !e.isIntersecting).forEach(e => e.target.classList.add("bw-wacht"));
      entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top).forEach((e, i) => {
        const el = e.target; io.unobserve(el);
        if (!el.classList.contains("bw-wacht")) return;     /* stond al in beeld: niks doen */
        el.classList.remove("bw-wacht");
        el.style.setProperty("--bw-d", `${Math.min(i, 6) * 70}ms`);
        el.classList.add("bw-in");
        const af = ev => { if (ev.target !== el) return; el.classList.remove("bw-in"); el.style.removeProperty("--bw-d"); el.removeEventListener("animationend", af); };
        el.addEventListener("animationend", af);
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    const zoek = () => document.querySelectorAll(SEL).forEach(el => {
      if (gevolgd.has(el) || el.closest(NIET) || el.parentElement?.closest(".card")) return;
      gevolgd.add(el); io.observe(el);
    });
    opNieuw.push(zoek); zoek();
  }

  /* ---------------- 5. Tellende cijfers: 0 loopt op naar de echte waarde ---------------- */
  function tellen() {
    if (rustig) return;
    const SEL = ".tile .big, .statbar .v, .mijn-grid .v, .stat-strip .v, .pstats .v, .pred-summary .v, .tap .big, .tap .v, .gb-cijfers b, .dlg-stats .v";
    const gevolgd = new WeakSet();
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); tel(e.target); } }), { threshold: .4 });
    const zoek = () => document.querySelectorAll(SEL).forEach(el => { if (!gevolgd.has(el)) { gevolgd.add(el); io.observe(el); } });
    opNieuw.push(zoek); zoek();
  }
  function tel(el) {
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => /\d/.test(n.nodeValue) ? 1 : 3 });
    const n = tw.nextNode(); if (!n) return;
    const orig = n.nodeValue;
    if (/\d{1,2}:\d{2}/.test(orig)) return;
    const toks = [];
    orig.replace(/\d+(?:[.,]\d+)?/g, (s, i) => {
      let v, dec = 0, duizend = false;
      if (/^\d{1,3}(\.\d{3})+$/.test(s)) { v = Number(s.replace(/\./g, "")); duizend = true; }
      else if (s.includes(",")) { v = Number(s.replace(",", ".")); dec = s.split(",")[1].length; }
      else if (s.includes(".")) { v = Number(s); dec = s.split(".")[1].length; }
      else v = Number(s);
      const jaar = !dec && !duizend && v >= 1900 && v <= 2100;
      toks.push({ i, s, v, dec, duizend, sep: s.includes(",") ? "," : ".", jaar });
      return s;
    });
    if (!toks.some(t => t.v > 0 && !t.jaar)) return;
    const fmt = (t, x) => t.jaar ? t.s : t.duizend ? Math.round(x).toLocaleString("nl-NL") : t.dec ? x.toFixed(t.dec).replace(".", t.sep) : String(Math.round(x));
    const t0 = performance.now(), duur = 950;
    let laatste = orig;
    const stap = t => {
      if (!n.isConnected || n.nodeValue !== laatste) return;
      const p = Math.min(1, (t - t0) / duur), e = 1 - Math.pow(1 - p, 3);
      let uit = "", pos = 0;
      toks.forEach(k => { uit += orig.slice(pos, k.i) + fmt(k, k.v * e); pos = k.i + k.s.length; });
      uit += orig.slice(pos);
      if (p >= 1) uit = orig;
      n.nodeValue = uit; laatste = uit;
      if (p < 1) requestAnimationFrame(stap);
    };
    requestAnimationFrame(stap);
  }

  /* ---------------- 6. Paginatitel verschijnt woord voor woord ---------------- */
  function woorden() {
    if (rustig) return;
    const splits = h => {
      if (h.dataset.bwGesplitst || [...h.childNodes].some(c => c.nodeType !== 3)) return !!h.dataset.bwGesplitst;
      const delen = h.textContent.split(/(\s+)/);
      h.textContent = "";
      let i = 0;
      delen.forEach(d => {
        if (!d) return;
        if (/^\s+$/.test(d)) { h.appendChild(document.createTextNode(d)); return; }
        const s = document.createElement("span"); s.className = "bw-w"; s.style.setProperty("--i", i++); s.textContent = d; h.appendChild(s);
      });
      h.dataset.bwGesplitst = "1";
      return true;
    };
    opPagina.push(() => {
      const h = document.querySelector(`#view-${pagina()} .page-head h1`);
      if (!h || !splits(h)) return;
      h.classList.remove("bw-speel"); void h.offsetWidth; h.classList.add("bw-speel");
    });
  }

  /* ---------------- 7. Quote van de dag wordt getypt ---------------- */
  function typen() {
    if (rustig) return;
    const gedaan = new WeakMap();
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      const q = e.target; io.unobserve(q);
      const tekst = q.textContent; if (!tekst || gedaan.get(q) === tekst) return;
      gedaan.set(q, tekst);
      q.style.minHeight = q.offsetHeight + "px";
      q.setAttribute("aria-label", tekst);
      const duur = Math.min(1800, tekst.length * 28), t0 = performance.now();
      let laatste = ""; q.textContent = "";
      const stap = t => {
        if (!q.isConnected || q.textContent !== laatste) { q.style.minHeight = ""; return; }
        const p = Math.min(1, (t - t0) / duur);
        laatste = p >= 1 ? tekst : tekst.slice(0, Math.ceil(p * tekst.length));
        q.textContent = laatste; q.classList.toggle("bw-typt", p < 1);
        if (p < 1) requestAnimationFrame(stap); else { q.style.minHeight = ""; q.removeAttribute("aria-label"); }
      };
      requestAnimationFrame(stap);
    }), { threshold: .6 });
    const gevolgd = new WeakSet();
    const zoek = () => document.querySelectorAll(".qh blockquote").forEach(q => { if (!gevolgd.has(q)) { gevolgd.add(q); io.observe(q); } });
    opNieuw.push(zoek); zoek();
  }

  /* ---------------- 8. Regels: tekst kleurt in terwijl je leest, korte kaarten stapelen over elkaar ---------------- */
  function regels() {
    const view = document.getElementById("view-regels"); if (!view) return;
    let klaar = false;
    const blokken = [];
    const voorbereiden = () => {
      if (klaar) return; klaar = true;
      if (!rustig) view.querySelectorAll(".card p, .card li").forEach(b => {
        if (b.closest("details:not([open])")) return;
        const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
        const nodes = []; while (tw.nextNode()) if (tw.currentNode.nodeValue.trim()) nodes.push(tw.currentNode);
        const spans = [];
        nodes.forEach(n => {
          const frag = document.createDocumentFragment();
          n.nodeValue.split(/(\s+)/).forEach(d => {
            if (!d) return;
            if (/^\s+$/.test(d)) frag.appendChild(document.createTextNode(d));
            else { const s = document.createElement("span"); s.className = "bw-ik"; s.textContent = d; frag.appendChild(s); spans.push(s); }
          });
          n.parentNode.replaceChild(frag, n);
        });
        if (spans.length) blokken.push({ b, spans, aan: 0 });
      });
    };
    /* Elke kaart schuift over de vorige heen. Een korte kaart blijft bovenaan staan, een lange pas als je hem
       helemaal hebt gezien (onderkant in beeld), zodat er nooit tekst verdwijnt voordat je hem kon lezen. */
    const stapel = () => {
      const kaarten = [...view.querySelectorAll(".page > .card")];
      const klein = innerWidth <= 760 && !rustig;
      const mini = document.querySelector(".dp-mini");
      const boven = (mini && getComputedStyle(mini).display !== "none" ? mini.offsetHeight : 0) + 10;
      kaarten.forEach((k, i) => {
        k.classList.toggle("bw-stapel", klein);
        if (!klein) { k.style.removeProperty("--bw-top"); return; }
        const top = Math.min(boven + i * 6, innerHeight - k.offsetHeight - 14);
        k.style.setProperty("--i", i);
        k.style.setProperty("--bw-top", `${Math.round(top)}px`);
      });
    };
    opPagina.push(() => { if (pagina() === "regels") { voorbereiden(); stapel(); } });
    addEventListener("resize", () => { if (pagina() === "regels") stapel(); });
    opScroll.push(() => {
      if (pagina() !== "regels" || !blokken.length) return;
      const lijn = innerHeight * .8;
      blokken.forEach(o => {
        const r = o.b.getBoundingClientRect();
        let n;
        if (r.bottom < lijn) n = o.spans.length;
        else if (r.top > lijn) n = 0;
        else n = o.spans.filter(s => s.getBoundingClientRect().top < lijn).length;
        if (n === o.aan) return;
        o.spans.forEach((s, j) => s.classList.toggle("aan", j < n));
        o.aan = n;
      });
    });
  }

  /* ---------------- 9. Karavaanroute tekent zichzelf ---------------- */
  function karavaan() {
    const sec = document.getElementById("karavaan"); if (!sec || rustig) return;
    let svgKlaar = null;
    const teken = () => {
      const svg = sec.querySelector(".kr-doek svg"); if (!svg || svg === svgKlaar) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight * .85 || !r.height) return;
      svgKlaar = svg;
      const pad = svg.querySelector(".kr-pad-gereisd");
      if (pad && pad.getTotalLength) {
        const L = pad.getTotalLength();
        pad.style.strokeDasharray = L; pad.style.strokeDashoffset = L;
        pad.getBoundingClientRect();
        pad.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.45,.05,.25,1)";
        pad.style.strokeDashoffset = 0;
        setTimeout(() => { pad.style.strokeDasharray = ""; pad.style.strokeDashoffset = ""; pad.style.transition = ""; }, 2000);
      }
      svg.querySelectorAll(".kr-stop").forEach((s, i) => { s.style.animationDelay = `${180 + i * 70}ms`; s.classList.add("bw-pop"); });
      svg.querySelector(".kr-kameel")?.classList.add("bw-land");
    };
    opScroll.push(teken); opNieuw.push(teken);
  }

  /* ---------------- 10. Aurora en korrel in de kop ---------------- */
  function aurora() {
    const hero = document.querySelector(".hero"); if (!hero) return;
    const a = document.createElement("div");
    a.className = "bw-aurora"; a.setAttribute("aria-hidden", "true");
    a.innerHTML = "<i></i><i></i><i></i>";
    const foto = hero.querySelector(".hero-foto");
    if (foto) foto.after(a); else hero.prepend(a);
  }

  /* ---------------- 11. Uitslagenband onder de kop (alleen op home) ---------------- */
  function band() {
    const vh = document.getElementById("view-home"), md = document.getElementById("wedstrijd");
    if (!vh || !md) return;
    const b = document.createElement("section");
    b.className = "bw-band"; b.setAttribute("aria-label", "Laatste uitslagen in de poule");
    md.before(b);
    let vorige = "";
    const bouw = () => {
      let lijst = [];
      try { lijst = (DATA.uitslagen || []).filter(m => /^\d+-\d+$/.test(String(m.score))).sort((x, y) => y.datum.localeCompare(x.datum)).slice(0, 12); } catch (e) { return; }
      if (!lijst.length) { b.hidden = true; return; }
      const kort = n => { try { return kortTeam(n); } catch (e) { return n; } };
      const ons = n => { try { return isUs(n); } catch (e) { return false; } };
      const items = lijst.map(m => {
        const [x, y] = String(m.score).split("-");
        const t = s => ons(s) ? `<b class="ons">${esc2(kort(s))}</b>` : esc2(kort(s));
        return `<span class="bw-u">${t(m.thuis)} <em>${x}–${y}</em> ${t(m.uit)}</span>`;
      }).join("");
      if (items === vorige) return; vorige = items;
      b.hidden = false;
      b.innerHTML = `<span class="bw-band-k">Uitslagen</span><div class="bw-band-venster"><div class="bw-spoor">${items}<span class="bw-kopie" aria-hidden="true">${items}</span></div></div>`;
      const spoor = b.querySelector(".bw-spoor");
      requestAnimationFrame(() => spoor.style.setProperty("--t", `${Math.max(20, spoor.scrollWidth / 2 / 45)}s`));
    };
    b.addEventListener("click", () => b.classList.toggle("stil"));
    opNieuw.push(bouw); bouw();
  }
  const esc2 = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- 12. Laptop: kantelende tegels, spotlight, magnetische knoppen, eigen cursor ---------------- */
  function muiseffecten() {
    if (!muis || rustig) return;
    const cur = document.createElement("div");
    cur.className = "bw-cursor"; cur.setAttribute("aria-hidden", "true");
    document.body.appendChild(cur);
    let mx = -100, my = -100, cx = -100, cy = -100, loopt = false;
    const volg = () => {
      cx += (mx - cx) * .28; cy += (my - cy) * .28;
      cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      if (Math.abs(mx - cx) + Math.abs(my - cy) > .3) requestAnimationFrame(volg); else loopt = false;
    };
    let kantel = null, magneet = null;
    const loslaten = el => { if (!el) return; el.style.transition = "transform .45s cubic-bezier(.2,.8,.2,1), translate .45s cubic-bezier(.2,.8,.2,1)"; el.style.transform = ""; el.style.translate = ""; setTimeout(() => { if (el !== kantel && el !== magneet) el.style.transition = ""; }, 460); };
    document.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; cur.classList.add("zicht");
      if (!loopt) { loopt = true; requestAnimationFrame(volg); }
      const t = e.target instanceof Element ? e.target : null;
      /* cursor groeit boven iets aanklikbaars */
      const tegel = t?.closest(".tile, .spel-tegel");
      const klik = t?.closest("a, button, summary, [role=button], [role=tab], label, select");
      cur.classList.toggle("groot", !!klik && !tegel);
      cur.classList.toggle("label", !!tegel);
      cur.textContent = tegel ? (tegel.classList.contains("spel-tegel") ? "Speel" : "Bekijk") : "";
      /* kantelen + spotlight */
      if (tegel !== kantel) { loslaten(kantel); kantel = tegel; if (kantel) kantel.style.transition = "transform .12s ease-out"; }
      if (kantel) {
        const r = kantel.getBoundingClientRect(), px = (mx - r.left) / r.width, py = (my - r.top) / r.height;
        kantel.style.transform = `perspective(800px) rotateX(${(.5 - py) * 9}deg) rotateY(${(px - .5) * 11}deg) translateZ(0)`;
        kantel.style.setProperty("--mx", `${px * 100}%`); kantel.style.setProperty("--my", `${py * 100}%`);
      }
      /* magnetische knop */
      const knop = t?.closest(".btn");
      if (knop !== magneet) { loslaten(magneet); magneet = knop; if (magneet) magneet.style.transition = "translate .12s ease-out"; }
      if (magneet) {
        const r = magneet.getBoundingClientRect();
        const dx = (mx - (r.left + r.width / 2)) / (r.width / 2), dy = (my - (r.top + r.height / 2)) / (r.height / 2);
        magneet.style.translate = `${dx * 5}px ${dy * 4}px`;
      }
    }, { passive: true });
    document.addEventListener("pointerdown", () => cur.classList.add("druk"));
    document.addEventListener("pointerup", () => cur.classList.remove("druk"));
    document.documentElement.addEventListener("mouseleave", () => { cur.classList.remove("zicht"); loslaten(kantel); loslaten(magneet); kantel = magneet = null; });
  }

  /* ---------------- 13. Telefoon: klein trilletje bij een tik ---------------- */
  function haptiek() {
    if (!vinger) return;
    const kan = typeof navigator.vibrate === "function";
    const doos = document.createElement("div");
    doos.className = "bw-tik"; doos.setAttribute("aria-hidden", "true");
    doos.innerHTML = `<input type="checkbox" switch id="bw-tik-in" tabindex="-1"><label for="bw-tik-in"></label>`;
    ["click", "change", "input", "pointerdown", "pointerup", "touchstart", "touchend"].forEach(t => doos.addEventListener(t, e => e.stopPropagation()));
    document.body.appendChild(doos);
    const label = doos.querySelector("label");
    let laatst = 0;
    document.addEventListener("click", e => {
      if (!e.isTrusted) return;
      const t = e.target instanceof Element ? e.target : null;
      if (!t?.closest("button, .btn, .tabbar a, .seg-switch a, [role=tab], .tile, .spel-tegel, summary, .more-sheet a")) return;
      const nu = performance.now(); if (nu - laatst < 60) return; laatst = nu;
      if (kan) { try { navigator.vibrate(8); } catch (x) {} return; }
      if (document.querySelector("dialog[open]")) return;   /* buiten een open venster kan het niet */
      try { label.click(); } catch (x) {}
    }, true);
  }

  /* ---------------- 14. Vloeiende overgangen tussen pagina's (tegel groeit uit tot de pagina) ---------------- */
  function overgangen() {
    if (rustig || typeof document.startViewTransition !== "function") return;
    const bekend = h => { try { return VIEWS.includes(h) || HOME_PAGES.includes(h) || !!PAGE_OF[h]; } catch (e) { return false; } };
    document.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target instanceof Element ? e.target.closest("a[href^='#']") : null;
      if (!a || a.target || a.hasAttribute("download")) return;
      const href = a.getAttribute("href"), h = href.slice(1);
      if (!h || !bekend(h) || location.hash === href) return;
      e.preventDefault();
      const bron = a.closest(".tile, .spel-tegel");
      if (bron) bron.style.viewTransitionName = "bw-groei";
      let doel = null;
      const vt = document.startViewTransition(() => {
        if (bron) bron.style.viewTransitionName = "";
        const oud = location.href;
        history.pushState(null, "", href);
        dispatchEvent(new HashChangeEvent("hashchange", { oldURL: oud, newURL: location.href }));
        if (bron) {
          const p = pagina();
          doel = [...document.querySelectorAll(`#view-${p} .page > .card, #view-${p} .page-head, main [data-page="${p}"]`)].find(x => x.offsetParent !== null) || null;
          if (doel) doel.style.viewTransitionName = "bw-groei";
        }
      });
      const op = () => { if (doel) doel.style.viewTransitionName = ""; if (bron) bron.style.viewTransitionName = ""; };
      vt.finished.then(op, op);
    });
  }

  /* ---------------- 15. Ctrl/Cmd + K opent zoeken ---------------- */
  function cmdk() {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    document.querySelectorAll("[data-zoek-open][title]").forEach(b => b.title = `Zoeken (${mac ? "⌘" : "Ctrl+"}K)`);
    document.addEventListener("keydown", e => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        const ov = document.getElementById("zoek-ov");
        if (ov && !ov.hidden) ov.querySelector("[data-zoek-dicht]")?.click();
        else document.querySelector("[data-zoek-open]")?.click();
      }
    });
  }

  /* ---------------- 16. Meer-menu als paneel dat je omlaag kunt vegen ---------------- */
  function veegpaneel() {
    const sh = document.getElementById("more-sheet"), knop = document.getElementById("more-btn");
    if (!sh || !knop) return;
    const greep = document.createElement("div");
    greep.className = "bw-greep"; greep.setAttribute("aria-hidden", "true");
    sh.prepend(greep);
    let y0 = null, dy = 0;
    sh.addEventListener("touchstart", e => { if (sh.scrollTop > 0 && !e.target.closest(".bw-greep")) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; sh.classList.add("bw-sleept"); }, { passive: true });
    sh.addEventListener("touchmove", e => {
      if (y0 === null) return;
      dy = Math.max(0, e.touches[0].clientY - y0);
      if (dy > 0 && sh.scrollTop <= 0) sh.style.transform = `translateY(${dy}px)`;
    }, { passive: true });
    const los = () => {
      if (y0 === null) return; y0 = null;
      sh.classList.remove("bw-sleept");
      if (dy > 90) {
        sh.style.transform = `translateY(110%)`;
        setTimeout(() => { if (!sh.hidden) knop.click(); sh.style.transform = ""; }, 200);
      } else sh.style.transform = "";
    };
    sh.addEventListener("touchend", los); sh.addEventListener("touchcancel", los);
  }

  /* ---------------- 17. Knoppen: laadcirkel tijdens opslaan, daarna een vinkje (en confetti) ---------------- */
  function knoppen() {
    let laatste = null, tijd = 0;
    document.addEventListener("click", e => {
      const b = e.target instanceof Element ? e.target.closest(".btn, button[type=submit]") : null;
      if (b) { laatste = b; tijd = performance.now(); }
    }, true);
    const echt = window.fetch;
    if (typeof echt !== "function") return;
    window.fetch = function (input, init) {
      const p = echt.apply(window, arguments);
      try {
        const methode = String((init && init.method) || (input && input.method) || "GET");
        const url = String((input && input.url) || input);
        if (/post/i.test(methode) && /script\.google/.test(url) && laatste && laatste.isConnected && performance.now() - tijd < 700) {
          const b = laatste; laatste = null; morph(b, p);
        }
      } catch (e) {}
      return p;
    };
  }
  function morph(b, p) {
    if (b.classList.contains("bw-laadt")) return;
    const cs = getComputedStyle(b);
    b.style.setProperty("--bw-kleur", cs.color);
    const w = b.offsetWidth, h = b.offsetHeight;
    const vorm = !rustig && w > h * 1.4;
    if (vorm) { b.style.width = w + "px"; b.getBoundingClientRect(); b.classList.add("bw-vorm"); b.style.width = h + "px"; }
    b.classList.add("bw-laadt");
    const eind = goed => {
      b.classList.remove("bw-laadt");
      if (goed) {
        b.classList.add("bw-klaar");
        if (/opslaan|stem|verstuur|insturen|plaats|bewaar|indienen/i.test(b.textContent)) confetti();
      }
      setTimeout(() => {
        b.classList.remove("bw-klaar");
        if (vorm) { b.style.width = w + "px"; setTimeout(() => { b.classList.remove("bw-vorm"); b.style.width = ""; }, 320); }
      }, goed ? 1100 : 0);
    };
    p.then(r => {
      if (r.type === "opaque") return {};
      if (!r.ok) throw new Error("http");
      return r.clone().json().catch(() => ({}));
    }).then(j => eind(!(j && (j.ok === false || j.error || j.fout))), () => eind(false));
  }

  /* ---------------- 18. Voortgangsringen bij x/y (bv. 14/16 trainingen) ---------------- */
  function ringen() {
    const C = 2 * Math.PI * 18;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const c = e.target.querySelector(".bw-ring .waarde"); if (c) c.style.strokeDashoffset = c.dataset.doel;
    }), { threshold: .5 });
    const zoek = () => document.querySelectorAll(".mijn-grid > div, .dlg-stats > div").forEach(cel => {
      if (cel.querySelector(".bw-ring")) return;
      const m = (cel.querySelector(".v")?.textContent || "").trim().match(/^(\d+)\s*\/\s*(\d+)$/);
      if (!m || +m[2] <= 0) return;
      const f = Math.min(1, +m[1] / +m[2]);
      cel.classList.add("bw-ringcel");
      cel.insertAdjacentHTML("beforeend", `<svg class="bw-ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="baan"/><circle cx="22" cy="22" r="18" class="waarde" stroke-dasharray="${C}" stroke-dashoffset="${rustig ? C * (1 - f) : C}" data-doel="${C * (1 - f)}"/></svg>`);
      if (!rustig) io.observe(cel);
    });
    opNieuw.push(zoek); zoek();
  }

  /* ---------------- 19. Hoger of lager: de kaart draait om, confetti bij elke 5 goed op rij ---------------- */
  function hoger() {
    const v = document.getElementById("view-hoger"); if (!v) return;
    let vorigeReeks = 0;
    new MutationObserver(() => {
      const k = v.querySelector(".hl-kaart.goed:not(.bw-flip), .hl-kaart.fout:not(.bw-flip)");
      if (k && !rustig) k.classList.add("bw-flip");
      const r = parseInt((v.querySelector(".hl-reeks")?.textContent || "").replace(/\D/g, ""), 10) || 0;
      if (r > vorigeReeks && r % 5 === 0 && v.querySelector(".hl-kaart.goed")) confetti();
      vorigeReeks = r;
    }).observe(v, { childList: true, subtree: true });
  }

  /* ---------------- 20. Proef uitzetten ---------------- */
  function uitzetten() {
    const b = document.createElement("button");
    b.type = "button"; b.className = "bw-uit"; b.textContent = "Proefdesign uitzetten";
    b.addEventListener("click", () => { try { localStorage.removeItem("kamelen-beweging"); } catch (e) {} location.href = location.pathname + location.hash; });
    const voet = document.getElementById("foot");
    const houder = document.createElement("div"); houder.className = "wrap bw-uit-houder"; houder.appendChild(b);
    b.classList.add("in-voet");
    if (voet) voet.after(houder); else document.body.appendChild(houder);
  }

  window.__bwStart = start;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
