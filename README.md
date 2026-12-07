# IRO 色 — Pocket Color Scanner v0.2

Statischer Kamera-Prototyp. Mobile-first, warmer Creme-Hintergrund `#F2EEE4`, dunkelgrüne Typografie und Bedienelemente `#353E34`, Live-Vorschau und dynamische Farbfläche. Kein Backend und keine Laufzeit-Abhängigkeiten.

**Live-Test:** [IRO auf GitHub Pages](https://samueltraechslin-hash.github.io/fuzzy-happiness/) — direkt in Safari auf dem iPhone öffnen. Der manuelle iPhone-12-Test ist noch offen.

## Starten

Voraussetzung: Node.js 22 oder neuer. Im Projektordner:

```sh
node scripts/serve.js
```

Dann **http://localhost:4173** öffnen. Alternativ mit installiertem npm: `npm start`. Es ist kein `npm install` nötig. Ein anderer Port lässt sich über die Umgebungsvariable `PORT` wählen.

1. «Kamera starten» antippen und Kamerazugriff erlauben.
2. Die **kleine mittlere Fläche** auf den gewünschten Farbton richten. Die äusseren Eckmarkierungen dienen nur zur Orientierung.
3. HEX, RGB und Farbfläche aktualisieren sich ungefähr achtmal pro Sekunde.
4. «Farbe scannen» fixiert den zuletzt angezeigten Messwert. Das Kamerabild bleibt live; «FIXIERT» bezeichnet die Farbmessung.
5. «Erneut messen» gibt die Messung wieder frei.

Neben der Kamerafarbe erscheint die nächstgelegene Wada-Farbe. Darunter stehen **alle originalen Kombinationen zu diesem Farbton** in einem zweispaltigen Raster. Eine Kachel antippen, um das vergrösserte Farbquadrat, die Originalfarbnamen und HEX-Kopierbuttons zu öffnen. Scan fixiert auch die Farbzuordnung; die erneute Messung gibt sie wieder frei.

Beim Wechsel in den Hintergrund oder Verlassen der Seite wird die Kamera gestoppt. Der letzte Farbwert bleibt während der geöffneten Sitzung sichtbar. «Kamera fortsetzen» startet eine neue Messung. Beim Neuladen gehen Messwerte verloren.

## Architektur

| Datei | Aufgabe |
| --- | --- |
| `public/index.html`, `public/styles.css` | Semantische Oberfläche, responsive Vorschau, sichere Bildschirmränder und grosse Touch-Bedienung |
| `public/src/app.js` | UI-Zustände: bereit, startet, live, fixiert, pausiert, Fehler; Darstellung von Farbwerten und Messfläche |
| `public/src/sources/camera.js` | Farbquelle: Rückkamera bevorzugen, Video starten, Bildausschnitt lokal lesen, Start/Stop und Ressourcenfreigabe |
| `public/src/color.js` | Reine Funktionen: 40 × 40-Messbereich, Vorschau-Abbildung, RGB-Mittelwert, HEX, lesbare Textfarbe |
| `public/src/color-matching.js`, `public/src/wada.js` | CIELAB D65 / CIEDE2000, vollständige Kombinationen in originaler Farbreihenfolge |
| `public/src/palettes.js` | Vergleich, zweispaltiges Palettenraster, modale Detailansicht und HEX-Kopieren |
| `public/data/` | 159 Wada-Farben / 348 Kombinationen, Quellenangabe und vollständige MIT-Lizenz |
| `public/src/camera-errors.js` | Verständliche deutsche Fehlerhinweise |
| `public/manifest.webmanifest`, `public/icons/` | Installationsdaten, 192/512-Pixel-PWA-Icons, 180-Pixel-Apple-Touch-Icon |
| `public/sw.js` | Offline-App-Grundgerüst; ausschliesslich explizit aufgeführte statische App-Dateien |
| `scripts/serve.js` | Lokaler Entwicklungsserver, liefert nur `public/` aus |
| `netlify.toml`, `public/_headers` | Vorbereitete statische HTTPS-Veröffentlichung und Sicherheitsheader |

Die Farbquelle stellt `start(): Promise<boolean>`, `pause()`, `resume()`, `stop()`, den Aktivitätsstatus `active` sowie die Callbacks `onSample({ rgb, ... })` und `onError(error)` bereit. Ein späteres ESP32-Modul kann RGB-Werte über denselben Callback liefern. Dafür wird die Quelle im Controller ersetzt; Kamera-Vorschau und kamerabezogene Hinweise müssten dann an die Sensoroberfläche angepasst werden. Farbverarbeitung und Farbdarstellung benötigen keine Videobilder.

Die Kamera fragt `audio: false` und `facingMode: { ideal: 'environment' }` an. Das ist eine Rückkamera-Präferenz, keine Garantie für ein bestimmtes Objektiv. Bei einem Constraint-Fehler werden die Auflösungswünsche weggelassen; eine abgelehnte Berechtigung führt nicht zu einer zweiten Anfrage.

### Originale Wada-Kombinationen

Die vollständigen Farbdaten stammen aus dem MIT-lizenzierten Projekt `mattdesl/dictionary-of-colour-combinations` (gepinnt und hashgeprüft). Es werden keine Paletten generiert und keine Kombinationen künstlich begrenzt. 120 Zweier-, 120 Dreier- und 108 Viererkombinationen behalten die Farbreihenfolge des Datensatzes bei. Kamera- und Wada-sRGB werden konsistent nach CIELAB D65 umgerechnet und mit CIEDE2000 verglichen. Herkunft, Lizenz, Reihenfolge und die Abgrenzung gegenüber den Quell-Lab-Werten unter D50 sind in [docs/wada-data.md](docs/wada-data.md) dokumentiert.

### Messbereich

Aus `videoWidth` und `videoHeight` wird ein zentraler Bereich von exakt **40 × 40 Pixeln des Originalvideobilds** berechnet. Nur dieser Bereich wird in ein temporäres 40 × 40-Canvas gezeichnet. Der arithmetische Mittelwert aller 1'600 Pixel wird pro sRGB-Kanal gerundet und als RGB/HEX angezeigt.

Die Vorschau verwendet `object-fit: cover; object-position: center`. Das kleine Messquadrat berücksichtigt Skalierung und Beschnitt des Videos, auch im Hoch-/Querformat. Es entspricht nicht 40 CSS-Pixeln oder 40 Bildschirm-Pixeln. Die grösseren Eckmarkierungen sind eine Zielhilfe. Kein Spiegeln, kein Digitalzoom und kein Filter verändern die Messung.

## Datenschutz

Kamerabilder bleiben ausschliesslich im Videoelement und im temporären Mess-Canvas des Geräts. Es gibt weder Bildexport noch Upload, Aufzeichnung, Analytics, externe Schriften oder andere Drittanbieter-Anfragen. Beim Stoppen wird das Canvas geleert. Nur der aktuelle numerische Farbwert bleibt im Arbeitsspeicher. Der Service Worker speichert statische App-Dateien; keine Bilder aus der Kamera oder Messhistorie.

## GitHub Pages / HTTPS

Der GitHub-Actions-Workflow `.github/workflows/pages.yml` prüft Tests, Syntax und Veröffentlichungsumfang und veröffentlicht ausschliesslich das geprüfte `dist/`-Artefakt. Relative URLs unterstützen einen Projekt-Unterpfad wie `/iro-pocket-color-scanner/`. Der Offline-Cache ist pro App-Pfad getrennt. Eine CSP-Meta-Angabe schützt die App auch auf Hosts, die keine eigenen HTTP-Header unterstützen.

```sh
node --test
node scripts/check.js
node scripts/build-pages.js
```

Vor einem Push `node scripts/audit-release.js` ausführen. Der Scan prüft die explizit freigegebenen Quelldateien und das App-Verzeichnis auf typische Geheimnisse, private Workspace-Links und unerwartete Dateien; PNG-Icons enthalten keine Text-/EXIF-Metadaten. `dist/` enthält ausschliesslich App-Dateien und `.nojekyll`, keine Dokumentation oder Tests. Das ersetzt die manuelle Prüfung vor einer ersten öffentlichen Veröffentlichung nicht.

Repository und Pages sind eingerichtet: [Quellcode](https://github.com/samueltraechslin-hash/fuzzy-happiness), [HTTPS-Testadresse](https://samueltraechslin-hash.github.io/fuzzy-happiness/). Einrichtung und Prüfungen stehen in [docs/github-pages.md](docs/github-pages.md); ein manueller iPhone-Test bleibt bis zur Durchführung offen.

### Andere statische HTTPS-Hosts (optional)

Der Ordner **`public/`** ist die komplette veröffentlichbare App. Kein Build-Schritt erforderlich. Für Netlify ist `publish = "public"` in `netlify.toml` vorbereitet; alternativ nur den Inhalt von `public/` auf einem statischen HTTPS-Host bereitstellen. `_headers` wird von Hosts mit Netlify-kompatibler Header-Unterstützung ausgewertet. Bei anderen Hosts dieselben Header entsprechend konfigurieren.

Für einen manuellen Netlify-Upload den Ordner `public/` als Site-Inhalt verwenden. Bei einer Repository-Anbindung im Root dieses Projekts keine Build-Anweisung und das Veröffentlichungsverzeichnis `public` wählen.

Safari braucht für `getUserMedia` einen sicheren Kontext. `http://localhost` ist nur auf dem Entwicklungsgerät geeignet; `http://<PC-IP>:4173` auf dem iPhone erfüllt das nicht. Für das iPhone eine echte HTTPS-Adresse mit gültigem Zertifikat verwenden. Kein `file://` und keine Zertifikatswarnung umgehen. API-Referenzen: [getUserMedia](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia), [videoWidth](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/videoWidth).

Die App ist auch unter einem Unterpfad hostbar; Assets und Service Worker verwenden relative URLs. Auf die abschliessende `/` des App-Verzeichnisses achten. Beim Ändern der Offline-Dateien die Cache-Version in `sw.js` erhöhen. Offline funktioniert das Grundgerüst nach einem erfolgreichen ersten Online-Aufruf; Kamera und Berechtigungen sind weiterhin vom Browser abhängig.

## Prüfen

```sh
node --test
node scripts/check.js
```

Die Node-Tests prüfen Mittelwert und HEX, den exakten Bildausschnitt, Vorschau-Beschnitt, Kontrast, Fehler, pausierte Messungen, Kamera-Freigabe und verspätet erteilte Berechtigungen. Ein UI-Integrationstest führt den echten Controller mit simulierten Video-/DOM-Schnittstellen durch Start, Scan, Freigabe, Hintergrund, Neustart und Berechtigungsfehler. `check.js` prüft Syntax, Manifest, PNG-Grössen und verlinkte App-/Offline-Dateien. Die PNG-Icons lassen sich mit `python scripts/create-icons.py` ohne Zusatzpakete neu erzeugen.

Für einen reproduzierbaren Browser-Test zusätzlich `node scripts/serve-fixture.js` starten und **http://127.0.0.1:4174** öffnen. Der separate Testserver injiziert ausschliesslich auf diesem Test-Port eine Kamera aus `canvas.captureStream`: roter Hintergrund und exakt 40 × 40 Referenzpixel in der Mitte. Die Teststeuerung unterhalb der App wechselt zwischen Grün `#748570`, Blau `#2040D0` und dem exakten Wada-Rosa `#F8B6BA` oder simuliert verweigerte Berechtigungen. Wada-Rosa muss «Corinthian Pink» und sämtliche zwölf zugehörigen Kombinationen liefern. Damit lassen sich Mittelwert, Messquadrat, Scan/Freigabe, Matching, Paletten und Fehlerwiederholung im tatsächlichen Video-/Canvas-Pfad prüfen. Diese Teststeuerung liegt ausserhalb von `public/` und wird nicht veröffentlicht.

Simulierte Kameradaten ersetzen keinen Gerätetest. Für die manuelle Abnahme und die dokumentierten Browser-Ergebnisse siehe [docs/acceptance.md](docs/acceptance.md).

## Bekannte Einschränkungen

- Unkalibrierte Kamera: Licht, Schatten, Belichtung, Weissabgleich und Reflexionen beeinflussen die Farbe. Keine verlässliche Material- oder Druckfarbmessung.
- Safari/iOS kann Kamera und PWA im Hintergrund beenden. Fortsetzen erfordert bewusstes Antippen; es wird keine dauerhafte Kamerasitzung vorausgesetzt.
- Bei fehlender Rückkamera darf der Browser auf eine verfügbare Kamera ausweichen. Noch keine Objektiv-/Kameraauswahl, kein Blitz und keine Belichtungs-/Weissabgleich-Sperre.
- Noch kein Bluetooth und keine externe Hardware. Bei gesperrter Zwischenablage bietet die Detailansicht einen markierten HEX-Wert zum manuellen Kopieren an.
- GitHub-Pages-Deployment ist verfügbar. Der reale Safari-Test auf iPhone 12 bleibt in **SAM-89** bis zur manuellen Prüfung offen.
