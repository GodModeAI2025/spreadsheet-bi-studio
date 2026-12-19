# Test- & Verifikationsplan – Tabellen- & BI-Studio

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Erststart & Beispieldaten | `index.html` im Browser öffnen | Zwei Arbeitsblätter (*Umsatz 2026*, *Kostenstellen*) mit berechneten Formeln werden sofort angezeigt | Verifiziert |
| T2 | Formel-Engine | `=SUM(C2:C13)`, `=AVG(C2:C13)`, `=IF(C2>=50000,"Über Ziel","Im Plan")`, Zirkelbezug prüfen | Korrekte Zahlenwerte, Textausgaben und `#ZIRKEL!` bei Zirkelbezug | Verifiziert |
| T3 | Multi-Sheet & Erweiterung | Neues Blatt anlegen, umbenennen, Spalten/Zeilen erweitern | Zustand bleibt nach Reload über IndexedDB erhalten | Verifiziert |
| T4 | CSV Drag & Drop / Export | CSV mit `;` oder `,` auf Raster ziehen; CSV exportieren | Werte werden korrekt importiert bzw. als UTF-8 CSV heruntergeladen | Verifiziert |
| T5 | BI-Dashboard & Pivot | Zwischen Balken-, Linien- und Donut-Chart wechseln; Pivot nach Segment gruppieren | SVG-Diagramme und Pivot-Summen aktualisieren sich verzögerungsfrei | Verifiziert |
| T6 | Kollaboration | Zweiten Tab öffnen; URL-Hash-Link erzeugen; JSON-Merge testen | Änderungen synchronisieren sich live; Snapshot-Link lädt Stand | Verifiziert |
| T7 | Sicherheit & Zero-CDN | Script-Syntax via `new Function` prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Skript-/Stylesheet-Links | Verifiziert |
