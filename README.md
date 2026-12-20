# TabellenBI Studio

Formeln unterstützen etwa SUM(Daten!A1:A3) und Blattnamen in einfachen Anführungszeichen. BI und Pivot teilen sich einen Textfilter. Beim Abgleich gilt für bearbeitete Zellen die jüngere Version, bei Gleichstand die Kennung der Gegenstelle.

## Bedienung

Importiere eine CSV-Datei in ein eigenes Blatt oder bearbeite einzelne Zellen. Die Gesamtzeile berechnet die gewählte Aggregation über alle gefilterten Werte. Filter und Hinweise auf nicht auswertbare Zellen beim Export beachten. Nur „Nachrichtenkanal offen“ bestätigt eine aufgebaute Direktverbindung. Für ein neues Angebot zuerst die alte Verbindung beenden. Im lokalen Chromium-Test werden die Daten manuell ohne externen STUN-Server ausgetauscht. Die Bedienung mit Tastatur und kleinen Bildschirmen wird durch angepasste Beschriftungen und Rückmeldungen unterstützt.

Die aktiven Zellformate sind als gedrückte Schaltflächen erkennbar. Die Tastaturprüfung kontrolliert das Ein- und Ausschalten.

Der Link enthält die Arbeitsmappe. Nach einer Bestätigung wird sie geprüft und gespeichert. Ein Abbruch erhält die vorhandene Arbeitsmappe.

Der Zelleditor schützt laufende Eingaben beim Abgleich. Nach Löschung des Blatts bleiben sie in lokalen Konfliktkopien. Konkurrierende Zellwerte lassen sich einzeln übernehmen. Die Diagramme verwenden die aktuelle Textfarbe. Die Formelhilfen erklären SUM, AVG und IF.

Einzelklick markiert eine Zelle, Doppelklick oder F2 öffnet die Eingabe. Über die Formelleiste lässt sich eine angetippte Zelle auch direkt bearbeiten. Enter übernimmt, Escape bricht ab.

Kategorien und Legenden behalten auf kleinen Bildschirmen ihre Größe. Der Diagrammbereich lässt sich per Tastatur oder Wischgeste horizontal verschieben.

## Browser testen

Wähle oben **Browser testen**. Der Test prüft die lokale Speicherung, die Grafikfunktionen für Diagramme und Beschriftungen sowie die Komprimierung für das Teilen einer Arbeitsmappe.

Der WebRTC-Test verbindet zwei Endpunkte im selben Browser. Prüfe die Verbindung mit anderen Geräten und Netzwerken vor der gemeinsamen Sitzung separat.

**Bestanden** bedeutet, dass ein kurzer Funktionstest gelungen ist. Bei Einschränkungen findest du neben dem Ergebnis einen Hinweis. Nach einer Änderung der Einstellungen kannst du **Erneut testen** wählen. Die Speicherprobe nutzt eine eigene temporäre Datenbank.

Mit Node.js und Playwright lässt sich der Dialog in Chromium und WebKit über `node tests/browser-check.cjs` prüfen.

## Lokal öffnen

Die Datei `index.html` herunterladen und direkt in einem aktuellen Browser öffnen. Für den Start wird kein Server benötigt. Die Browserdaten hängen vom Profil und vom Speicherort ab. Dateistart und Website können getrennte Bestände haben. Vor einem Browserwechsel wichtige Daten separat sichern.

## Zusammenarbeit

Lokale Tabs und WebRTC sind getrennte Übertragungswege. Für WebRTC werden Verbindungsdaten manuell mit der Gegenstelle ausgetauscht. Je nach Netz sind ICE-Dienste erforderlich. Inhalte von Freigabelinks und Verbindungsdaten nur an die vorgesehenen Personen weitergeben. Das gemeinsame Website-Hosting bietet keine Isolation nach Unterverzeichnis.

## WebMCP nutzen

Wähle oben **WebMCP**. Dort siehst du, ob dein Browser die Werkzeuge dieser App registriert hat. WebMCP ist eine experimentelle Schnittstelle für KI-Assistenten. Die App funktioniert auch ohne sie.

1. Öffne diese Seite in einem Browser mit WebMCP und nutze einen kompatiblen Assistenten für den aktuellen Tab.
2. Wähle **Beispiel kopieren**, schließe die Hilfe und füge den Text beim Assistenten ein. Je nach Anbieter können Anfragen und Ergebnisse verarbeitet werden.
3. Falls **Hier testen** angezeigt wird, kannst du die Leseabfrage direkt im Browser ohne KI-Assistenten ausführen. Die Schaltfläche ruft nur das registrierte Werkzeug dieser Seite auf.

- **Arbeitsmappe überblicken** (`get_sheet_overview`) – „Wie viele Blätter und wie viele gespeicherte Zellen hat meine Arbeitsmappe?“ Das Werkzeug zählt die gespeicherten Zellen aller Blätter. Es gibt keine Zellwerte oder Formeln zurück.

[WebMCP in Chrome testen](https://developer.chrome.com/docs/ai/webmcp?hl=de#local_webmcp) · [WebMCP-Spezifikation](https://webmachinelearning.github.io/webmcp/)

Mit Node.js und Playwright prüft `node tests/webmcp-help.cjs` die Hilfe in Chromium und WebKit. Der Test simuliert die WebMCP-Schnittstellen und die Zwischenablage.

## Prüfung und Lizenz

Siehe [lokale Tests](docs/TESTS.md) und [Lizenz](LICENSE).

### Blattgröße und Einfügen

Ein Arbeitsblatt nimmt bis zu 3000 Zeilen und 100 Spalten (A bis CV) auf. Für einzelne Formelbereiche gilt weiterhin die Grenze von 100.000 Zellen. Zum Einfügen eines Zellblocks die erste Zielzelle im Raster auswählen und tabulatorgetrennte Daten einfügen. Passt der Block nicht vollständig, bleibt das Blatt unverändert. Beim Öffnen alter Sicherungen wächst das Raster innerhalb der Grenzen bis zur letzten gespeicherten Adresse. Überschreitet ein lokaler Altbestand die Grenzen, lässt er sich vollständig als JSON sichern, bevor er außerhalb dieser App aufgeteilt wird.

## Nach einem Tab-Absturz

Öffne dieselbe Seite im selben Browserprofil. Bei einer lokalen HTML-Datei verwende den bisherigen Speicherort. Wenn beim Absturz ein Speichervorgang ausstand, prüft die App die letzte Zwischenkopie. Passt sie zum gespeicherten Ausgangsstand, übernimmt die App die Änderung automatisch.

Sind inzwischen andere Änderungen gespeichert, bleibt der aktuelle Stand erhalten. Klicke **Zwischenstand als JSON sichern** und vergleiche die Datei mit dem aktuellen Inhalt, bevor du etwas verwirfst. **Hinweis schließen** blendet die Meldung vorübergehend aus. **Zwischenstand verwerfen** löscht die betreffende Kopie erst nach Bestätigung.

Diese Hilfe gilt für Änderungen, die in den Speichervorgang gelangt sind. Offene Dialogentwürfe können verloren gehen. Die Zwischenkopie liegt vorübergehend im lokalen Browserspeicher. Ist dieser voll oder gesperrt, beachte die Warnung. Ohne Web Locks kann nach einem Absturz eine Wartezeit von 30 Sekunden mit erneutem Öffnen nötig sein. Sichere wichtige Daten zusätzlich als Datei. Das Löschen der Browserdaten kann auch die Zwischenkopie entfernen.

## Quellen und Lizenzen

Über **Quellen & Lizenzen** findest du die Lizenztexte auch in der heruntergeladenen HTML-Datei. Das [Quellenverzeichnis](docs/QUELLEN.md) trennt eingebettete Bestandteile, Referenzen, Dienste und Prüfwerkzeuge. Die [Testanleitung](docs/TESTS.md) erklärt die Prüfungen zur Wiederherstellung und zur Offline-Ansicht.
