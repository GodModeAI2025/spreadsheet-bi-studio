# Verfassung (Constitution) – Tabellen- & BI-Studio

## 1. Grundprinzipien
- **Zero-Dependency & Zero-Build:** Reines HTML5, CSS3 und ES2022+ Vanilla JavaScript in einer einzigen, direkt ausführbaren `index.html`.
- **Local-First & Privacy-by-Design:** Keine externen Netzwerkaufrufe, keine Drittanbieter-Schriften, keine Telemetrie. Persistenz ausschließlich lokal über `IndexedDB` + `localStorage`-Fallback.
- **Sicherheit der Formel-Engine:** Strikter Verzicht auf `eval()` oder `new Function()`. Alle Formeln werden durch einen deterministischen Tokenizer und Recursive-Descent-Parser ausgewertet.
- **Rechtliche & Lizenz-Sauberkeit:** Vollständig eigenständiger Code unter MIT-Lizenz, keine geschützten Markennamen oder Fremd-Assets.

## 2. Design-Vertrag (House Design System)
- Einheitliche Light-First-Farbpalette (`--bg: #f8f8fb`, `--surface: #ffffff`, `--ink: #221e32`, `--brand: #613bd6`, `--teal: #12624e`, `--error: #ab2450`).
- Tabellarische Ziffern (`font-variant-numeric: tabular-nums`), native `<dialog>`-Modals, Inline-SVG-Favicon, barrierefreie Tastaturnavigation und `@media print`-Unterstützung.

## 3. Kollaborations-Vertrag
- Vollständige Umsetzung des 4-Schichten-Modells (`BroadcastChannel`, natives WebRTC DataChannel P2P mit STUN/TURN-Konfiguration, URL-Hash-Gzip-Snapshot, zerstörungsfreier JSON-Merge).
