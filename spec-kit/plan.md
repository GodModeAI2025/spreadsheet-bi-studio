# Umsetzungsplan (Plan) – Tabellen- & BI-Studio

1. **Grundgerüst & Design System:** Semantisches HTML5, CSS Custom Properties nach GodModeAI2025-Standard, Topbar, Navigation, Kartenlayout, native `<dialog>`-Modals und `@media print`.
2. **Zustandsverwaltung & Persistenz:** Versioniertes Workbook-Datenmodell, Undo/Redo-Ringpuffer, asynchrone `IndexedDB`-Schicht mit transparentem `localStorage`-Fallback und realistischen deutschen Beispieldaten.
3. **Sichere Formel-Engine:** Tokenizer, Recursive-Descent-Parser, Bereichsauflösung (`A1:B10`), Funktionsbibliothek (`SUM`, `AVG`, `MIN`, `MAX`, `COUNT`, `IF`, `ROUND`) und Zirkelbezugs-Erkennung.
4. **Interaktives Tabellenraster:** Multi-Sheet-Leiste, Formelleiste, Tastatursteuerung, Formatierung, CSV-Drag-and-Drop-Importer und CSV-Exporter.
5. **BI-Dashboard & Pivot-Engine:** Automatische Spaltenerkennung, KPI-Berechnung, interaktive SVG-Generatoren (Balken, Linie, Donut) sowie dynamische Pivot-Aggregation.
6. **4-Schichten-Kollaboration:** `BroadcastChannel`-Sync, natives WebRTC DataChannel P2P (SDP Copy/Paste + STUN/TURN), URL-Hash-Gzip-Snapshot (`CompressionStream`) und UUID-basierter JSON-Merge.
7. **Qualitätssicherung:** Syntaxprüfung, Ausschluss externer Abhängigkeiten, Funktionstests für Formeln, Import/Export und Kollaboration.
