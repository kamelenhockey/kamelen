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
    W("Oppervlakte van de Gobiwoestijn", 3000000, "km²", "Softpedia", "wo"),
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
    S.reeks = 0; S.beste = 0; S.gespeeld = 0; S.bakken = 0; S.uitslag = null;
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
  function volgende() {
    clearTimeout(klok); if (S.fase !== "spel" || !S.uitslag) return;
    S.links = S.rechts; S.rechts = trek(S.links); S.uitslag = null;
    bewaar(); teken();
  }

  /* ---------- Weergave ---------- */
  const fmt = (v, jaar) => jaar ? String(v) : Number(v).toLocaleString("nl-NL", { maximumFractionDigits: 2 });
  const CATS = { wo: "Woestijn", st: "Steden", gr: "Groningen", ho: "Hockey", ka: "Kamelen", bi: "Bier & kroeg", nl: "Nederland", app: "Uit de app" };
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
