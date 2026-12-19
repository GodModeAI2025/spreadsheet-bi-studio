# Produkt-Spezifikation (Spec) – Tabellen- & BI-Studio

## 1. Zielsetzung
Bereitstellung einer sofort nutzbaren Browser-Tabellenkalkulation mit integrierter Self-Service-BI-Visualisierung und Pivot-Analyse für Fachabteilungen, Controlling und Projektteams – ohne Installation und ohne Cloud-Zwang.

## 2. Kernfunktionen & Ansichten
1. **Tabellen-Ansicht (grid):**
   - Mehrere Arbeitsblätter (Anlegen, Umbenennen, Löschen, Wechseln).
   - Dynamisch erweiterbares Raster (Standard 12×30, erweiterbar bis Z50+).
   - Formelleiste (fx) mit Schnell-Einfügen für Funktionen und Zellen-Formatierung (Fett, €, %, Zahl).
   - Sichere Formel-Engine: SUM, AVG/MITTELWERT, MIN, MAX, COUNT/ANZAHL, IF/WENN, ROUND, Zellbezüge, Bereiche, Arithmetik, Vergleiche, Zirkelbezugs-Schutz.
   - Drag-and-Drop CSV-Import direkt auf das Arbeitsblatt.
2. **BI-Dashboard (bi):**
   - Auswahl von Arbeitsblatt, Kategorie-Spalte, Werte-Spalte und Diagrammtyp (Balken, Linie, Donut).
   - 4 KPI-Karten (Summe, Durchschnitt, Maximum, Minimum/Anzahl).
   - Interaktive SVG-Diagramme mit Tooltips und Druckunterstützung.
3. **Pivot-Auswertung (pivot):**
   - Freie Wahl von Dimensionsspalte, Kennzahlspalte und Aggregationsfunktion (SUM, AVG, COUNT, MIN, MAX).
   - Ergebnistabelle mit prozentualem Anteil, Gesamtsumme und CSV-Export.
4. **Kollaboration & Datenaustausch:**
   - 4-Schichten-Kollaborationsdialog (BroadcastChannel, WebRTC P2P, URL-Hash-Snapshot, JSON-Merge).
   - Undo/Redo-Verlauf, JSON-Backup, CSV-Export.

## 3. Datenmodell (schemaVersion: 1)
Jedes Workbook enthält `schemaVersion`, `workbookId`, `title`, `updatedAt`, `activeSheetId` und ein `sheets[]`-Array mit `id`, `name`, `updatedAt`, `rows`, `cols` und `cells` (`{ raw, fmt }`).

## 4. Nicht-Ziele
- Kein proprietäres Makro-/VBA-Runtime.
- Kein zentraler Cloud-Synchronisationsserver.
