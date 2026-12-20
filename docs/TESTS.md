# Test- & Verifikationsplan – Tabellen- & BI-Studio

| ID | Prüfbereich | Vorgehen | Erwartetes Ergebnis | Status |
|---|---|---|---|---|
| T1 | Erststart & Beispieldaten | `index.html` im Browser öffnen | Zwei Arbeitsblätter (*Umsatz 2026*, *Kostenstellen*) mit berechneten Formeln werden sofort angezeigt | Manueller Prüffall |
| T2 | Formel-Engine | `=SUM(C2:C13)`, `=AVG(C2:C13)`, `=IF(C2>=50000,"Über Ziel","Im Plan")`, Zirkelbezug prüfen | Korrekte Zahlenwerte, Textausgaben und `#ZIRKEL!` bei Zirkelbezug | Manueller Prüffall |
| T3 | Multi-Sheet & Erweiterung | Neues Blatt anlegen, umbenennen, Spalten/Zeilen erweitern | Zustand bleibt nach Reload über IndexedDB erhalten | Manueller Prüffall |
| T4 | CSV Drag & Drop / Export | CSV mit `;` oder `,` auf Raster ziehen; CSV exportieren | Werte werden korrekt importiert bzw. als UTF-8 CSV heruntergeladen | Manueller Prüffall |
| T5 | BI-Dashboard & Pivot | Zwischen Balken-, Linien- und Donut-Chart wechseln; Pivot nach Segment gruppieren | SVG-Diagramme und Pivot-Summen aktualisieren sich verzögerungsfrei | Manueller Prüffall |
| T6 | Kollaboration | Zweiten Tab öffnen; URL-Hash-Link erzeugen; JSON-Merge testen | Änderungen synchronisieren sich live; Snapshot-Link lädt Stand | Manueller Prüffall |
| T7 | Sicherheit & Zero-CDN | Script-Syntax via `new Function` prüfen; HTML auf externe CDN-Links prüfen | 0 Syntaxfehler, 0 externe Skript-/Stylesheet-Links | Manueller Prüffall |

## Blattbezüge, CSV und BI-Filter verbessern

Formeln unterstützen etwa SUM(Daten!A1:A3) und Blattnamen in einfachen Anführungszeichen. BI und Pivot teilen sich einen Textfilter. Beim Abgleich gilt für bearbeitete Zellen die jüngere Version, bei Gleichstand die Kennung der Gegenstelle.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bedingungen, Blattumbenennungen und CSV-Felder prüfen

IF und WENN berechnen nur den gewählten Zweig. Beim Umbenennen bleiben direkte Blattbezüge erhalten. Trennzeichen in einem zitierten CSV-Kopf zählen als Text.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Speicherfehler in TabellenBI sichtbar machen

Die Anwendung meldet fehlgeschlagene Schreibvorgänge und weist vor dem Verlassen auf ungesicherte Änderungen hin. Ein Testdouble simuliert die gleichzeitige Verweigerung von IndexedDB und localStorage.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Arbeitsmappentitel, Formate und Rückgängig abgleichen

Titel und Formatänderungen erhalten eigene Änderungsstände. Zurückgenommene Zellen senden eine neue Version. Der Test ändert den Titel zwischen zwei Tabs und über WebRTC und prüft das Rückgängigmachen und Wiederholen einer Zelländerung.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Pivot-Gesamtwerte aus den gefilterten Daten berechnen

Die WebMCP-Registrierung beschreibt Eingabe und Ausgabe. Testdoubles prüfen beide API-Profile, Vorrang bei gleichzeitiger Verfügbarkeit und Betrieb ohne Schnittstelle. Löschmarken verhindern das Wiederauftauchen beim Abgleich mit einem älteren Stand. Tabellen lassen sich lokal horizontal bewegen und bekommen ausreichend breite Zellen. Die Aggregation erfolgt für jede Gruppe und für die Gesamtheit auf den gefilterten Quellwerten. Der CSV-Export enthält den Gesamtwert.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Fehler in BI und Pivot als Teilergebnis ausweisen

Importiere eine CSV-Datei in ein eigenes Blatt oder bearbeite einzelne Zellen. Die Gesamtzeile berechnet die gewählte Aggregation über alle gefilterten Werte. Filter und Hinweise auf nicht auswertbare Zellen beim Export beachten. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Rollen und Verbindungszustände im WebRTC-Dialog erklären

Importiere eine CSV-Datei in ein eigenes Blatt oder bearbeite einzelne Zellen. Die Gesamtzeile berechnet die gewählte Aggregation über alle gefilterten Werte. Filter und Hinweise auf nicht auswertbare Zellen beim Export beachten. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Zellformate und Formelfunktionen beschriften

Die aktiven Zellformate sind als gedrückte Schaltflächen erkennbar. Die Tastaturprüfung kontrolliert das Ein- und Ausschalten.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Bestätigte Arbeitsmappen aus Links lokal speichern

Der Link enthält die Arbeitsmappe. Nach einer Bestätigung wird sie geprüft und gespeichert. Ein Abbruch erhält die vorhandene Arbeitsmappe.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Zellentwürfe an Blatt, Adresse und Bearbeitungsstand binden

Der Zelleditor schützt laufende Eingaben beim Abgleich. Nach Löschung des Blatts bleiben sie in lokalen Konfliktkopien. Konkurrierende Zellwerte lassen sich einzeln übernehmen. Die Diagramme verwenden die aktuelle Textfarbe. Die Formelhilfen erklären SUM, AVG und IF.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Zielzelle bei einem Doppelklick erhalten

Einzelklick markiert eine Zelle, Doppelklick oder F2 öffnet die Eingabe. Über die Formelleiste lässt sich eine angetippte Zelle auch direkt bearbeiten. Enter übernimmt, Escape bricht ab.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Beschriftungen der Diagramme auf schmalen Geräten lesbar halten

Kategorien und Legenden behalten auf kleinen Bildschirmen ihre Größe. Der Diagrammbereich lässt sich per Tastatur oder Wischgeste horizontal verschieben.

Mit Node.js und Playwright, installierten Browsern Chromium und WebKit, node tests/verify.cjs im Projektordner ausführen. Die Prüfung verwendet eine temporäre Kopie mit lokalem Testzugriff, getrennte Browserkontexte und synthetische Daten. Die WebMCP-Profile werden durch Testdoubles bereitgestellt. Der Chromium-Test koppelt zwei isolierte Browserkontexte per WebRTC ohne externe ICE-Server. Die Prüfung ersetzt keine Abnahme auf physischen Geräten.

## Kategorien am Diagrammrand vollständig lesbar machen

Die Beschriftung der Achsen berücksichtigt die Textbreite. Breite Diagramme lassen sich lokal verschieben. Tests prüfen Randwerte, längere Kategorien und die Pfeiltasten nach einem Größenwechsel.

## Lokale Zelländerungen beim Wechsel in den zweiten Tab übernehmen

Das zweite Fenster zeigt nach einer Änderung von C2 die gespeicherte Eingabe. Die Prüfung vergleicht sie im Raster und im heruntergeladenen JSON. Beide Browser öffnen die App direkt als Datei und an einem vollständig lokal abgefangenen gemeinsamen HTTPS-Ursprung.

### Breite und hohe Blätter

Die Dateiprobe in beiden Engines importiert 53 Spalten, eine erst später belegte Spalte BA, eine Leerzeile, ein älteres Backup mit BA bei nominell 52 Spalten und eine Datei mit 201 Zeilen. Sie vergleicht Zellanzeige, Formel, Datenquelle von BI und Pivot, CSV-Download, Wiederimport und erneutes Öffnen. Die letzten zulässigen Positionen CV und Zeile 3000 sperren die jeweilige Vergrößerung. CSV mit 101 Spalten bzw. 3001 Zeilen sowie ungültige JSON-Dateien beim Ersetzen und Zusammenführen lassen die Arbeitsmappe unverändert. Ein synthetisches Paste-Ereignis mit Tabulatoren prüft das Einfügen an der rechten Grenze, die vollständige Ablehnung darüber und beide Pfeiltasten der Werkzeugleiste per Eingabetaste. Es greift nicht auf die Systemzwischenablage zu.

### Zielzelle beim Verlassen des Editors

Die Browserprobe öffnet eine ältere Sicherung mit BA1 und BA2 bei ursprünglich 52 sichtbaren Spalten. Nach Doppeltipp bzw. Doppelklick auf A1 muss eine einzelne Aktion B1 samt Inhalt in der Formelleiste auswählen. Anschließend wird BA2 bearbeitet und das Raster zur ersten Spalte gescrollt. Der Editor bleibt bis zur Auswahl von A2 erhalten. Die nächste Formeleingabe darf allein A2 verändern. Nach Reload und einem weiteren mit Escape abgebrochenen Bearbeitungsversuch kontrolliert der heruntergeladene JSON-Export beide Werte. Die Probe verwendet echte Browserereignisse bei 320 und 390 Pixeln mit Touchsimulation sowie bei 1360 mit Maus. Liefert der Browser nach zwei Tipps keinen Doppelklick, öffnet F2 den Editor für die Wechselprobe. Die Formelleiste bleibt als direkte Touchalternative verfügbar.

## Wiederherstellung prüfen

Mit Node.js, Playwright und Chromium in einem frischen, isolierten Browserprofil ausführen. `CHROMIUM_PATH` kann auf eine lokale Chrome-Anwendung zeigen. Der Test lädt die echte HTML-Datei über einen abgefangenen Testursprung, betätigt die Bedienelemente, beendet den Renderer über `Page.crash` und öffnet die App in demselben Profil erneut.

```sh
node tests/session-crash.cjs
node tests/session-crash.cjs --webkit
node tests/session-crash.cjs --fallback
node tests/session-crash.cjs --conflict
node tests/session-crash.cjs --conflict --webkit
```

Geprüft wird die Wiederherstellung für den bestätigten Zellwert. In WebKit wird der Tab geschlossen. Mit der Option `--pages` wird die veröffentlichte Seite abgerufen und mit der lokalen Datei verglichen. `--fallback` simuliert vollen Zwischenspeicher und kontrolliert den Warnhinweis sowie die normale Speicherung. Anschließend wird die Web-Locks-API im Test deaktiviert. Die Prüfung kontrolliert die Wartefrist und versetzt die Zeit ausschließlich für den Wiederanlauf um 31 Sekunden. Im Konflikttest ist der schnelle Nachrichtenaustausch über BroadcastChannel testweise abgeschaltet. Tab A bricht während der Speicherung ab. Tab B speichert einen abweichenden Stand. Beim nächsten Start prüft der Test die aktive Fassung, den separaten JSON-Download der anderen Fassung, Abbruch und Bestätigung beim Verwerfen der Zwischenkopie. Ein zweiter Lauf hält die Datenbank bis zum Absturz in einem neutralen Tab besetzt. So prüft er auch das Zeitfenster vor Abschluss der normalen Speicherung.

## Quellen und Lizenztexte prüfen

Die beiden folgenden Läufe öffnen die Offline-Ansicht mit Touch beziehungsweise Tastatur, vergleichen die aufgeklappten Texte mit den Projektdateien und prüfen Escape, Fokusrückkehr und Linkziel. Das externe Ziel wird lokal abgefangen. Mit `--pages` als letztem Argument prüft der Test die öffentliche Seite und vergleicht die HTML-Datei byteweise.

```sh
node tests/licenses.cjs chromium
node tests/licenses.cjs webkit
```
