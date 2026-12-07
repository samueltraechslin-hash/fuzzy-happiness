# Abnahme SAM-86 / SAM-87

Stand: 7. Dezember 2026. **Realer iPhone-12-Test: offen (SAM-89).** Keine Geräteabnahme als abgeschlossen markieren, bevor sie tatsächlich durchgeführt wurde.

## Automatisiert geprüft

- [x] RGB-Mittelwert über 1'600 Pixel; Referenzfarbe RGB 116/133/112 → `#748570`.
- [x] Zentrale 40 × 40 Originalvideopixel; Hoch-/Querformat und ungerade Videoabmessungen.
- [x] Messquadrat berücksichtigt `object-fit: cover`, Skalierung und Beschnitt.
- [x] Farbanzeige mit Textkontrast mindestens 4,5:1 für das geprüfte sRGB-Farbraster.
- [x] Scan fixiert die Messung; Freigabe zeigt neue Werte.
- [x] Rückkamera wird bevorzugt, Audio ist ausgeschaltet.
- [x] Berechtigungsfehler und HTTP erhalten verständliche Hinweise.
- [x] Kamera wird beim Stoppen, bei Fehlern und verspäteter Berechtigungsantwort freigegeben.
- [x] Controller: Hintergrund/Verlassen pausiert; Fortsetzen und Wiederholung nach Fehler funktionieren.
- [x] JavaScript-Syntax, Manifest, Icon-Abmessungen und lokale Asset-Verweise.
- [x] Pages-Projekt-Unterpfad für HTML, Module, Manifest und Icons sowie getrennte Offline-Caches für andere Projekte auf derselben Domain.

Die automatisierten Kamera-/UI-Tests verwenden Test-Doubles, keine reale Kamera. Offene manuelle Tests bleiben davon unberührt.

## Im Desktop-Browser geprüft

Die lokale App wurde im integrierten Chromium-Browser geprüft; das ist kein Safari-/iPhone-Nachweis.

- [x] Sichtprüfung bei 390 und 320 Pixel Viewport-Breite: Creme/Dunkelgrün, Platzhalter, Farbanzeige und grosse Bedienfläche.
- [x] Fehlende reale Kamera: «Keine Kamera gefunden» und «Erneut versuchen».
- [x] Synthetischer 1280 × 720-Videostream: ausschliesslich zentrale 40 × 40 Pixel grün, Umgebung rot → exakt `#748570` / RGB 116, 133, 112.
- [x] Scan fixiert Grün auch nach Wechsel des Videos auf Blau. «Erneut messen» zeigt `#2040D0` / RGB 32, 64, 208.
- [x] Kleine Messfläche liegt sichtbar auf dem zentralen Testquadrat; grosse Eckmarkierungen sind die Zielhilfe.
- [x] Simulierter Unterbruch erhält den letzten Farbton; simulierte Berechtigungsablehnung liefert den Safari-Hinweis und erlaubt erfolgreiche Wiederholung.
- [x] Querformat 844 × 390: keine horizontale Überbreite, Buttonhöhe 58 Pixel; zusätzliche Sichtprüfung mit 1024 Pixel Viewport-Breite.
- [x] Keine Konsolenwarnungen/-fehler in den geprüften App- und synthetischen Kameraabläufen.
- [x] Produktive App nach erstem Online-Aufruf bei gestopptem lokalem Server neu geladen: Oberfläche und Module werden offline aus dem Service-Worker-Cache geladen, keine Konsolenfehler.

## GitHub-Pages-Deployment geprüft

- [x] [Erster Pages-Workflow](https://github.com/samueltraechslin-hash/fuzzy-happiness/actions/runs/47816503365) erfolgreich; alle 14 Tests, Asset-Prüfung, Veröffentlichungscheck und Deployment bestanden.
- [x] [Öffentliche Testadresse](https://samueltraechslin-hash.github.io/fuzzy-happiness/) erreichbar; HTTP leitet mit 301 auf HTTPS um.
- [x] Alle zwölf App-Dateien liefern HTTP 200 und entsprechen bytegenau dem geprüften lokalen Stand. Manifest und Icons verwenden den richtigen Projekt-Unterpfad und die korrekten Dateitypen.
- [x] Live-Seite bei 390 Pixel Viewport-Breite geprüft; keine Browser-Konsolenfehler. Ohne reale Kamera erscheint der vorgesehene Wiederholungshinweis.
- [x] Keine Zugangsdaten oder privaten Bilder in veröffentlichten Dateien gefunden. GitHub verwendet nach freigegebener Datenschutzänderung eine No-Reply-Adresse für die Web-Commits.

Diese Deployment-Prüfung ist kein manueller iPhone-/Safari-Nachweis.

## Reparatur: README statt App

Am 7. Dezember 2026 wurde der Fehler reproduziert: Die Verzeichnis-URL und `index.html` lieferten eine Jekyll-README mit HTTP 200; Manifest und `src/app.js` lieferten HTTP 404. Ein späterer automatischer `pages-build-deployment`-Lauf hatte die Repository-Wurzel veröffentlicht und das IRO-`dist/`-Deployment überschrieben.

- [x] Repository-Struktur und Workflow geprüft: App-Quelle `public/`, Veröffentlichung ausschliesslich aus `dist/`; Pages-Quelle steht auf GitHub Actions, HTTPS ist erzwungen.
- [x] [IRO-Workflow erneut ausgeführt](https://github.com/samueltraechslin-hash/fuzzy-happiness/actions/runs/47838546119); direkte HTTPS-Prüfung bestätigt wieder die richtige App-`index.html` am Verzeichnis-Root und alle zwölf Assets bytegenau.
- [x] Automatische Prüfung nach dem Deployment ergänzt. Sie vergleicht die tatsächlich ausgelieferte Startseite, `index.html` und Assets mit der App und schlägt bei README/Jekyll-HTML oder fehlenden/veralteten Dateien fehl.
- [x] 17 lokale Tests bestanden, darunter drei Regressionstests für README mit HTTP 200, fehlende/falsche Assets und die korrekte App-Veröffentlichung.

Der manuelle iPhone-12-Test bleibt offen.

## Manueller iPhone-Test (SAM-89)

Testadresse, Testdatum, iOS-Version, Safari-Version und Beobachtungen bei Durchführung eintragen.

| Test | Erwartung | Status |
| --- | --- | --- |
| HTTPS-Adresse in Safari auf iPhone 12 öffnen | Cremefarbene mobile Oberfläche, IRO 色 / v0.1, lesbare Texte, kein horizontales Scrollen | Offen |
| «Kamera starten», Zugriff erlauben | Rückkamera, grosses unverzerrtes Livebild direkt in der Seite; kein Vollbildplayer und keine Mikrofonanfrage | Offen |
| Farbe unter der Mitte wechseln | RGB/HEX und Farbfläche folgen live; kein Beispielwert vor dem ersten Frame | Offen |
| Kleine einfarbige Fläche unter dem Messquadrat, andere Farbe daneben | Nur die kleinen zentralen 40 × 40 Videopixel beeinflussen den Mittelwert | Offen |
| Hoch-/Querformat drehen | Messfläche bleibt auf dem erfassten zentralen Ausschnitt; Bedienung bleibt erreichbar | Offen |
| «Farbe scannen», danach Kamera bewegen | Badge FIXIERT, unveränderte Farbanzeige, Vorschau weiterhin live | Offen |
| «Erneut messen» | LIVE, Werte aktualisieren sich wieder | Offen |
| Zugriff ablehnen | Deutscher Hinweis auf Safari-Website-Einstellungen und erneuter Versuch möglich | Offen |
| Kamera nicht verfügbar / Stream unterbrochen | Verständlicher Hinweis und Wiederholung möglich | Offen |
| App wechseln / Bildschirm sperren / zurück | Kamera gestoppt, letzter Farbwert bleibt; bewusster Neustart möglich | Offen |
| Während Berechtigungsdialog App verlassen, danach erlauben | Kein unbeabsichtigtes Weiterlaufen der Kamera | Offen |
| Safari: Teilen → Zum Home-Bildschirm | IRO-Icon und Name, Start im Standalone-Modus; Safe-Area und Button passen | Offen |
| Nach erstem Online-Aufruf offline neu öffnen | Grundgerüst aus Cache; Kamera je nach Safari-Berechtigung verfügbar, keine gespeicherten Kamerabilder | Offen |
| Netzwerkprüfung während Messung | Keine Kamera-Uploads, keine externen Requests; nur statische App-Dateien beim Laden | Offen |

## Wada-Paletten v0.2 – SAM-88 / SAM-90

- [x] Vollständige verbindliche UI-Spezifikation in beiden Tickets hinterlegt; Begrenzung auf illustrative Paletten ersetzt.
- [x] 159 Originalfarben und 348 vorhandene Kombinationen aus dem gepinnten MIT-Datensatz unverändert übernommen; Hash, vollständige Mitgliedschaften und Farbreihenfolge getestet. Quelle und Lizenz dokumentiert und in der App verlinkt.
- [x] CIELAB-D65-Konvertierung und CIEDE2000 anhand veröffentlichter Referenzwerte geprüft. Alle exakten Datenbank-RGB-Werte liefern Distanz null.
- [x] Kamerafarbe und nächstgelegene Wada-Farbe stehen nebeneinander oberhalb des Rasters. Scan fixiert beide; erneute Messung aktualisiert beide.
- [x] Synthetischer Browser-Videostream mit `#F8B6BA` erkennt «Corinthian Pink» und zeigt sämtliche zwölf zugehörigen Kombinationen: 27, 43, 87, 97, 128, 169, 174, 206, 246, 254, 264, 342.
- [x] Zweispaltiges Raster bei 390 Pixel Viewport-Breite: Kacheln 157,5 × 157,5 px, Rasterabstand 12 px und Radius 8 px. Zwei Farben als 78,75 px breite Hälften; drei als 52,5 px breite Flächen; vier als 78,75 × 78,75 px grosse Quadranten. Innere Abstände 0 px.
- [x] Drei- und Vierfarb-Detailansichten, Originalnamen, HEX-Kopieraktion und Fokus-Rückkehr geprüft. Clipboard-Aufruf und manueller Auswahl-Fallback werden zusätzlich im Integrationstest geprüft; Kopieren auf dem realen iPhone bleibt Teil der Geräteabnahme.
- [x] Detailansicht bei 320 Pixel Viewport-Breite ohne horizontales Überlaufen; 44 px grosse Kopier- und Schliessen-Bedienelemente.
- [x] Keine Konsolenwarnungen oder -fehler im geprüften Browserablauf. Alle 23 automatisierten Tests bestanden, einschliesslich bestehender Kamera-/Scan-Regressionen und Datenintegrität.

Der reale iPhone-12-/Safari-Test bleibt in SAM-89 offen. Diese Desktop- und Videotestbild-Prüfungen ersetzen ihn nicht.

## Durchführung

- HTTPS-Testadresse: https://samueltraechslin-hash.github.io/fuzzy-happiness/
- iPhone 12 / iOS / Safari: noch nicht getestet.
- Desktop-Browser-Sichtprüfung und Video-Testbild: erfolgreich wie oben beschrieben.
