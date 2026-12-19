# Tabellen- & Self-Service BI-Studio (spreadsheet-bi-studio)

Eine vollständig lokal im Browser lauffähige, abhängigkeitsfreie Tabellenkalkulation mit integrierter Formel-Engine, interaktivem BI-Dashboard, Pivot-Auswertung und serverloser P2P-Kollaboration.

## In einer Minute ausprobieren

1. Öffnen Sie `index.html` direkt per Doppelklick im Browser (Chrome, Firefox, Edge oder Safari) oder über einen statischen Webserver (z. B. GitHub Pages).
2. Es werden automatisch realistische Beispieldaten (*Umsatz 2026* & *Kostenstellen*) mit aktiven Formeln geladen.
3. Bearbeiten Sie Zellen, testen Sie Formeln wie `=SUM(C2:C13)` oder `=IF(C2>=50000,"Über Ziel","Im Plan")`, ziehen Sie eine CSV-Datei direkt auf das Tabellenblatt oder wechseln Sie in **BI-Dashboard** und **Pivot-Auswertung**.

## Funktionsumfang

- **Multi-Sheet-Tabellenkalkulation:** Mehrere Arbeitsblätter, flexibel erweiterbares Raster (bis Z50+), Tastaturnavigation, Formatierung (Fett, Währung €, Prozent %, Zahl) und Undo/Redo-Verlauf.
- **Sichere Formel-Engine (ohne eval):** Eigener rekursiver Parser für `=SUM()`, `=AVG()`/`=MITTELWERT()`, `=MIN()`, `=MAX()`, `=COUNT()`/`=ANZAHL()`, `=IF()`/`=WENN()`, `=ROUND()`, Zellbezüge (`A1`), Bereiche (`A1:B10`), Arithmetik und Vergleiche inkl. Zirkelbezugs-Erkennung.
- **Self-Service BI-Dashboard:** Dynamisch aus Zellbereichen erzeugte interaktive SVG-Diagramme (Balken-, Linien- und Donut-Diagramm) sowie automatisch berechnete KPI-Karten.
- **Pivot-Auswertung:** Gruppierung nach beliebiger Dimensionsspalte, wählbare Aggregation (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`), Anteilsbalken und direkter CSV-Export.
- **Import & Export:** CSV-Drag-and-Drop (automatische Trennzeichen-Erkennung `;`/`,`), CSV-Export, JSON-Vollbackup, zerstörungsfreier JSON-Merge und druckoptimiertes `@media print`-Layout.
- **4-Schichten-Kollaboration ohne Server:**
  1. `BroadcastChannel` für verzögerungsfreie Multi-Tab-Synchronisation.
  2. Natives **WebRTC DataChannel P2P** mit serverlosem SDP-Offer/Answer-Austausch und konfigurierbarem STUN/TURN.
  3. **URL-Hash-Snapshot** (Gzip-komprimiert über `CompressionStream`) zum Teilen per Link.
  4. **JSON-Merge** zum asynchronen Abgleich getrennter Stände.

## Abgedeckte Top-100-Business-Kategorien

- **Tabellen & BI (#3, #4, #56, #57, #58, #59):** Tabellenkalkulation, Cloud-Spreadsheets, Self-Service-BI-Dashboards, Diagramm-Builder, KPI-Berichtswesen und typisierte Datenauswertung.

## Datenschutz & Lizenz

- **100 % Local-First:** Alle Daten verbleiben in `IndexedDB` (mit `localStorage`-Fallback) im eigenen Browser. Keine externen CDNs, keine Tracker, `<meta name="referrer" content="no-referrer">`.
- **Lizenz:** MIT-Lizenz (siehe `LICENSE`). 100 % eigenständiger Code, null Fremdabhängigkeiten.
