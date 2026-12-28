/* =====================================================================
   Proefdesign "Beweging" (alleen met ?design=nieuw, uit met ?design=oud)
   Zelfde site, zelfde kleuren, met beweging en speelse functies erbovenop.
   Ronde 1: voortgangsbalk, blokken die in beeld schuiven, tellende cijfers,
   titels woord voor woord, typemachine, inkleurende tekst en stapelende
   kaarten bij de regels, karavaanroute die zichzelf tekent, lichtrand,
   aurora en korrel, glazen balken, uitslagenband, 3D-kanteling, spotlight en
   magnetische knoppen (laptop), trilletjes (telefoon), vloeiende overgangen,
   Ctrl/Cmd+K, veegpaneel, laad- en vinkknoppen, voortgangsringen, omdraaiende
   kaart bij Hoger of lager.
   Ronde 2: verstoppende menubalk, glijdend tabvlakje, Dynamic Island met de
   volgende wedstrijd, plusknop met waaier, kamelenspoor langs home (laptop),
   snelheidseffect, foto's wazig naar scherp, masonry en coverflow met Ken
   Burns, groeiende grafieken, seizoen in vakjes, vasthouden om te bevestigen,
   kraskaart bij kameel en ezel, draaiende badges, mascotte, deelkaarten en
   een easter egg met kamelen die je kunt gooien.
   Er wordt niets weggehaald: elke knop doet nog precies hetzelfde.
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
    veilig("verstoppen", verstoppen);
    veilig("glijden", glijden);
    veilig("eiland", eiland);
    veilig("waaier", waaier);
    veilig("spoor", spoor);
    veilig("snelheid", snelheid);
    veilig("fotos", fotos);
    veilig("grafieken", grafieken);
    veilig("kalender", kalender);
    veilig("vasthouden", vasthouden);
    veilig("kraskaart", kraskaart);
    veilig("badges", badges);
    veilig("mascotte", mascotte);
    veilig("deelkaarten", deelkaarten);
    veilig("paasei", paasei);
    veilig("uitzetten", uitzetten);

    addEventListener("scroll", plan, { passive: true });
    addEventListener("resize", plan);
    addEventListener("hashchange", () => setTimeout(() => { opPagina.forEach(f => { try { f(); } catch (e) {} }); plan(); nieuw(); }, 30));
    new MutationObserver(nieuw).observe(document.body, { childList: true, subtree: true });
    opPagina.forEach(f => { try { f(); } catch (e) {} });
    plan(); nieuw();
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
    const NIET = "dialog, .matchday, .more-sheet, .zoek-ov, .bw-cover";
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
      const ei = document.querySelector(".bw-ei-pil");
      const boven = (ei ? ei.getBoundingClientRect().height + 8 : 0) + 12;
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

  /* ---------------- 12. Laptop: kantelende tegels, spotlight, magnetische knoppen ---------------- */
  function muiseffecten() {
    if (!muis || rustig) return;
    let kantel = null, magneet = null;
    const loslaten = el => { if (!el) return; el.style.transition = "transform .45s cubic-bezier(.2,.8,.2,1), translate .45s cubic-bezier(.2,.8,.2,1)"; el.style.transform = ""; el.style.translate = ""; setTimeout(() => { if (el !== kantel && el !== magneet) el.style.transition = ""; }, 460); };
    document.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const mx = e.clientX, my = e.clientY;
      const t = e.target instanceof Element ? e.target : null;
      const tegel = t?.closest(".tile, .spel-tegel");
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
    document.documentElement.addEventListener("mouseleave", () => { loslaten(kantel); loslaten(magneet); kantel = magneet = null; });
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

  /* =====================================================================
     Ronde 2
     ===================================================================== */

  /* ---------------- 21. Menubalk verdwijnt bij omlaag scrollen, komt terug bij omhoog ---------------- */
  function verstoppen() {
    const tb = document.querySelector(".tabbar"), nav = document.querySelector("nav.bar");
    let vorige = scrollY, opgeteld = 0;
    opScroll.push(() => {
      const y = scrollY, d = y - vorige; vorige = y;
      const onder = y + innerHeight >= document.documentElement.scrollHeight - 40;
      if (Math.sign(d) !== Math.sign(opgeteld)) opgeteld = 0;
      opgeteld += d;
      let weg = root.classList.contains("bw-balk-weg");
      if (y < 80 || onder || document.body.classList.contains("sheet-open")) weg = false;
      else if (opgeteld > 24) weg = true;
      else if (opgeteld < -16) weg = false;
      root.classList.toggle("bw-balk-weg", weg);
    });
    addEventListener("hashchange", () => root.classList.remove("bw-balk-weg"));
    if (!tb && !nav) return;
  }

  /* ---------------- 22. Glijdend vlakje onder het actieve tabje ---------------- */
  function glijden() {
    const SETS = [[".tabbar", '[aria-current="page"], button[aria-expanded="true"]'], [".seg-switch", '[aria-selected="true"]'], [".md-tabs", '[aria-selected="true"]']];
    const zet = (box, sel) => {
      let v = box.querySelector(":scope > .bw-vlak");
      if (!v) { v = document.createElement("span"); v.className = "bw-vlak"; v.setAttribute("aria-hidden", "true"); box.prepend(v); box.classList.add("bw-glij"); }
      const kandidaten = [...box.querySelectorAll(sel)].filter(x => x.closest(".tabbar, .seg-switch, .md-tabs") === box);
      const a = kandidaten.find(x => x.getAttribute("aria-expanded") === "true") || kandidaten[0];
      if (!a || !a.offsetWidth) { v.style.opacity = 0; return; }
      const eerste = v.style.opacity !== "1";
      if (eerste) v.style.transition = "none";
      v.style.opacity = 1;
      v.style.width = a.offsetWidth + "px"; v.style.height = a.offsetHeight + "px";
      v.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
      if (eerste) requestAnimationFrame(() => { v.style.transition = ""; });
    };
    const alles = () => SETS.forEach(([b, s]) => document.querySelectorAll(b).forEach(box => { if (box.offsetParent !== null || getComputedStyle(box).position === "fixed") zet(box, s); }));
    const mo = new MutationObserver(() => requestAnimationFrame(alles));
    const volg = () => SETS.forEach(([b]) => document.querySelectorAll(b).forEach(box => { if (!box.dataset.bwGevolgd) { box.dataset.bwGevolgd = "1"; mo.observe(box, { attributes: true, subtree: true, attributeFilter: ["aria-current", "aria-selected", "aria-expanded"] }); } }));
    opNieuw.push(() => { volg(); alles(); });
    opPagina.push(() => requestAnimationFrame(alles));
    addEventListener("resize", alles);
    volg(); setTimeout(alles, 300);
  }

  /* ---------------- 23. Dynamic Island: pil bovenin met de volgende wedstrijd, tik om uit te klappen ---------------- */
  function eiland() {
    const el = document.createElement("div");
    el.className = "bw-eiland";
    el.innerHTML = `<button type="button" class="bw-ei-pil" aria-expanded="false" aria-controls="bw-ei-meer"><img src="logo.png" alt=""><span class="bw-ei-t"></span><span class="bw-ei-chip"></span></button>
      <div class="bw-ei-meer" id="bw-ei-meer" hidden><p class="bw-ei-kop"></p><p class="bw-ei-sub"></p>
      <div class="bw-ei-knoppen"><a href="#home" data-bw-naar="wedstrijd">Wedstrijd</a><a href="#toto">Voorspel</a><button type="button" data-bw-boven>Naar boven</button></div></div>`;
    document.body.appendChild(el);
    const pil = el.querySelector(".bw-ei-pil"), meer = el.querySelector(".bw-ei-meer");
    const zet = open => { el.classList.toggle("open", open); pil.setAttribute("aria-expanded", String(open)); meer.hidden = !open; };
    pil.addEventListener("click", () => zet(!el.classList.contains("open")));
    el.querySelector("[data-bw-boven]").addEventListener("click", () => { zet(false); scrollTo({ top: 0, behavior: rustig ? "auto" : "smooth" }); });
    el.querySelector("[data-bw-naar]").addEventListener("click", () => { zet(false); setTimeout(() => document.getElementById("wedstrijd")?.scrollIntoView({ behavior: rustig ? "auto" : "smooth", block: "start" }), 120); });
    el.querySelectorAll(".bw-ei-knoppen a").forEach(a => a.addEventListener("click", () => zet(false)));
    document.addEventListener("click", e => { if (el.classList.contains("open") && !el.contains(e.target)) zet(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") zet(false); });
    const vul = () => {
      let m = null;
      try {
        const vandaag = new Date().toISOString().slice(0, 10);
        m = (DATA.programma || []).filter(x => (isUs(x.thuis) || isUs(x.uit)) && x.datum >= vandaag).sort((a, b) => a.datum.localeCompare(b.datum))[0] || null;
      } catch (e) {}
      if (!m) { el.querySelector(".bw-ei-t").textContent = "Kamelen"; el.querySelector(".bw-ei-chip").textContent = ""; return; }
      const tegen = isUs(m.thuis) ? m.uit : m.thuis;
      const kort = n => { try { return kortTeam(n); } catch (e) { return n; } };
      const dagen = Math.round((new Date(m.datum + "T12:00") - new Date(new Date().toDateString() + " 12:00")) / 864e5);
      el.querySelector(".bw-ei-t").textContent = `${isUs(m.thuis) ? "Thuis" : "Uit"} tegen ${kort(tegen)}`;
      el.querySelector(".bw-ei-chip").textContent = dagen <= 0 ? "Vandaag" : dagen === 1 ? "Morgen" : `${dagen} dagen`;
      let dag = m.datum; try { dag = fmtDay(m.datum); } catch (e) {}
      el.querySelector(".bw-ei-kop").textContent = `${kort(m.thuis)} – ${kort(m.uit)}`;
      el.querySelector(".bw-ei-sub").textContent = `${dag}${m.tijd ? `, ${m.tijd}` : ", tijd nog niet bekend"}`;
    };
    opNieuw.push(vul); vul();
    opScroll.push(() => {
      const hero = document.querySelector(".hero"), h = hero ? hero.offsetHeight : 200;
      const zicht = scrollY > h - 40;
      el.classList.toggle("zicht", zicht);
      if (!zicht && el.classList.contains("open")) zet(false);
    });
  }

  /* ---------------- 24. Plusknop met een waaier van snelle acties ---------------- */
  function waaier() {
    const ACTIES = [
      ["Zoeken", "🔍", () => document.querySelector("[data-zoek-open]")?.click(), "Zoeken"],
      ["Voorspellen", "🔮", "#toto", "Voorspellen"],
      ["Stemmen", "🐪", "#stemmen", "Stemmen"],
      ["Foto", "📷", () => { location.hash = "fotos"; setTimeout(() => { const d = document.querySelector("#fotos .foto-toevoeg"); if (d) { d.open = true; d.scrollIntoView({ block: "center" }); } }, 600); }, "Foto toevoegen"],
      ["Quote", "💬", "#quotes", "Quote toevoegen"]
    ];
    const el = document.createElement("div");
    el.className = "bw-waaier";
    el.innerHTML = `<div class="bw-wa-items">${ACTIES.map(([n, ic, , lang], i) => `<button type="button" class="bw-wa-item" style="--i:${i}" data-i="${i}" tabindex="-1" aria-label="${lang}"><span aria-hidden="true">${ic}</span><em aria-hidden="true">${n}</em></button>`).join("")}</div>
      <button type="button" class="bw-wa-plus" aria-expanded="false" aria-label="Snelle acties"><span aria-hidden="true"></span></button>`;
    document.body.appendChild(el);
    const plus = el.querySelector(".bw-wa-plus");
    let y0 = 0;
    const zet = open => { el.classList.toggle("open", open); plus.setAttribute("aria-expanded", String(open)); el.querySelectorAll(".bw-wa-item").forEach(b => b.tabIndex = open ? 0 : -1); y0 = scrollY; };
    opScroll.push(() => { if (el.classList.contains("open") && Math.abs(scrollY - y0) > 40) zet(false); });
    plus.addEventListener("click", () => zet(!el.classList.contains("open")));
    el.querySelectorAll(".bw-wa-item").forEach(b => b.addEventListener("click", () => {
      const a = ACTIES[+b.dataset.i][2]; zet(false);
      if (typeof a === "function") a(); else location.hash = a.slice(1);
    }));
    document.addEventListener("click", e => { if (el.classList.contains("open") && (!el.contains(e.target) || e.target === el)) zet(false); });
    addEventListener("keydown", e => { if (e.key === "Escape") zet(false); });
    opPagina.push(() => { zet(false); });
  }

  /* ---------------- 25. Kamelenspoor: een pad dat meeloopt terwijl je over home scrollt (laptop) ---------------- */
  function spoor() {
    if (rustig) return;
    const main = document.querySelector("#view-home main"); if (!main) return;
    const box = document.createElement("div");
    box.className = "bw-pad"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = `<svg><path class="achter"/><path class="voor"/></svg><img src="logo.png" alt="">`;
    document.body.appendChild(box);
    const svg = box.querySelector("svg"), achter = svg.querySelector(".achter"), voor = svg.querySelector(".voor"), kameel = box.querySelector("img");
    let L = 0, maat = "";
    const bouw = () => {
      const r = main.getBoundingClientRect(), marge = r.left;
      const aan = pagina() === "home" && marge >= 90 && innerWidth >= 1100;
      box.hidden = !aan; if (!aan) return;
      const top = r.top + scrollY, h = main.offsetHeight, w = Math.min(110, marge - 16);
      const nieuw = `${top}|${h}|${w}`; if (nieuw === maat) return; maat = nieuw;
      Object.assign(box.style, { top: top + "px", height: h + "px", left: (marge - w - 8) + "px", width: w + "px" });
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.setAttribute("width", w); svg.setAttribute("height", h);
      let d = `M ${w * .6} 0`, stap = 260;
      for (let y = 0, i = 0; y < h; y += stap, i++) {
        const x1 = i % 2 ? w * .15 : w * .85, x2 = i % 2 ? w * .85 : w * .15;
        d += ` C ${x1} ${y + stap * .35}, ${x2} ${y + stap * .65}, ${w * .5} ${Math.min(h, y + stap)}`;
      }
      achter.setAttribute("d", d); voor.setAttribute("d", d);
      L = voor.getTotalLength(); voor.style.strokeDasharray = `${L}`;
    };
    const teken = () => {
      if (box.hidden || !L) return;
      const r = main.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .55 - r.top) / r.height));
      voor.style.strokeDashoffset = L * (1 - p);
      const pt = voor.getPointAtLength(L * p), pt2 = voor.getPointAtLength(Math.min(L, L * p + 2));
      kameel.style.transform = `translate(${pt.x - 16}px,${pt.y - 26}px) scaleX(${pt2.x < pt.x ? -1 : 1})`;
    };
    opNieuw.push(() => { bouw(); teken(); }); opPagina.push(() => { maat = ""; bouw(); teken(); });
    opScroll.push(teken); addEventListener("resize", () => { maat = ""; bouw(); teken(); });
  }

  /* ---------------- 26. Snel scrollen: foto's kantelen licht mee ---------------- */
  function snelheid() {
    if (rustig) return;
    let vorige = scrollY, t0 = performance.now(), v = 0, klok = null;
    opScroll.push(() => {
      const nu = performance.now(), y = scrollY, dt = Math.max(16, nu - t0);
      const snel = (y - vorige) / dt; vorige = y; t0 = nu;
      v = v * .6 + snel * .4;
      root.style.setProperty("--bw-snel", Math.max(-1, Math.min(1, v / 3)).toFixed(3));
      clearTimeout(klok); klok = setTimeout(() => { v = 0; root.style.setProperty("--bw-snel", 0); }, 90);
    });
  }

  /* ---------------- 27. Foto's: wazig naar scherp, masonry, coverflow met langzaam inzoomen ---------------- */
  function fotos() {
    const wazig = img => {
      if (img.dataset.bwWazig) return; img.dataset.bwWazig = "1";
      if (img.complete && img.naturalWidth) return;
      img.classList.add("bw-wazig");
      const klaar = () => img.classList.remove("bw-wazig");
      img.addEventListener("load", klaar, { once: true }); img.addEventListener("error", klaar, { once: true });
    };
    opNieuw.push(() => document.querySelectorAll("#fotos img, .bw-cover img, .lb img, dialog img").forEach(wazig));

    const fotosBox = document.getElementById("fotos"); if (!fotosBox) return;
    const cf = document.createElement("section");
    cf.className = "bw-cover"; cf.setAttribute("aria-label", "Nieuwste foto's"); cf.hidden = true;
    fotosBox.before(cf);
    let vorige = "";
    const bouw = () => {
      const lijst = [...fotosBox.querySelectorAll(".foto:not(.is-video) .foto-open img")].slice(0, 12);
      const sleutel = lijst.map(i => i.getAttribute("src")).join("|");
      if (sleutel === vorige) return; vorige = sleutel;
      if (lijst.length < 3) { cf.hidden = true; cf.innerHTML = ""; return; }
      cf.hidden = false;
      cf.innerHTML = `<h2 class="bw-cover-h">Nieuwste foto's</h2><div class="bw-cover-baan">${lijst.map((img, n) => `<button type="button" class="bw-cover-kaart" data-i="${img.closest(".foto-open").dataset.i}" aria-label="${esc2(img.alt)}"><img src="${esc2(img.getAttribute("src"))}" alt="" referrerpolicy="no-referrer" loading="lazy"></button>`).join("")}</div>`;
      const baan = cf.querySelector(".bw-cover-baan");
      baan.querySelectorAll(".bw-cover-kaart").forEach(k => k.addEventListener("click", () => {
        draai();
        const midden = k.classList.contains("midden");
        if (!midden && !rustig) { k.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); return; }
        fotosBox.querySelector(`.foto-open[data-i="${k.dataset.i}"]`)?.click();
      }));
      const draai = () => {
        const br = baan.getBoundingClientRect(), mid = br.left + br.width / 2;
        let beste = null, min = 1e9;
        baan.querySelectorAll(".bw-cover-kaart").forEach(k => {
          const r = k.getBoundingClientRect(), d = (r.left + r.width / 2 - mid) / r.width;
          const c = Math.max(-2.2, Math.min(2.2, d));
          k.style.transform = rustig ? "" : `perspective(900px) rotateY(${c * -38}deg) translateZ(${-Math.abs(c) * 70}px) scale(${1 - Math.min(1, Math.abs(c)) * .12})`;
          k.style.zIndex = String(100 - Math.round(Math.abs(c) * 10));
          if (Math.abs(d) < min) { min = Math.abs(d); beste = k; }
        });
        baan.querySelectorAll(".midden").forEach(k => k !== beste && k.classList.remove("midden"));
        beste?.classList.add("midden");
      };
      baan.addEventListener("scroll", () => requestAnimationFrame(draai), { passive: true });
      requestAnimationFrame(draai);
    };
    opNieuw.push(bouw);
  }

  /* ---------------- 28. Grafieken en balken groeien in beeld ---------------- */
  function grafieken() {
    if (rustig) return;
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const el = e.target;
      if (el.tagName.toLowerCase() === "svg") {
        el.querySelectorAll("path.ser, path.other").forEach((p, i) => {
          if (!p.getTotalLength) return;
          const L = p.getTotalLength();
          p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect();
          p.style.transition = `stroke-dashoffset ${p.classList.contains("ser") ? 1.6 : 1.1}s cubic-bezier(.45,.05,.25,1) ${i * 25}ms`;
          p.style.strokeDashoffset = 0;
          setTimeout(() => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; p.style.transition = ""; }, 1900);
        });
        el.querySelectorAll("rect").forEach((r, i) => { r.style.animationDelay = `${i * 40}ms`; r.classList.add("bw-staaf"); });
        el.classList.add("bw-grafiek-in");
      } else el.classList.add("bw-groei");
    }), { threshold: .3 });
    const gevolgd = new WeakSet();
    const zoek = () => document.querySelectorAll("svg#chart, svg.lg-svg, .obar, .wbar .track, .kz-bar, .tap-progress").forEach(el => {
      const sleutel = el.tagName.toLowerCase() === "svg" ? el.firstElementChild : el;
      if (!sleutel || gevolgd.has(sleutel)) return; gevolgd.add(sleutel);
      io.unobserve(el); io.observe(el);
    });
    opNieuw.push(zoek);
  }

  /* ---------------- 29. Seizoen in vakjes (heatmap-kalender) op de stand-pagina ---------------- */
  function kalender() {
    const anker = document.getElementById("h-seizoen")?.closest(".card");
    if (!anker) return;
    const kaart = document.createElement("section");
    kaart.className = "card wide bw-kal"; kaart.dataset.page = "stand"; kaart.setAttribute("aria-labelledby", "bw-kal-h");
    kaart.hidden = pagina() !== "stand";
    anker.after(kaart);
    let vorige = "";
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const bouw = () => {
      let ons = [];
      try { ons = [...(DATA.uitslagen || []), ...(DATA.programma || [])].filter(m => isUs(m.thuis) || isUs(m.uit)); } catch (e) { return; }
      if (!ons.length) return;
      const sleutel = ons.map(m => m.datum + m.score).join(); if (sleutel === vorige) return; vorige = sleutel;
      const per = new Map(); ons.forEach(m => { if (!per.has(m.datum) || m.score) per.set(m.datum, m); });
      const data = [...per.keys()].sort();
      const begin = new Date(data[0] + "T12:00"), eind = new Date(data[data.length - 1] + "T12:00");
      begin.setDate(begin.getDate() - ((begin.getDay() + 6) % 7));
      const vandaag = iso(new Date());
      const kolommen = []; let maandLabels = "";
      for (let w = new Date(begin), k = 0; w <= eind; w.setDate(w.getDate() + 7), k++) {
        const cellen = [];
        for (let d = 0; d < 7; d++) {
          const dag = new Date(w); dag.setDate(dag.getDate() + d);
          const s = iso(dag), m = per.get(s);
          let cls = "leeg", titel = "";
          let label = s; try { label = fmtDay(s, { weekday: "short", day: "numeric", month: "short" }); } catch (e) {}
          if (m) {
            const us = isUs(m.thuis) ? m.thuis : m.uit, uitslag = m.score ? resultFor(m, us) : null;
            const kort = n => { try { return kortTeam(n); } catch (e) { return n; } };
            cls = uitslag === "W" ? "w" : uitslag === "G" ? "g" : uitslag === "V" ? "v" : "straks";
            titel = `${label}: ${kort(m.thuis)} ${m.score ? m.score.replace("-", "–") : "–"} ${kort(m.uit)}${uitslag ? "" : " (nog te spelen)"}`;
          } else if (s === vandaag) cls = "leeg nu";
          cellen.push(`<i class="${cls}"${titel ? ` title="${esc2(titel)}" tabindex="0" role="img" aria-label="${esc2(titel)}"` : ""}></i>`);
        }
        if (w.getDate() <= 7) maandLabels += `<span style="grid-column:${k + 1}">${w.toLocaleDateString("nl-NL", { month: "short" })}</span>`;
        kolommen.push(`<div class="bw-kal-week">${cellen.join("")}</div>`);
      }
      kaart.innerHTML = `<div class="card-head"><div><h2 id="bw-kal-h">Seizoen in vakjes</h2><p>Elk vakje is een dag, gekleurd op de uitslag van de Kamelen</p></div></div>
        <div class="bw-kal-scroll"><div class="bw-kal-maanden" style="grid-template-columns:repeat(${kolommen.length},var(--vak))">${maandLabels}</div><div class="bw-kal-raster">${kolommen.join("")}</div></div>
        <p class="bw-kal-uitleg"><span><i class="w"></i>gewonnen</span><span><i class="g"></i>gelijk</span><span><i class="v"></i>verloren</span><span><i class="straks"></i>nog te spelen</span></p>
        <p class="bw-kal-tip" aria-live="polite"></p>`;
      const tip = kaart.querySelector(".bw-kal-tip");
      kaart.querySelectorAll("i[title]").forEach(c => { const toon = () => { tip.textContent = c.title; }; c.addEventListener("click", toon); c.addEventListener("focus", toon); c.addEventListener("mouseenter", toon); });
    };
    opNieuw.push(bouw); bouw();
  }

  /* ---------------- 30. Vasthouden om te bevestigen (uitloggen, dat had nog geen controlevraag) ---------------- */
  function vasthouden() {
    const SEL = "[data-uitloggen]";
    const DUUR = 700;
    let doorlaten = null, klok = null, bezig = null, hint = null;
    const stop = () => { clearTimeout(klok); bezig?.classList.remove("bw-houdt"); bezig = null; };
    addEventListener("pointerdown", e => {
      const el = e.target instanceof Element ? e.target.closest(SEL) : null; if (!el || e.button > 0) return;
      bezig = el; el.style.setProperty("--bw-duur", DUUR + "ms"); el.classList.add("bw-vasthoud", "bw-houdt");
      klok = setTimeout(() => { el.classList.remove("bw-houdt"); el.classList.add("bw-bevestigd"); setTimeout(() => el.classList.remove("bw-bevestigd"), 500); doorlaten = el; el.click(); doorlaten = null; bezig = null; }, DUUR);
    }, true);
    ["pointerup", "pointercancel"].forEach(t => addEventListener(t, stop, true));
    addEventListener("pointerleave", e => { if (bezig && e.target === bezig) stop(); }, true);
    addEventListener("click", e => {
      const el = e.target instanceof Element ? e.target.closest(SEL) : null; if (!el) return;
      if (el === doorlaten || e.detail === 0) return;          /* na vasthouden, of met het toetsenbord: gewoon door */
      e.preventDefault(); e.stopImmediatePropagation();
      el.classList.add("bw-vasthoud");
      hint?.remove(); hint = document.createElement("span"); hint.className = "bw-houd-hint"; hint.textContent = "Houd vast om te bevestigen";
      el.appendChild(hint); setTimeout(() => hint?.remove(), 1600);
    }, true);
    document.querySelectorAll(SEL).forEach(el => el.classList.add("bw-vasthoud"));
    opNieuw.push(() => document.querySelectorAll(SEL).forEach(el => el.classList.add("bw-vasthoud")));
  }

  /* ---------------- 31. Kraskaart: kras de uitslag van kameel en ezel vrij ---------------- */
  function kraskaart() {
    const doe = () => {
      const blok = document.querySelector("#stemmen .tt-played"); if (!blok || blok.querySelector(".bw-kras")) return;
      const kop = blok.querySelector(".tt-ph"); if (!kop) return;
      const sleutel = "bw-kras-" + kop.textContent.replace(/\s+/g, " ").trim().slice(0, 60);
      try { if (localStorage.getItem(sleutel)) return; } catch (e) { return; }
      blok.classList.add("bw-krasblok");
      const top = kop.offsetTop + kop.offsetHeight + 6, h = blok.offsetHeight - top, w = blok.offsetWidth;
      if (h < 40 || w < 100) return;
      const laag = document.createElement("div"); laag.className = "bw-kras"; laag.style.top = top + "px"; laag.style.height = h + "px";
      laag.innerHTML = `<canvas></canvas><button type="button" class="bw-kras-sla">Gewoon tonen</button>`;
      blok.appendChild(laag);
      const c = laag.querySelector("canvas"), dpr = Math.min(2, devicePixelRatio || 1);
      c.width = w * dpr; c.height = h * dpr; c.style.width = w + "px"; c.style.height = h + "px";
      const x = c.getContext("2d"); x.scale(dpr, dpr);
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f2b233"); g.addColorStop(1, "#f08c1c");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .25})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.fillStyle = "#163650"; x.textAlign = "center"; x.font = "800 18px DM Sans, sans-serif";
      x.fillText("Kras de kameel en ezel vrij", w / 2, h / 2 - 2);
      x.font = "600 13px DM Sans, sans-serif"; x.fillText("met je vinger of muis", w / 2, h / 2 + 18);
      x.globalCompositeOperation = "destination-out";
      let neer = false, gekrast = 0;
      const klaar = () => { try { localStorage.setItem(sleutel, "1"); } catch (e) {} laag.classList.add("weg"); setTimeout(() => { laag.remove(); blok.classList.remove("bw-krasblok"); }, 450); confetti(); };
      const kras = e => {
        const r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        x.beginPath(); x.arc(px, py, 22, 0, Math.PI * 2); x.fill();
        if (++gekrast % 12 === 0) {
          const d = x.getImageData(0, 0, c.width, c.height).data; let leeg = 0;
          for (let i = 3; i < d.length; i += 64) if (d[i] < 20) leeg++;
          if (leeg / (d.length / 64) > .5) klaar();
        }
      };
      c.addEventListener("pointerdown", e => { neer = true; c.setPointerCapture(e.pointerId); kras(e); });
      c.addEventListener("pointermove", e => { if (neer) kras(e); });
      c.addEventListener("pointerup", () => { neer = false; });
      laag.querySelector(".bw-kras-sla").addEventListener("click", klaar);
    };
    opNieuw.push(() => { if (pagina() === "stemmen") doe(); });
    opPagina.push(() => { if (pagina() === "stemmen") setTimeout(doe, 300); });
  }

  /* ---------------- 32. Badges draaien rond als een munt ---------------- */
  function badges() {
    if (rustig) return;
    const io = new IntersectionObserver(entries => entries.forEach((e, i) => {
      if (!e.isIntersecting) return; io.unobserve(e.target);
      const ic = e.target; ic.style.animationDelay = `${(i % 8) * 90}ms`; ic.classList.add("bw-munt");
    }), { threshold: .8 });
    const gevolgd = new WeakSet();
    opNieuw.push(() => document.querySelectorAll(".bdg:not(.uit) .ic").forEach(ic => { if (!gevolgd.has(ic)) { gevolgd.add(ic); io.observe(ic); } }));
    document.addEventListener("click", e => {
      const b = e.target instanceof Element ? e.target.closest(".bdg:not(.uit)") : null; if (!b) return;
      const ic = b.querySelector(".ic"); if (!ic) return;
      ic.classList.remove("bw-munt"); ic.style.animationDelay = "0ms"; void ic.offsetWidth; ic.classList.add("bw-munt");
    });
  }

  /* ---------------- 33. Mascotte bij Hoger of lager: leeft mee met je antwoord ---------------- */
  function mascotte() {
    const v = document.getElementById("view-hoger"); if (!v) return;
    const m = document.createElement("div");
    m.className = "bw-mascotte"; m.setAttribute("aria-hidden", "true");
    m.innerHTML = `<span class="bw-ma-ballon"></span><img src="logo.png" alt="">`;
    const pg = v.querySelector(".page") || v; pg.classList.add("bw-ma-houder"); pg.appendChild(m);
    const plaats = () => { const kaart = v.querySelector(".hl-spel")?.closest(".card") || v.querySelector(".hl-spel"); if (kaart) m.style.top = (kaart.getBoundingClientRect().top - pg.getBoundingClientRect().top - 44) + "px"; };
    const ballon = m.querySelector(".bw-ma-ballon");
    const GOED = ["Lekker!", "Kameel!", "Die zat!", "Ga zo door!", "Slim hoor"], FOUT = ["Bak trekken!", "Auw…", "Proost dan maar", "Ezel!", "Volgende beter"];
    const zeg = (lijst, cls) => {
      ballon.textContent = lijst[(Math.random() * lijst.length) | 0];
      m.classList.remove("blij", "sip"); void m.offsetWidth; m.classList.add(cls, "praat");
      clearTimeout(m._k); m._k = setTimeout(() => m.classList.remove("praat"), 1500);
    };
    let laatste = "";
    new MutationObserver(() => {
      const spel = v.querySelector(".hl-spel");
      m.classList.toggle("zicht", pagina() === "hoger" && !!spel);
      if (spel) plaats();
      const u = v.querySelector(".hl-uitslag");
      const sleutel = u ? u.className + (v.querySelector(".hl-kaart.goed, .hl-kaart.fout .hl-t")?.textContent || "") : "";
      if (u && sleutel !== laatste) zeg(u.classList.contains("goed") ? GOED : FOUT, u.classList.contains("goed") ? "blij" : "sip");
      laatste = sleutel;
    }).observe(v, { childList: true, subtree: true });
    opPagina.push(() => { const spel = !!v.querySelector(".hl-spel"); m.classList.toggle("zicht", pagina() === "hoger" && spel); if (spel) requestAnimationFrame(plaats); });
    addEventListener("resize", plaats);
    if (muis) document.addEventListener("pointermove", e => {
      if (!m.classList.contains("zicht")) return;
      const r = m.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      m.style.setProperty("--kijk", dx < 0 ? -1 : 1);
      m.style.setProperty("--knik", `${Math.max(-12, Math.min(12, dy / 30))}deg`);
    }, { passive: true });
  }

  /* ---------------- 34. Deelkaart: een plaatje van je resultaat voor Instagram ---------------- */
  async function maakDeelkaart({ titel, groot, grootLabel, regels, bestand }) {
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    try { await Promise.all([document.fonts.load('400 120px "DM Serif Display"'), document.fonts.load('700 40px "DM Sans"')]); } catch (e) {}
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1d4566"); g.addColorStop(1, "#163650");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "rgba(240,140,28,.18)"; x.beginPath(); x.arc(W * .85, H * .12, 380, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(242,178,51,.12)"; x.beginPath(); x.arc(W * .1, H * .95, 420, 0, Math.PI * 2); x.fill();
    const logo = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = "logo.png"; });
    if (logo) x.drawImage(logo, 80, 90, 190, 190 * logo.height / logo.width);
    x.fillStyle = "#b9d8e8"; x.font = '700 40px "DM Sans", sans-serif'; x.fillText("Kamelen, GCHC Heren 13", 80, 360);
    x.fillStyle = "#fff"; x.font = '400 92px "DM Serif Display", Georgia, serif'; x.fillText(titel, 80, 470);
    x.fillStyle = "#f2b233"; x.font = '400 400px "DM Serif Display", Georgia, serif'; x.fillText(String(groot), 70, 860);
    x.fillStyle = "#fff"; x.font = '700 48px "DM Sans", sans-serif'; x.fillText(grootLabel, 84, 940);
    x.font = '500 42px "DM Sans", sans-serif';
    regels.forEach(([k, val], i) => {
      const y = 1060 + i * 70;
      x.fillStyle = "rgba(255,255,255,.7)"; x.fillText(k, 84, y);
      x.fillStyle = "#fff"; x.textAlign = "right"; x.fillText(String(val), W - 84, y); x.textAlign = "left";
    });
    x.fillStyle = "rgba(255,255,255,.55)"; x.font = '600 34px "DM Sans", sans-serif'; x.fillText("kamelenhockey.github.io/kamelen", 84, H - 70);
    x.fillStyle = "#f08c1c"; x.fillRect(0, H - 22, W, 22);
    const blob = await new Promise(r => c.toBlob(r, "image/png"));
    if (!blob) return;
    const file = new File([blob], bestand, { type: "image/png" });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: titel }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = bestand; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function deelkaarten() {
    const knop = (tekst, doe) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn ghost bw-deel"; b.textContent = tekst; b.addEventListener("click", doe); return b; };
    opNieuw.push(() => {
      const eind = document.querySelector("#view-hoger .hl-eind");
      if (eind && !eind.querySelector(".bw-deel")) {
        const getal = t => eind.querySelector(`.hl-lijst li:nth-child(${t}) em`)?.textContent || "0";
        eind.appendChild(knop("📸 Deel je score", () => maakDeelkaart({ titel: "Hoger of lager", groot: getal(3), grootLabel: "goed op rij", regels: [["Kaarten gespeeld", getal(1)], ["Bakken getrokken", getal(2)]], bestand: "kamelen-hoger-of-lager.png" })));
      }
      const grid = document.querySelector("#view-statistieken .mijn-grid");
      const sec = grid?.closest(".card, section");
      if (grid && sec && !sec.querySelector(".bw-deel")) {
        const cellen = [...grid.children].map(c => [c.querySelector(".k")?.textContent.trim() || "", c.querySelector(".v")?.textContent.trim() || ""]).filter(([k, v]) => k && v);
        const naam = window.IK?.naam || "";
        const hoofd = cellen.find(([k]) => /wedstrijd/i.test(k)) || cellen[0] || ["", "0"];
        grid.after(knop("📸 Deel je seizoen", () => maakDeelkaart({ titel: naam ? `Seizoen van ${naam}` : "Mijn seizoen", groot: hoofd[1], grootLabel: hoofd[0].toLowerCase(), regels: cellen.filter(c => c !== hoofd).slice(0, 4), bestand: "kamelen-mijn-seizoen.png" })));
      }
    });
  }

  /* ---------------- 35. Easter egg: tik 5 keer op het logo en het regent kamelen (gooien mag) ---------------- */
  function paasei() {
    const logo = document.querySelector(".hero .wrap > img, .hero .dp-logo-box > img"); if (!logo) return;
    let tikken = [], bezig = false;
    logo.addEventListener("click", () => {
      const nu = Date.now(); tikken = tikken.filter(t => nu - t < 2000); tikken.push(nu);
      logo.classList.remove("bw-tikje"); void logo.offsetWidth; logo.classList.add("bw-tikje");
      if (tikken.length >= 5 && !bezig) { tikken = []; regen(); }
    });
    function regen() {
      bezig = true;
      const veld = document.createElement("div"); veld.className = "bw-regen";
      veld.innerHTML = `<button type="button" class="bw-regen-x">Klaar met gooien</button>`;
      document.body.appendChild(veld);
      const N = rustig ? 4 : 9, S = Math.min(110, innerWidth / 5);
      const k = Array.from({ length: N }, (_, i) => {
        const el = document.createElement("img"); el.src = "logo.png"; el.alt = ""; el.draggable = false; el.className = "bw-regen-k"; el.style.width = S + "px"; veld.appendChild(el);
        return { el, x: Math.random() * (innerWidth - S), y: -S - i * 70, vx: (Math.random() - .5) * 6, vy: 0, r: 0, vr: (Math.random() - .5) * 8, vast: false };
      });
      let pak = null, px = 0, py = 0, lx = 0, ly = 0, lt = 0, loopt = true;
      const bodem = () => innerHeight - S * .8 - (innerWidth <= 760 ? 70 : 10);
      veld.addEventListener("pointerdown", e => {
        const i = k.findIndex(o => o.el === e.target); if (i < 0) return;
        pak = k[i]; pak.vast = true; px = e.clientX - pak.x; py = e.clientY - pak.y; lx = e.clientX; ly = e.clientY; lt = performance.now();
        try { e.target.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
      });
      veld.addEventListener("pointermove", e => {
        if (!pak) return; const nu = performance.now(), dt = Math.max(8, nu - lt);
        pak.vx = (e.clientX - lx) / dt * 16; pak.vy = (e.clientY - ly) / dt * 16; lx = e.clientX; ly = e.clientY; lt = nu;
        pak.x = e.clientX - px; pak.y = e.clientY - py;
      });
      const los = () => { if (pak) { pak.vast = false; pak.vr = pak.vx * .8; pak = null; } };
      veld.addEventListener("pointerup", los); veld.addEventListener("pointercancel", los);
      const stap = () => {
        if (!loopt) return;
        const b = bodem();
        k.forEach(o => {
          if (!o.vast) {
            o.vy += .55; o.x += o.vx; o.y += o.vy; o.r += o.vr;
            if (o.y > b) { o.y = b; o.vy *= -.55; o.vx *= .9; o.vr *= .8; if (Math.abs(o.vy) < 1) o.vy = 0; }
            if (o.x < 0) { o.x = 0; o.vx *= -.7; } if (o.x > innerWidth - S) { o.x = innerWidth - S; o.vx *= -.7; }
            if (o.y < -S * 3) o.vy = Math.abs(o.vy) * .5;
          }
          o.el.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`;
        });
        requestAnimationFrame(stap);
      };
      requestAnimationFrame(stap);
      const weg = () => { loopt = false; veld.classList.add("weg"); setTimeout(() => { veld.remove(); bezig = false; }, 400); };
      veld.querySelector(".bw-regen-x").addEventListener("click", weg);
      setTimeout(weg, 20000);
    }
  }

  window.__bwStart = start;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
