/* =====================================================================
   Proefdesign "Thuisscherm" (alleen met ?design=nieuw, uit met ?design=oud)
   De app wordt opgebouwd als een telefoon:
   - home = een thuisscherm met de woestijnfoto als achtergrond, een begroeting,
     widgets (volgende wedstrijd, stand, liters ...) en een raster met app-icoontjes
   - elke pagina opent als een "app" met bovenin  ‹ Home  en een grote titel
   - de menubalk onderin is een zwevend dock
   Dit script verplaatst alleen bestaande onderdelen naar een andere plek en voegt
   snelkoppelingen toe. Alle knoppen houden hun eigen werking: snelkoppelingen naar
   bijzondere menu-items klikken gewoon het echte menu-item aan.
   ===================================================================== */
(function () {
  const root = document.documentElement;
  let klaar = false;

  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const tabIcoon = (sel) => document.querySelector(`.tabbar ${sel} svg`)?.innerHTML || "";
  const ICOON = {
    wedstrijden: () => tabIcoon("#tab-competitie"),
    stand: () => '<path d="M3 20h18M5 20v-6h4v6M10 20V8h4v12M15 20v-9h4v9"/>',
    toto: () => tabIcoon('[href="#toto"]'),
    stemmen: () => tabIcoon('[href="#stemmen"]'),
    liters: () => '<path d="M6 8h9v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M15 10h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M6 8c0-2 1.5-3 3-3 .8-1.2 3.4-1.3 4.2.2C15 5 16 6.3 15 8"/>',
    topscorers: () => '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4"/>',
    spelers: () => '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14c2.5.2 4.5 2.3 4.5 5"/>',
    statistieken: () => '<path d="M4 20V11M10 20V4M16 20v-7M2 20h20"/>',
    spellen: () => tabIcoon('[data-tab-groep^="spellen"]'),
    fotos: () => '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l2-3h4l2 3"/><circle cx="12" cy="13.5" r="3.5"/>',
    quotes: () => '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    voorspeller: () => '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    regels: () => '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    ideeen: () => '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    seizoenen: () => '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10h14V9M10 13h4"/>',
    wrapped: () => '<rect x="3" y="9" width="18" height="11" rx="1"/><path d="M3 13h18M12 9v11M12 9C10.5 5 6 5 6 7.5S10 9 12 9zM12 9c1.5-4 6-4 6-1.5S14 9 12 9z"/>'
  };
  /* [naam, link of menu-item, kleur, icoon] */
  const APPS = [
    ["Wedstrijden", "#wedstrijden", "nacht", "wedstrijden"],
    ["Stand", "#stand", "nacht", "stand"],
    ["Scorito", "#toto", "kameel", "toto"],
    ["Kameel & ezel", "#stemmen", "kameel", "stemmen"],
    ["Liters", "#liters", "pils", "liters"],
    ["Topscorers", "#topscorers", "tegel", "topscorers"],
    ["Spelers", "#spelers", "tegel", "spelers"],
    ["Statistieken", "#statistieken", "tegel", "statistieken"],
    ["Spellen", "#spellen", "kameel", "spellen"],
    ["Foto's", "#fotos", "wit", "fotos"],
    ["Quotes", "#quotes", "wit", "quotes"],
    ["Voorspeller", "#voorspeller", "nacht", "voorspeller"],
    ["Regels", "#regels", "wit", "regels"],
    ["Ideeënbox", "#ideeen", "pils", "ideeen"],
    ["Seizoenen", "[data-archief-open]", "wit", "seizoenen"],
    ["Wrapped", "[data-wrapped]", "kameel", "wrapped"]
  ];
  const TITELS = { wedstrijden: "Wedstrijden", stand: "Stand", topscorers: "Topscorers", liters: "Liters" };

  const groet = () => {
    const u = new Date().getHours();
    const deel = u < 6 ? "Goedenacht" : u < 12 ? "Goedemorgen" : u < 18 ? "Goedemiddag" : "Goedenavond";
    const naam = window.IK?.naam;
    return naam ? `${deel}, ${naam}` : deel;
  };

  function bouw() {
    if (klaar || !root.classList.contains("th") || !document.body) return;
    klaar = true;
    document.body.classList.add("th-aan");
    document.body.classList.remove("camel-proef");

    /* 1. Bovenbalk: terug naar home, de titel, en de bestaande knoppen (verversen, zoeken, profiel) */
    const top = document.createElement("header");
    top.className = "th-top";
    top.innerHTML = `<a class="th-terug" href="#home">${svg('<path d="M15 5l-7 7 7 7"/>')}<span>Home</span></a><div class="th-titel" aria-hidden="true"></div><div class="th-rechts"></div>`;
    document.body.prepend(top);
    const acties = document.querySelector(".hero-acties");
    if (acties) top.querySelector(".th-rechts").appendChild(acties);

    /* 2. Begroeting bovenaan het thuisscherm; de competitienaam en de statbalk verhuizen mee */
    const vh = document.getElementById("view-home");
    const hallo = document.createElement("section");
    hallo.className = "th-hallo";
    hallo.setAttribute("aria-label", "Welkom");
    hallo.innerHTML = `<p class="th-datum"></p><h1 class="th-groet"></h1>`;
    const liga = document.getElementById("league"); if (liga) hallo.appendChild(liga);
    const stats = document.getElementById("stats"); if (stats) hallo.appendChild(stats);
    vh?.prepend(hallo);
    const zetGroet = () => {
      const d = new Date().toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });
      hallo.querySelector(".th-datum").textContent = d.charAt(0).toUpperCase() + d.slice(1);
      hallo.querySelector(".th-groet").textContent = groet();
    };
    zetGroet(); setInterval(zetGroet, 60000);

    /* 3. App-icoontjes onder de kleine widgets */
    const apps = document.createElement("section");
    apps.className = "th-apps";
    apps.dataset.page = "home";
    apps.setAttribute("aria-label", "Alle onderdelen");
    apps.innerHTML = APPS.map(([naam, doel, kleur, ic]) => {
      const href = doel.startsWith("#") ? doel : "#";
      const extra = doel.startsWith("#") ? "" : ` data-th-proxy="${doel.replace(/"/g, "&quot;")}"`;
      return `<a class="th-app" href="${href}"${extra}><span class="th-ic th-${kleur}">${svg(ICOON[ic]())}</span><span class="th-naam">${naam}</span></a>`;
    }).join("");
    apps.querySelectorAll("[data-th-proxy]").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      document.querySelector(`#more-sheet ${a.dataset.thProxy}`)?.click();
    }));
    /* snelkoppelingen verdwijnen als het echte menu-item verborgen is (bv. Wrapped buiten het seizoenseinde) */
    const volgMenu = () => apps.querySelectorAll("[data-th-proxy]").forEach(a => {
      const t = document.querySelector(`#more-sheet ${a.dataset.thProxy}`);
      a.hidden = !t || t.hidden || t.style.display === "none";
    });
    volgMenu();
    const msh = document.getElementById("more-sheet");
    if (msh) new MutationObserver(volgMenu).observe(msh, { subtree: true, attributes: true, attributeFilter: ["style", "hidden"] });
    const dash = document.getElementById("dash");
    if (dash) dash.after(apps); else document.querySelector("#view-home main")?.prepend(apps);

    /* 4. Achtergrond van het thuisscherm: dezelfde woestijnfoto als nu */
    const foto = document.querySelector(".hero-foto");
    const zetBehang = () => { const s = foto?.currentSrc || foto?.getAttribute("src"); if (s) document.body.style.setProperty("--th-behang", `url("${s}")`); };
    zetBehang(); foto?.addEventListener("load", zetBehang);
    if (foto) new MutationObserver(zetBehang).observe(foto, { attributes: true, attributeFilter: ["src", "srcset"] });

    /* 5. Titel in de bovenbalk volgt de pagina; kleine titel zodra je voorbij de grote scrolt */
    const titel = top.querySelector(".th-titel");
    const zetTitel = () => {
      const p = document.body.dataset.page || "home";
      const h1 = document.querySelector(`#view-${p} .page-head h1`);
      titel.textContent = p === "home" ? "" : (h1?.textContent.trim() || TITELS[p] || "");
      apps.hidden = p !== "home";
      top.classList.toggle("op-home", p === "home");
      opScroll();
    };
    const opScroll = () => top.classList.toggle("gescrold", window.scrollY > 56);
    addEventListener("hashchange", () => setTimeout(zetTitel, 0));
    addEventListener("scroll", opScroll, { passive: true });
    zetTitel();

    /* 6. Proefdesign uitzetten: onderaan het thuisscherm en in Meer, in plaats van een zwevende knop */
    const uit = () => { try { localStorage.removeItem("kamelen-proefdesign"); } catch (e) {} location.href = location.pathname + location.hash; };
    const voet = document.createElement("p");
    voet.className = "th-voet"; voet.dataset.page = "home";
    voet.innerHTML = `Je bekijkt het proefdesign. <button type="button">Terug naar het gewone design</button>`;
    voet.querySelector("button").addEventListener("click", uit);
    voet.hidden = (document.body.dataset.page || "home") !== "home";
    apps.after(voet);
    const ms = document.getElementById("more-sheet");
    if (ms) { const a = document.createElement("a"); a.href = "#"; a.className = "th-ms-uit"; a.textContent = "Proefdesign uitzetten"; a.addEventListener("click", e => { e.preventDefault(); uit(); }); ms.appendChild(a); }
    root.classList.add("th-klaar");
  }

  window.__thStart = bouw;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bouw); else bouw();
})();
