/**
 * Kamelen – opslag voor de toto en de stemming "kameel en ezel van de dag".
 * Tabbladen: "Voorspellingen", "Stemmen" en "Gesloten" (welke stemmingen de beheerder heeft gesloten),
 * "Push" (telefoons met meldingen), "Fotos" en "Quotes". Foto's komen in de Drive-map "Kamelen foto's".
 * Scores en stemmen blijven verborgen tot de aftrap (toto) of tot de beheerder de stemming sluit.
 */
/* Persoonlijke codes: wie inlogt met een code IS die speler. Namen die de site meestuurt worden genegeerd. */
const SPELERCODES = {
  // "KameelMini1234": "Mini",
};
/* Coaches: mogen alles (stemmen, toto, foto's, quotes), maar je kunt niet op hen stemmen als kameel of ezel */
const COACHCODES = {
  // "CoachNaam": "Naam",
};
/* Invallers en oud-Kamelen: mogen stemmen (als ze meespeelden), foto's en quotes toevoegen en meedoen aan de Kamelen-Scorito.
   De naam moet hetzelfde zijn als in de invaller-rijen van het afwezigheidsblad. */
const INVALLERCODES = {
  // "InvallerNaam": "Naam",
};
const BEHEERCODE = "VUL-HIER-JOUW-BEHEERCODE-IN";  // alleen voor jou: stemmingen sluiten
const PUSHCODE = "VUL-HIER-DE-PUSHCODE-IN";        // geheim voor de meldingen-robot (GitHub)

function tab_(naam, kop) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(naam);
  if (!sh) { sh = ss.insertSheet(naam); sh.appendRow(kop); sh.setFrozenRows(1); }
  return sh;
}
const voorspTab_ = () => tab_("Voorspellingen", ["Tijdstempel", "Naam", "Doelpunten Kamelen", "Doelpunten tegenstander", "Wedstrijd", "Aftrap"]);
const bezoekTab_ = () => tab_("Bezoeken", ["Tijdstempel", "Apparaat", "Soort", "Scherm", "Beheerder", "Naam"]);
/* Overzicht van het gebruik, alleen in de spreadsheet (tabblad "Gebruik").
   Het script rekent zelf uit en schrijft gewone waarden (geen formules, dus geen problemen met de taal van de spreadsheet).
   Wordt bijgewerkt als je de spreadsheet opent en hooguit eens per 10 minuten na een bezoek. Eigen bezoeken als beheerder tellen niet mee. */
const sessieTab_ = () => tab_("Sessies", ["Tijdstempel", "Naam", "Apparaat", "Duur (sec)", "Onderdelen", "Soort", "Scherm", "Design", "Beheerder"]);
function gebruikBijwerken_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const bz = ss.getSheetByName("Bezoeken"); if (!bz) return;
  const sh = ss.getSheetByName("Gebruik") || ss.insertSheet("Gebruik");
  const tz = Session.getScriptTimeZone(), nu = Date.now(), dag = 864e5;
  const rijen = bz.getDataRange().getValues().slice(1).filter(r => r[0] instanceof Date && r[4] !== "ja");
  const wie = r => r[5] ? String(r[5]) : "Niet ingelogd (" + r[1] + ")";
  const binnen = (r, n) => nu - r[0].getTime() < n * dag;
  const uniek = n => new Set(rijen.filter(r => binnen(r, n)).map(wie)).size;
  const pct = n => rijen.length ? Math.round(n / rijen.length * 100) + "%" : "–";
  const p = {}; rijen.forEach(r => { const n = wie(r), x = p[n] = p[n] || [n, 0, 0, null]; x[1]++; if (binnen(r, 7)) x[2]++; if (!x[3] || r[0] > x[3]) x[3] = r[0]; });
  const personen = Object.keys(p).map(k => p[k]).sort((a, b) => b[2] - a[2] || b[1] - a[1]);
  const d = {}; rijen.forEach(r => { const k = Utilities.formatDate(r[0], tz, "yyyy-MM-dd"); const x = d[k] = d[k] || [r[0], 0, new Set()]; x[1]++; x[2].add(wie(r)); });
  const dagen = Object.keys(d).sort().reverse().slice(0, 60).map(k => [Utilities.formatDate(d[k][0], tz, "EEE d MMM"), d[k][1], d[k][2].size]);
  sh.clear();
  sh.getRange("A1").setValue("Gebruik van de app").setFontWeight("bold").setFontSize(14);
  sh.getRange("A2").setValue("Bijgewerkt " + Utilities.formatDate(new Date(), tz, "d MMM yyyy HH:mm") + ". Werkt zichzelf bij als je de spreadsheet opent. Je eigen bezoeken als beheerder tellen niet mee.").setFontColor("#666666");
  const kern = [["Unieke gebruikers, afgelopen 7 dagen", uniek(7)], ["Unieke gebruikers, afgelopen 30 dagen", uniek(30)],
    ["Keer geopend, afgelopen 7 dagen", rijen.filter(r => binnen(r, 7)).length], ["Keer geopend, totaal", rijen.length],
    ["Als app op het beginscherm", pct(rijen.filter(r => r[2] === "app").length)], ["Op een telefoon", pct(rijen.filter(r => r[3] === "telefoon").length)]];
  sh.getRange(4, 1, kern.length, 2).setValues(kern); sh.getRange(4, 1, kern.length, 1).setFontWeight("bold");
  sh.getRange("A11").setValue("Per persoon").setFontWeight("bold").setFontSize(12);
  const pk = [["Naam", "Keer geopend", "Afgelopen 7 dagen", "Laatst geopend"]].concat(personen.length ? personen : [["Nog geen bezoeken", "", "", ""]]);
  sh.getRange(12, 1, pk.length, 4).setValues(pk); sh.getRange(12, 1, 1, 4).setFontWeight("bold").setBackground("#eef2f6");
  if (personen.length) sh.getRange(13, 4, personen.length, 1).setNumberFormat("d mmm yyyy, hh:mm");
  sh.getRange("F11").setValue("Per dag").setFontWeight("bold").setFontSize(12);
  const dk = [["Dag", "Keer geopend", "Unieke gebruikers"]].concat(dagen.length ? dagen : [["Nog geen bezoeken", "", ""]]);
  sh.getRange(12, 6, dk.length, 3).setValues(dk); sh.getRange(12, 6, 1, 3).setFontWeight("bold").setBackground("#eef2f6");
  /* ---- Extra: sessies (tijd in de app, onderdelen), momenten, en activiteit in de app ---- */
  const NAAM = { home: "Home", wedstrijden: "Wedstrijden", stand: "Stand", topscorers: "Topscorers", liters: "Liters", statistieken: "Statistieken", voorspeller: "Voorspeller",
    spelers: "Spelers", fotos: "Foto's", quotes: "Quotes", regels: "Regels", toto: "Scorito", stemmen: "Kameel & ezel", spellen: "Spellen", rad: "Rad", race: "Racen",
    mex: "Mex", pong: "Pongen", beheer: "Beheer", ideeen: "Ideeënbus" };
  const ss2 = ss.getSheetByName("Sessies");
  const ses = ss2 ? ss2.getDataRange().getValues().slice(1).filter(r => r[0] instanceof Date && r[8] !== "ja") : [];
  const min = s => Math.round(s / 6) / 10;   // seconden → minuten met 1 decimaal
  let rij = 6 + Math.max(personen.length, dagen.length) + 12;   // onder de twee tabellen
  const blok = (titel, kop, data, uitleg) => {
    sh.getRange(rij, 1).setValue(titel).setFontWeight("bold").setFontSize(12);
    if (uitleg) sh.getRange(rij, 2).setValue(uitleg).setFontColor("#666666");
    const t = [kop].concat(data.length ? data : [kop.map((_, i) => i ? "" : "Nog geen gegevens")]);
    sh.getRange(rij + 1, 1, t.length, kop.length).setValues(t);
    sh.getRange(rij + 1, 1, 1, kop.length).setFontWeight("bold").setBackground("#eef2f6");
    rij += t.length + 3;
  };
  // Populairste onderdelen
  const ond = {}; ses.forEach(r => String(r[4]).split(" ").forEach(x => { const [p, n] = x.split(":"); if (!p) return; const o = ond[p] = ond[p] || [NAAM[p] || p, 0, 0, new Set()]; o[1] += Number(n) || 1; if (binnen(r, 7)) o[2] += Number(n) || 1; o[3].add(r[1] || r[2]); }));
  blok("Populairste onderdelen", ["Onderdeel", "Keer bekeken", "Afgelopen 7 dagen", "Door hoeveel mensen"], Object.keys(ond).map(k => [ond[k][0], ond[k][1], ond[k][2], ond[k][3].size]).sort((a, b) => b[1] - a[1]), "Uit de sessies: elke keer dat iemand een onderdeel opent");
  // Tijd in de app per persoon
  const tp = {}; ses.forEach(r => { const n = r[1] || "Niet ingelogd"; const x = tp[n] = tp[n] || { n, s: 0, k: 0, w: 0, fav: {} }; x.s += Number(r[3]) || 0; x.k++; if (binnen(r, 7)) x.w += Number(r[3]) || 0; String(r[4]).split(" ").forEach(y => { const [p, c] = y.split(":"); if (p && p !== "home") x.fav[p] = (x.fav[p] || 0) + (Number(c) || 1); }); });
  blok("Tijd in de app per persoon", ["Naam", "Minuten totaal", "Minuten afgelopen 7 dagen", "Gemiddeld per keer (min)", "Favoriete onderdeel"],
    Object.keys(tp).map(k => tp[k]).sort((a, b) => b.s - a.s).map(x => { const f = Object.keys(x.fav).sort((a, b) => x.fav[b] - x.fav[a])[0]; return [x.n, min(x.s), min(x.w), min(x.s / x.k), f ? (NAAM[f] || f) : "–"]; }));
  // Drukste momenten
  const wd = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"], perWd = [0, 0, 0, 0, 0, 0, 0], perU = {};
  rijen.forEach(r => { perWd[Number(Utilities.formatDate(r[0], tz, "u")) % 7]++; const u = Number(Utilities.formatDate(r[0], tz, "H")); perU[u] = (perU[u] || 0) + 1; });
  blok("Drukste dagen", ["Dag", "Keer geopend"], [1, 2, 3, 4, 5, 6, 0].map(i => [wd[i], perWd[i]]));
  blok("Drukste uren", ["Uur", "Keer geopend"], Object.keys(perU).map(Number).sort((a, b) => a - b).map(u => [u + ":00 – " + (u + 1) + ":00", perU[u]]));
  // Activiteit in de app (uit de andere tabbladen)
  const aantal = (naam, kol) => { const t = ss.getSheetByName(naam); if (!t) return ["–", "–"]; const v = t.getDataRange().getValues().slice(1).filter(r => r[0] !== ""); return [v.length, kol == null ? "–" : new Set(v.map(r => r[kol]).filter(String)).size]; };
  const act = [["Scorito-voorspellingen", ...aantal("Voorspellingen", 1)], ["Bonusvraag-antwoorden", ...aantal("Bonusantwoorden", 1)], ["Stemmen kameel & ezel", aantal("Stemmen", null)[0], "anoniem"],
    ["Foto's en video's", ...aantal("Fotos", 3)], ["Reacties op foto's", ...aantal("Reacties", 3)], ["Quotes", ...aantal("Quotes", 5)], ["Ideeën", ...aantal("Ideeen", 2)], ["Meldingen aan (push)", aantal("Push", null)[0], "–"]];
  blok("Activiteit in de app", ["Wat", "Aantal", "Door hoeveel mensen"], act, "Telt alles wat ooit is ingevuld");
  sh.setColumnWidth(1, 290); sh.setColumnWidths(2, 4, 150); sh.setColumnWidth(6, 120);
  PropertiesService.getScriptProperties().setProperty("gebruikBijgewerkt", String(nu));
}
function gebruikMisschienBijwerken_() {
  const laatst = Number(PropertiesService.getScriptProperties().getProperty("gebruikBijgewerkt") || 0);
  if (Date.now() - laatst > 10 * 60e3) try { gebruikBijwerken_(); } catch (e) {}
}
/* Bij het openen van de spreadsheet: overzicht bijwerken en een menu om het met de hand te doen */
function onOpen() {
  try { SpreadsheetApp.getUi().createMenu("Kamelen").addItem("Gebruik bijwerken", "gebruikBijwerkenMenu").addToUi(); } catch (e) {}
  try { gebruikBijwerken_(); } catch (e) {}
}
function gebruikBijwerkenMenu() { gebruikBijwerken_(); }
const stemTab_ = () => tab_("Stemmen", ["Tijdstempel", "Stemmer", "Kameel", "Ezel", "Wedstrijd", "Sluit"]);
const sluitTab_ = () => tab_("Gesloten", ["Tijdstempel", "Wedstrijd", "Status"]);
const pushTab_ = () => tab_("Push", ["Tijdstempel", "Endpoint", "Abonnement", "Naam"]);
const fotoTab_ = () => tab_("Fotos", ["Tijdstempel", "Bestand-id", "Bijschrift", "Door"]);
const profielTab_ = () => tab_("Profielfotos", ["Naam", "Bestand-id", "Tijdstempel"]);
const quoteTab_ = () => tab_("Quotes", ["Tijdstempel", "Id", "Wie", "Quote", "Context", "Door"]);
const reactieTab_ = () => tab_("Reacties", ["Tijdstempel", "Id", "Foto-id", "Door", "Reactie"]);
const ideeTab_ = () => tab_("Ideeen", ["Tijdstempel", "Id", "Door", "Idee", "Soort", "Stemmen", "Status", "Reactie"]);
/* Coachfunctie en Scorito-bonusvraag */
const opstelTab_ = () => tab_("Opstellingen", ["Tijdstempel", "Wedstrijd", "Opstelling", "Door"]);
const bonusTab_ = () => tab_("Bonusvragen", ["Tijdstempel", "Wedstrijd", "Vraag", "Opties", "Antwoord", "Punten", "Aftrap", "Door"]);
const afgelastTab_ = () => tab_("Afgelast", ["Tijdstempel", "Wedstrijd", "Door", "Status"]);
const notitieTab_ = () => tab_("Notities", ["Tijdstempel", "Wedstrijd", "Tekst", "Door", "Id"]);
const bonusAntTab_ = () => tab_("Bonusantwoorden", ["Tijdstempel", "Naam", "Wedstrijd", "Antwoord", "Aftrap"]);
/* Laatste regel per wedstrijd */
function laatstePer_(sh, kol) { const uit = {}; sh.getDataRange().getValues().slice(1).forEach((r, i) => { if (r[kol]) uit[r[kol]] = { r, rij: i + 2 }; }); return uit; }
function fotoMap_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOTOMAP");
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) {} }
  const map = DriveApp.createFolder("Kamelen foto's");
  props.setProperty("FOTOMAP", map.getId());
  return map;
}
function rijMetId_(sh, kolom, id) {
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (String(rows[i][kolom]) === String(id)) return i + 1;
  return 0;
}
function pushRij_(endpoint) {
  const rows = pushTab_().getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (rows[i][1] === endpoint) return i + 1;
  return 0;
}
/* Wie speelde welke wedstrijd mee? Komt uit het gepubliceerde tabblad "Afwezigheid Wedstrijden":
   een leeg vakje (of "Te laat") = meegespeeld, plus de namen in de rijen "Invaller". */
const AANWEZIG_CSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSyZ0BNstIFRzEszqjoN0j_hG2q6AaZZ43tpw6OtztChcx_FJz7OZGUm1jxlYvOwKu9zEjN12Cb03h5/pub?gid=1818619826&single=true&output=csv";
const MAANDEN_ = { jan: 1, feb: 2, mrt: 3, maa: 3, apr: 4, mei: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12 };
function aanwezigKaart_() {
  const cache = CacheService.getScriptCache(), oud = cache.get("aanwezig2");
  if (oud) return JSON.parse(oud);
  let rows = [];
  try { rows = Utilities.parseCsv(UrlFetchApp.fetch(AANWEZIG_CSV, { muteHttpExceptions: true }).getContentText()); } catch (x) { return {}; }
  if (!rows.length) return {};
  const kolom = {};   // "MM-DD" -> kolomnummer (laatste blok wint: huidig seizoen)
  rows[0].forEach((h, i) => {
    const m = String(h || "").trim().toLowerCase().match(/^(\d{1,2})[\s-]+([a-z]+)/);
    if (i > 0 && m && MAANDEN_[m[2].slice(0, 3)]) kolom[("0" + MAANDEN_[m[2].slice(0, 3)]).slice(-2) + "-" + ("0" + m[1]).slice(-2)] = i;
  });
  const kaart = {};
  Object.keys(kolom).forEach(k => kaart[k] = []);
  let inSpelers = true, gezien = false;
  rows.slice(1).forEach(r => {
    const naam = String(r[0] || "").trim();
    if (!naam) { if (gezien) inSpelers = false; return; }
    if (/totaal aanwezig/i.test(naam)) return;
    const invaller = /invaller/i.test(naam);
    if (!invaller && !inSpelers) return;
    if (!invaller) gezien = true;
    Object.keys(kolom).forEach(k => {
      const v = String(r[kolom[k]] || "").trim();
      if (invaller) { if (v) kaart[k].push(v); }
      else if (!v || /^te laat$/i.test(v)) kaart[k].push(naam);
    });
  });
  if (Object.keys(kaart).length) cache.put("aanwezig2", JSON.stringify(kaart), 300);
  return kaart;
}
/* Namen die meespeelden op een datum (yyyy-mm-dd), of null als die datum niet in het blad staat */
function meegespeeld_(datum, kaart) {
  const k = String(datum || "").slice(5, 10), lijst = (kaart || aanwezigKaart_())[k];
  return lijst && lijst.length ? lijst.map(n => String(n).toLowerCase()) : null;
}
const rol_ = code => { const c = String(code || "").trim().toLowerCase(), heeft = o => Object.keys(o).some(k => k.toLowerCase() === c); return heeft(SPELERCODES) ? "speler" : heeft(COACHCODES) ? "coach" : heeft(INVALLERCODES) ? "invaller" : (extraCodes_()[c] || {}).rol || (automatischeInvaller_(code) ? "invaller" : ""); };
const isCoach_ = n => Object.keys(COACHCODES).some(k => COACHCODES[k] === n) || Object.keys(extraCodes_()).some(k => extraCodes_()[k].rol === "coach" && extraCodes_()[k].naam === n);
/* Telt een stem? Alleen als stemmer meespeelde (of coach is) en kameel en ezel meespeelden */
function stemGeldig_(stemmer, kameel, ezel, wedstrijd, kaart) {
  const mee = meegespeeld_(String(wedstrijd).split("|")[0], kaart);
  if (!mee) return true;   // datum (nog) niet in het blad: niet blokkeren
  const in_ = n => mee.indexOf(String(n || "").toLowerCase()) >= 0;
  return (in_(stemmer) || isCoach_(stemmer)) && in_(kameel) && in_(ezel);
}

/* Ezel van de dag: bij het sluiten van een stemming komt de ezel-liter vanzelf in het Liter-incassobureau.
   Daarvoor moet de spreadsheet met het tabblad "Liter incasso bureau" gedeeld zijn met het account van dit script (als bewerker). */
const LITER_SPREADSHEET = "1KnhrYXSgtc8-4dmv13gDVBqdkMlFhwekNFhM5T-okKk";
const LITER_TAB = "Liter incasso bureau";
const MAAND_KORT_ = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];
function ezelsVan_(wedstrijd) {
  const kaart = aanwezigKaart_(), laatste = {};
  stemTab_().getDataRange().getValues().slice(1)
    .filter(r => r[4] === wedstrijd && stemGeldig_(r[1], r[2], r[3], r[4], kaart))
    .forEach(r => { laatste[String(r[1]).toLowerCase()] = r; });   // laatste stem per persoon telt
  const tel = {};
  Object.keys(laatste).forEach(k => { const e = laatste[k][3]; if (e) tel[e] = (tel[e] || 0) + 1; });
  const max = Math.max(0, ...Object.keys(tel).map(k => tel[k]));
  return max ? Object.keys(tel).filter(k => tel[k] === max) : [];
}
function ezelLiterBoeken_(wedstrijd) {
  const ezels = ezelsVan_(wedstrijd); if (!ezels.length) return { ezels: [], geboekt: [] };
  const delen = String(wedstrijd).split("|"), datum = delen[0], tegen = delen.slice(1).find(t => !/gchc h13|kamel/i.test(t)) || "";
  const reden = "Ezel van de dag (tegen " + tegen + ")";
  const d = datum.split("-");
  const wanneer = Number(d[2]) + " " + MAAND_KORT_[Number(d[1]) - 1] + " wedstrijd";
  const sh = SpreadsheetApp.openById(LITER_SPREADSHEET).getSheetByName(LITER_TAB);
  const bestaand = sh.getDataRange().getValues().map(r => String(r[0]).trim().toLowerCase() + "|" + String(r[2]).trim().toLowerCase());
  const geboekt = [];
  ezels.forEach(n => {
    if (bestaand.indexOf(n.toLowerCase() + "|" + reden.toLowerCase()) >= 0) return;   // al geboekt
    sh.appendRow([n, wanneer, reden, "1L", ""]);
    geboekt.push(n);
  });
  return { ezels, geboekt };
}

function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
const gelijk_ = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
const naam_ = n => String(n || "").trim().slice(0, 40);
/* Nieuwe invallers krijgen vanzelf een code: "Invaller" + naam (of "Oudkameel" + naam),
   zodra die naam in een invaller-rij van het afwezigheidsblad staat. Je hoeft dan niets aan dit script te veranderen. */
const zonderAccent_ = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "").toLowerCase();
function invallerNamen_() {
  const cache = CacheService.getScriptCache(), oud = cache.get("invallers");
  if (oud) return JSON.parse(oud);
  let rows = [];
  try { rows = Utilities.parseCsv(UrlFetchApp.fetch(AANWEZIG_CSV, { muteHttpExceptions: true }).getContentText()); } catch (x) { return []; }
  const namen = [];
  rows.forEach(r => { if (/invaller/i.test(String(r[0] || ""))) r.slice(1).forEach(v => { v = String(v || "").trim(); if (v && namen.indexOf(v) < 0) namen.push(v); }); });
  if (namen.length) cache.put("invallers", JSON.stringify(namen), 300);
  return namen;
}
/* Extra codes uit het tabblad "Inlogcodes" (in de spreadsheet van het Liter-incassobureau).
   Kolommen: Code | Naam | Rol (speler, coach of invaller). Claude kan hier codes toevoegen,
   zonder dat dit script aangepast hoeft te worden. */
function extraCodes_() {
  const cache = CacheService.getScriptCache(), oud = cache.get("extracodes");
  if (oud) return JSON.parse(oud);
  const lijst = {};
  try {
    const sh = SpreadsheetApp.openById(LITER_SPREADSHEET).getSheetByName("Inlogcodes");
    if (sh) sh.getDataRange().getValues().slice(1).forEach(r => {
      const code = String(r[0] || "").trim().toLowerCase(), naam = String(r[1] || "").trim();
      const rol = /coach/i.test(r[2]) ? "coach" : /speler/i.test(r[2]) ? "speler" : "invaller";
      if (code && naam) lijst[code] = { naam, rol };
    });
  } catch (x) { return {}; }
  cache.put("extracodes", JSON.stringify(lijst), 60);
  return lijst;
}
function automatischeInvaller_(code) {
  const m = String(code || "").trim().match(/^(invaller|oudkameel)(.+)$/i); if (!m) return "";
  const gezocht = zonderAccent_(m[2]);
  return invallerNamen_().find(n => zonderAccent_(n) === gezocht) || "";
}
function speler_(code) {
  const c = String(code || "").trim().toLowerCase();
  for (const k in SPELERCODES) if (k.toLowerCase() === c) return SPELERCODES[k];
  for (const k in COACHCODES) if (k.toLowerCase() === c) return COACHCODES[k];
  for (const k in INVALLERCODES) if (k.toLowerCase() === c) return INVALLERCODES[k];
  const extra = extraCodes_()[c]; if (extra) return extra.naam;
  return automatischeInvaller_(code);
}

/* Laatste status per wedstrijd: "dicht" of "open" */
function gesloten_() {
  const st = {};
  sluitTab_().getDataRange().getValues().slice(1).forEach(r => { st[r[1]] = r[2]; });
  return Object.keys(st).filter(k => st[k] === "dicht");
}

function doGet(e) {
  /* Wedstrijdspel: de lopende spellen (en zo nodig de live-gegevens verversen) */
  if (e && e.parameter && e.parameter.ws) return json_(wsLijst_());
  /* Namen van alle Kamelen, invallers en oud-Kamelen (voor spellen: deelnemers kiezen) */
  if (e && e.parameter && e.parameter.namen) return json_({ ok: true, namen: wsNamen_() });
  /* Alleen de meldingen-robot (met de pushcode) krijgt de abonnementen te zien */
  if (e && e.parameter && e.parameter.push) {
    if (e.parameter.push !== PUSHCODE) return json_({ ok: false, fout: "pushcode" });
    const abonnementen = pushTab_().getDataRange().getValues().slice(1).map(r => { try { const a = JSON.parse(r[2]); a.naam = String(r[3] || ""); return a; } catch (x) { return null; } }).filter(Boolean);
    return json_({ ok: true, abonnementen });
  }
  /* Snel: het hoofdantwoord staat een minuut in de cache (elke wijziging via doPost leegt hem meteen).
     Zonder cache leest dit ruim tien tabbladen en duurt het 5 tot 12 seconden. ?vers=1 slaat de cache over. */
  const cache = CacheService.getScriptCache();
  if (!(e && e.parameter && e.parameter.vers)) {
    const bewaard = cache.get(API_CACHE_);
    if (bewaard) return ContentService.createTextOutput(bewaard).setMimeType(ContentService.MimeType.JSON);
  }
  const nu = new Date();
  const dicht = gesloten_();
  const voorspellingen = voorspTab_().getDataRange().getValues().slice(1).map(r => {
    const open = r[5] && new Date(r[5]) > nu;
    return { tijd: r[0], naam: r[1], voor: open ? null : r[2], tegen: open ? null : r[3], wedstrijd: r[4], aftrap: r[5] };
  });
  const kaart = aanwezigKaart_();
  const stemmen = stemTab_().getDataRange().getValues().slice(1).filter(r => stemGeldig_(r[1], r[2], r[3], r[4], kaart)).map(r => {
    const zichtbaar = dicht.indexOf(r[4]) >= 0;
    return { tijd: r[0], stemmer: r[1], kameel: zichtbaar ? r[2] : null, ezel: zichtbaar ? r[3] : null, wedstrijd: r[4] };
  });
  const fotos = fotoTab_().getDataRange().getValues().slice(1).map(r => ({ tijd: r[0], id: r[1], bijschrift: r[2], door: r[3], soort: r[4] || "foto" }));
  const quotes = quoteTab_().getDataRange().getValues().slice(1).map(r => ({ tijd: r[0], id: r[1], wie: r[2], tekst: r[3], context: r[4], door: r[5] }));
  const profielfotos = {};
  profielTab_().getDataRange().getValues().slice(1).forEach(r => { if (r[0] && r[1]) profielfotos[r[0]] = r[1]; });
  const reacties = reactieTab_().getDataRange().getValues().slice(1).filter(r => r[1]).map(r => ({ tijd: r[0], id: r[1], foto: r[2], door: r[3], tekst: r[4] }));
  const ideeen = ideeTab_().getDataRange().getValues().slice(1).filter(r => r[1]).map(r => ({ tijd: r[0], id: r[1], door: r[2], tekst: r[3], soort: r[4], stemmen: String(r[5] || "").split(",").filter(String), status: r[6] || "nieuw", reactie: r[7] || "" }));
  const bonusvragen = {}; const bq = laatstePer_(bonusTab_(), 1);
  Object.keys(bq).forEach(w => { const r = bq[w].r; if (!r[2]) return; bonusvragen[w] = { vraag: r[2], opties: String(r[3] || "").split("|").filter(String), antwoord: r[4] || null, punten: Number(r[5]) || 2, aftrap: r[6] }; });
  const bonusantwoorden = bonusAntTab_().getDataRange().getValues().slice(1).filter(r => r[1]).map(r => {
    const open = r[4] && new Date(r[4]) > nu; return { tijd: r[0], naam: r[1], wedstrijd: r[2], antwoord: open ? null : r[3] }; });
  /* Handmatig afgelaste wedstrijden (door een beheerder of coach gemeld, nog niet op hockey.nl) */
  const afgelast = []; const af = laatstePer_(afgelastTab_(), 1);
  Object.keys(af).forEach(w => { if (af[w].r[3] === "afgelast") afgelast.push({ wedstrijd: w, door: af[w].r[2], tijd: af[w].r[0] }); });
  const tekst = JSON.stringify({ ok: true, voorspellingen, stemmen, gesloten: dicht, fotos, quotes, profielfotos, ideeen, reacties, bonusvragen, bonusantwoorden, afgelast });
  /* Niet langer dan een minuut, en nooit voorbij een aftrap: dan moeten de voorspellingen zichtbaar worden */
  let duur = 60; const volgende = voorspellingen.concat(Object.keys(bonusvragen).map(k => bonusvragen[k])).map(v => new Date(v.aftrap || 0).getTime()).filter(t => t > nu.getTime()).sort((x, y) => x - y)[0];
  if (volgende) duur = Math.max(1, Math.min(duur, Math.floor((volgende - nu.getTime()) / 1000)));
  try { if (tekst.length < 90000) cache.put(API_CACHE_, tekst, duur); } catch (x) {}
  return ContentService.createTextOutput(tekst).setMimeType(ContentService.MimeType.JSON);
}
const API_CACHE_ = "api-hoofd";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || "{}");
    /* Bezoek tellen (naam van wie is ingelogd + apparaatnummer), zonder slot zodat de rest van de app er niet op wacht */
    if (d.type === "bezoek") {
      bezoekTab_().appendRow([new Date(), String(d.apparaat || "").slice(0, 40), String(d.soort || "").slice(0, 12), String(d.scherm || "").slice(0, 12), d.beheer ? "ja" : "", String(d.naam || "").slice(0, 40)]);
      gebruikMisschienBijwerken_();
      return json_({ ok: true });
    }
    /* Sessie: hoe lang de app open stond en welke onderdelen zijn bekeken */
    if (d.type === "sessie") {
      sessieTab_().appendRow([new Date(), String(d.naam || "").slice(0, 40), String(d.apparaat || "").slice(0, 40), Math.min(Number(d.duur) || 0, 6 * 3600),
        String(d.schermen || "").slice(0, 400), String(d.soort || "").slice(0, 12), String(d.scherm || "").slice(0, 12), String(d.design || "").slice(0, 12), d.beheer ? "ja" : ""]);
      gebruikMisschienBijwerken_();
      return json_({ ok: true });
    }
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      /* Beheer: alleen met de beheercode */
      if (d.type === "beheer") {
        if (!gelijk_(d.beheercode, BEHEERCODE)) return json_({ ok: false, fout: "beheercode" });
        if (d.actie === "check") return json_({ ok: true });
        if (d.actie === "verwijder-foto") {
          const rij = rijMetId_(fotoTab_(), 1, d.id);
          if (rij) { try { DriveApp.getFileById(String(d.id)).setTrashed(true); } catch (x) {} fotoTab_().deleteRow(rij); }
          return json_({ ok: true });
        }
        /* Ideeënbox: status en reactie zetten, of een idee weghalen */
        if (d.actie === "idee-status") {
          const rij = rijMetId_(ideeTab_(), 1, d.id);
          if (rij) {
            if (["nieuw", "gepland", "gedaan", "afgewezen"].indexOf(d.status) >= 0) ideeTab_().getRange(rij, 7).setValue(d.status);
            if (typeof d.reactie === "string") ideeTab_().getRange(rij, 8).setValue(d.reactie.slice(0, 300));
          }
          return json_({ ok: true });
        }
        if (d.actie === "verwijder-reactie") {
          const rij = rijMetId_(reactieTab_(), 1, d.id);
          if (rij) reactieTab_().deleteRow(rij);
          return json_({ ok: true });
        }
        if (d.actie === "verwijder-idee") {
          const rij = rijMetId_(ideeTab_(), 1, d.id);
          if (rij) ideeTab_().deleteRow(rij);
          return json_({ ok: true });
        }
        if (d.actie === "verwijder-quote") {
          const rij = rijMetId_(quoteTab_(), 1, d.id);
          if (rij) quoteTab_().deleteRow(rij);
          return json_({ ok: true });
        }
        const w = String(d.wedstrijd || "").slice(0, 120);
        if (!w || (d.actie !== "sluit" && d.actie !== "heropen")) return json_({ ok: false, fout: "invoer" });
        sluitTab_().appendRow([new Date(), w, d.actie === "sluit" ? "dicht" : "open"]);
        if (d.actie === "sluit") {
          try { return json_({ ok: true, ezelliter: ezelLiterBoeken_(w) }); }
          catch (x) { return json_({ ok: true, ezelliterFout: String(x) }); }
        }
        return json_({ ok: true });
      }
      /* Meldingen aan- of uitzetten op een telefoon */
      if (d.type === "push-aan" || d.type === "push-uit") {
        const sub = d.abonnement || {}, endpoint = String(sub.endpoint || "");
        if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000) return json_({ ok: false, fout: "invoer" });
        const rij = pushRij_(endpoint);
        if (d.type === "push-uit") { if (rij) pushTab_().deleteRow(rij); return json_({ ok: true }); }
        const tekst = JSON.stringify({ endpoint, keys: { p256dh: String((sub.keys || {}).p256dh || "").slice(0, 200), auth: String((sub.keys || {}).auth || "").slice(0, 100) } });
        const wie = speler_(d.code);   // zo weet de meldingen-robot van wie deze telefoon is
        if (rij) pushTab_().getRange(rij, 1, 1, 4).setValues([[new Date(), endpoint, tekst, wie]]);
        else pushTab_().appendRow([new Date(), endpoint, tekst, wie]);
        return json_({ ok: true });
      }
      /* Robot ruimt verlopen abonnementen op */
      if (d.type === "push-weg") {
        if (d.pushcode !== PUSHCODE) return json_({ ok: false, fout: "pushcode" });
        (d.endpoints || []).forEach(ep => { const rij = pushRij_(ep); if (rij) pushTab_().deleteRow(rij); });
        return json_({ ok: true });
      }
      /* Inloggen: geeft de naam terug die bij de persoonlijke code hoort */
      const ik = speler_(d.code);
      if (d.type === "login") { if (!ik) { Utilities.sleep(800); return json_({ ok: false, fout: "code" }); } return json_({ ok: true, naam: ik, rol: rol_(d.code) }); }
      if (!ik) return json_({ ok: false, fout: "code" });
      /* Wedstrijdspel (voetbal of darts op tv) */
      if (String(d.type || "").indexOf("ws-") === 0) { const w = wsPost_(d, ik); if (w) return json_(w); }
      /* Coachfunctie en bonusvraag: alleen coaches of wie de beheercode heeft */
      /* Beheerder (met beheercode) mag alles; coaches (met hun coachcode) alleen opstellingen en notities */
      const isBeheerder = gelijk_(d.beheercode, BEHEERCODE);
      const magBeheren = isBeheerder || (isCoach_(ik) && ["opstelling", "opstellingen", "notities", "notitie"].indexOf(d.type) >= 0);
      /* Opstellingen zijn alleen voor coaches en beheerders: niet in de openbare lijst, maar apart opvragen */
      /* Notities per wedstrijd: alleen voor coaches en beheerders */
      if (d.type === "afgelast") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const w = String(d.wedstrijd || "").slice(0, 120); if (!/^\d{4}-\d{2}-\d{2}\|/.test(w)) return json_({ ok: false, fout: "invoer" });
        afgelastTab_().appendRow([new Date(), w, ik, d.weg ? "weg" : "afgelast"]);
        return json_({ ok: true });
      }
      if (d.type === "notities") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const notities = notitieTab_().getDataRange().getValues().slice(1).filter(r => r[1] && r[2]).map(r => ({ tijd: r[0], wedstrijd: r[1], tekst: r[2], door: r[3], id: String(r[4]) }));
        return json_({ ok: true, notities });
      }
      if (d.type === "notitie") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        if (d.weg) { const rij = rijMetId_(notitieTab_(), 4, d.weg); if (rij) notitieTab_().deleteRow(rij); return json_({ ok: true }); }
        const w = String(d.wedstrijd || "").slice(0, 120), tekst = String(d.tekst || "").trim().slice(0, 2000);
        if (!w || !tekst) return json_({ ok: false, fout: "invoer" });
        const id = String(Date.now()) + Math.floor(Math.random() * 1000);
        notitieTab_().appendRow([new Date(), w, tekst, ik, id]);
        return json_({ ok: true, id });
      }
      if (d.type === "opstellingen") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const opstellingen = {}, op = laatstePer_(opstelTab_(), 1);
        Object.keys(op).forEach(w => { try { opstellingen[w] = { opstelling: JSON.parse(op[w].r[2]), door: op[w].r[3], tijd: op[w].r[0] }; } catch (x) {} });
        return json_({ ok: true, opstellingen });
      }
      if (d.type === "opstelling") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const w = String(d.wedstrijd || "").slice(0, 120); if (!w) return json_({ ok: false, fout: "invoer" });
        const o = d.opstelling || {}, schoon = { veld: (o.veld || []).slice(0, 16).map(p => ({ n: naam_(p.n), x: Math.max(0, Math.min(100, Number(p.x) || 0)), y: Math.max(0, Math.min(100, Number(p.y) || 0)) })), bank: (o.bank || []).slice(0, 20).map(naam_) };
        opstelTab_().appendRow([new Date(), w, JSON.stringify(schoon), ik]);
        return json_({ ok: true });
      }
      if (d.type === "bonusvraag") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const w = String(d.wedstrijd || "").slice(0, 120), vraag = String(d.vraag || "").trim().slice(0, 200), aftrap = new Date(d.aftrap);
        if (!w || !vraag || isNaN(aftrap)) return json_({ ok: false, fout: "invoer" });
        const opties = (d.opties || []).map(x => String(x).trim().slice(0, 40)).filter(String).slice(0, 30);
        bonusTab_().appendRow([new Date(), w, vraag, opties.join("|"), "", Math.max(1, Math.min(5, Number(d.punten) || 2)), aftrap.toISOString(), ik]);
        return json_({ ok: true });
      }
      if (d.type === "bonus-uitslag") {
        if (!magBeheren) return json_({ ok: false, fout: "geen rechten" });
        const w = String(d.wedstrijd || ""), rij = (laatstePer_(bonusTab_(), 1)[w] || {}).rij; if (!rij) return json_({ ok: false, fout: "geen vraag" });
        bonusTab_().getRange(rij, 5).setValue(String(d.antwoord || "").slice(0, 40));
        return json_({ ok: true });
      }
      if (d.type === "bonus") {
        const w = String(d.wedstrijd || ""), v = (laatstePer_(bonusTab_(), 1)[w] || {}).r;
        if (!v || !v[2]) return json_({ ok: false, fout: "geen vraag" });
        if (new Date(v[6]) <= new Date()) return json_({ ok: false, fout: "te laat" });
        const antwoord = String(d.antwoord || "").trim().slice(0, 40); if (!antwoord) return json_({ ok: false, fout: "invoer" });
        bonusAntTab_().appendRow([new Date(), ik, w, antwoord, new Date(v[6]).toISOString()]);
        return json_({ ok: true });
      }
      /* Foto toevoegen (de site verkleint hem eerst tot een JPEG van maximaal 1600 pixels) */
      if (d.type === "foto") {
        const data = String(d.data || "");
        if (!/^[A-Za-z0-9+/=]+$/.test(data) || data.length > 4500000) return json_({ ok: false, fout: "invoer" });
        const blob = Utilities.newBlob(Utilities.base64Decode(data), "image/jpeg", "kamelen-" + Date.now() + ".jpg");
        const bestand = fotoMap_().createFile(blob);
        bestand.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        fotoTab_().appendRow([new Date(), bestand.getId(), String(d.bijschrift || "").slice(0, 200), ik]);
        return json_({ ok: true, id: bestand.getId() });
      }
      /* Video: de site uploadt het bestand zelf rechtstreeks naar Drive (te groot om via dit script te sturen).
         Stap 1: het script opent een upload-sessie voor alleen dat ene bestand in de fotomap en geeft het upload-adres terug. */
      if (d.type === "video-start") {
        const mime = /^video\/[\w.+-]+$/.test(String(d.mime || "")) ? String(d.mime) : "video/mp4";
        const grootte = Number(d.grootte) || 0;
        if (!grootte || grootte > 700 * 1024 * 1024) return json_({ ok: false, fout: "Video is te groot (max. 700 MB)." });
        const naam = String(d.naam || "video").replace(/[^\w.\- ]/g, "").slice(-60) || "video.mp4";
        const res = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id", {
          method: "post", contentType: "application/json; charset=UTF-8", muteHttpExceptions: true,
          headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken(), "X-Upload-Content-Type": mime, "X-Upload-Content-Length": String(grootte), Origin: "https://kamelenhockey.github.io" },
          payload: JSON.stringify({ name: "kamelen-video-" + Date.now() + "-" + naam, parents: [fotoMap_().getId()], mimeType: mime })
        });
        const h = res.getHeaders(), loc = h.Location || h.location;
        if (res.getResponseCode() !== 200 || !loc) return json_({ ok: false, fout: "Drive gaf fout " + res.getResponseCode() });
        return json_({ ok: true, url: loc });
      }
      /* Stap 2: upload klaar. Alleen bestanden uit de fotomap tellen. */
      if (d.type === "video-klaar") {
        const id = String(d.id || "");
        if (!/^[\w-]{10,}$/.test(id)) return json_({ ok: false, fout: "invoer" });
        const f = DriveApp.getFileById(id), ouders = f.getParents();
        if (!ouders.hasNext() || ouders.next().getId() !== fotoMap_().getId() || !/^video\//.test(f.getMimeType())) return json_({ ok: false, fout: "invoer" });
        f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        const sh = fotoTab_();
        if (!sh.getRange(1, 5).getValue()) sh.getRange(1, 5).setValue("Soort");
        sh.appendRow([new Date(), id, String(d.bijschrift || "").slice(0, 200), ik, "video"]);
        return json_({ ok: true, id: id });
      }
      /* Eigen profielfoto (de site maakt er eerst een vierkante JPEG van 512 px van). Een oude foto gaat naar de prullenbak. */
      if (d.type === "profielfoto") {
        const data = String(d.data || "");
        if (!/^[A-Za-z0-9+/=]+$/.test(data) || data.length > 1500000) return json_({ ok: false, fout: "invoer" });
        const bestand = fotoMap_().createFile(Utilities.newBlob(Utilities.base64Decode(data), "image/jpeg", "profiel-" + ik + "-" + Date.now() + ".jpg"));
        bestand.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        const sh = profielTab_(), rij = rijMetId_(sh, 0, ik);
        if (rij) {
          try { DriveApp.getFileById(String(sh.getRange(rij, 2).getValue())).setTrashed(true); } catch (x) {}
          sh.getRange(rij, 1, 1, 3).setValues([[ik, bestand.getId(), new Date()]]);
        } else sh.appendRow([ik, bestand.getId(), new Date()]);
        return json_({ ok: true, id: bestand.getId() });
      }
      /* Quote toevoegen */
      /* Reacties op foto's en video's */
      if (d.type === "reactie") {
        const foto = String(d.foto || ""), tekst = String(d.tekst || "").trim().slice(0, 400);
        if (!tekst || !rijMetId_(fotoTab_(), 1, foto)) return json_({ ok: false, fout: "invoer" });
        reactieTab_().appendRow([new Date(), Utilities.getUuid().slice(0, 8), foto, ik, tekst]);
        return json_({ ok: true });
      }
      if (d.type === "reactie-weg") {
        const sh = reactieTab_(), rij = rijMetId_(sh, 1, d.id);
        if (rij && sh.getRange(rij, 4).getValue() === ik) sh.deleteRow(rij);
        return json_({ ok: true });
      }
      /* Bijschrift aanpassen: alleen door wie de foto of video heeft geüpload */
      if (d.type === "bijschrift") {
        const sh = fotoTab_(), rij = rijMetId_(sh, 1, d.id);
        if (!rij) return json_({ ok: false, fout: "weg" });
        if (sh.getRange(rij, 4).getValue() !== ik) return json_({ ok: false, fout: "niet van jou" });
        sh.getRange(rij, 3).setValue(String(d.tekst || "").trim().slice(0, 200));
        return json_({ ok: true });
      }
      /* Ideeënbox: idee toevoegen, (on)stemmen, eigen idee weghalen */
      if (d.type === "idee") {
        const tekst = String(d.tekst || "").trim().slice(0, 600);
        const soort = ["app", "team", "derde helft", "anders"].indexOf(d.soort) >= 0 ? d.soort : "anders";
        if (tekst.length < 3) return json_({ ok: false, fout: "invoer" });
        ideeTab_().appendRow([new Date(), Utilities.getUuid().slice(0, 8), ik, tekst, soort, ik, "nieuw", ""]);
        return json_({ ok: true });
      }
      if (d.type === "idee-stem") {
        const sh = ideeTab_(), rij = rijMetId_(sh, 1, d.id);
        if (!rij) return json_({ ok: false, fout: "weg" });
        const lock = LockService.getScriptLock(); lock.waitLock(5000);
        try {
          const cel = sh.getRange(rij, 6), l = String(cel.getValue() || "").split(",").filter(String), i = l.indexOf(ik);
          if (i >= 0) l.splice(i, 1); else l.push(ik);
          cel.setValue(l.join(","));
        } finally { lock.releaseLock(); }
        return json_({ ok: true });
      }
      if (d.type === "idee-weg") {
        const sh = ideeTab_(), rij = rijMetId_(sh, 1, d.id);
        if (rij && sh.getRange(rij, 3).getValue() === ik) sh.deleteRow(rij);
        return json_({ ok: true });
      }
      if (d.type === "quote") {
        const wie = naam_(d.wie), tekst = String(d.tekst || "").trim().slice(0, 400);
        if (!wie || !tekst) return json_({ ok: false, fout: "invoer" });
        quoteTab_().appendRow([new Date(), Utilities.getUuid().slice(0, 8), wie, tekst, String(d.context || "").trim().slice(0, 200), ik]);
        return json_({ ok: true });
      }
      if (d.type === "stem") {
        const stemmer = ik, kameel = naam_(d.kameel), ezel = naam_(d.ezel), w = String(d.wedstrijd || "").slice(0, 120);
        if (!stemmer || !kameel || !ezel || !w) return json_({ ok: false, fout: "invoer" });
        if (stemmer === kameel || stemmer === ezel) return json_({ ok: false, fout: "zelf" });
        const coaches = Object.keys(COACHCODES).map(k => COACHCODES[k]);
        if (coaches.indexOf(kameel) >= 0 || coaches.indexOf(ezel) >= 0) return json_({ ok: false, fout: "coach" });
        const mee = meegespeeld_(w.split("|")[0]);
        if (mee) {
          if (mee.indexOf(stemmer.toLowerCase()) < 0 && !isCoach_(stemmer)) return json_({ ok: false, fout: "niet mee" });
          if (mee.indexOf(kameel.toLowerCase()) < 0 || mee.indexOf(ezel.toLowerCase()) < 0) return json_({ ok: false, fout: "niet gespeeld" });
        }
        const opent = new Date(d.opent);
        if (isNaN(opent) || new Date() < opent) return json_({ ok: false, fout: "nog niet" });
        if (gesloten_().indexOf(w) >= 0) return json_({ ok: false, fout: "gesloten" });
        stemTab_().appendRow([new Date(), stemmer, kameel, ezel, w, ""]);
        return json_({ ok: true });
      }
      /* Iedereen met een code (ook invallers en oud-Kamelen) mag meedoen aan de Kamelen-Scorito */
      const naam = ik, voor = Number(d.voor), tegen = Number(d.tegen), aftrap = new Date(d.aftrap);
      if (!naam || !Number.isInteger(voor) || !Number.isInteger(tegen) || voor < 0 || tegen < 0 || voor > 40 || tegen > 40) return json_({ ok: false, fout: "invoer" });
      if (isNaN(aftrap) || aftrap <= new Date()) return json_({ ok: false, fout: "te laat" });
      voorspTab_().appendRow([new Date(), naam, voor, tegen, String(d.wedstrijd || "").slice(0, 120), aftrap.toISOString()]);
      return json_({ ok: true });
    } finally {
      try { CacheService.getScriptCache().remove(API_CACHE_); } catch (x) {}   // na elke wijziging: de app haalt meteen de nieuwe stand op
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ ok: false, fout: String(err) });
  }
}

/* Eén keer uitvoeren in de editor (knop "Uitvoeren") om toestemming voor Google Drive te geven */
function machtigen() {
  Logger.log("Fotomap: " + fotoMap_().getUrl());
  try {
    const r = UrlFetchApp.fetch(AANWEZIG_CSV, { muteHttpExceptions: true });
    Logger.log("Afwezigheidsblad: status " + r.getResponseCode() + ", begint met: " + r.getContentText().slice(0, 80));
  } catch (x) { Logger.log("Afwezigheidsblad: FOUT " + x); }
  CacheService.getScriptCache().remove("aanwezig2");
  CacheService.getScriptCache().remove("extracodes");
  Logger.log("Extra inlogcodes: " + JSON.stringify(extraCodes_()));
  try { Logger.log("Liter-incassobureau: " + SpreadsheetApp.openById(LITER_SPREADSHEET).getSheetByName(LITER_TAB).getLastRow() + " regels, schrijven kan."); }
  catch (x) { Logger.log("Liter-incassobureau: FOUT " + x + " (deel de spreadsheet met dit account als bewerker)"); }
  Logger.log("Meegespeeld: " + JSON.stringify(aanwezigKaart_()));
}

/* =========================================================
   Wedstrijdspel: inzetten op spelers tijdens een voetbal- of dartwedstrijd op tv
   - Voetbal: opstellingen, goals, assists en kaarten komen van API-Football (gratis: 100 opvragingen per dag).
     De sleutel staat NIET in deze code: zet hem in Projectinstellingen › Scripteigenschappen als API_FOOTBALL_KEY.
   - Alle lopende wedstrijden worden samen in één opvraging ververst (hooguit eens per 2 minuten),
     zodat meerdere wedstrijden tegelijk binnen het dagtegoed blijven.
   - Darts en correcties gaan met de hand.
   De app rekent zelf uit wie moet drinken of mag uitdelen; hier staat alleen wat er gebeurd is.
   ========================================================= */
const wsTab_ = () => tab_("Wedstrijdspel", ["Id", "Spel (JSON)", "Bijgewerkt"]);
const WS_AF = "https://v3.football.api-sports.io";
const WS_VERVERS_MS = 120 * 1000;
const WS_KLAAR = ["FT", "AET", "PEN", "PST", "CANC", "ABD", "AWD", "WO"];

function wsSleutel_() { return PropertiesService.getScriptProperties().getProperty("API_FOOTBALL_KEY") || ""; }
function wsAf_(pad) {
  const sleutel = wsSleutel_(); if (!sleutel) throw new Error("geen-sleutel");
  const r = UrlFetchApp.fetch(WS_AF + pad, { headers: { "x-apisports-key": sleutel }, muteHttpExceptions: true });
  const rest = Number((r.getHeaders() || {})["x-ratelimit-requests-remaining"]);
  if (!isNaN(rest)) PropertiesService.getScriptProperties().setProperty("WS_TEGOED", String(rest));
  const j = JSON.parse(r.getContentText() || "{}");
  const fout = j.errors && (Array.isArray(j.errors) ? j.errors[0] : Object.values(j.errors)[0]);
  if (fout) throw new Error(String(fout));
  return j.response || [];
}
function wsAlle_() {
  const sh = wsTab_(); const rijen = sh.getDataRange().getValues().slice(1);
  return rijen.map((r, i) => { try { const s = JSON.parse(r[1]); s._rij = i + 2; return s; } catch (x) { return null; } }).filter(Boolean);
}
function wsBewaar_(s) {
  const sh = wsTab_(); const rij = s._rij; delete s._rij;
  const tekst = JSON.stringify(s);
  if (rij) sh.getRange(rij, 1, 1, 3).setValues([[s.id, tekst, new Date()]]); else sh.appendRow([s.id, tekst, new Date()]);
}
/* Een wedstrijd uit API-Football klein maken: alleen wat het spel nodig heeft */
function wsKlein_(f) {
  const sp = p => ({ id: p.player.id, naam: p.player.name, nr: p.player.number, pos: p.player.pos || "", grid: p.player.grid || "" });
  const kleur = (l, w) => { try { const c = l.team.colors[w]; return { shirt: c.primary || "", nummer: c.number || "", rand: c.border || "" }; } catch (x) { return null; } };
  const lu = {}; (f.lineups || []).forEach(l => { lu[l.team.id] = { formatie: l.formation || "", kleur: kleur(l, "player"), keeper: kleur(l, "goalkeeper"),
    basis: (l.startXI || []).map(sp), bank: (l.substitutes || []).map(sp) }; });
  return {
    status: f.fixture.status.short, minuut: f.fixture.status.elapsed, start: f.fixture.date,
    score: [f.goals.home, f.goals.away],
    thuis: { id: f.teams.home.id, naam: f.teams.home.name, logo: f.teams.home.logo },
    uit: { id: f.teams.away.id, naam: f.teams.away.name, logo: f.teams.away.logo },
    competitie: f.league ? f.league.name : "",
    opstelling: lu,
    events: (f.events || []).map(e => ({ min: e.time.elapsed, extra: e.time.extra, team: e.team && e.team.id, speler: e.player && e.player.id, spelerNaam: e.player && e.player.name,
      assist: e.assist && e.assist.id, assistNaam: e.assist && e.assist.name, type: e.type, detail: e.detail }))
  };
}
/* Lopende voetbalspellen samen verversen (één opvraging, hooguit eens per 2 minuten) */
function wsVervers_(spellen, forceer) {
  const props = PropertiesService.getScriptProperties();
  const laatst = Number(props.getProperty("WS_LAATST") || 0);
  const nu = Date.now();
  const doel = spellen.filter(s => s.sport === "voetbal" && s.fixture && !s.klaar && (!s.api || WS_KLAAR.indexOf(s.api.status) < 0)
    && (!s.api || !s.api.start || new Date(s.api.start).getTime() - nu < 90 * 60000));
  /* Voor de aftrap is eens per 10 minuten genoeg (de opstelling komt 20 à 40 minuten voor de aftrap) */
  for (let i = doel.length - 1; i >= 0; i--) { const a = doel[i].api;
    if (a && ["NS", "TBD"].indexOf(a.status) >= 0 && new Date(a.start).getTime() > nu + 5 * 60000 && a.bijgewerkt && nu - new Date(a.bijgewerkt).getTime() < 10 * 60000) doel.splice(i, 1); }
  if (!doel.length || !wsSleutel_()) return;
  /* Zonder "ids" kost elke wedstrijd een opvraging: dan iets rustiger verversen (gratis: 100 per dag) */
  const aantal = doel.map(s => s.fixture).filter((v, i, a) => a.indexOf(v) === i).length;
  const wacht = props.getProperty("WS_GEEN_IDS") ? WS_VERVERS_MS * 1.25 * Math.max(1, aantal) : WS_VERVERS_MS;
  if (!forceer && nu - laatst < wacht) return;
  props.setProperty("WS_LAATST", String(Date.now()));
  const ids = doel.map(s => s.fixture).filter((v, i, a) => a.indexOf(v) === i).slice(0, 20);
  try {
    /* Eerst alles in één keer (ids); lukt dat niet (bijv. niet in het gratis abonnement), dan per wedstrijd */
    let res = [];
    const perStuk = () => { res = []; ids.forEach(id => { try { res = res.concat(wsAf_("/fixtures?id=" + id)); } catch (y) { props.setProperty("WS_FOUT", "id: " + String(y.message || y).slice(0, 180)); } }); };
    /* Het gratis abonnement kent "ids" niet: dat onthouden we, zodat we niet elke keer een opvraging verspillen */
    if (props.getProperty("WS_GEEN_IDS") || ids.length === 1) perStuk();
    else { try { res = wsAf_("/fixtures?ids=" + ids.join("-")); }
      catch (x) { if (/ids/i.test(String(x.message || x))) props.setProperty("WS_GEEN_IDS", "1"); perStuk(); } }
    if (res.length) props.deleteProperty("WS_FOUT");
    const per = {}; res.forEach(f => { per[f.fixture.id] = wsKlein_(f); });
    const nuIso = new Date().toISOString();
    doel.forEach(s => { if (!per[s.fixture]) return;
      s.api = per[s.fixture]; s.api.bijgewerkt = nuIso;
      /* Wanneer we elke gebeurtenis voor het eerst zagen: een keuze telt pas vanaf het moment dat je hem maakte */
      s.gezien = s.gezien || {};
      s.api.events.forEach(e => { const k = [e.min, e.extra || 0, e.type, e.detail, e.speler].join("|"); if (!s.gezien[k]) s.gezien[k] = nuIso; });
      wsBewaar_(s); });
  } catch (x) { props.setProperty("WS_FOUT", String(x).slice(0, 200)); }
}
/* Alle spellen van de afgelopen 18 uur (plus wat nog niet klaar is) */
function wsLijst_() {
  const grens = Date.now() - 18 * 3600000;
  const alle = wsAlle_().filter(s => !s.weg && (new Date(s.gemaakt).getTime() > grens || !s.klaar));
  const lock = LockService.getScriptLock();
  if (lock.tryLock(3000)) { try { wsVervers_(alle, false); wsDartsVervers_(alle); } finally { lock.releaseLock(); } }
  const props = PropertiesService.getScriptProperties();
  return { ok: true, spellen: alle.map(s => { delete s._rij; return s; }), tegoed: Number(props.getProperty("WS_TEGOED") || -1), sleutel: !!wsSleutel_(), fout: props.getProperty("WS_FOUT") || "", namen: wsNamen_(),
    darts: { sleutel: !!wsApifyToken_(), fout: props.getProperty("WS_DARTS_FOUT") || "", kosten: wsApifyKosten_() } };
}
/* Alle Kamelen, invallers en oud-Kamelen (alleen namen, geen codes) om snel deelnemers te kiezen */
function wsNamen_() {
  const uniek = a => a.map(n => String(n || "").trim()).filter((n, i, x) => n && x.indexOf(n) === i);
  const extra = (() => { try { return Object.values(extraCodes_()); } catch (x) { return []; } })();
  const oud = uniek(Object.keys(INVALLERCODES).filter(k => /^oudkameel/i.test(k)).map(k => INVALLERCODES[k]));
  const spelers = uniek(Object.values(SPELERCODES).concat(extra.filter(x => x.rol === "speler").map(x => x.naam)));
  let blad = []; try { blad = invallerNamen_(); } catch (x) {}
  const invallers = uniek(Object.keys(INVALLERCODES).filter(k => !/^oudkameel/i.test(k)).map(k => INVALLERCODES[k])
    .concat(blad, extra.filter(x => x.rol === "invaller").map(x => x.naam))).filter(n => spelers.indexOf(n) < 0 && oud.indexOf(n) < 0);
  return { spelers, invallers, oud };
}
const wsLijstVan_ = v => !v ? [] : Array.isArray(v) ? v : [v];
function wsVind_(id) { return wsAlle_().filter(s => s.id === id)[0] || null; }

function wsPost_(d, ik) {
  const t = d.type;
  if (t === "ws-dartsbron") {
    /* Alleen met beheercode: een darts-bron uitproberen (test) of instellen (zet), zonder nieuwe scriptversie */
    if (!gelijk_(d.beheercode, BEHEERCODE)) return { ok: false, fout: "beheercode" };
    const props = PropertiesService.getScriptProperties();
    if (d.zet) { props.setProperty("DARTS_CFG", JSON.stringify(d.zet)); CacheService.getScriptCache().remove("ws-darts-dag");
      /* Lopende dartsspellen weer laten volgen */
      wsAlle_().forEach(s => { if (s.sport === "darts" && !s.klaar && (s.dartsStop || s.dartsLeeg)) { s.dartsStop = false; s.dartsLeeg = 0; wsBewaar_(s); } });
      return { ok: true, cfg: wsDartsCfg_() }; }
    if (d.wis) { props.deleteProperty("DARTS_CFG"); CacheService.getScriptCache().remove("ws-darts-dag"); return { ok: true, cfg: wsDartsCfg_() }; }
    if (d.fstest) { try { const l = wsFsLijst_(true); return { ok: true, aantal: l.length, klein: l.slice(0, 40).map(wsDartsKlein_) }; } catch (x) { return { ok: false, fout: String(x.message || x) }; } }
    if (d.test) {
      const actor = String(d.test.actor || "").replace(/[^A-Za-z0-9_~.\-]/g, "");
      const r = UrlFetchApp.fetch("https://api.apify.com/v2/acts/" + actor + "/run-sync-get-dataset-items?timeout=120&token=" + encodeURIComponent(wsApifyToken_()),
        { method: "post", contentType: "application/json", payload: JSON.stringify(d.test.invoer || {}), muteHttpExceptions: true });
      const tekst = r.getContentText(); let items = null; try { items = JSON.parse(tekst); } catch (x) {}
      wsApifyBoek_(1, Array.isArray(items) ? items.length : 0);
      return { ok: true, code: r.getResponseCode(), aantal: Array.isArray(items) ? items.length : null,
        klein: Array.isArray(items) ? items.slice(0, 30).map(wsDartsKlein_) : null, ruw: tekst.slice(0, Number(d.test.lengte) || 40000) };
    }
    return { ok: true, cfg: wsDartsCfg_(), kosten: wsApifyKosten_(), fout: props.getProperty("WS_DARTS_FOUT") || "" };
  }
  if (t === "ws-dartszoek") {
    /* Dartswedstrijden van vandaag: eerst gratis rechtstreeks bij Flashscore, anders via Apify (30 minuten bewaard) */
    if (wsDartsCfg_().bron !== "apify") { try { return { ok: true, wedstrijden: wsFsLijst_().map(wsDartsKlein_), bron: "flashscore" }; } catch (x) {} }
    if (!wsApifyToken_()) return { ok: false, fout: "geen-sleutel" };
    const cache = CacheService.getScriptCache(); const c = cache.get("ws-darts-dag");
    if (c) { try { return { ok: true, wedstrijden: JSON.parse(c) }; } catch (x) {} }
    try {
      const lijst = wsApifySync_(wsDartsCfg_().dag).map(wsDartsKlein_).filter(m => m.id && m.a && m.b);
      try { cache.put("ws-darts-dag", JSON.stringify(lijst), 1800); } catch (x) {}
      return { ok: true, wedstrijden: lijst };
    } catch (x) { return { ok: false, fout: String(x.message || x).slice(0, 200) }; }
  }
  if (t === "ws-zoek") {
    /* Wedstrijden van vandaag (of een gekozen datum), 20 minuten bewaard zodat zoeken geen tegoed opslokt */
    const datum = /^\d{4}-\d{2}-\d{2}$/.test(d.datum || "") ? d.datum : Utilities.formatDate(new Date(), "Europe/Amsterdam", "yyyy-MM-dd");
    const cache = CacheService.getScriptCache(); const sleutelC = "ws-dag-" + datum;
    let lijst = null; const c = cache.get(sleutelC); if (c) { try { lijst = JSON.parse(c); } catch (x) {} }
    if (!lijst) {
      if (!wsSleutel_()) return { ok: false, fout: "geen-sleutel" };
      try { lijst = wsAf_("/fixtures?date=" + datum + "&timezone=Europe/Amsterdam").map(f => ({ id: f.fixture.id, start: f.fixture.date, status: f.fixture.status.short,
        thuis: f.teams.home.name, uit: f.teams.away.name, thuisLogo: f.teams.home.logo, uitLogo: f.teams.away.logo, competitie: f.league.name, land: f.league.country, cid: f.league.id })); }
      catch (x) { return { ok: false, fout: String(x.message || x) }; }
      try { cache.put(sleutelC, JSON.stringify(lijst), 1200); } catch (x) { /* te groot voor de cache: dan maar niet bewaren */ }
    }
    return { ok: true, wedstrijden: lijst };
  }
  if (t === "ws-start") {
    const s = { id: Utilities.getUuid().slice(0, 8), sport: d.sport === "darts" ? "darts" : "voetbal", door: ik, gemaakt: new Date().toISOString(), keuzes: {}, acties: [], verborgen: [], klaar: false,
      modus: d.modus === "een" ? "een" : "online", perTeam: Math.min(3, Math.max(1, Number(d.perTeam) || 1)) };
    if (s.sport === "voetbal") {
      if (d.fixture) { s.fixture = Number(d.fixture); }
      s.thuis = String(d.thuis || "Thuis").slice(0, 40); s.uit = String(d.uit || "Uit").slice(0, 40); s.competitie = String(d.competitie || "").slice(0, 60); s.start = d.start || "";
      /* Bestaat dit spel al (iemand anders was sneller)? Dan meedoen in plaats van een tweede aanmaken */
      if (s.fixture) { const al = wsAlle_().filter(x => x.fixture === s.fixture && !x.klaar && !x.weg)[0]; if (al) { delete al._rij; return { ok: true, spel: al, bestond: true }; } }
      s.handSpelers = { thuis: [], uit: [] };
    } else {
      s.darters = [String(d.a || "Darter 1").slice(0, 40), String(d.b || "Darter 2").slice(0, 40)]; s.titel = String(d.titel || "").slice(0, 60);
      s.perSet = Math.min(7, Math.max(2, Number(d.perSet) || 3));
      if (d.flash) {
        s.flash = String(d.flash).slice(0, 20); s.competitie = String(d.competitie || "").slice(0, 60); s.start = d.start || "";
        const al = wsAlle_().filter(x => x.flash === s.flash && !x.klaar && !x.weg)[0]; if (al) { delete al._rij; return { ok: true, spel: al, bestond: true }; }
        s.legsLive = [];
        /* Nog niet begonnen? Dan weten we de stand al (0-0). Al bezig? Dan legt de eerste verversing de beginstand vast */
        try { const c = JSON.parse(CacheService.getScriptCache().get("ws-darts-dag") || "[]").filter(m => m.id === s.flash)[0];
          if (c && c.status === "scheduled") s.dstand = { status: "scheduled", format: c.format, hl: 0, al: 0, hs: 0, as: 0, boL: c.boL, boS: c.boS, bijgewerkt: new Date().toISOString() }; } catch (x) {}
      }
    }
    wsBewaar_(s);
    if (s.fixture) { const alle = wsAlle_(); PropertiesService.getScriptProperties().deleteProperty("WS_LAATST"); wsVervers_(alle, true); }
    const nieuw = wsVind_(s.id); if (nieuw) delete nieuw._rij;
    return { ok: true, spel: nieuw || s };
  }
  const s = wsVind_(String(d.id || "")); if (!s) return { ok: false, fout: "onbekend-spel" };
  /* Na de aftrap (of de eerste leg) ligt een gemaakte keuze vast; wie nog niets koos mag dan nog wel kiezen */
  const gestart = s.sport === "darts" ? (s.acties.some(a => a.soort === "leg") || !!(s.dstand && s.dstand.status !== "scheduled")) : !!((s.api && ["NS", "TBD"].indexOf(s.api.status) < 0) || s.acties.length);
  if (t === "ws-kies") {
    /* "voor": kiezen namens iemand anders (spelen op één telefoon, of iemand zonder telefoon) */
    const wie = String(d.voor || ik).trim().slice(0, 40) || ik;
    /* Om de beurt kiezen: alleen wie aan de beurt is, en een gekozen speler blijft staan */
    const beurt = wsBeurt_(s);
    if (beurt && s.sport === "voetbal") { if (beurt.wie !== wie) return { ok: false, fout: "beurt", wie: beurt.wie };
      if (wsLijstVan_((s.keuzes[wie] || {})[d.kant === "uit" ? "uit" : "thuis"]).some(p => String(p.id) === String(d.speler))) return { ok: false, fout: "beurtvast" }; }
    const mijn = s.keuzes[wie] || (s.keuzes[wie] = {});
    if (s.sport === "darts") { if (gestart && mijn.darter != null) return { ok: false, fout: "vast" }; mijn.darter = d.darter === 1 ? 1 : 0; mijn.sinds = new Date().toISOString(); }
    else {
      const kant = d.kant === "uit" ? "uit" : "thuis"; const sp = String(d.speler || ""); if (!sp) return { ok: false };
      let lijst = wsLijstVan_(mijn[kant]); const max = s.perTeam || 1;
      if (lijst.some(p => String(p.id) === sp)) { if (gestart) return { ok: false, fout: "vast" }; lijst = lijst.filter(p => String(p.id) !== sp); }
      else {
        const bezet = Object.keys(s.keuzes).filter(n => n !== wie && wsLijstVan_(s.keuzes[n][kant]).some(p => String(p.id) === sp))[0];
        if (bezet) return { ok: false, fout: "bezet", door: bezet };
        if (lijst.length >= max) { if (gestart || max > 1) return { ok: false, fout: gestart ? "vast" : "vol", max: max }; lijst = []; }
        lijst.push({ id: sp, naam: String(d.naam || "").slice(0, 60), sinds: new Date().toISOString() });
      }
      mijn[kant] = lijst;
    }
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-deelnemer") {
    const naam = String(d.naam || "").trim().slice(0, 40); if (!naam) return { ok: false };
    if (d.weg) { const k = s.keuzes[naam]; const heeft = k && (k.darter != null || wsLijstVan_(k.thuis).length || wsLijstVan_(k.uit).length);
      if (heeft && gestart) return { ok: false, fout: "vast" }; delete s.keuzes[naam]; }
    else if (!s.keuzes[naam]) s.keuzes[naam] = naam === ik ? {} : { los: true };   /* los: toegevoegd door iemand anders (zonder eigen telefoon) */
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-volgorde") {
    /* Om de beurt kiezen: Kamelen-Chwazi wijst aan wie begint, daarna met de klok mee (zoals jullie zitten).
       De laatste kiest twee keer achter elkaar en dan gaat het terug: wie begint, eindigt ook. */
    if (gestart) return { ok: false, fout: "vast" };
    if (d.volgorde) {
      const v = (d.volgorde || []).map(n => String(n).slice(0, 40)).filter((n, i, a) => s.keuzes[n] && a.indexOf(n) === i); if (v.length < 2) return { ok: false, fout: "te-weinig" };
      /* Iedereen begint opnieuw met kiezen, zodat de beurten eerlijk zijn */
      s.volgorde = v; s.volgordeStart = 0; s.begint = v[0]; Object.keys(s.keuzes).forEach(n => { s.keuzes[n].thuis = []; s.keuzes[n].uit = []; });
    } else { delete s.volgorde; s.begint = d.begint ? String(d.begint).slice(0, 40) : null; }
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-instelling") {
    if (d.perTeam != null) { if (gestart) return { ok: false, fout: "vast" }; s.perTeam = Math.min(3, Math.max(1, Number(d.perTeam) || 1)); }
    if (d.modus) s.modus = d.modus === "een" ? "een" : "online";
    if (d.perSet != null) s.perSet = Math.min(7, Math.max(2, Number(d.perSet) || 3));
    if (d.telPer) s.telPer = d.telPer === "leg" ? "leg" : "set";
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-actie") {
    /* Handmatig: goal, assist, geel, rood, eigen goal, penalty gemist (voetbal) of een leg (darts) */
    const a = { id: Utilities.getUuid().slice(0, 6), door: ik, tijd: new Date().toISOString(), soort: String(d.soort || "").slice(0, 20) };
    if (s.sport === "darts") a.darter = d.darter === 1 ? 1 : 0;
    else { a.kant = d.kant === "uit" ? "uit" : "thuis"; a.speler = String(d.speler || ""); a.naam = String(d.naam || "").slice(0, 60); a.min = d.min ? Number(d.min) : null;
      if (a.soort === "wissel") { a.speler2 = String(d.speler2 || ""); a.naam2 = String(d.naam2 || "").slice(0, 60); } }
    s.acties.push(a); wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-weg") {
    /* Iets ongedaan maken: een eigen invoer weghalen of een gebeurtenis van de koppeling verbergen (bijv. afgekeurd door de VAR) */
    const n = s.acties.length; s.acties = s.acties.filter(a => a.id !== d.actie);
    if (s.acties.length === n && d.actie) { if (s.verborgen.indexOf(d.actie) < 0) s.verborgen.push(String(d.actie)); else s.verborgen = s.verborgen.filter(v => v !== d.actie); }
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-speler") {
    /* Zonder koppeling: een speler aan een team toevoegen zodat mensen hem kunnen kiezen */
    const kant = d.kant === "uit" ? "uit" : "thuis"; const naam = String(d.naam || "").trim().slice(0, 60); if (!naam) return { ok: false };
    s.handSpelers = s.handSpelers || { thuis: [], uit: [] };
    if (!s.handSpelers[kant].some(p => p.naam.toLowerCase() === naam.toLowerCase())) s.handSpelers[kant].push({ id: "h" + Utilities.getUuid().slice(0, 6), naam });
    wsBewaar_(s); delete s._rij; return { ok: true, spel: s };
  }
  if (t === "ws-klaar") { s.klaar = !s.klaar; wsBewaar_(s); delete s._rij; return { ok: true, spel: s }; }
  if (t === "ws-verwijder") { if (s.door !== ik) return { ok: false, fout: "niet-van-jou" }; s.weg = true; wsBewaar_(s); return { ok: true }; }
  return null;
}

/* =========================================================
   Darts live via Apify (de "Flashscore Darts Scraper" van thatmike1).
   Token NIET in de code: Projectinstellingen › Scripteigenschappen › APIFY_TOKEN.
   Kosten (gratis abonnement: $5 tegoed per maand): $0,005 per run + $0,008 per wedstrijd in het antwoord.
   Werkwijze, zodat de app nooit hoeft te wachten:
   - bij elke verversing kijken we of de vorige run klaar is en verwerken we die;
   - daarna starten we (hooguit eens per 90 seconden) een nieuwe run op de achtergrond.
   Uit het verschil in sets/legs leiden we af wie de leg won.
   Stopt vanzelf als de maandlimiet (APIFY_MAX_DOLLAR, standaard 4,80) bereikt is.
   ========================================================= */
const WS_APIFY_ACTOR = "thatmike1~flashscore-darts";
/* Welke Apify-actor en welke invoer we voor darts gebruiken. Instelbaar zonder nieuwe versie (ws-dartsbron met beheercode),
   zodat we kunnen wisselen als een bron geen legs meer doorgeeft. live = tijdens een partij, dag = lijst van vandaag. */
function wsDartsCfg_() {
  let c = {}; try { c = JSON.parse(PropertiesService.getScriptProperties().getProperty("DARTS_CFG") || "{}"); } catch (x) {}
  return { actor: c.actor || WS_APIFY_ACTOR, live: c.live || { days: [0], status: "live", maxItems: 40 }, dag: c.dag || { days: [0], status: "all", maxItems: 80 },
    allesLive: c.allesLive || null, bron: c.bron || "flashscore", fsign: c.fsign || "" };
}
function wsApifyToken_() { return PropertiesService.getScriptProperties().getProperty("APIFY_TOKEN") || ""; }
function wsApifyKosten_() {
  const p = PropertiesService.getScriptProperties(); const maand = Utilities.formatDate(new Date(), "Europe/Amsterdam", "yyyy-MM");
  let k = {}; try { k = JSON.parse(p.getProperty("WS_APIFY_KOSTEN") || "{}"); } catch (x) {}
  if (k.maand !== maand) k = { maand: maand, dollar: 0, runs: 0 };
  k.max = Number(p.getProperty("APIFY_MAX_DOLLAR") || 4.8);
  return k;
}
function wsApifyBoek_(runs, wedstrijden) {
  const k = wsApifyKosten_(); k.runs += runs; k.dollar = Math.round((k.dollar + runs * 0.005 + wedstrijden * 0.008) * 1000) / 1000;
  delete k.max; PropertiesService.getScriptProperties().setProperty("WS_APIFY_KOSTEN", JSON.stringify(k));
}
function wsApifySync_(invoer, actor) {
  const r = UrlFetchApp.fetch("https://api.apify.com/v2/acts/" + (actor || wsDartsCfg_().actor) + "/run-sync-get-dataset-items?timeout=50&token=" + encodeURIComponent(wsApifyToken_()),
    { method: "post", contentType: "application/json", payload: JSON.stringify(invoer), muteHttpExceptions: true });
  const code = r.getResponseCode(), j = JSON.parse(r.getContentText() || "[]");
  if (code >= 300 || !Array.isArray(j)) throw new Error("Apify " + code + ": " + String((j.error && j.error.message) || r.getContentText()).slice(0, 150));
  wsApifyBoek_(1, j.length);
  return j;
}
function wsDartsKlein_(m) {
  if (!m.matchId) return wsDartsAnders_(m);
  return { id: m.matchId, start: m.startTime, status: m.status, tekst: m.statusText || "", a: m.home, b: m.away, comp: m.tournament || "", format: m.format || "legs",
    hl: m.homeLegs, al: m.awayLegs, hs: m.homeSets, as: m.awaySets, boL: m.bestOfLegs, boS: m.bestOfSets };
}
/* Andere bronnen (bijv. Sofascore-achtige actors): velden zo ruim mogelijk herkennen.
   Sets-partij: stand = sets (current), legs in de lopende set = laatste periode. */
function wsDartsAnders_(m) {
  const obj = x => x && typeof x === "object" && !Array.isArray(x);
  const num = x => x == null || x === "" || isNaN(Number(x)) ? null : Number(x);
  const naam = t => t == null ? "" : typeof t === "string" ? t : (t.name || t.shortName || t.title || "");
  const per = (sc, kant) => { const uit = [];
    if (obj(sc)) Object.keys(sc).forEach(k => { const g = k.match(/^period(\d+)$/i); if (g && num(sc[k]) != null) uit[Number(g[1]) - 1] = num(sc[k]); });
    Object.keys(m).forEach(k => { const g = k.match(new RegExp("^" + kant + "(?:Score)?Period(\\d+)$", "i")); if (g && num(m[k]) != null) uit[Number(g[1]) - 1] = num(m[k]); });
    const lijst = m[kant + "Periods"] || m[kant + "ScorePeriods"] || (m.periods && m.periods.map && m.periods.map(p => p[kant] != null ? p[kant] : p[kant + "Score"]));
    if (Array.isArray(lijst) && !uit.length) lijst.forEach((v, i) => { if (num(v) != null) uit[i] = num(v); });
    return uit.filter(v => v != null); };
  const hsO = m.homeScore, asO = m.awayScore;
  const cur = x => obj(x) ? num(x.current != null ? x.current : x.display) : num(x);
  const pA = per(hsO, "home"), pB = per(asO, "away"), cA = cur(hsO), cB = cur(asO);
  const stRaw = String((obj(m.status) ? (m.status.type || m.status.description) : m.status) || m.statusType || m.eventStatus || m.state || "").toLowerCase();
  const status = /inprogress|in progress|live|running/.test(stRaw) ? "live" : /finish|ended|^ft$|after|complete/.test(stRaw) ? "finished"
    : /notstarted|not started|scheduled|upcoming|fixture/.test(stRaw) || !stRaw ? "scheduled" : "other";
  let format = "legs", hl = cA, al = cB, hs = null, as = null;
  const alleenLegs = pA.length <= 1 && (!pA.length || (pA[0] === cA && pB[0] === cB));
  if (!alleenLegs) {
    format = "sets"; hs = cA; as = cB;
    const lopend = (cA || 0) + (cB || 0) + 1;   /* nummer van de set die nu bezig is */
    hl = pA.length >= lopend ? (pA[lopend - 1] || 0) : 0; al = pB.length >= lopend ? (pB[lopend - 1] || 0) : 0;
  }
  const t = m.startTimestamp || m.startTime || m.start || m.date;
  const start = t ? (typeof t === "number" ? new Date(t * (t < 1e12 ? 1000 : 1)).toISOString() : String(t)) : "";
  return { id: String(m.id || m.eventId || m.matchId || m.customId || ""), start: start, status: status,
    tekst: obj(m.status) ? String(m.status.description || "") : String(m.statusDescription || ""),
    a: naam(m.homeTeam || m.home || m.homePlayer || m.player1), b: naam(m.awayTeam || m.away || m.awayPlayer || m.player2),
    comp: naam(m.tournament || m.uniqueTournament || m.league || m.competition), format: format, hl: hl, al: al, hs: hs, as: as, boL: null, boS: null };
}
/* Wie won welke leg, uit het verschil tussen twee standen (0 = eerste darter, 1 = tweede) */
function wsLegsAfleiden_(o, n, perSet) {
  const uit = [], L = x => Number(x || 0), sets = n.format === "sets";
  const oSet = sets ? L(o.hs) + L(o.as) + 1 : null, nSet = sets ? L(n.hs) + L(n.as) + 1 : null;
  const erbij = (wie, k, set) => { for (let i = 0; i < k; i++) uit.push({ d: wie, set: set }); };
  if (!sets) { erbij(0, Math.max(0, L(n.hl) - L(o.hl)), null); erbij(1, Math.max(0, L(n.al) - L(o.al)), null); return uit; }
  const wA = Math.max(0, L(n.hs) - L(o.hs)), wB = Math.max(0, L(n.as) - L(o.as));
  if (!wA && !wB) { erbij(0, Math.max(0, L(n.hl) - L(o.hl)), oSet); erbij(1, Math.max(0, L(n.al) - L(o.al)), oSet); return uit; }
  /* De set die bezig was is uitgespeeld: de winnaar haalde perSet legs */
  const eerst = wA ? 0 : 1;
  erbij(eerst, Math.max(1, perSet - (eerst === 0 ? L(o.hl) : L(o.al))), oSet);
  /* Eventuele extra sets daartussen (komt bijna niet voor) */
  let set = oSet + 1;
  for (let i = 0; i < wA - (eerst === 0 ? 1 : 0); i++) erbij(0, perSet, set++);
  for (let i = 0; i < wB - (eerst === 1 ? 1 : 0); i++) erbij(1, perSet, set++);
  /* En de legs die in de nieuwe set al gespeeld zijn */
  if (n.status === "live") { erbij(0, L(n.hl), nSet); erbij(1, L(n.al), nSet); }
  return uit;
}
function wsDartsVerwerk_(spellen, lijst, alleenLive, gratis) {
  const per = {}; lijst.forEach(m => { const k = wsDartsKlein_(m); per[k.id] = k; });
  const nu = new Date().toISOString();
  spellen.forEach(s => {
    if (s.sport !== "darts" || !s.flash) return;
    /* Niet meer in de live-lijst terwijl hij live was: waarschijnlijk afgelopen. Volgende keer de hele dag ophalen voor de eindstand */
    if (!per[s.flash]) {
      if (gratis) return;   /* staat niet (meer) in de lijst van vandaag: niets doen */
      if (alleenLive && s.dstand && s.dstand.status === "live" && !s.dstand.geenScore) PropertiesService.getScriptProperties().setProperty("WS_APIFY_ALL", "1");
      /* Al ruim begonnen maar niet in de lijst met cijfers: zelf tellen, en na een paar keer niet meer zoeken */
      else if (s.start && Date.now() - new Date(s.start).getTime() > 20 * 60000) {
        s.dartsLeeg = (s.dartsLeeg || 0) + 1; if (s.dartsLeeg >= 4) s.dartsStop = true;
        s.dstand = Object.assign({}, s.dstand || {}, { status: "live", geenScore: true, bijgewerkt: nu }); wsBewaar_(s);
      }
      return;
    }
    const n = per[s.flash], o = s.dstand;
    /* Het spel heeft de darters op volgorde thuis/uit van Flashscore */
    if (o && (o.status === "live" || n.status === "live" || n.status === "finished")) {
      wsLegsAfleiden_(o, n, s.perSet || 3).forEach(x => s.legsLive.push({ id: "L" + s.legsLive.length, darter: x.d, tijd: nu, set: x.set }));
    }
    /* De bron geeft soms geen legs/sets door (live zonder cijfers, of nog "gepland" lang na de start).
       Dan tellen we zelf mee (handmatig) en stoppen we na een paar lege keren met betalen voor runs. */
    const leeg = n.hl == null && n.al == null && n.hs == null && n.as == null;
    const teLaat = !gratis && n.status === "scheduled" && s.start && Date.now() - new Date(s.start).getTime() > 20 * 60000;
    const geenScore = (n.status === "live" && leeg) || teLaat;
    /* Gewonnen sets apart bijhouden: standaard trek je per verloren set (alleen vanaf een bekende stand, niet met terugwerkende kracht) */
    if (n.format === "sets" && o && o.hs != null && n.hs != null) {
      s.setsLive = s.setsLive || []; const L = x => Number(x || 0); let set = L(o.hs) + L(o.as) + 1;
      for (let i = 0; i < L(n.hs) - L(o.hs); i++) s.setsLive.push({ id: "S" + s.setsLive.length, darter: 0, tijd: nu, set: set++ });
      for (let i = 0; i < L(n.as) - L(o.as); i++) s.setsLive.push({ id: "S" + s.setsLive.length, darter: 1, tijd: nu, set: set++ });
    }
    s.dartsLeeg = geenScore ? (s.dartsLeeg || 0) + 1 : 0;
    if (s.dartsLeeg >= 4 && !gratis) s.dartsStop = true;
    s.dstand = { status: teLaat ? "live" : n.status, tekst: n.tekst, format: n.format, hl: n.hl, al: n.al, hs: n.hs, as: n.as, boL: n.boL, boS: n.boS, geenScore: geenScore, bijgewerkt: nu };
    if (n.status === "finished") s.klaar = true;
    if (n.status === "scheduled" && n.start) s.start = n.start;   /* darts loopt vaak uit: begintijd bijwerken */
    wsBewaar_(s);
  });
}
/* =========================================================
   DARTS RECHTSTREEKS VAN FLASHSCORE (gratis, geen Apify nodig)
   De dartslijst van vandaag (f_14_0_1) bevat per partij: status, sets/legs (AG/AH) en per darter
   RAA 62 = gewonnen sets, 65 = legs in de lopende set. Eén keer ophalen voor alle partijen, 25 seconden bewaard.
   Geen sleutel nodig; lukt het niet, dan valt de app terug op Apify.
   ========================================================= */
function wsFsLijst_(versVerplicht) {
  const cache = CacheService.getScriptCache();
  if (!versVerplicht) { const c = cache.get("ws-fs-lijst"); if (c) { try { return JSON.parse(c); } catch (x) {} } }
  const cfg = wsDartsCfg_();
  const r = UrlFetchApp.fetch("https://www.flashscore.com/x/feed/f_14_0_1_en_1", { muteHttpExceptions: true,
    headers: { "x-fsign": cfg.fsign || "SW9D1eZo", "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
      "Referer": "https://www.flashscore.com/darts/" } });
  if (r.getResponseCode() !== 200) throw new Error("Flashscore " + r.getResponseCode());
  const lijst = wsFsLees_(r.getContentText());
  if (!lijst.length) throw new Error("Flashscore: lege lijst");
  try { cache.put("ws-fs-lijst", JSON.stringify(lijst), 25); } catch (x) {}
  return lijst;
}
/* Zet de Flashscore-tekst om naar hetzelfde formaat als de Apify-actor (zodat de rest gelijk blijft) */
function wsFsLees_(tekst) {
  const uit = []; let toernooi = "";
  String(tekst).split("¬~").forEach(blok => {
    const f = {}, groep = {}; let rac = null, raa = null;
    blok.split("¬").forEach(kv => {
      const i = kv.indexOf("÷"); if (i < 0) return;
      const k = kv.slice(0, i), v = kv.slice(i + 1);
      if (k === "RAC") { rac = v; groep[v] = groep[v] || {}; return; }              /* per darter (id = JA thuis / JB uit) */
      if (k === "RAA") { raa = v; return; }
      if (k === "RAB") { if (rac && raa) groep[rac][raa] = v; return; }
      if (f[k] === undefined) f[k] = v;
    });
    if (f.ZA) { toernooi = f.ZA; return; }
    if (!f.AA) return;
    const ids = Object.keys(groep);
    const th = groep[f.JA] || (ids[0] && ids[0] !== f.JB ? groep[ids[0]] : {}) || {}, ui = groep[f.JB] || (ids[1] ? groep[ids[1]] : {}) || {};
    const n = x => x === undefined || x === "" ? null : Number(x);
    const status = f.AB === "2" ? "live" : f.AB === "3" ? "finished" : f.AB === "1" ? "scheduled" : "other";
    /* WL=1: partij in sets (zoals het WK). RAA 62 = stand (sets, of legs bij een legs-partij), 65 = legs in de lopende set */
    const sets = f.WL === "1" || th["65"] !== undefined || ui["65"] !== undefined;
    const tA = n(f.AG) != null ? n(f.AG) : n(th["62"]), tB = n(f.AH) != null ? n(f.AH) : n(ui["62"]);
    const o = { matchId: f.AA, startTime: f.AD ? new Date(Number(f.AD) * 1000).toISOString() : "", status: status, statusText: "",
      home: f.AE || f.CX || "", away: f.AF || "", tournament: toernooi, format: sets ? "sets" : "legs", bestOfLegs: sets ? null : n(f.WD), bestOfSets: sets ? n(f.WD) : null };
    if (sets) { o.homeSets = tA; o.awaySets = tB;
      o.homeLegs = n(th["65"]) != null ? n(th["65"]) : (status === "live" ? 0 : null); o.awayLegs = n(ui["65"]) != null ? n(ui["65"]) : (status === "live" ? 0 : null); }
    else { o.homeLegs = tA; o.awayLegs = tB; o.homeSets = null; o.awaySets = null; }
    uit.push(o);
  });
  return uit;
}
function wsDartsVervers_(spellen) {
  const nu = Date.now(), props = PropertiesService.getScriptProperties();
  /* 0. Eerst gratis rechtstreeks bij Flashscore (alle partijen die we volgen, ook als ze uitlopen) */
  if (wsDartsCfg_().bron !== "apify") {
    const volg = spellen.filter(s => s.sport === "darts" && s.flash && !s.klaar && (!s.start || new Date(s.start).getTime() - nu < 15 * 60000));
    if (!volg.length) return;
    try { wsDartsVerwerk_(volg, wsFsLijst_(), false, true); props.deleteProperty("WS_DARTS_FOUT"); return; }
    catch (x) { props.setProperty("WS_DARTS_FOUT", "Flashscore: " + String(x.message || x).slice(0, 150)); }   /* dan via Apify hieronder */
  }
  if (!wsApifyToken_()) return;
  const doel = spellen.filter(s => s.sport === "darts" && s.flash && !s.klaar && !s.dartsStop && (!s.start || new Date(s.start).getTime() - nu < 10 * 60000));
  const tok = encodeURIComponent(wsApifyToken_());
  /* 1. Is de vorige run klaar? Dan verwerken */
  const run = props.getProperty("WS_APIFY_RUN");
  if (run) {
    try {
      const r = JSON.parse(UrlFetchApp.fetch("https://api.apify.com/v2/actor-runs/" + run + "?token=" + tok, { muteHttpExceptions: true }).getContentText() || "{}").data || {};
      if (r.status === "SUCCEEDED") {
        const items = JSON.parse(UrlFetchApp.fetch("https://api.apify.com/v2/actor-runs/" + run + "/dataset/items?clean=true&token=" + tok, { muteHttpExceptions: true }).getContentText() || "[]");
        props.deleteProperty("WS_APIFY_RUN"); wsApifyBoek_(0, Array.isArray(items) ? items.length : 0);
        if (Array.isArray(items)) wsDartsVerwerk_(spellen, items, props.getProperty("WS_APIFY_INPUT") === "live");
        props.deleteProperty("WS_DARTS_FOUT");
      } else if (["FAILED", "ABORTED", "TIMED-OUT"].indexOf(r.status) >= 0 || (r.startedAt && nu - new Date(r.startedAt).getTime() > 4 * 60000)) {
        props.deleteProperty("WS_APIFY_RUN"); props.setProperty("WS_DARTS_FOUT", "Run " + (r.status || "onbekend"));
      } else return;   /* nog bezig */
    } catch (x) { props.setProperty("WS_DARTS_FOUT", String(x.message || x).slice(0, 200)); props.deleteProperty("WS_APIFY_RUN"); }
  }
  /* 2. Nieuwe run starten (hooguit eens per 90 seconden), zolang er een lopende dartswedstrijd gevolgd wordt en het tegoed het toelaat */
  if (!doel.length) return;
  const k = wsApifyKosten_(); if (k.dollar >= k.max) { props.setProperty("WS_DARTS_FOUT", "Maandlimiet bereikt ($" + k.dollar + ")"); return; }
  const interval = Number(props.getProperty("APIFY_INTERVAL_SEC") || 120) * 1000;
  if (nu - Number(props.getProperty("WS_APIFY_START") || 0) < interval) return;
  /* Meestal alleen wat nu live is (goedkoper); de hele dag alleen als we een eindstand missen of nog niets weten */
  const alles = props.getProperty("WS_APIFY_ALL") || doel.some(s => !s.dstand);
  try {
    const cfg = wsDartsCfg_();
    const r = UrlFetchApp.fetch("https://api.apify.com/v2/acts/" + cfg.actor + "/runs?token=" + tok,
      { method: "post", contentType: "application/json", payload: JSON.stringify(alles ? (cfg.allesLive || cfg.dag) : cfg.live), muteHttpExceptions: true });
    const j = JSON.parse(r.getContentText() || "{}");
    if (j.data && j.data.id) { props.setProperty("WS_APIFY_RUN", j.data.id); props.setProperty("WS_APIFY_START", String(nu)); props.setProperty("WS_APIFY_INPUT", alles ? "all" : "live"); props.deleteProperty("WS_APIFY_ALL"); wsApifyBoek_(1, 0); }
    else props.setProperty("WS_DARTS_FOUT", "Starten mislukt: " + String((j.error && j.error.message) || r.getResponseCode()).slice(0, 150));
  } catch (x) { props.setProperty("WS_DARTS_FOUT", String(x.message || x).slice(0, 200)); }
}

/* Wie is er aan de beurt bij om de beurt kiezen? (null = geen beurten, of iedereen is klaar) */
function wsBeurt_(s) {
  if (!s.volgorde || !s.volgorde.length) return null;
  const v = s.volgorde, n = v.length, per = (s.perTeam || 1) * 2;
  const gedaan = Object.keys(s.keuzes).reduce((a, k) => a + wsLijstVan_(s.keuzes[k].thuis).length + wsLijstVan_(s.keuzes[k].uit).length, 0) - (s.volgordeStart || 0);
  if (gedaan >= n * per) return null;
  const ronde = Math.floor(gedaan / n), i = gedaan % n;
  return { wie: v[ronde % 2 ? n - 1 - i : i], ronde: ronde + 1 };
}
