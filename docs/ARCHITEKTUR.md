# Technische Architektur – Tabellen- & BI-Studio

## 1. Modulstruktur innerhalb von index.html
Die Anwendung ist als gekapselte Single-File-Webanwendung (IIFE mit `"use strict"`) ohne externe Bibliotheken aufgebaut:

- **Persistenz-Schicht:** Nutzt `IndexedDB` (Datenbank `spreadsheet-bi-studio-db`, ObjectStore `workbooks`) mit automatischem Fallback auf `localStorage`.
- **Formel-Engine:** Tokenizer + Recursive-Descent-Parser mit korrekter Operator-Präzedenz, Bereichsauflösung (`A1:B10`) und zyklischer Abhängigkeitsprüfung (`#ZIRKEL!`).
- **BI- & Pivot-Engine:** Extrahiert berechnete Zellwerte, berechnet KPIs, erzeugt interaktive SVGs mit Hover-Tooltips und aggregiert Pivot-Gruppen.
- **Kollaborations-Schicht:** `BroadcastChannel('spreadsheet-bi-studio-sync')`, `RTCPeerConnection` + `RTCDataChannel`, `CompressionStream('gzip')` für URL-Hash-Snapshots sowie `mergeWorkbooks()` für zerstörungsfreies Zusammenführen.

## 2. Browser-APIs
`IndexedDB`, `localStorage`, `BroadcastChannel`, `RTCPeerConnection`, `RTCDataChannel`, `CompressionStream`, `DecompressionStream`, `FileReader`, `Blob`, `HTMLDialogElement`, `SVG DOM`.

## Unterbrechung während des Speicherns

Noch vor der asynchronen Übergabe speichert `pendingEdit` die letzte angenommene Änderung samt Ausgangsstand in einem eigenen Eintrag von `localStorage`. Jeder Tab verwendet eine zufällige Kennung unter `spreadsheet-bi-studio:pending:v1:`. Eine neuere Änderung ersetzt in demselben Tab die vorherige. Nach erfolgreicher Übergabe wird nur die zugehörige Zwischenkopie entfernt. Eine gesperrte oder volle Ablage führt zu einem sichtbaren Hinweis. Die Kopie ist wie die regulären Anwendungsdaten im vertrauenswürdigen Browserprofil lesbar.

Beim Start berücksichtigt die App nur verwaiste Einträge. Sie prüft den Besitz per Web Lock oder verwendet ohne diese API einen Zeitabstand von 30 Sekunden. Bereits vorhandene identische Daten brauchen keine erneute Übernahme. Für die automatische Wiederherstellung müssen geladener Stand, Ausgangsstand und aktuelle Daten innerhalb der IndexedDB-Schreibtransaktion übereinstimmen. Sonst bleibt der gespeicherte Stand bestehen und die Zwischenkopie kann als JSON gesichert werden. Die App verspricht keine Wiederherstellung vor dem Auslösen der Speicherlogik, bei Speichermangel oder nach Löschen der Website-Daten.
