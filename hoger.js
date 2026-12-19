/* =========================================================
   Hoger of lager: raad of het volgende getal hoger of lager is.
   Kaarten = cijfers uit de app (goals, liters, opkomst, kameel/ezel, Scorito, stand)
   plus nagezochte weetjes over Groningen, hockey, kamelen en bier.
   Eén telefoon die rondgaat; fout = 1 bak. Gaat door tot je stopt.
   Gebruikt uit index.html: esc, DATA, buildRanking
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
    W("Speelduur van een hockeywedstrijd", 70, "minuten", "KNHB-spelregels (via Decathlon)", "ho"),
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
    W("Gewicht van een zware dromedaris", 690, "kg", "Zooparc", "ka"),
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
    /* ---- Extra (december 2026) ---- */
    W("Procent van de verplaatsingen in de gemeente Groningen dat op de fiets gaat", 51, "%", "OIS Groningen", "gr"),
    W("Fietsen per Groninger", 1.4, "fietsen", "Gemeente Groningen (fietsenquête)", "gr"),
    W("Hoogte van het dakterras van het Forum", 45, "meter", "Forum Groningen", "gr"),
    W("Verdiepingen in het Forum", 10, "verdiepingen", "Forum Groningen", "gr"),
    W("Vloeroppervlak van het Forum", 17000, "m²", "Forum Groningen", "gr"),
    W("Openingsjaar van het Forum", 2019, "", "Forum Groningen", "gr"),
    W("Oprichtingsjaar van Vindicat", 1815, "", "RUG Universiteitsmuseum", "gr"),
    W("Leden van Vindicat (2016)", 2190, "leden", "Wikipedia", "gr"),
    W("Jaar waarin het gasveld bij Slochteren werd ontdekt", 1959, "", "NOS", "gr"),
    W("Gas in het Groninger gasveld bij de ontdekking", 2800, "miljard m³", "NOS", "gr"),
    W("Studenten aan de Hanze", 28000, "studenten", "Studiekeuze123", "gr"),
    W("Hoogte van de Kardingebult", 32, "meter", "IamExpat", "gr"),
    W("Bezoekers van MartiniPlaza per jaar", 500000, "bezoekers", "Gemeente Groningen", "gr"),
    W("Oprichtingsjaar van de KNHB", 1898, "", "KNHB", "ho"),
    W("Jaar van het eerste hockey-WK voor mannen", 1971, "", "Olympics.com", "ho"),
    W("Landen op het allereerste hockey-WK", 10, "landen", "Olympics.com", "ho"),
    W("Jaar van het eerste hockey-WK voor vrouwen", 1974, "", "Olympics.com", "ho"),
    W("WK-titels van de Nederlandse hockeyvrouwen", 9, "titels", "Olympics.com", "ho"),
    W("WK-titels van de Nederlandse hockeymannen", 3, "titels", "Olympics.com", "ho"),
    W("Afstand van de strafbalstip tot het doel", 6.4, "meter", "FIH-spelregels", "ho"),
    W("Kamelen in Somalië", 7150000, "kamelen", "Faye, Pastoralism-tijdschrift", "ka"),
    W("Kamelen op de hele wereld (meer dan)", 35000000, "kamelen", "Faye, Pastoralism-tijdschrift", "ka"),
    W("Kilo vet in de bult van een dromedaris", 35, "kg", "Zooparc", "ka"),
    W("Hoogte van een dromedaris tot boven op de bult", 213, "cm", "Zooparc", "ka"),
    W("Procent van zijn water dat een dromedaris kan verliezen", 30, "%", "Wikipedia", "ka"),
    W("Jaren geleden dat de dromedaris werd getemd", 4000, "jaar", "Encyclopedia of Life", "ka"),
    W("Keer zoveel zout als andere dieren dat een dromedaris nodig heeft", 6, "keer", "Encyclopedia of Life", "ka"),
    W("Bulten van een Bactrische kameel", 2, "bulten", "Natural History Museum", "ka"),
    W("Oprichtingsjaar van Grolsch", 1615, "", "Grolsch", "bi"),
    W("Oprichtingsjaar van Amstel", 1870, "", "Wikipedia", "bi"),
    W("Jaar waarin de familie achter Bavaria begon met brouwen", 1719, "", "IamExpat", "bi"),
    W("Alcoholpercentage van Grolsch Premium Pilsner", 5, "%", "Wikipedia", "bi"),
    W("Bierbrouwerijen in Nederland (begin 2025)", 740, "brouwerijen", "CBS", "bi"),
    W("Bierbrouwerijen in Nederland (2010)", 75, "brouwerijen", "CBS", "bi"),
    W("Bezoekers van het Oktoberfest 2025", 6500000, "bezoekers", "Stad München", "bi"),
    W("Liter bier gedronken op het Oktoberfest 2025", 6500000, "liter", "Stad München", "bi"),
    W("Liter bier op het recordjaar van het Oktoberfest (2011)", 7922500, "liter", "Stad München", "bi"),
    W("Liter in één Maß", 1, "liter", "Stad München", "bi"),
    W("Duurste Maß op het Oktoberfest 2025", 15.8, "euro", "Stad München", "bi"),
    W("Hoogte van de Domtoren", 112, "meter", "DagjeWeg", "nl"),
    W("Treden in de Domtoren", 465, "treden", "DagjeWeg", "nl"),
    W("Lengte van de Afsluitdijk", 32, "km", "Rijkswaterstaat", "nl"),
    W("Jaar waarin de Afsluitdijk af was", 1932, "", "Rijkswaterstaat", "nl"),
    W("Hoogte van de Vaalserberg", 322.4, "meter", "Rijkswaterstaat", "nl"),
    W("Fietsen in Nederland", 24000000, "fietsen", "Rabobank", "nl"),
    W("Elektrische fietsen in Nederland (2024)", 4200000, "e-bikes", "Rijksoverheid", "nl"),
    W("Nieuwe fietsen verkocht in Nederland (2024)", 858000, "fietsen", "BOVAG / RAI", "nl"),
    W("Procent van alle verplaatsingen in Nederland dat op de fiets gaat", 27, "%", "CBS", "nl"),
    /* ---- Extra ronde 2 ---- */
    W("Interlands van Arjen Robben (uit Bedum)", 96, "interlands", "NOS", "gr"),
    W("Doelpunten van Arjen Robben voor Oranje", 37, "goals", "NOS", "gr"),
    W("Leeftijd van Arjen Robben bij zijn debuut voor FC Groningen", 16, "jaar", "NOS", "gr"),
    W("Geboortejaar van Arjen Robben", 1984, "", "Wikipedia", "gr"),
    W("Oppervlakte van het Stadspark", 140, "hectare", "Karres en Brands", "gr"),
    W("Bezoekers van het Groninger Museum in 2023", 243700, "bezoekers", "Gemeente Groningen", "gr"),
    W("Bezoekers van het Groninger Museum in 2024", 166000, "bezoekers", "Gemeente Groningen", "gr"),
    W("Oprichtingsjaar van het Groninger Museum (als Kabinet van Oudheden)", 1874, "", "Groninger Museum", "gr"),
    W("Bezoekers van Noorderzon 2025", 135000, "bezoekers", "Noorderzon", "gr"),
    W("Bezoekers van Noorderzon 2024", 140000, "bezoekers", "Noorderzon", "gr"),
    W("Acts op Eurosonic Noorderslag 2025", 333, "acts", "Pollstar", "gr"),
    W("Landen waar de acts van Eurosonic 2025 vandaan kwamen", 33, "landen", "Pollstar", "gr"),
    W("Bezoekers van Eurosonic Noorderslag 2025 (ongeveer)", 40000, "bezoekers", "Pollstar", "gr"),
    W("Hoogte van de toren van de Der Aa-kerk", 76, "meter", "Wanderlog / OpenStreetMap", "gr"),
    W("Jaar waarin de toren van de Der Aa-kerk vanzelf instortte", 1710, "", "Wikipedia", "gr"),
    W("Studenten in Groningen toen Vindicat werd opgericht", 400, "studenten", "RUG Universiteitsmuseum", "gr"),
    W("Oprichtingsjaar van de KNVB", 1889, "", "RSSSF", "nl"),
    W("Breedte van de Afsluitdijk", 90, "meter", "Wikipedia", "nl"),
    W("Hoogte van de kruin van de Afsluitdijk", 7.25, "meter", "Wikipedia", "nl"),
    W("Hoogte van het uitzichtpunt in de Domtoren", 95, "meter", "DagjeWeg", "nl"),
    W("Lengte van de Nederlandse kustlijn", 451, "km", "Wikipedia", "nl"),
    W("Elektrische fietsen in Nederland (2013)", 1000000, "e-bikes", "Rijksoverheid", "nl"),
    W("Fietsforenzen in Nederland (eind 2025)", 2700000, "fietsforenzen", "Rijksoverheid", "nl"),
    W("Recreatieve fietstochten van Nederlanders per jaar", 262000000, "fietstochten", "Fietsplatform", "nl"),
    W("Kilocalorieën in een glas pils (250 ml)", 110, "kcal", "Voedingscentrum via Test-Aankoop", "bi"),
    W("Kilocalorieën in een glas zwaar bier van 7% (250 ml)", 160, "kcal", "Test-Aankoop", "bi"),
    W("Kilocalorieën in 100 ml pils", 43, "kcal", "Albert Heijn (etiket)", "bi"),
    W("Kilocalorieën in 100 ml Heineken 0.0", 21, "kcal", "Albert Heijn (etiket)", "bi"),
    W("Kilocalorieën in een glas rode wijn (100 ml)", 82, "kcal", "Test-Aankoop", "bi"),
    W("Jaar waarin Amstel zijn eerste bier leverde", 1872, "", "Wikipedia", "bi"),
    W("Hectare van de Theresienwiese (Oktoberfest)", 42, "hectare", "Stad München", "bi"),
    W("Plaatsen in de grootste Oktoberfest-tent ooit (1913)", 12000, "plaatsen", "Stad München", "bi"),
    W("Temperatuur op de openingsdag van het Oktoberfest 2025", 30.7, "°C", "Stad München", "bi"),
    W("Ton afval op het Oktoberfest 2025", 764, "ton", "Stad München", "bi"),
    W("Kamelen in Soedan", 4790000, "kamelen", "Faye, Pastoralism-tijdschrift", "ka"),
    W("Kamelen in Kenia", 2930000, "kamelen", "Faye, Pastoralism-tijdschrift", "ka"),
    W("Kamelen in Pakistan", 1020000, "kamelen", "Faye, Pastoralism-tijdschrift", "ka"),
    /* ---- Steden: Hamburg, Krakau, Boedapest, Istanbul, Belgrado ---- */
    W("Lengte van de Reeperbahn", 930, "meter", "Deutschland.de", "st"),
    W("Lengte van de Herbertstraße (hoerenstraat bij de Reeperbahn)", 60, "meter", "Deutschland.de", "st"),
    W("Bezoekers van de Reeperbahn per jaar", 30000000, "bezoekers", "Galileo / Deutschland.de", "st"),
    W("Bars, clubs en bordelen in St. Pauli (meer dan)", 300, "zaken", "Deutschland.de", "st"),
    W("Jaar sinds wanneer schermen het zicht op de Herbertstraße blokkeren", 1933, "", "Wikipedia", "st"),
    W("Openingsjaar van de Star-Club (waar de Beatles speelden)", 1962, "", "Deutschland.de", "st"),
    W("Bruggen in Hamburg", 2500, "bruggen", "Wikipedia", "st"),
    W("Inwoners van Hamburg (2024)", 1862565, "inwoners", "NBS Hamburg", "st"),
    W("Oppervlakte van Hamburg", 755, "km²", "NBS Hamburg", "st"),
    W("Containers per jaar in de haven van Hamburg (ruim)", 9000000, "containers (TEU)", "Stad Hamburg", "st"),
    W("Openingsjaar van de Elbphilharmonie", 2017, "", "Deutschland.de", "st"),
    W("Inwoners van Krakau (2023)", 804237, "inwoners", "Wikipedia", "st"),
    W("Oppervlakte van de Rynek Główny in Krakau", 40000, "m²", "Eupedia", "st"),
    W("Jaar tot wanneer Krakau de hoofdstad van Polen was", 1596, "", "Eupedia", "st"),
    W("Diepte van de zoutmijn van Wieliczka", 327, "meter", "Zoutmijn Wieliczka", "st"),
    W("Hoogte van het parlement in Boedapest", 96, "meter", "Hongaars parlement", "st"),
    W("Kamers in het parlement van Boedapest", 691, "kamers", "Wikipedia", "st"),
    W("Kilo goud gebruikt voor het parlement in Boedapest", 40, "kg", "Big Bus Tours", "st"),
    W("Jaar waarin het parlement in Boedapest af was", 1904, "", "Wikipedia", "st"),
    W("Jaar waarin de Kettingbrug in Boedapest af was", 1849, "", "Eupedia", "st"),
    W("Jaar waarin Buda en Pest één stad werden", 1873, "", "Frommer's", "st"),
    W("Inwoners van Boedapest (2025)", 1685209, "inwoners", "Citypopulation", "st"),
    W("Liter bronwater dat per dag onder Boedapest omhoog komt", 70000000, "liter", "Meininger", "st"),
    W("Binnenbaden in het Széchenyibad", 15, "baden", "Eupedia", "st"),
    W("Inwoners van Istanbul (2019)", 15519267, "inwoners", "Wikipedia", "st"),
    W("Lengte van de Bosporus", 31, "km", "Wikipedia", "st"),
    W("Jaar waarin de eerste brug over de Bosporus openging", 1973, "", "Marine Insight", "st"),
    W("Jaar sinds wanneer de Grote Bazaar handel drijft", 1461, "", "Smithsonian", "st"),
    W("Bouwjaar van de Hagia Sophia", 537, "", "Smithsonian", "st"),
    W("Inwoners van de stad Belgrado (2022)", 1685563, "inwoners", "Wikipedia", "st"),
    W("Hoogte van de Avala-tv-toren bij Belgrado", 205, "meter", "Berlin Airport", "st"),
    W("Keren dat Belgrado werd veroverd", 40, "keer", "EBSCO", "st"),
    W("Keren dat Belgrado werd herbouwd", 38, "keer", "EBSCO", "st"),
    /* ---- Kroeg, kebab en uitgaan in de steden ---- */
    W("Dönerzaken en Turkse restaurants in Duitsland", 18500, "zaken", "Deutschland.de", "st"),
    W("Dönerzaken in Berlijn", 1600, "zaken", "Deutschland.de", "st"),
    W("Jaar waarin de döner in een broodje werd uitgevonden (in Berlijn)", 1972, "", "Berlin.de", "st"),
    W("Döners die per dag in Duitsland worden verkocht", 2000000, "döners", "IamExpat", "st"),
    W("Ton dönervlees dat per dag in Duitsland op gaat", 660, "ton", "IamExpat", "st"),
    W("Dönerzaken in Turkije", 30000, "zaken", "Hürriyet Daily News", "st"),
    W("Kilo döner die per dag in Turkije wordt gegeten", 900000, "kilo", "Hürriyet Daily News", "st"),
    W("Prijs van de duurste döner van Duitsland", 26, "euro", "Volksstimme", "st"),
    W("Miljard euro omzet van de dönerbranche in Duitsland per jaar", 2.4, "miljard euro", "Deutschland.de", "st"),
    W("Prijs van een grote pils in een kroeg in Krakau", 2.35, "euro", "In Your Pocket", "st"),
    W("Openingsjaar van Szimpla Kert, de eerste ruïnebar van Boedapest", 2002, "", "Wikipedia", "st"),
    W("Procent buitenlanders onder de gasten van Szimpla Kert", 80, "%", "We Love Budapest", "st"),
    W("Uur 's nachts waarop Szimpla Kert dichtgaat", 4, "uur", "Time Out", "st"),
    W("Drijvende bars en clubs (splavovi) in Belgrado (meer dan)", 200, "splavovi", "Rough Guides", "st"),
    W("Smaken rakija in de Rakia Bar in Belgrado (meer dan)", 100, "smaken", "Time Out", "st"),
    W("Oprichtingsjaar van Astra, het Kiez-bier van St. Pauli", 1897, "", "Hamburg Business", "st"),
    W("Jaar waaruit het recept van Astra stamt", 1647, "", "Hamburg Business", "st"),
    W("Jaar sinds wanneer Holsten wordt gebrouwen", 1879, "", "Stad Hamburg", "st"),
    W("Alcoholpercentage van Astra Urtyp", 4.9, "%", "Astra", "st"),
    W("Prijs van een Astra (0,4 l) in de Astra-kroeg op de Reeperbahn", 5.5, "euro", "Astra", "st"),
    W("Gasten die in de Astra-brouwerijkroeg passen", 200, "gasten", "Hamburg Tourism", "st"),
    W("Brouwerijen in Hamburg halverwege de 16e eeuw (meer dan)", 500, "brouwerijen", "Stad Hamburg", "st"),
    W("Liter bier per Hamburger per jaar in de 16e eeuw (meer dan)", 500, "liter", "Stad Hamburg", "st"),
    W("Jaar sinds wanneer kroeg Zum Silbersack op St. Pauli open is", 1949, "", "Hamburg Tourism", "st"),
    /* ---- Woestijnen ---- */
    W("Oppervlakte van de Sahara", 9200000, "km²", "Wikipedia", "wo"),
    W("Lengte van de Sahara (van west naar oost)", 4800, "km", "Wikipedia", "wo"),
    W("Breedte van de Sahara (van noord naar zuid)", 1800, "km", "Wikipedia", "wo"),
    W("Hoogte van de hoogste duinen in de Sahara", 465, "meter", "Geographical", "wo"),
    W("Oppervlakte van de Gobiwoestijn", 1295000, "km²", "Wikipedia", "wo"),
    W("Millimeter regen per jaar in de Atacamawoestijn", 0.5, "mm", "Planet Wissen", "wo"),
    W("Miljoen jaar dat delen van de Atacama al kurkdroog zijn", 40, "miljoen jaar", "Discover Magazine", "wo"),
    W("Mensen die in de Atacamawoestijn wonen (meer dan)", 1000000, "mensen", "Discover Magazine", "wo"),
    W("Hoogste luchttemperatuur ooit gemeten (Death Valley)", 56.7, "°C", "WMO", "wo"),
    W("Jaar van de hittemeting van 56,7 graden in Death Valley", 1913, "", "WMO", "wo"),
    W("Hoogste bodemtemperatuur gemeten door een satelliet (Lut-woestijn, Iran)", 70.7, "°C", "NASA", "wo"),
    W("Meter onder zeeniveau waarop Death Valley ligt", 86, "meter", "Futura Sciences", "wo"),
    W("Diepte van de ondergrondse zoetwaterzee onder de Sahara", 800, "meter", "Softpedia", "wo"),
    W("Oppervlakte van de Tabernas-woestijn in Spanje", 280, "km²", "Planet Wissen", "wo"),
    W("Oppervlakte van de Grote Victoriawoestijn in Australië", 647000, "km²", "Live Science", "wo"),
    W("Oppervlakte van de Syrische woestijn", 518000, "km²", "Live Science", "wo"),
    /* ---- Nog meer kamelen ---- */
    W("Procent van alle kamelen ter wereld dat een dromedaris is", 94, "%", "Wikipedia", "ka"),
    W("Wilde Bactrische kamelen die nog over zijn (minder dan)", 1100, "kamelen", "Denver Zoo", "ka"),
    W("Bactrische kamelen op de hele wereld", 1400000, "kamelen", "Denver Zoo", "ka"),
    W("Liter melk die een Bactrische kameel per jaar geeft", 600, "liter", "Facts and Details", "ka"),
    W("Kilo wol die een Bactrische kameel per jaar geeft", 5, "kg", "Facts and Details", "ka"),
    W("Kilo mest die een Bactrische kameel per jaar produceert", 250, "kg", "Facts and Details", "ka"),
    W("Procent van zijn gewicht dat een kameel kan verliezen en overleven", 40, "%", "San Diego Zoo", "ka"),
    W("Liter water die een kameel in één keer kan drinken", 145, "liter", "San Diego Zoo", "ka"),
    W("Kilometer die een kameel per dag kan lopen", 48, "km", "Denver Zoo", "ka"),
    W("Procent van zijn eigen gewicht dat een kameel kan dragen", 50, "%", "EarthSky", "ka"),
    W("Snelheid van een kameel met toeristen op zijn rug", 10, "km/u", "EarthSky", "ka"),
    W("Jaar waarin de wilde Bactrische kameel werd ontdekt", 1878, "", "Live Science", "ka"),
    W("Levensduur van een tamme Bactrische kameel", 40, "jaar", "Denver Zoo", "ka"),
    W("Rijen wimpers van een kameel", 2, "rijen", "National Geographic", "ka"),
    /* ---- Kroegen ---- */
    W("Horecazaken in de gemeente Groningen", 639, "zaken", "Politie / Gemeente Groningen", "bi"),
    W("Cafés en bars in de gemeente Groningen", 281, "cafés", "Politie / Gemeente Groningen", "bi"),
    W("Cafés in Nederland (begin 2026)", 10038, "cafés", "KVK via ANP", "bi"),
    W("Cafés in Nederland (2013)", 12800, "cafés", "KVK via ANP", "bi"),
    W("Cafés die er in Nederland gemiddeld per jaar verdwijnen", 210, "cafés", "KVK via ANP", "bi"),
    W("Procent meer horeca in de Groningse binnenstad (2011 → 2021)", 21, "%", "Gemeente Groningen", "gr"),
    W("Jaar waarin het Noorderplantsoen autovrij werd", 1996, "", "Gemeente Groningen", "gr"),
    /* ==== Grote uitbreiding (december 2026) ==== */
    /* Kamelen en dromedarissen */
    W("Geboortegewicht van een dromedariskalf (gemiddeld)", 35, "kg", "Tropical Animal Health and Production", "ka"),
    W("Oogleden per oog van een kameel", 3, "oogleden", "Denver Zoo", "ka"),
    W("Maagcompartimenten van een kameel", 3, "compartimenten", "Wikipedia", "ka"),
    W("Jaar waarin de eerste kameel in Australië aankwam", 1840, "", "Wikipedia", "ka"),
    W("Kamelen in India (veetelling 2019)", 252000, "kamelen", "Indiase veetelling", "ka"),
    W("Kilo bagage die een kameel makkelijk extra draagt", 90, "kg", "PBS Nature", "ka"),
    W("Minimale hoogte van de bult van een dromedaris", 20, "cm", "GBIF", "ka"),
    W("Dromedarissen in een gemiddelde kudde", 20, "dieren", "GBIF", "ka"),
    W("Maximaal gewicht van een dromedarisvrouwtje", 540, "kg", "Wikipedia", "ka"),
    W("Jaren dat de dromedaris al niet meer in het wild leeft", 2000, "jaar", "Encyclopedia of Life", "ka"),
    W("Jaar tot wanneer er verwilderde dromedarissen in de VS rondliepen", 1905, "", "Encyclopedia of Life", "ka"),
    W("Jaren geleden dat Arabische stammen op dromedarissen gingen rijden", 3100, "jaar", "Encyclopedia of Life", "ka"),
    W("Hoogste temperatuur die een Bactrische kameel aankan", 50, "°C", "Denver Zoo", "ka"),
    W("Wandelsnelheid van een Bactrische kameel", 5, "km/u", "Facts and Details", "ka"),
    W("Wilde Bactrische kamelen per 100 km²", 5, "kamelen", "Animal Diversity Web", "ka"),
    W("Maximale grootte van een kudde wilde Bactrische kamelen", 30, "dieren", "Animal Diversity Web", "ka"),
    W("Oprichtingsjaar van de Wild Camel Protection Foundation", 1997, "", "PBS Nature", "ka"),
    W("Jaar (voor Christus) waarin de Bactrische kameel werd getemd", 2500, "v.Chr.", "A-Z Animals", "ka"),
    W("Keer zoveel vitamine C in kamelenmelk als in koemelk", 3, "keer", "EarthSky", "ka"),
    W("Kameelsoorten die nog bestaan", 3, "soorten", "Wikipedia", "ka"),
    W("Bulten van een dromedaris", 1, "bult", "Wikipedia", "ka"),
    W("Procent van alle kamelen dat een Bactrische kameel is", 6, "%", "Wikipedia", "ka"),
    W("Dagen dat een kameel minstens zonder water kan", 7, "dagen", "San Diego Zoo", "ka"),
    W("Tenen per voet van een kameel", 2, "tenen", "Wikipedia", "ka"),
    W("Draagtijd van een Bactrische kameel", 13, "maanden", "Animal Diversity Web", "ka"),
    W("Poten aan dezelfde kant die een kameel tegelijk verzet (telgang)", 2, "poten", "Wikipedia", "ka"),
    /* Woestijnen */
    W("Oppervlakte van Antarctica, de grootste woestijn ter wereld", 14200000, "km²", "Wikipedia", "wo"),
    W("Oppervlakte van de Arabische woestijn", 2330000, "km²", "Wikipedia", "wo"),
    W("Oppervlakte van de Kalahari", 900000, "km²", "Wikipedia", "wo"),
    W("Oppervlakte van de Rub' al Khali, de grootste zandwoestijn", 650000, "km²", "Wikipedia", "wo"),
    W("Oppervlakte van de Atacamawoestijn", 181300, "km²", "Softpedia", "wo"),
    W("Hoogte tot waar de Atacamawoestijn reikt", 3200, "meter", "Softpedia", "wo"),
    W("Hoogte van de Cerro Paranal-sterrenwacht in de Atacama", 2636, "meter", "Planet Wissen", "wo"),
    W("Schotelantennes van de ALMA-telescoop in de Atacama", 66, "antennes", "ESO", "wo"),
    W("Hoogste bodemtemperatuur ooit (onbevestigd, Death Valley 1972)", 93.9, "°C", "Futura Sciences", "wo"),
    W("Bodemtemperatuur in de Lut-woestijn volgens nieuw satellietonderzoek", 80.8, "°C", "ScienceAlert", "wo"),
    W("Bodemtemperatuur in de badlands van Queensland (2003)", 69.3, "°C", "EarthSky", "wo"),
    W("Hoogste temperatuur ooit gemeten in Koeweit (2016)", 53.9, "°C", "Yahoo / WMO", "wo"),
    W("Temperatuur in Death Valley op 16 augustus 2020", 54, "°C", "Yahoo / NOAA", "wo"),
    W("Hoogte tot waar zandstormen in de Gobi het stof opblazen", 1000, "meter", "Softpedia", "wo"),
    W("Volume van de ondergrondse zoetwaterzee onder de Sahara", 620000, "km³", "Softpedia", "wo"),
    W("Diameter van het 'Oog van de Sahara' in Mauritanië", 40, "km", "Wikipedia", "wo"),
    W("Jaar van de eerste Parijs-Dakar-rally", 1978, "", "Wikipedia", "wo"),
    W("Jaar waarin de Dakar-rally naar Zuid-Amerika verhuisde", 2009, "", "Wikipedia", "wo"),
    W("Jaar waarin de Dakar-rally naar Saoedi-Arabië verhuisde", 2020, "", "Wikipedia", "wo"),
    W("Lengte van de Marathon des Sables door de Sahara (ongeveer)", 250, "km", "Wikipedia", "wo"),
    W("Landen waar de Sahara doorheen loopt (plus de Westelijke Sahara)", 10, "landen", "Africamap", "wo"),
    W("Procent van de Sahara dat uit zandduinen bestaat (ongeveer)", 25, "%", "Wikipedia", "wo"),
    W("Oppervlakte van de Chihuahuawoestijn", 282000, "km²", "Live Science", "wo"),
    W("Oppervlakte van de Great Basin-woestijn", 492000, "km²", "Live Science", "wo"),
    W("Oppervlakte van de Patagonische woestijn", 673000, "km²", "Live Science", "wo"),
    W("Procent van het landoppervlak op aarde dat woestijn is (ongeveer)", 33, "%", "Wikipedia", "wo"),
    W("Oppervlakte van de Taklamakan", 337000, "km²", "Wikipedia", "wo"),
    W("Hoogte van de Emi Koussi, de hoogste berg van de Sahara", 3415, "meter", "Wikipedia", "wo"),
    W("Jaar waarin in de Gobi de eerste dinosauruseieren werden gevonden", 1923, "", "Wikipedia", "wo"),
    W("Oppervlakte van de Tharwoestijn in India en Pakistan", 200000, "km²", "Wikipedia", "wo"),
    W("Procent dat de Sahara sinds 1920 is gegroeid", 10, "%", "University of Maryland", "wo"),
    W("Miljoen ton Saharastof die per jaar in de Amazone belandt", 27.7, "miljoen ton", "NASA", "wo"),
    /* Nederland */
    W("Provincies in Nederland", 12, "provincies", "Rijksoverheid", "nl"),
    W("Gemeenten in Nederland (eind 2024)", 342, "gemeenten", "WODC", "nl"),
    W("Oppervlakte van Nederland (inclusief water)", 41543, "km²", "CBS", "nl"),
    W("Procent van Nederland dat onder zeeniveau ligt", 26, "%", "Wikipedia", "nl"),
    W("Meter onder NAP van het laagste punt van Nederland", 6.76, "meter", "Wikipedia", "nl"),
    W("Jaar van de Watersnoodramp", 1953, "", "Wikipedia", "nl"),
    W("Doden bij de Watersnoodramp van 1953", 1836, "doden", "Wikipedia", "nl"),
    W("Jaar waarin de Deltawerken af waren (Maeslantkering)", 1997, "", "Rijkswaterstaat", "nl"),
    W("Jaar waarin de Oosterscheldekering af was", 1986, "", "Rijkswaterstaat", "nl"),
    W("Lengte van de Oosterscheldekering (ongeveer)", 9, "km", "Rijkswaterstaat", "nl"),
    W("Molens bij Kinderdijk", 19, "molens", "Kinderdijk", "nl"),
    W("Jaar waarin Kinderdijk UNESCO-werelderfgoed werd", 1997, "", "UNESCO", "nl"),
    W("Oppervlakte van de Keukenhof", 32, "hectare", "Keukenhof", "nl"),
    W("Bloembollen die elk jaar in de Keukenhof worden geplant", 7000000, "bollen", "Keukenhof", "nl"),
    W("Coupletten van het Wilhelmus", 15, "coupletten", "Wikipedia", "nl"),
    W("Songfestivalzeges van Nederland", 5, "zeges", "Wikipedia", "nl"),
    W("Jaar van de eerste Nederlandse songfestivalzege", 1957, "", "Wikipedia", "nl"),
    W("Jaar van de laatste Nederlandse songfestivalzege (Duncan Laurence)", 2019, "", "Wikipedia", "nl"),
    W("Wereldtitels van Max Verstappen (t/m 2024)", 4, "titels", "Formula 1", "nl"),
    W("Leeftijd van Max Verstappen bij zijn eerste Grand Prix-zege", 18, "jaar", "Formula 1", "nl"),
    W("Jaar waarin de Formule 1 terugkeerde op Zandvoort", 2021, "", "Formula 1", "nl"),
    W("Gouden medailles van Nederland op de Spelen van Parijs 2024", 15, "goud", "NOC*NSF", "nl"),
    W("Medailles van Nederland op de Spelen van Parijs 2024", 34, "medailles", "NOC*NSF", "nl"),
    W("Gouden medailles van Nederland op de Winterspelen van 2018", 8, "goud", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Ireen Wüst", 6, "goud", "NOC*NSF", "nl"),
    W("Olympische medailles van Ireen Wüst", 13, "medailles", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Sven Kramer", 4, "goud", "NOC*NSF", "nl"),
    W("Gouden medailles van Fanny Blankers-Koen in 1948", 4, "goud", "NOC*NSF", "nl"),
    W("Nederlandse winnaars van de Tour de France", 2, "winnaars", "Wikipedia", "nl"),
    W("Jaar waarin Joop Zoetemelk de Tour won", 1980, "", "Wikipedia", "nl"),
    W("Kilometer fietspad in Nederland (ongeveer)", 35000, "km", "Fietsersbond", "nl"),
    W("Passagiers op Schiphol in 2025", 68800000, "passagiers", "CBS", "nl"),
    W("Jaar waarin Rembrandt De Nachtwacht schilderde", 1642, "", "Rijksmuseum", "nl"),
    W("Openingsjaar van het Rijksmuseumgebouw", 1885, "", "Rijksmuseum", "nl"),
    W("Geboortejaar van Rembrandt", 1606, "", "Rijksmuseum", "nl"),
    W("Geboortejaar van Vincent van Gogh", 1853, "", "Van Gogh Museum", "nl"),
    W("Schilderijen die Van Gogh maakte (ongeveer)", 860, "schilderijen", "Van Gogh Museum", "nl"),
    W("Jaar waarin Van Gogh een stuk van zijn oor afsneed", 1888, "", "Van Gogh Museum", "nl"),
    W("Kilometer grachten in Amsterdam (ongeveer)", 100, "km", "Gemeente Amsterdam", "nl"),
    W("Bruggen in Amsterdam (ongeveer)", 1500, "bruggen", "Wikipedia", "nl"),
    W("Inwoners van Amsterdam (2024, ongeveer)", 931000, "inwoners", "CBS", "nl"),
    W("Inwoners van Rotterdam (2024, ongeveer)", 670000, "inwoners", "CBS", "nl"),
    W("Inwoners van Nederland (mijlpaal in 2024)", 18000000, "inwoners", "CBS", "nl"),
    W("Bewoonde Nederlandse Waddeneilanden", 5, "eilanden", "Wikipedia", "nl"),
    W("Inwoners van Schiermonnikoog, de kleinste gemeente", 972, "inwoners", "Overheid.nl", "nl"),
    W("Toeristen op Schiermonnikoog per jaar", 300000, "gasten", "Overheid.nl", "nl"),
    W("Oppervlakte van de gemeente Schiermonnikoog", 191, "km²", "Overheid.nl", "nl"),
    W("Lengte van de Rijn", 1230, "km", "Wikipedia", "nl"),
    W("Lengte van de Maas", 925, "km", "Wikipedia", "nl"),
    W("Hoogte van de Zalmhaventoren, het hoogste gebouw van Nederland", 215, "meter", "Wikipedia", "nl"),
    W("Lengte van de Erasmusbrug", 802, "meter", "Wikipedia", "nl"),
    W("Lengte van de haven van Rotterdam", 42, "km", "Havenbedrijf Rotterdam", "nl"),
    W("Hoogte van vuurtoren Lange Jaap in Den Helder", 63, "meter", "Wikipedia", "nl"),
    W("Oppervlakte van het IJsselmeer (ongeveer)", 1100, "km²", "Rijkswaterstaat", "nl"),
    W("Geboortejaar van koning Willem-Alexander", 1967, "", "Koninklijk Huis", "nl"),
    W("Jaar waarin Willem-Alexander koning werd", 2013, "", "Koninklijk Huis", "nl"),
    W("Prinsessen van koning Willem-Alexander", 3, "dochters", "Koninklijk Huis", "nl"),
    W("Datum in april van Koningsdag", 27, "april", "Rijksoverheid", "nl"),
    W("Datum in december van pakjesavond", 5, "december", "Wikipedia", "nl"),
    W("Maximumsnelheid overdag op de snelweg", 100, "km/u", "Rijksoverheid", "nl"),
    W("Jaar van de eerste Elfstedentocht", 1909, "", "Vereniging De Friesche Elf Steden", "nl"),
    W("Jaar van de laatste Elfstedentocht", 1997, "", "Vereniging De Friesche Elf Steden", "nl"),
    W("Jaar waarin Nederland de euromunten invoerde", 2002, "", "DNB", "nl"),
    W("Gulden die één euro waard was", 2.20371, "gulden", "DNB", "nl"),
    W("Jaar waarin Nederland als eerste land het homohuwelijk invoerde", 2001, "", "Rijksoverheid", "nl"),
    W("Jaar van de Vrede van Munster", 1648, "", "Wikipedia", "nl"),
    W("Jaar waarin Nederland een koninkrijk werd", 1815, "", "Wikipedia", "nl"),
    W("Jaar van de eerste Nederlandse trein (Amsterdam-Haarlem)", 1839, "", "NS", "nl"),
    W("Treinstations in Nederland (ongeveer)", 400, "stations", "ProRail", "nl"),
    W("Zetels in de Tweede Kamer", 150, "zetels", "Tweede Kamer", "nl"),
    W("Zetels in de Eerste Kamer", 75, "zetels", "Eerste Kamer", "nl"),
    W("Jaar van de tulpenmanie", 1637, "", "Wikipedia", "nl"),
    W("Capaciteit van de Ziggo Dome", 17000, "bezoekers", "Ziggo Dome", "nl"),
    W("Bezoekers van Lowlands (ongeveer)", 55000, "bezoekers", "Lowlands", "nl"),
    W("Jaar van de eerste Pinkpop", 1970, "", "Pinkpop", "nl"),
    W("Jaar van de eerste Mysteryland", 1993, "", "Mysteryland", "nl"),
    W("Openingsjaar van de Efteling", 1952, "", "Efteling", "nl"),
    W("Jaar waarin de Python in de Efteling openging", 1981, "", "Efteling", "nl"),
    /* Groningen */
    W("Jaar van de eerste vermelding van Groningen", 1040, "", "Wikipedia", "gr"),
    W("Jaar van Gronings Ontzet", 1672, "", "Wikipedia", "gr"),
    W("Datum in augustus van Gronings Ontzet", 28, "augustus", "Wikipedia", "gr"),
    W("Datum in april waarop de stad Groningen werd bevrijd", 16, "april", "Wikipedia", "gr"),
    W("Openingsjaar van het zeehondencentrum in Pieterburen", 1971, "", "Zeehondencentrum", "gr"),
    W("Jaar waarin de Waddenzee UNESCO-werelderfgoed werd", 2009, "", "UNESCO", "gr"),
    W("Openingsjaar van Groningen Airport Eelde", 1931, "", "Groningen Airport Eelde", "gr"),
    W("Jaar waarin de Groninger Ben Feringa de Nobelprijs won", 2016, "", "RUG", "gr"),
    W("Jaar waarin de Groninger Frits Zernike de Nobelprijs won", 1953, "", "RUG", "gr"),
    W("Jaar waarin het Groninger gasveld definitief dichtging", 2024, "", "NOS", "gr"),
    W("Miljard euro die het Groninger gas de staat opleverde (ruim)", 400, "miljard euro", "NOS", "gr"),
    W("Bouwjaar van het Hoofdstation van Groningen", 1896, "", "Wikipedia", "gr"),
    W("Jaar van de eerste editie van Noorderzon", 1991, "", "Noorderzon", "gr"),
    W("Oprichtingsjaar van kunstacademie Minerva", 1798, "", "Hanzehogeschool", "gr"),
    W("Jaar waarin het Lauwersmeer werd afgesloten", 1969, "", "Wikipedia", "gr"),
    W("Gemeenten met een coffeeshop die meedoen aan het wietexperiment (incl. Groningen)", 10, "gemeenten", "Rijksoverheid", "gr"),
    /* Nederlandse voetballers */
    W("Ballon d'Ors van Johan Cruijff", 3, "keer", "France Football", "vo"),
    W("Ballon d'Ors van Marco van Basten", 3, "keer", "France Football", "vo"),
    W("Ballon d'Ors voor Nederlanders in totaal", 7, "keer", "France Football", "vo"),
    W("Jaar waarin Ruud Gullit de Ballon d'Or won", 1987, "", "France Football", "vo"),
    W("Ballon d'Ors van Lionel Messi", 8, "keer", "France Football", "vo"),
    W("Ballon d'Ors van Cristiano Ronaldo", 5, "keer", "France Football", "vo"),
    W("Rugnummer van Johan Cruijff", 14, "nummer", "Wikipedia", "vo"),
    W("Geboortejaar van Johan Cruijff", 1947, "", "Wikipedia", "vo"),
    W("Overlijdensjaar van Johan Cruijff", 2016, "", "Wikipedia", "vo"),
    W("Doelpunten van Johan Cruijff voor Oranje", 33, "goals", "KNVB", "vo"),
    W("Interlands van Johan Cruijff", 48, "interlands", "KNVB", "vo"),
    W("Interlands van Wesley Sneijder (record)", 134, "interlands", "KNVB", "vo"),
    W("Doelpunten van Wesley Sneijder voor Oranje", 31, "goals", "KNVB", "vo"),
    W("Doelpunten van Robin van Persie voor Oranje", 50, "goals", "KNVB", "vo"),
    W("Doelpunten van Klaas-Jan Huntelaar voor Oranje", 42, "goals", "KNVB", "vo"),
    W("Doelpunten van Patrick Kluivert voor Oranje", 40, "goals", "KNVB", "vo"),
    W("Doelpunten van Dennis Bergkamp voor Oranje", 37, "goals", "KNVB", "vo"),
    W("Doelpunten van Ruud van Nistelrooy voor Oranje", 35, "goals", "KNVB", "vo"),
    W("Doelpunten van Faas Wilkes voor Oranje", 35, "goals", "KNVB", "vo"),
    W("Doelpunten van Marco van Basten voor Oranje", 24, "goals", "KNVB", "vo"),
    W("Interlands van Edwin van der Sar", 130, "interlands", "KNVB", "vo"),
    W("Interlands van Frank de Boer", 112, "interlands", "KNVB", "vo"),
    W("Interlands van Giovanni van Bronckhorst", 106, "interlands", "KNVB", "vo"),
    W("Interlands van Dirk Kuyt", 104, "interlands", "KNVB", "vo"),
    W("Leeftijd van Patrick Kluivert bij zijn winnende goal in de CL-finale van 1995", 18, "jaar", "UEFA", "vo"),
    W("Leeftijd waarop Marco van Basten officieel stopte", 30, "jaar", "Wikipedia", "vo"),
    W("Doelpunten van Van Basten op het EK 1988", 5, "goals", "UEFA", "vo"),
    W("Minuut van Van Bastens volley in de EK-finale van 1988", 54, "minuut", "UEFA", "vo"),
    W("Minuut van Neeskens' strafschop in de WK-finale van 1974", 2, "minuut", "FIFA", "vo"),
    W("Minuut waarin Rensenbrink de paal raakte in de WK-finale van 1978", 90, "minuut", "FIFA", "vo"),
    W("Doelpunten van Oranje tegen Spanje op het WK 2014", 5, "goals", "FIFA", "vo"),
    W("Doelpunten van Oranje tegen Brazilië in de troostfinale van 2014", 3, "goals", "FIFA", "vo"),
    W("Doelpunten van Oranje tegen San Marino in 2011 (record)", 11, "goals", "KNVB", "vo"),
    W("Keren dat Louis van Gaal bondscoach van Oranje werd", 3, "keer", "KNVB", "vo"),
    W("Geboortejaar van Virgil van Dijk", 1991, "", "Wikipedia", "vo"),
    W("Miljoen pond die Liverpool in 2018 voor Virgil van Dijk betaalde", 75, "miljoen pond", "BBC", "vo"),
    W("Champions League-titels van Clarence Seedorf", 4, "titels", "UEFA", "vo"),
    W("Jaar waarin Luis Suárez bij FC Groningen kwam", 2006, "", "FC Groningen", "vo"),
    W("Jaar waarin FC Groningen de KNVB-beker won", 2015, "", "KNVB", "vo"),
    /* Eredivisie */
    W("Clubs in de Eredivisie", 18, "clubs", "Eredivisie", "vo"),
    W("Startjaar van de Eredivisie", 1956, "", "Eredivisie", "vo"),
    W("Seizoenen Eredivisie t/m 2025-26", 70, "seizoenen", "Pouletips", "vo"),
    W("Landstitels van Ajax", 36, "titels", "Eredivisie", "vo"),
    W("Eredivisietitels van Ajax (sinds 1956)", 28, "titels", "Bet365 News", "vo"),
    W("Landstitels van PSV (t/m 2026)", 27, "titels", "Sporza", "vo"),
    W("Landstitels van Feyenoord", 16, "titels", "Eredivisie", "vo"),
    W("Landstitels van AZ", 2, "titels", "Eredivisie", "vo"),
    W("Sterren op het shirt van Ajax", 3, "sterren", "Ajax", "vo"),
    W("Clubs buiten Ajax, PSV en Feyenoord die ooit de Eredivisie wonnen", 5, "clubs", "Bet365 News", "vo"),
    W("Jaar waarin FC Twente kampioen werd", 2010, "", "Eredivisie", "vo"),
    W("Jaar waarin AZ voor het laatst kampioen werd", 2009, "", "Eredivisie", "vo"),
    W("Jaar zonder kampioen door corona", 2020, "", "KNVB", "vo"),
    W("Punten van PSV in het kampioensjaar 2024-25", 79, "punten", "Voetbalprimeur", "vo"),
    W("Punten van PSV in 2023-24 (record)", 91, "punten", "Eredivisie", "vo"),
    W("Doelpunten van Coen Dillen in één Eredivisieseizoen (record)", 43, "goals", "Eredivisie", "vo"),
    W("Eredivisiedoelpunten van Willy van der Kuijlen (record)", 311, "goals", "Eredivisie", "vo"),
    W("Eredivisieduels van Pim Doesburg (record)", 687, "duels", "Eredivisie", "vo"),
    W("Jaar sinds wanneer een zege 3 punten oplevert", 1995, "", "KNVB", "vo"),
    W("Openingsjaar van De Kuip", 1937, "", "Feyenoord", "vo"),
    W("Openingsjaar van de Johan Cruijff ArenA", 1996, "", "Johan Cruijff ArenA", "vo"),
    W("Oprichtingsjaar van Ajax", 1900, "", "Ajax", "vo"),
    W("Oprichtingsjaar van Feyenoord", 1908, "", "Feyenoord", "vo"),
    W("Oprichtingsjaar van PSV", 1913, "", "PSV", "vo"),
    W("Europacup I- en Champions League-titels van Ajax", 4, "titels", "UEFA", "vo"),
    W("Europacup I- en Champions League-finales van Ajax", 6, "finales", "UEFA", "vo"),
    W("Jaar waarin Feyenoord de Europacup I won", 1970, "", "UEFA", "vo"),
    W("Jaar waarin PSV de Europacup I won", 1988, "", "UEFA", "vo"),
    W("Jaar waarin Feyenoord de UEFA Cup in eigen stadion won", 2002, "", "UEFA", "vo"),
    W("Jaar waarin Ajax de UEFA Cup won", 1992, "", "UEFA", "vo"),
    W("Jaar waarin PSV de UEFA Cup won", 1978, "", "UEFA", "vo"),
    W("Jaar van Ajax' laatste halve finale in de Champions League", 2019, "", "UEFA", "vo"),
    /* WK voetbal */
    W("Jaar van het eerste WK voetbal", 1930, "", "FIFA", "vo"),
    W("Landen op het eerste WK voetbal", 13, "landen", "FIFA", "vo"),
    W("Landen op het WK 2026", 48, "landen", "FIFA", "vo"),
    W("Wedstrijden op het WK 2026", 104, "wedstrijden", "FIFA", "vo"),
    W("Gastlanden van het WK 2026", 3, "landen", "FIFA", "vo"),
    W("Capaciteit van het stadion van de WK-finale 2026", 82500, "plaatsen", "FIFA", "vo"),
    W("Datum in juli van de WK-finale 2026", 19, "juli", "FIFA", "vo"),
    W("Landen met wedstrijden op het WK 2030", 6, "landen", "FIFA", "vo"),
    W("Landen op een WK tussen 1998 en 2022", 32, "landen", "FIFA", "vo"),
    W("WK-titels van Brazilië (t/m 2022)", 5, "titels", "FIFA", "vo"),
    W("WK-titels van Duitsland (t/m 2022)", 4, "titels", "FIFA", "vo"),
    W("WK-titels van Argentinië (t/m 2022)", 3, "titels", "FIFA", "vo"),
    W("Verloren WK-finales van Oranje", 3, "finales", "FIFA", "vo"),
    W("WK-deelnames van Oranje (t/m 2022)", 11, "deelnames", "FIFA", "vo"),
    W("Jaar van de eerste WK-deelname van Oranje", 1934, "", "FIFA", "vo"),
    W("WK-doelpunten van Miroslav Klose (t/m 2022)", 16, "goals", "FIFA", "vo"),
    W("WK-doelpunten van Ronaldo (de Braziliaan)", 15, "goals", "FIFA", "vo"),
    W("WK-doelpunten van Thomas Müller", 10, "goals", "FIFA", "vo"),
    W("Doelpunten van Just Fontaine op één WK (1958)", 13, "goals", "FIFA", "vo"),
    W("Doelpunten van Eusébio op het WK 1966", 9, "goals", "FIFA", "vo"),
    W("Doelpunten van Australië tegen Amerikaans-Samoa (2001)", 31, "goals", "FIFA", "vo"),
    W("Doelpunten van Archie Thompson in Australië-Amerikaans-Samoa", 13, "goals", "FIFA", "vo"),
    W("Doelpunten van Duitsland tegen Brazilië op het WK 2014", 7, "goals", "FIFA", "vo"),
    W("Doelpunten van Hongarije tegen El Salvador op het WK 1982", 10, "goals", "FIFA", "vo"),
    W("Doelpunten op het WK 2022 (record)", 172, "goals", "FIFA", "vo"),
    W("Stadions op het WK 2022", 8, "stadions", "FIFA", "vo"),
    W("Doelpunten van Mbappé in de WK-finale 2022", 3, "goals", "FIFA", "vo"),
    W("WK-wedstrijden van Lionel Messi (t/m 2022)", 26, "wedstrijden", "FIFA", "vo"),
    W("Strafschoppen die Argentinië benutte tegen Oranje op het WK 2022", 4, "penalty's", "FIFA", "vo"),
    W("Minuut van Iniesta's goal in de WK-finale 2010", 116, "minuut", "FIFA", "vo"),
    W("WK-titels van Pelé", 3, "titels", "FIFA", "vo"),
    W("Leeftijd van Pelé bij zijn eerste WK-titel", 17, "jaar", "FIFA", "vo"),
    W("Gewicht van de WK-trofee", 6.1, "kg", "FIFA", "vo"),
    W("Hoogte van de WK-trofee", 36.8, "cm", "FIFA", "vo"),
    W("Seconden van de snelste WK-goal ooit (Hakan Şükür, 2002)", 11, "seconden", "FIFA", "vo"),
    W("Toeschouwers bij de beslissende WK-wedstrijd van 1950 in het Maracanã", 173850, "toeschouwers", "FIFA", "vo"),
    /* EK voetbal */
    W("Jaar van het eerste EK voetbal", 1960, "", "UEFA", "vo"),
    W("Landen op het eindtoernooi van het eerste EK", 4, "landen", "UEFA", "vo"),
    W("Jaar waarin Oranje Europees kampioen werd", 1988, "", "UEFA", "vo"),
    W("EK-titels van Spanje", 4, "titels", "UEFA", "vo"),
    W("EK-titels van Duitsland", 3, "titels", "UEFA", "vo"),
    W("EK-titels van Frankrijk", 2, "titels", "UEFA", "vo"),
    W("EK-doelpunten van Cristiano Ronaldo (record)", 14, "goals", "UEFA", "vo"),
    W("Doelpunten van Michel Platini op het EK 1984", 9, "goals", "UEFA", "vo"),
    W("Landen op het EK 2024", 24, "landen", "UEFA", "vo"),
    W("Wedstrijden op het EK 2024", 51, "wedstrijden", "UEFA", "vo"),
    W("Minuut van Watkins' winnende goal tegen Oranje op het EK 2024", 90, "minuut", "UEFA", "vo"),
    W("Gemiste strafschoppen van Oranje in de halve finale van EK 2000", 5, "penalty's", "UEFA", "vo"),
    W("Doelpunten van Oranje tegen Joegoslavië op het EK 2000", 6, "goals", "UEFA", "vo"),
    W("Jaar waarin invaller Denemarken het EK won", 1992, "", "UEFA", "vo"),
    W("Jaar waarin Griekenland het EK won", 2004, "", "UEFA", "vo"),
    W("Jaar waarin Nederland en België samen het EK organiseerden", 2000, "", "UEFA", "vo"),
    W("Landen die samen het EK 2028 organiseren", 5, "landen", "UEFA", "vo"),
    W("Gewicht van de EK-trofee", 8, "kg", "UEFA", "vo"),
    W("Hoogte van de EK-trofee", 60, "cm", "UEFA", "vo"),
    /* Steden */
    W("Hoogte van de Elbphilharmonie", 110, "meter", "Wikipedia", "st"),
    W("Bouwkosten van de Elbphilharmonie", 866, "miljoen euro", "Wikipedia", "st"),
    W("Jaar waarin de Speicherstadt in Hamburg UNESCO-werelderfgoed werd", 2015, "", "UNESCO", "st"),
    W("Jaar sinds wanneer de Hamburger Fischmarkt bestaat", 1703, "", "Stad Hamburg", "st"),
    W("Oprichtingsjaar van Hamburger SV", 1887, "", "HSV", "st"),
    W("Oprichtingsjaar van FC St. Pauli", 1910, "", "FC St. Pauli", "st"),
    W("Jaar waarin de Beatles voor het eerst in Hamburg speelden", 1960, "", "Wikipedia", "st"),
    W("Jaar van de 'verjaardag' van de haven van Hamburg", 1189, "", "Stad Hamburg", "st"),
    W("Keer per jaar dat de kermis Hamburger Dom er staat", 3, "keer", "Stad Hamburg", "st"),
    W("Plek van Hamburg op de lijst van grootste Duitse steden", 2, "(plek)", "Wikipedia", "st"),
    W("Jaren dat Astra weg was van de Kiez tot de terugkeer van de brouwerij", 15, "jaar", "Hamburg Tourism", "st"),
    W("Oprichtingsjaar van de Jagiellonische Universiteit in Krakau", 1364, "", "Wikipedia", "st"),
    W("Richtingen waarin de trompetter in Krakau elk uur de hejnał blaast", 4, "richtingen", "Wikipedia", "st"),
    W("Oprichtingsjaar van het Poolse bier Żywiec", 1856, "", "Wikipedia", "st"),
    W("Lengte van de Donau", 2850, "km", "Wikipedia", "st"),
    W("Landen waar de Donau doorheen stroomt", 10, "landen", "Wikipedia", "st"),
    W("Openingsjaar van metrolijn 1 in Boedapest (oudste van het vasteland)", 1896, "", "Wikipedia", "st"),
    W("Openingsjaar van het Széchenyibad", 1913, "", "Wikipedia", "st"),
    W("Hoogte van de Gellértheuvel in Boedapest", 235, "meter", "Wikipedia", "st"),
    W("Lengte van het Margaretha-eiland in Boedapest", 2.5, "km", "Wikipedia", "st"),
    W("Jaar waarin de Hongaar Ernő Rubik de Rubiks kubus uitvond", 1974, "", "Wikipedia", "st"),
    W("Doelpunten van Ferenc Puskás voor Hongarije", 84, "goals", "Wikipedia", "st"),
    W("Doelpunten van Hongarije tegen Engeland op Wembley (1953)", 6, "goals", "Wikipedia", "st"),
    W("Treden van de hoofdtrap in het parlement van Boedapest", 96, "treden", "The Better Vacation", "st"),
    W("Trappenhuizen in het parlement van Boedapest", 29, "trappenhuizen", "The Better Vacation", "st"),
    W("Jaar waarin Szimpla Kert naar de Kazinczy-straat verhuisde", 2004, "", "We Love Budapest", "st"),
    W("District van Boedapest waar de ruïnebars zitten", 7, "(district)", "Wikipedia", "st"),
    W("Jaar waarin Rode Ster Belgrado de Europacup I won", 1991, "", "UEFA", "st"),
    W("Oprichtingsjaar van Rode Ster Belgrado", 1945, "", "Wikipedia", "st"),
    W("Grand Slam-titels van de Belgradoër Novak Djokovic (t/m 2024)", 24, "titels", "ATP", "st"),
    W("Continenten waarop Istanbul ligt", 2, "continenten", "Wikipedia", "st"),
    W("Minaretten van de Blauwe Moskee in Istanbul", 6, "minaretten", "Wikipedia", "st"),
    W("Jaar waarin Constantinopel werd veroverd door de Ottomanen", 1453, "", "Wikipedia", "st"),
    W("Jaar waarin Constantinopel hoofdstad van het Romeinse Rijk werd", 330, "", "Wikipedia", "st"),
    W("Jaar waarin Galatasaray de UEFA Cup won", 2000, "", "UEFA", "st"),
    W("Oprichtingsjaar van Galatasaray", 1905, "", "Wikipedia", "st"),
    W("Oprichtingsjaar van Fenerbahçe", 1907, "", "Wikipedia", "st"),
    W("Oprichtingsjaar van Beşiktaş", 1903, "", "Wikipedia", "st"),
    W("Bruggen over de Bosporus", 3, "bruggen", "Wikipedia", "st"),
    W("Heuvels waarop Istanbul is gebouwd", 7, "heuvels", "Wikipedia", "st"),
    W("Kilo thee die een Turk per jaar drinkt (ongeveer)", 3, "kg", "Statista", "st"),
    W("Alcoholpercentage van raki", 45, "%", "Wikipedia", "st"),
    W("Achterstand die Liverpool in de CL-finale van 2005 in Istanbul ophaalde", 3, "goals", "UEFA", "st"),
    /* Hockey */
    W("Interlands van Teun de Nooijer (wereldrecord)", 453, "interlands", "FIH", "ho"),
    W("Keren dat Teun de Nooijer wereldhockeyer van het jaar werd", 3, "keer", "FIH", "ho"),
    W("Interlanddoelpunten van Paul Litjens", 268, "goals", "NOS", "ho"),
    W("Interlands van Paul Litjens", 177, "interlands", "NOS", "ho"),
    W("Interlands waarin Paul Litjens een hattrick maakte", 24, "interlands", "NOS", "ho"),
    W("Hoofdklassedoelpunten van Jeroen Hertzberger (record)", 347, "goals", "NOS", "ho"),
    W("Interlands van Jeroen Hertzberger", 267, "interlands", "NOS", "ho"),
    W("Interlanddoelpunten van Jeroen Hertzberger", 227, "goals", "NOS", "ho"),
    W("Olympische titels van de Indiase hockeymannen", 8, "keer goud", "FIH", "ho"),
    W("Jaar van het eerste Olympische goud van de Nederlandse hockeymannen", 1996, "", "NOC*NSF", "ho"),
    W("Jaar van het eerste Olympische goud van de Nederlandse hockeyvrouwen", 1984, "", "NOC*NSF", "ho"),
    W("Champions Trophy-titels van de Nederlandse hockeymannen (t/m 2006)", 8, "titels", "Wikipedia", "ho"),
    W("Teams in de hockey Hoofdklasse", 12, "teams", "KNHB", "ho"),
    W("Minuten dat je minimaal weg bent bij een gele kaart", 5, "minuten", "FIH-spelregels", "ho"),
    W("Minuten dat je weg bent bij een groene kaart", 2, "minuten", "FIH-spelregels", "ho"),
    W("Seconden die je hebt voor een shootout-poging", 8, "seconden", "FIH-spelregels", "ho"),
    W("Spelers per team in een shootout", 5, "spelers", "FIH-spelregels", "ho"),
    W("Minimale afstand van de aangever bij een strafcorner tot de doelpaal", 10, "meter", "FIH-spelregels", "ho"),
    W("Afstand van de 23-meterlijn tot de achterlijn", 22.9, "meter", "FIH-spelregels", "ho"),
    W("Maximale lengte van een hockeystick", 105, "cm", "FIH-spelregels", "ho"),
    W("Diameter van de ring waar een hockeystick doorheen moet", 51, "mm", "FIH-spelregels", "ho"),
    W("Maximale omtrek van een hockeybal", 235, "mm", "FIH-spelregels", "ho"),
    W("Minimaal gewicht van een hockeybal", 156, "gram", "FIH-spelregels", "ho"),
    W("Spelers per team in het veld bij zaalhockey (incl. keeper)", 6, "spelers", "FIH-spelregels", "ho"),
    W("Jaar van het WK hockey in Amstelveen en Wavre", 2026, "", "FIH", "ho"),
    W("Startjaar van de Euro Hockey League", 2007, "", "EHL", "ho"),
    /* Darts */
    W("Nummers op een dartbord", 20, "nummers", "WDF", "da"),
    W("Punten voor de bullseye", 50, "punten", "WDF", "da"),
    W("Punten voor de outer bull", 25, "punten", "WDF", "da"),
    W("Hoogste score met drie pijlen", 180, "punten", "WDF", "da"),
    W("Hoogste uitgooi in darts", 170, "punten", "WDF", "da"),
    W("Hoogste score onder 170 die je niet in drie pijlen kunt uitgooien", 169, "punten", "WDF", "da"),
    W("Minimaal aantal pijlen voor een leg van 501", 9, "pijlen", "WDF", "da"),
    W("Startscore van een normale leg", 501, "punten", "WDF", "da"),
    W("Hoogte van de bullseye vanaf de grond", 173, "cm", "WDF", "da"),
    W("Afstand van de oche tot het dartbord", 237, "cm", "WDF", "da"),
    W("Hoogste score met één pijl", 60, "punten", "WDF", "da"),
    W("Optelsom van alle nummers op het dartbord", 210, "punten", "WDF", "da"),
    W("Diameter van een dartbord", 451, "mm", "WDF", "da"),
    W("Diameter van de bullseye", 12.7, "mm", "WDF", "da"),
    W("Maximaal gewicht van een dartpijl", 50, "gram", "WDF", "da"),
    W("Pijlen per beurt", 3, "pijlen", "WDF", "da"),
    W("Nummer links naast de 20 op het dartbord", 5, "(nummer)", "WDF", "da"),
    W("Nummer rechts naast de 20 op het dartbord", 1, "(nummer)", "WDF", "da"),
    W("Nummer onderaan het dartbord", 3, "(nummer)", "WDF", "da"),
    W("Wereldtitels van Phil Taylor", 16, "titels", "PDC", "da"),
    W("Wereldtitels van Raymond van Barneveld", 5, "titels", "PDC", "da"),
    W("PDC-wereldtitels van Michael van Gerwen", 3, "titels", "PDC", "da"),
    W("Leeftijd van Luke Littler bij zijn eerste wereldtitel", 17, "jaar", "PDC", "da"),
    W("Jaar van de eerste wereldtitel van Luke Littler", 2025, "", "PDC", "da"),
    W("Jaar van de eerste wereldtitel van Michael van Gerwen", 2014, "", "PDC", "da"),
    W("Jaar van de eerste wereldtitel van Raymond van Barneveld", 1998, "", "PDC", "da"),
    W("Jaar waarin Raymond van Barneveld PDC-wereldkampioen werd", 2007, "", "PDC", "da"),
    W("Geboortejaar van Michael van Gerwen", 1989, "", "PDC", "da"),
    W("Geboortejaar van Raymond van Barneveld", 1967, "", "PDC", "da"),
    W("Geboortejaar van Phil Taylor", 1960, "", "PDC", "da"),
    W("Geboortejaar van Luke Littler", 2007, "", "PDC", "da"),
    W("Jaar van het eerste WK darts", 1978, "", "PDC", "da"),
    W("Jaar van het eerste PDC-WK", 1994, "", "PDC", "da"),
    W("Spelers op het PDC-WK 2026", 128, "spelers", "PDC", "da"),
    W("Prijzengeld voor de wereldkampioen darts in 2025", 500000, "pond", "PDC", "da"),
    /* Bier en kroeg */
    W("Jaar van het Duitse Reinheitsgebot", 1516, "", "Wikipedia", "bi"),
    W("Ingrediënten die het Reinheitsgebot in 1516 toestond", 3, "ingrediënten", "Wikipedia", "bi"),
    W("Alcoholpercentage van Duvel", 8.5, "%", "Duvel", "bi"),
    W("Alcoholpercentage van Westmalle Tripel", 9.5, "%", "Westmalle", "bi"),
    W("Alcoholpercentage van Westvleteren 12", 10.2, "%", "Westvleteren", "bi"),
    W("Alcoholpercentage van La Chouffe", 8, "%", "La Chouffe", "bi"),
    W("Alcoholpercentage van Leffe Blond", 6.6, "%", "Leffe", "bi"),
    W("Alcoholpercentage van Kwak", 8.4, "%", "Brouwerij Bosteels", "bi"),
    W("Alcoholpercentage van Corona", 4.5, "%", "Corona", "bi"),
    W("Alcoholpercentage van Hoegaarden Witbier", 4.9, "%", "Hoegaarden", "bi"),
    W("Alcoholpercentage van Jupiler", 5.2, "%", "Jupiler", "bi"),
    W("Alcoholpercentage van Guinness Draught", 4.2, "%", "Guinness", "bi"),
    W("Alcoholpercentage van Amstel Radler", 2, "%", "Amstel", "bi"),
    W("Alcoholpercentage van Snake Venom, een van de sterkste bieren ter wereld", 67.5, "%", "Brewmeister", "bi"),
    W("Alcoholpercentage van Jägermeister", 35, "%", "Jägermeister", "bi"),
    W("Kruiden in Jägermeister", 56, "kruiden", "Jägermeister", "bi"),
    W("Oprichtingsjaar van Bacardi", 1862, "", "Bacardi", "bi"),
    W("Centiliter in een fluitje", 20, "cl", "Wikipedia", "bi"),
    W("Centiliter in een flesje Heineken", 30, "cl", "Heineken", "bi"),
    W("Centiliter in een blikje bier", 33, "cl", "Wikipedia", "bi"),
    W("Milliliter in een Engelse pint", 568, "ml", "Wikipedia", "bi"),
    W("Jaar van het eerste Oktoberfest", 1810, "", "Stad München", "bi"),
    W("Seconden die het tappen van de perfecte Guinness duurt", 119.5, "seconden", "Guinness", "bi"),
    W("Oprichtingsjaar van Guinness", 1759, "", "Guinness", "bi"),
    W("Jaren van het huurcontract van de Guinness-brouwerij", 9000, "jaar", "Guinness", "bi"),
    W("Bekers per kant bij beerpong", 10, "bekers", "Wikipedia", "bi"),
    W("Punten van de rode ster op een flesje Heineken", 5, "punten", "Heineken", "bi"),
    W("Jaar waarin Freddy Heineken werd ontvoerd", 1983, "", "Wikipedia", "bi"),
    W("Jaar waarin de Belgische biercultuur UNESCO-erfgoed werd", 2016, "", "UNESCO", "bi"),
    W("Jaar waarin bierbrouwerij Brand zegt te zijn begonnen", 1340, "", "Brand", "bi"),
    W("Oprichtingsjaar van trappistenbrouwerij La Trappe", 1884, "", "La Trappe", "bi"),
    W("Liter bier per Tsjech per jaar (2024)", 148.8, "liter", "Kirin Holdings", "bi"),
    W("Jaren op rij dat Tsjechië de meeste bierdrinkers per hoofd heeft", 32, "jaar", "Kirin Holdings", "bi"),
    W("Liter bier per Litouwer per jaar (2024)", 110.6, "liter", "Kirin Holdings", "bi"),
    W("Liter bier per Oostenrijker per jaar (2024)", 104.6, "liter", "Kirin Holdings", "bi"),
    W("Liter bier per Ier per jaar (2024)", 99, "liter", "Kirin Holdings", "bi"),
    W("Liter bier per Japanner per jaar (2024)", 33.7, "liter", "Kirin Holdings", "bi"),
    W("Jaar van het rookverbod in de Nederlandse horeca", 2008, "", "Rijksoverheid", "bi"),
    W("Jaar waarin rookruimtes in de horeca verboden werden", 2020, "", "Rijksoverheid", "bi"),
    W("Jaar waarin de leeftijdsgrens voor alcohol naar 18 ging", 2014, "", "Rijksoverheid", "bi"),
    W("Promillage voor beginnende bestuurders", 0.2, "promille", "Rijksoverheid", "bi"),
    W("Minimaal alcoholpercentage van wodka in de EU", 37.5, "%", "EU-regelgeving", "bi"),
    /* Drugs en gedoogbeleid */
    W("Coffeeshops in Nederland (eind 2024)", 563, "coffeeshops", "WODC", "dr"),
    W("Gemeenten met een coffeeshop (2024)", 103, "gemeenten", "WODC", "dr"),
    W("Coffeeshops in Amsterdam", 167, "coffeeshops", "Tweede Kamer", "dr"),
    W("Procent van alle coffeeshops dat in Amsterdam zit", 30, "%", "Gemeente Amsterdam", "dr"),
    W("Procent van de coffeeshops waar je ook binnen mag blowen", 65, "%", "WODC", "dr"),
    W("Jaar waarin het gedoogbeleid voor softdrugs begon", 1976, "", "Rijksoverheid", "dr"),
    W("Maximaal aantal gram wiet per klant per dag in een coffeeshop", 5, "gram", "Rijksoverheid", "dr"),
    W("Maximale handelsvoorraad van een coffeeshop", 500, "gram", "Rijksoverheid", "dr"),
    W("Minimumleeftijd voor een coffeeshop", 18, "jaar", "Rijksoverheid", "dr"),
    W("Jaar van de eerste coffeeshop (Mellow Yellow, Amsterdam)", 1972, "", "Wikipedia", "dr"),
    W("Wietplantjes die je in Nederland thuis gedoogd mag hebben", 5, "plantjes", "Rijksoverheid", "dr"),
    W("Jaar van het paddoverbod", 2008, "", "Rijksoverheid", "dr"),
    W("Jaar van het lachgasverbod", 2023, "", "Rijksoverheid", "dr"),
    W("Jaar van de start van het wietexperiment (Breda en Tilburg)", 2023, "", "Rijksoverheid", "dr"),
    W("Jaar waarin Duitsland cannabis legaliseerde", 2024, "", "Bundesregierung", "dr"),
    W("Gram wiet die je in Duitsland op straat bij je mag hebben", 25, "gram", "Bundesregierung", "dr"),
    W("Wietplanten die je in Duitsland thuis mag kweken", 3, "planten", "Bundesregierung", "dr"),
    W("Jaar waarin Uruguay als eerste land wiet legaliseerde", 2013, "", "Wikipedia", "dr"),
    W("Jaar waarin Canada wiet legaliseerde", 2018, "", "Wikipedia", "dr"),
    W("Jaar van 'Bicycle Day', toen Albert Hofmann LSD uitprobeerde", 1943, "", "Wikipedia", "dr"),
    W("Jaar waarin MDMA voor het eerst werd gemaakt (door Merck)", 1912, "", "Wikipedia", "dr"),
    W("Jaar tot wanneer Coca-Cola cocaïne bevatte", 1903, "", "Wikipedia", "dr"),
    W("Datum in april van de wereldwietdag (4/20)", 20, "april", "Wikipedia", "dr"),
    /* Aanvulling */
    W("Soorten lama-achtigen in Zuid-Amerika", 4, "soorten", "Wikipedia", "ka"),
    W("Soorten in de kameelfamilie (kamelen en lama-achtigen)", 7, "soorten", "Wikipedia", "ka"),
    W("Jaar van het eerste Burning Man-festival", 1986, "", "Burning Man", "wo"),
    W("Oprichtingsjaar van woestijnstad Las Vegas", 1905, "", "Wikipedia", "wo"),
    W("Hoogte van de Burj Khalifa in de woestijn van Dubai", 828, "meter", "Wikipedia", "wo"),
    W("Verdiepingen in de Burj Khalifa", 163, "verdiepingen", "Wikipedia", "wo"),
    W("Openingsjaar van overdekte skibaan Ski Dubai", 2005, "", "Wikipedia", "wo"),
    W("Oorspronkelijke hoogte van de piramide van Cheops", 146.6, "meter", "Wikipedia", "wo"),
    W("Stenen blokken in de piramide van Cheops (ongeveer)", 2300000, "blokken", "Wikipedia", "wo"),
    W("Lengte van de Sfinx van Gizeh", 73, "meter", "Wikipedia", "wo"),
    W("Lengte van de Nijl", 6650, "km", "Wikipedia", "wo"),
    W("Jaar van de woestijnfilm Lawrence of Arabia", 1962, "", "IMDb", "wo"),
    W("Jaar waarin het woestijnboek Dune verscheen", 1965, "", "Wikipedia", "wo"),
    W("Kilometer dijken in Nederland (ongeveer)", 17500, "km", "Rijkswaterstaat", "nl"),
    W("Lengte van de Zeelandbrug", 5022, "meter", "Wikipedia", "nl"),
    W("Openingsjaar van de Zeelandbrug", 1965, "", "Wikipedia", "nl"),
    W("Oprichtingsjaar van de ANWB", 1883, "", "ANWB", "nl"),
    W("Oprichtingsjaar van Albert Heijn", 1887, "", "Albert Heijn", "nl"),
    W("Oprichtingsjaar van de HEMA", 1926, "", "HEMA", "nl"),
    W("Oprichtingsjaar van Philips", 1891, "", "Philips", "nl"),
    W("Oprichtingsjaar van KLM, de oudste luchtvaartmaatschappij ter wereld", 1919, "", "KLM", "nl"),
    W("Oprichtingsjaar van Douwe Egberts", 1753, "", "Douwe Egberts", "nl"),
    W("Jaar waarin Arjen Robben naar PSV ging", 2002, "", "Wikipedia", "gr"),
    W("Jaar waarin Arjen Robben terugkeerde bij FC Groningen", 2020, "", "FC Groningen", "gr"),
    W("Minuut van Robbens winnende goal in de CL-finale van 2013", 89, "minuut", "UEFA", "gr"),
    W("Jaar waarin Virgil van Dijk FC Groningen verliet voor Celtic", 2013, "", "Wikipedia", "gr"),
    W("Jaar waarin Luis Suárez van FC Groningen naar Ajax ging", 2007, "", "Wikipedia", "gr"),
    W("Jaar waarin de Martinitoren af was", 1482, "", "Wikipedia", "gr"),
    W("Doelpunten die Pelé zelf zegt te hebben gemaakt", 1283, "goals", "Wikipedia", "vo"),
    W("Doelpunten van Messi in 2012 (record in één kalenderjaar)", 91, "goals", "Guinness World Records", "vo"),
    W("Doelpunten van Gerd Müller in 1972", 85, "goals", "Wikipedia", "vo"),
    W("Transfersom van Neymar naar PSG in 2017", 222, "miljoen euro", "Wikipedia", "vo"),
    W("Leeftijd van Lamine Yamal bij de EK-titel van 2024", 17, "jaar", "UEFA", "vo"),
    W("Champions League-titels van Real Madrid (t/m 2024)", 15, "titels", "UEFA", "vo"),
    W("Startjaar van de Champions League onder die naam", 1992, "", "UEFA", "vo"),
    W("Afstand van de penaltystip tot het doel", 11, "meter", "IFAB", "vo"),
    W("Breedte van een voetbaldoel", 7.32, "meter", "IFAB", "vo"),
    W("Hoogte van een voetbaldoel", 2.44, "meter", "IFAB", "vo"),
    W("Maximale omtrek van een voetbal", 70, "cm", "IFAB", "vo"),
    W("Wissels per team in een voetbalwedstrijd (sinds 2020)", 5, "wissels", "IFAB", "vo"),
    W("Jaar waarin de VAR op een WK werd ingevoerd", 2018, "", "FIFA", "vo"),
    W("Jaar waarin gele en rode kaarten werden ingevoerd (WK 1970)", 1970, "", "FIFA", "vo"),
    W("Capaciteit van de Johan Cruijff ArenA (ongeveer)", 55500, "plaatsen", "Johan Cruijff ArenA", "vo"),
    W("Capaciteit van De Kuip (ongeveer)", 47500, "plaatsen", "Feyenoord", "vo"),
    W("Capaciteit van het Philips Stadion (ongeveer)", 35000, "plaatsen", "PSV", "vo"),
    W("Jaar waarin op de Olympische Spelen voor het eerst op kunstgras werd gehockeyd", 1976, "", "FIH", "ho"),
    W("Jaar waarin vrouwen voor het eerst Olympisch hockey speelden", 1980, "", "FIH", "ho"),
    W("Jaar waarin Heineken Amstel overnam", 1968, "", "Heineken", "bi"),
    W("Jaar van het eerste bierblikje", 1935, "", "Wikipedia", "bi"),
    W("Jaar waarin de kroonkurk werd uitgevonden", 1892, "", "Wikipedia", "bi"),
    W("Tandjes van een kroonkurk", 21, "tandjes", "Wikipedia", "bi"),
    W("Jaar waarin café Hoppe in Amsterdam openging", 1670, "", "Café Hoppe", "bi"),
    W("Jaar van de grote brand van Hamburg", 1842, "", "Wikipedia", "st"),
    W("Lengte van de Köhlbrandbrücke in Hamburg", 3618, "meter", "Wikipedia", "st"),
    W("Openingsjaar van de oude Elbtunnel in Hamburg", 1911, "", "Wikipedia", "st"),
    W("Jaar waarin het centrum van Krakau UNESCO-werelderfgoed werd", 1978, "", "UNESCO", "st"),
    W("Jaar van de Hongaarse opstand in Boedapest", 1956, "", "Wikipedia", "st"),
    W("Hoogte van de Sint-Stefanusbasiliek in Boedapest", 96, "meter", "Wikipedia", "st"),
    W("Jaar waarin Belgrado hoofdstad van Joegoslavië werd", 1918, "", "Wikipedia", "st"),
    W("Jaar waarin de Hagia Sophia weer een moskee werd", 2020, "", "Wikipedia", "st"),
    W("Jaar waarin Atatürk de Turkse republiek uitriep", 1923, "", "Wikipedia", "st"),
    /* ==== Uitbreiding 2 (december 2026) ==== */
    W("Kamelen gediskwalificeerd bij een Saoedische kamelenmissverkiezing wegens botox (2018)", 12, "kamelen", "NPR", "ka"),
    W("Kamelen gediskwalificeerd bij de kamelenmissverkiezing van 2021 (botox en facelifts)", 43, "kamelen", "RTÉ / Saudi Press Agency", "ka"),
    W("Prijzengeld van het Saoedische kamelenfestival (2021)", 66, "miljoen dollar", "CBS News", "ka"),
    W("Prijzengeld alleen voor de kamelenmissverkiezing (2018)", 31.8, "miljoen dollar", "The National", "ka"),
    W("Kamelen die meedoen aan het King Abdulaziz Camel Festival", 30000, "kamelen", "The National", "ka"),
    W("Bezoekers van het Saoedische kamelenfestival (2018)", 300000, "bezoekers", "The National", "ka"),
    W("Dagen dat het King Abdulaziz Camel Festival duurt", 28, "dagen", "SBS News", "ka"),
    W("Gewicht van een kruising tussen een dromedaris en een Bactrische kameel", 650, "kg", "Wikipedia", "ka"),
    W("Kilo die een kruising tussen dromedaris en Bactrische kameel kan dragen", 450, "kg", "Wikipedia", "ka"),
    W("Maximaal gewicht van een Bactrische kameel", 1000, "kg", "San Diego Zoo via Live Science", "ka"),
    W("Liter vocht die een kameel per dag verliest", 1.3, "liter", "Wikipedia", "ka"),
    W("Liter vocht die ander vee per dag verliest (maximaal)", 40, "liter", "Wikipedia", "ka"),
    W("Temperatuur waarbij een kameel pas begint te zweten", 41, "°C", "DesertUSA", "ka"),
    W("Gram water die een kameel uit 1 kilo bultvet haalt", 1111, "gram", "Wikipedia", "ka"),
    W("Maximale lengte van een dromedaris (kop tot staart)", 3.4, "meter", "San Diego Zoo", "ka"),
    W("Maximale staartlengte van een dromedaris", 55, "cm", "San Diego Zoo", "ka"),
    W("Jaren dat een dromedarismoeder haar kalf maximaal zoogt", 2, "jaar", "Encyclopedia of Life", "ka"),
    W("Jaar waarin het Amerikaanse leger kamelen importeerde (US Camel Corps)", 1856, "", "Wikipedia", "ka"),
    W("Kameel-emoji's op je telefoon", 2, "emoji's", "Unicode", "ka"),
    W("Jaar waarin Jan de Rooy de Dakar-rally won bij de trucks", 1987, "", "Wikipedia", "wo"),
    W("Dakar-zeges van Gerard de Rooy bij de trucks", 2, "zeges", "Wikipedia", "wo"),
    W("Oppervlakte van zandverstuiving Loonse en Drunense Duinen (ongeveer)", 3500, "hectare", "Natuurmonumenten", "wo"),
    W("Lengte van de Strip in Las Vegas", 6.8, "km", "Wikipedia", "wo"),
    W("Hoogte van de Hoover Dam in de Mojavewoestijn", 221, "meter", "Wikipedia", "wo"),
    W("Jaar waarin De Kleine Prins verscheen (speelt in de Sahara)", 1943, "", "Wikipedia", "wo"),
    W("Jaar van Mad Max: Fury Road (gefilmd in de Namibwoestijn)", 2015, "", "IMDb", "wo"),
    W("Jaar van de eerste Star Wars-film (Tatooine gefilmd in Tunesië)", 1977, "", "IMDb", "wo"),
    W("Jaar van de opening van de Noord/Zuidlijn in Amsterdam", 2018, "", "GVB", "nl"),
    W("Lengte van de Noord/Zuidlijn", 9.7, "km", "GVB", "nl"),
    W("Kosten van de Noord/Zuidlijn", 3.1, "miljard euro", "Gemeente Amsterdam", "nl"),
    W("Gouden medailles van Nederland op de Winterspelen van 2022", 8, "goud", "NOC*NSF", "nl"),
    W("Jaar van het Formule 1-debuut van Max Verstappen", 2015, "", "Formula 1", "nl"),
    W("Leeftijd van Max Verstappen bij zijn F1-debuut", 17, "jaar", "Formula 1", "nl"),
    W("Startnummer van Max Verstappen voor zijn eerste titel", 33, "nummer", "Formula 1", "nl"),
    W("Jaar van de eerste Grand Prix van Nederland op Zandvoort", 1952, "", "Wikipedia", "nl"),
    W("Wereldtitels van Dafne Schippers op de 200 meter", 2, "titels", "World Athletics", "nl"),
    W("Medailles van Sifan Hassan op de Spelen van Parijs 2024", 3, "medailles", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Pieter van den Hoogenband", 3, "goud", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Inge de Bruijn", 4, "goud", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Leontien van Moorsel", 4, "goud", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Anky van Grunsven", 3, "goud", "NOC*NSF", "nl"),
    W("Olympische gouden medailles van Marianne Vos", 2, "goud", "NOC*NSF", "nl"),
    W("Jaar waarin Epke Zonderland Olympisch goud won", 2012, "", "NOC*NSF", "nl"),
    W("Landen op de Olympische Spelen van Amsterdam 1928", 46, "landen", "IOC", "nl"),
    W("Jaar waarin een storm het schip van de Utrechtse Dom wegblies", 1674, "", "Wikipedia", "nl"),
    W("Jaar waarin Amsterdam voor het eerst werd genoemd", 1275, "", "Wikipedia", "nl"),
    W("Datum in mei van het bombardement op Rotterdam (1940)", 14, "mei", "Wikipedia", "nl"),
    W("Oprichtingsjaar van de NS", 1938, "", "NS", "nl"),
    W("Hoogste temperatuur ooit gemeten in Nederland (Gilze-Rijen)", 40.7, "°C", "KNMI", "nl"),
    W("Jaar van de hoogste temperatuur ooit in Nederland", 2019, "", "KNMI", "nl"),
    W("Openingsjaar van kerncentrale Borssele", 1973, "", "Wikipedia", "nl"),
    W("Jaar van de eerste Nederlandse tv-uitzending", 1951, "", "Beeld en Geluid", "nl"),
    W("Jaar van Big Brother, het eerste ter wereld (Nederland)", 1999, "", "Beeld en Geluid", "nl"),
    W("Jaar van het eerste seizoen van The Voice of Holland", 2010, "", "Beeld en Geluid", "nl"),
    W("Jaar waarin Groningen Fietsstad van Nederland werd", 2002, "", "Fietsersbond", "gr"),
    W("Jaar waarin de gemeenten Haren en Ten Boer opgingen in Groningen", 2019, "", "Gemeente Groningen", "gr"),
    W("Jaar waarin de gaswinning bij Slochteren begon", 1963, "", "NAM", "gr"),
    W("Minuut van Van Persies vliegende kopbal tegen Spanje (WK 2014)", 44, "minuut", "FIFA", "vo"),
    W("Snelheid van Arjen Robbens sprint tegen Spanje (WK 2014)", 37, "km/u", "FIFA", "vo"),
    W("Strafschoppen die invaller Tim Krul stopte tegen Costa Rica (WK 2014)", 2, "penalty's", "FIFA", "vo"),
    W("Hoogste plek ooit van Oranje op de FIFA-ranking", 1, "(plek)", "FIFA", "vo"),
    W("Jaar waarin Oranje nummer 1 op de FIFA-ranking stond", 2011, "", "FIFA", "vo"),
    W("Jaar waarin de Oranje Leeuwinnen Europees kampioen werden", 2017, "", "UEFA", "vo"),
    W("Jaar van de WK-finale van de Oranje Leeuwinnen", 2019, "", "FIFA", "vo"),
    W("Jaar waarin Johan Cruijff naar Barcelona ging", 1973, "", "Wikipedia", "vo"),
    W("Jaar waarin de Amsterdam ArenA werd omgedoopt tot Johan Cruijff ArenA", 2018, "", "Johan Cruijff ArenA", "vo"),
    W("Eredivisiegoals van Luis Suárez in 2009-10", 35, "goals", "Eredivisie", "vo"),
    W("Doelpunten van Ruud van Nistelrooy voor Manchester United", 150, "goals", "Manchester United", "vo"),
    W("Champions League-titels van Edwin van der Sar", 2, "titels", "UEFA", "vo"),
    W("Plek van Virgil van Dijk bij de Ballon d'Or van 2019", 2, "(plek)", "France Football", "vo"),
    W("Jaar van de laatste landstitel van Feyenoord", 2023, "", "Eredivisie", "vo"),
    W("Jaar van de laatste landstitel van Ajax", 2022, "", "Eredivisie", "vo"),
    W("Landstitels van PSV deze eeuw (t/m 2026)", 13, "titels", "Sporza", "vo"),
    W("Landstitels van Ajax deze eeuw", 9, "titels", "Sporza", "vo"),
    W("Doelpunten van Ajax tegen Feyenoord (met Cruijff) in 1983", 8, "goals", "Wikipedia", "vo"),
    W("Doelpunten van PSV tegen Feyenoord in oktober 2010", 10, "goals", "Wikipedia", "vo"),
    W("Nummer van het WK-doelpunt dat Rob Rensenbrink in 1978 maakte", 1000, "(WK-goal)", "FIFA", "vo"),
    W("Stadions op het WK 2026", 16, "stadions", "FIFA", "vo"),
    W("Amerikaanse steden met WK-wedstrijden in 2026", 11, "steden", "FIFA", "vo"),
    W("Dagen dat de WK-trofee in 1966 gestolen was (tot hond Pickles hem vond)", 7, "dagen", "Wikipedia", "vo"),
    W("Jaar waarin Brazilië de Jules Rimet-beker voorgoed mocht houden", 1970, "", "FIFA", "vo"),
    W("Jaar van Maradona's 'Hand van God'", 1986, "", "FIFA", "vo"),
    W("Jaar van Zidanes kopstoot in de WK-finale", 2006, "", "FIFA", "vo"),
    W("Gele kaarten in de WK-finale van 2010 (record)", 14, "gele kaarten", "FIFA", "vo"),
    W("Doelpunten van Oranje tegen Frankrijk op het EK 2008", 4, "goals", "UEFA", "vo"),
    W("Leeftijd van Phil Taylor bij zijn laatste wereldtitel", 52, "jaar", "PDC", "da"),
    W("Wereldtitels van Eric Bristow", 5, "titels", "PDC", "da"),
    W("Wereldtitels van Gary Anderson", 2, "titels", "PDC", "da"),
    W("Wereldtitels van Peter Wright", 2, "titels", "PDC", "da"),
    W("Jaar van de eerste negendarter op tv (John Lowe)", 1984, "", "PDC", "da"),
    W("Hoogste gemiddelde ooit op tv (Van Gerwen, 2016)", 123.4, "punten", "PDC", "da"),
    W("Nederlandse wereldkampioenen darts bij de mannen", 4, "wereldkampioenen", "PDC / BDO", "da"),
    W("Leeftijd van Jelle Klaasen bij zijn wereldtitel (2006)", 21, "jaar", "BDO", "da"),
    W("Leeftijd van Michael van Gerwen bij zijn eerste wereldtitel", 24, "jaar", "PDC", "da"),
    W("Leeftijd van Michael van Gerwen bij zijn eerste negendarter op tv", 17, "jaar", "PDC", "da"),
    W("Jaar van de eerste Premier League Darts", 2005, "", "PDC", "da"),
    W("Jaar waarin hockey in kwarten werd gespeeld (FIH)", 2014, "", "FIH", "ho"),
    W("Alcoholpercentage van Hertog Jan Pilsener", 5.1, "%", "Hertog Jan", "bi"),
    W("Alcoholpercentage van Delirium Tremens", 8.5, "%", "Brouwerij Huyghe", "bi"),
    W("Alcoholpercentage van Tripel Karmeliet", 8.4, "%", "Brouwerij Bosteels", "bi"),
    W("Alcoholpercentage van Chimay Blauw", 9, "%", "Chimay", "bi"),
    W("Alcoholpercentage van Rochefort 10", 11.3, "%", "Rochefort", "bi"),
    W("Alcoholpercentage van Affligem Blond", 6.7, "%", "Affligem", "bi"),
    W("Alcoholpercentage van Desperados", 5.9, "%", "Desperados", "bi"),
    W("Alcoholpercentage van Erdinger Weissbier", 5.3, "%", "Erdinger", "bi"),
    W("Alcoholpercentage van Paulaner Hefe-Weissbier", 5.5, "%", "Paulaner", "bi"),
    W("Alcoholpercentage van Pilsner Urquell", 4.4, "%", "Pilsner Urquell", "bi"),
    W("Jaar waarin Pilsner Urquell, het eerste pils, werd gebrouwen", 1842, "", "Pilsner Urquell", "bi"),
    W("Alcoholpercentage van Żywiec", 5.6, "%", "Żywiec", "bi"),
    W("Vaasjes (25 cl) uit een fust van 20 liter", 80, "vaasjes", "Rekensom", "bi"),
    W("Flesjes in een krat Grolsch-beugels", 16, "flesjes", "Grolsch", "bi"),
    W("Centiliter in een Grolsch-beugelfles", 45, "cl", "Grolsch", "bi"),
    W("Alcoholpercentage van Licor 43", 31, "%", "Licor 43", "bi"),
    W("Ingrediënten in Licor 43", 43, "ingrediënten", "Licor 43", "bi"),
    W("Alcoholpercentage van Baileys", 17, "%", "Baileys", "bi"),
    W("Alcoholpercentage van Malibu", 21, "%", "Malibu", "bi"),
    W("Alcoholpercentage van Flügel", 10, "%", "Flügel", "bi"),
    W("Alcoholpercentage van het Hongaarse Unicum", 40, "%", "Zwack", "bi"),
    W("Kruiden in het Hongaarse Unicum (meer dan)", 40, "kruiden", "Zwack", "bi"),
    W("Oprichtingsjaar van Smirnoff", 1864, "", "Smirnoff", "bi"),
    W("Oprichtingsjaar van Jack Daniel's", 1866, "", "Jack Daniel's", "bi"),
    W("Jaar waarin Baileys op de markt kwam", 1974, "", "Baileys", "bi"),
    W("Jaar van de invoering van het ingezetenencriterium voor coffeeshops", 2013, "", "Rijksoverheid", "dr"),
    W("Jaar van de Opiumwet", 1919, "", "Rijksoverheid", "dr"),
    W("Lijsten in de Opiumwet (harddrugs en softdrugs)", 2, "lijsten", "Rijksoverheid", "dr"),
    W("Jaar waarin de wietpas in Zuid-Nederland werd ingevoerd", 2012, "", "Rijksoverheid", "dr"),
    W("Jaar waarin Portugal het bezit van alle drugs decriminaliseerde", 2001, "", "Wikipedia", "dr"),
    W("Jaar waarin Thailand wiet legaliseerde", 2022, "", "Wikipedia", "dr"),
    W("Jaar waarin Malta als eerste EU-land wiet legaliseerde", 2021, "", "Wikipedia", "dr"),
    W("Openingsjaar van Miniatur Wunderland in Hamburg", 2001, "", "Miniatur Wunderland", "st"),
    W("Openingsjaar van de U-Bahn in Hamburg", 1912, "", "Wikipedia", "st"),
    W("Hoogte van de Michel, de bekendste kerk van Hamburg", 132, "meter", "Wikipedia", "st"),
    W("Treden naar het uitzichtpunt van de Michel in Hamburg", 452, "treden", "Wikipedia", "st"),
    W("Lengte van de oude Elbtunnel in Hamburg", 426, "meter", "Wikipedia", "st"),
    W("Jaar waarin Krakau Culturele Hoofdstad van Europa was", 2000, "", "EU", "st"),
    W("Lengte van de Kettingbrug in Boedapest", 375, "meter", "Wikipedia", "st"),
    W("Capaciteit van de Puskás Aréna in Boedapest (ongeveer)", 67000, "plaatsen", "Wikipedia", "st"),
    W("Openingsjaar van de Puskás Aréna", 2019, "", "Wikipedia", "st"),
    W("Jaar waarin Servië weer een zelfstandig land werd", 2006, "", "Wikipedia", "st"),
    W("Jaar van de eerste editie van EXIT-festival in Servië", 2000, "", "EXIT", "st"),
    W("Lengte van de Marmaray-tunnel onder water", 1.4, "km", "Wikipedia", "st"),
    W("Jaar waarin Turkse koffie UNESCO-erfgoed werd", 2013, "", "UNESCO", "st"),
    W("Jaar waarin Istanbul Culturele Hoofdstad van Europa was", 2010, "", "EU", "st"),
  ];

  /* ---------- Kaarten uit de app zelf (vullen zich elke week) ---------- */
  function appKaarten() {
    const D = (typeof DATA !== "undefined" && DATA) || {}, k = [];
    const A = (t, v, e) => { if (Number.isFinite(v) && v > 0) k.push({ t, v, e, bron: "Kamelen-app", cat: "app" }); };
    try { /* goals */
      const g = new Map();
      (D.doelpunten || []).forEach(w => (w.goals || []).forEach(x => { const p = g.get(x.wie) || { t: 0, veld: 0, sc: 0 }; p.t++; if (x.soort === "veld") p.veld++; if (x.soort === "sc") p.sc++; g.set(x.wie, p); }));
      g.forEach((p, n) => { A(`Goals van ${n} dit seizoen`, p.t, p.t === 1 ? "goal" : "goals"); if (p.sc) A(`Strafcornergoals van ${n}`, p.sc, "goals");  });
      const tot = [...g.values()].reduce((s, p) => s + p.t, 0); A("Goals van de Kamelen dit seizoen", tot, "goals");
    } catch (e) {}
    try { /* liters */
      const l = typeof buildRanking === "function" ? buildRanking(D.liters || [], D.naamCorrecties || {}) : [];
      l.forEach(p => { A(`Liters van ${p.naam} dit seizoen`, p.liters, "liter"); });
      A("Liters die het team samen moet drinken", l.reduce((s, p) => s + p.liters, 0), "liter");
    } catch (e) {}
    try { /* opkomst (alleen of iemand er was, nooit redenen) */
      (D.profielOpkomst || new Map()).forEach((p, n) => { if (p.laat) A(`Keer dat ${n} te laat kwam`, p.laat, "keer"); });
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
  function nieuw() { return { fase: "spel", links: null, rechts: null, stapel: [], reeks: 0, beste: 0, bakken: 0, uitslag: null, gespeeld: 0 }; }
  function lees() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
  const schud = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function nieuweStapel() { return schud([...WEETJES, ...appKaarten()]); }
  /* Volgende kaart: liefst een getal van ongeveer dezelfde grootte (anders is het te makkelijk) */
  function trek(tegen) {
    /* App-cijfers die pas na het laden binnenkomen alsnog door de stapel schudden */
    if (!S.metApp) { const app = appKaarten(); if (app.length) { S.metApp = true; S.stapel = schud([...S.stapel, ...app]); } }
    if (S.stapel.length < 25) S.stapel = [...S.stapel, ...nieuweStapel()];
    /* Moeilijk: meestal (80-95%) expres een getal dat er vlak bij zit, liefst met dezelfde eenheid */
    /* Nooit twee bijna dezelfde kaarten na elkaar (KNHB 2019 tegen KNHB 2020 is geen raden) */
    const kern = t => t.toLowerCase().replace(/\([^)]*\)/g, "").replace(/[0-9]+/g, "").replace(/\s+/g, " ").trim();
    const ok = c => c.t !== tegen.t && c.v !== tegen.v && kern(c.t) !== kern(tegen.t);
    const ratio = c => Math.max(c.v, tegen.v) / Math.max(1e-9, Math.min(c.v, tegen.v));
    /* Niet eindeloos jaartal na jaartal: na een jaartal de helft van de keren iets anders */
    const geenJaar = !tegen.e && Math.random() < 0.5;
    /* En niet steeds hetzelfde soort kaart ("Wedstrijden die X speelde" na "Wedstrijden die Y speelde") */
    const soort = c => c.t.split(" ").slice(0, 2).join(" ").toLowerCase(), zelfde = soort(tegen), anders = Math.random() < 0.85;
    const kand = S.stapel.map((c, i) => ({ c, i, r: ratio(c) })).filter(x => ok(x.c) && !(geenJaar && !x.c.e) && !(anders && soort(x.c) === zelfde));
    const eerste = (...filters) => { for (const f of filters) { const p = kand.filter(f); if (p.length) return p[0].i; } return -1; };
    /* Hoe langer de reeks goed, hoe vaker het nipt wordt */
    const kansDicht = Math.min(0.97, 0.88 + (S.reeks || 0) * 0.03);
    let i = Math.random() < kansDicht
      ? eerste(x => x.r <= 1.06 && x.c.e === tegen.e, x => x.r <= 1.08, x => x.r <= 1.15 && x.c.e === tegen.e, x => x.r <= 1.15, x => x.r <= 1.3, x => x.r <= 1.6)
      : eerste(x => x.r <= 2 && x.c.cat !== tegen.cat, x => x.r <= 2);
    if (i < 0) i = eerste(x => x.r <= 4, () => true);
    if (i < 0) i = 0;
    return S.stapel.splice(i, 1)[0];
  }

  function start() {
    S.stapel = nieuweStapel(); S.metApp = appKaarten().length > 0; S.links = S.stapel.shift(); S.rechts = trek(S.links);
    S.reeks = 0; S.beste = 0; S.gespeeld = 0; S.bakken = 0; S.uitslag = null; S.reeksLen = 0; S.sprong = false;
    S.fase = "spel"; bewaar(); teken();
  }
  function raad(hoger) {
    if (S.uitslag) return;
    const a = S.links.v, b = S.rechts.v;
    const goed = b === a || (hoger ? b > a : b < a);
    S.gespeeld++;
    if (goed) { S.reeks++; S.beste = Math.max(S.beste, S.reeks); }
    else { S.reeks = 0; S.bakken++; }
    S.uitslag = { goed, hoger, gelijk: b === a };
    bewaar(); teken(true); plan();
    try { navigator.vibrate && navigator.vibrate(goed ? 30 : [60, 40, 60]); } catch {}
  }
  /* Na de uitslag vanzelf door naar de volgende kaart (bij fout iets langer, zodat je het ziet) */
  let klok = null;
  function plan() { clearTimeout(klok); if (S.fase === "spel" && S.uitslag) klok = setTimeout(volgende, S.uitslag.goed ? 1700 : 2600); }
  /* Soort getal: zo blijft het spel niet eindeloos rond dezelfde grootte hangen */
  const band = c => !c.e ? "jaar" : c.v < 12 ? "klein" : c.v < 150 ? "midden" : c.v < 5000 ? "groot" : c.v < 1e6 ? "heel groot" : "enorm";
  function springen() {
    if (S.stapel.length < 25) S.stapel = [...S.stapel, ...nieuweStapel()];
    const weg = [band(S.links), band(S.rechts)];
    const doelen = ["jaar", "klein", "midden", "groot", "heel groot", "enorm"].filter(b => !weg.includes(b));
    const doel = doelen[Math.floor(Math.random() * doelen.length)];
    let i = S.stapel.findIndex(c => band(c) === doel);
    if (i < 0) i = S.stapel.findIndex(c => !weg.includes(band(c)));
    if (i < 0) i = 0;
    S.links = S.stapel.splice(i, 1)[0]; S.rechts = trek(S.links); S.sprong = true; S.reeksLen = 0;
  }
  function volgende() {
    clearTimeout(klok); if (S.fase !== "spel" || !S.uitslag) return;
    /* Na een paar kaarten in dezelfde reeks: soms (en na 6 altijd) een nieuwe reeks met heel andere getallen */
    S.reeksLen = (S.reeksLen || 0) + 1;
    const kans = S.reeksLen >= 6 ? 1 : S.reeksLen >= 3 ? 0.35 : 0;
    if (Math.random() < kans) springen();
    else { S.links = S.rechts; S.rechts = trek(S.links); S.sprong = false; }
    S.uitslag = null;
    bewaar(); teken();
  }

  /* ---------- Weergave ---------- */
  const fmt = (v, jaar) => jaar ? String(v) : Number(v).toLocaleString("nl-NL", { maximumFractionDigits: 2 });
  const CATS = { vo: "Voetbal", da: "Darts", dr: "Coffeeshop & co", wo: "Woestijn", st: "Steden", gr: "Groningen", ho: "Hockey", ka: "Kamelen", bi: "Bier & kroeg", nl: "Nederland", app: "Uit de app" };
  const kaart = (c, open, extra = "") => `
    <div class="hl-kaart hl-${c.cat}${extra}">
      <span class="hl-cat">${CATS[c.cat] || ""}</span>
      <p class="hl-t">${esc(c.t)}</p>
      ${open ? `<p class="hl-v"><b class="num" data-tel="${c.v}"${c.e ? "" : " data-jaar"}>${fmt(c.v, !c.e)}</b>${c.e ? ` <small>${esc(c.e)}</small>` : ` <small>(jaartal)</small>`}</p><p class="hl-bron">Bron: ${esc(c.bron)}</p>` : `<p class="hl-v hl-vraag"><b>?</b> <small>${c.e ? esc(c.e) : "(jaartal)"}</small></p>`}
    </div>`;

  function teken(net) {
    if (S.fase === "eind") {
      box.innerHTML = `
        <div class="hl-eind">
          <h2 class="hl-kop">🏁 Klaar</h2>
          <ul class="hl-lijst">
            <li><b>Kaarten gespeeld</b><em>${S.gespeeld}</em></li>
            <li><b>Bakken getrokken</b><em>${S.bakken}</em></li>
            <li><b>Langste reeks goed</b><em>${S.beste}</em></li>
          </ul>
          <button class="btn hl-door" type="button" data-hl="opnieuw">Nog een potje</button>
        </div>`;
      return;
    }
    const u = S.uitslag;
    box.innerHTML = `
      <div class="hl-spel">
        <div class="hl-top"><span class="hl-beurt">🍺 ${S.bakken} ${S.bakken === 1 ? "bak" : "bakken"} getrokken</span><span class="hl-reeks" title="Goed op rij">🔥 ${S.reeks}</span></div>
        ${S.sprong ? `<p class="hl-sprong">🔀 Nieuwe reeks: ander soort getal</p>` : ""}
        ${kaart(S.links, true)}
        <p class="hl-vs">Is het volgende getal hoger of lager?</p>
        ${kaart(S.rechts, !!u, u ? (u.goed ? " goed" : " fout") : "")}
        ${u ? `
          <div class="hl-uitslag ${u.goed ? "goed" : "fout"}" role="status">
            ${u.goed ? `<b>${u.gelijk ? "Precies gelijk, telt als goed!" : "Goed!"}</b>` : `<b>Fout! Bak trekken 🍺</b>`}
          </div>
          <div class="hl-balk" aria-hidden="true"><i style="animation-duration:${u.goed ? 1.7 : 2.6}s"></i></div>`
        : `<div class="hl-knoppen hl-raad"><button class="btn hl-hoger" type="button" data-hl="hoger">▲ Hoger</button><button class="btn hl-lager" type="button" data-hl="lager">▼ Lager</button></div>`}
        <button class="btn ghost hl-stop" type="button" data-hl="stop">Stoppen</button>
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
    const b = e.target.closest("[data-hl]"); if (!b) return;
    const w = b.dataset.hl;
    if (w === "start" || w === "opnieuw") start();
    else if (w === "hoger") raad(true);
    else if (w === "lager") raad(false);
    else if (w === "volgende") volgende();
    else if (w === "stop") { clearTimeout(klok); if (await (window.kamelenVraag ? kamelenVraag("Stoppen met dit potje?", { ja: "Stoppen", gevaar: false }) : true)) { S.fase = "eind"; bewaar(); teken(); } else plan(); }
  });
  /* Meteen spelen; een oud potje (of een oude opslag met spelerskeuze) begint opnieuw */
  if (S.fase !== "spel" && S.fase !== "eind" || !S.links || typeof S.bakken !== "number") start(); else { teken(); plan(); }
  window.renderHoger = () => {};
})();
