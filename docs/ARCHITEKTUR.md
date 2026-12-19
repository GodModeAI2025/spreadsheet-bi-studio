# Technische Architektur – Tabellen- & BI-Studio

## 1. Modulstruktur innerhalb von index.html
Die Anwendung ist als gekapselte Single-File-Webanwendung (IIFE mit `"use strict"`) ohne externe Bibliotheken aufgebaut:

- **Persistenz-Schicht:** Nutzt `IndexedDB` (Datenbank `spreadsheet-bi-studio-db`, ObjectStore `workbooks`) mit automatischem Fallback auf `localStorage`.
- **Formel-Engine:** Tokenizer + Recursive-Descent-Parser mit korrekter Operator-Präzedenz, Bereichsauflösung (`A1:B10`) und zyklischer Abhängigkeitsprüfung (`#ZIRKEL!`).
- **BI- & Pivot-Engine:** Extrahiert berechnete Zellwerte, berechnet KPIs, erzeugt interaktive SVGs mit Hover-Tooltips und aggregiert Pivot-Gruppen.
- **Kollaborations-Schicht:** `BroadcastChannel('spreadsheet-bi-studio-sync')`, `RTCPeerConnection` + `RTCDataChannel`, `CompressionStream('gzip')` für URL-Hash-Snapshots sowie `mergeWorkbooks()` für zerstörungsfreies Zusammenführen.

## 2. Browser-APIs
`IndexedDB`, `localStorage`, `BroadcastChannel`, `RTCPeerConnection`, `RTCDataChannel`, `CompressionStream`, `DecompressionStream`, `FileReader`, `Blob`, `HTMLDialogElement`, `SVG DOM`.
