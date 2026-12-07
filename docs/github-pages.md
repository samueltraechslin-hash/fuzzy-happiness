# IRO auf GitHub Pages

**Veröffentlicht:** [IRO-PWA öffnen](https://samueltraechslin-hash.github.io/fuzzy-happiness/). [Repository](https://github.com/samueltraechslin-hash/fuzzy-happiness) · [Erster erfolgreicher Deployment-Lauf](https://github.com/samueltraechslin-hash/fuzzy-happiness/actions/runs/47816503365).

Am 7. Dezember 2026 geprüft: 14 Tests und Release-Audit erfolgreich, alle zwölf veröffentlichten App-Dateien bytegleich zum geprüften Stand, korrekte Dateitypen, relative Manifest-/Icon-Pfade sowie HTTP-zu-HTTPS-Weiterleitung (301). Die Live-Seite wurde im Desktop-Browser mit mobiler Viewport-Breite geöffnet. Der manuelle iPhone-12-Test ist weiterhin offen.

## Veröffentlichungsumfang

Die Site besteht nur aus den in `scripts/release-files.js` aufgezählten App-Dateien plus `.nojekyll`. In v0.2 sind es 18 Dateien einschliesslich der Wada-Daten, Quellenangabe und MIT-Lizenz. Tests, Browser-Teststeuerung, Repository-Dokumentation und Netlify-spezifische `_headers` sind nicht im Pages-Artefakt enthalten. Der Quellcode kann separat im GitHub-Repository sichtbar sein. Vor der Veröffentlichung müssen deshalb sowohl Repository-Inhalt als auch Site-Artefakt geprüft sein.

```sh
node --test
node scripts/check.js
node scripts/audit-release.js
node scripts/build-pages.js
```

Der Scan gibt bei Treffern nur Dateinamen und Kategorien aus. Er findet typische Zugangsdaten, private Workspace-Links und lokale Benutzerpfade und lehnt unerwartete öffentliche Dateien, nicht geprüfte getrackte Dateien und zusätzliche PNG-Metadaten ab. Er ergänzt die manuelle Prüfung; ungewöhnliche Geheimnisse lassen sich nicht vollständig automatisch erkennen.

## Repository und Pages aktivieren

1. Ein vorhandenes IRO-Repository verwenden oder ein leeres Repository `iro-pocket-color-scanner` anlegen. Keine bestehenden Dateien oder Historie überschreiben. GitHub Free unterstützt Pages für öffentliche Repositories; private Quellcode-Repositories benötigen einen geeigneten Plan. Die Pages-Site ist grundsätzlich öffentlich, sofern keine gesonderte Zugangskontrolle eingerichtet ist.
2. Nur geprüfte Quelldateien pushen. `dist/`, `.env*`, lokale Prüfnotizen und Schlüsseldateien bleiben ungetrackt. Die explizite Liste steht in `scripts/release-files.js`.
3. **Settings → Pages → Build and deployment → Source: GitHub Actions** auswählen.
4. **Enforce HTTPS** aktivieren beziehungsweise prüfen. Bei einer normalen `github.io`-Domain stellt GitHub HTTPS automatisch bereit. Es ist keine eigene Domain nötig.
5. Den Workflow **IRO checks and GitHub Pages** auf `main` ausführen. Pushes auf `main` testen und veröffentlichen; Pull Requests testen nur. Das Environment `github-pages` enthält die tatsächliche Site-URL.
6. Erst nach erfolgreichem Deploy die ausgegebene HTTPS-URL öffnen und überprüfen. Der übliche Aufbau ist `https://<account>.github.io/<repository>/`; eine vermutete URL ist kein Deployment-Nachweis.

Der Workflow benötigt nur `contents: read` für die Prüfungen sowie `pages: write` und `id-token: write` für die Veröffentlichung. Es werden keine eigenen Tokens in Dateien gespeichert. Die anfängliche Pages-Aktivierung benötigt Repository-Verwaltungsrechte und wird nicht durch das Einchecken der Workflow-Datei ersetzt.

## Prüfungen an der veröffentlichten URL

Der Workflow prüft nach jedem Deployment mit `scripts/verify-deployment.js` die tatsächliche Verzeichnis-URL, `index.html` und alle explizit aufgelisteten App-Dateien bytegenau, einschliesslich Wada-Daten und Lizenz. Eine mit HTTP 200 ausgelieferte README gilt damit ausdrücklich als Fehler. Dieselbe Prüfung lässt sich manuell ausführen:

```sh
node scripts/verify-deployment.js https://samueltraechslin-hash.github.io/fuzzy-happiness/
```

Falls die README erscheint, den zuletzt veröffentlichenden Lauf prüfen: Ein separater `pages-build-deployment`-Lauf mit Jekyll kann die Repository-Wurzel statt des `dist/`-Artefakts veröffentlichen. Als Pages-Quelle **GitHub Actions** beibehalten und ausschliesslich den Workflow **IRO checks and GitHub Pages** ausführen. `main / (root)` als Branch-Quelle zeigt in diesem Repository auf die Dokumentation; die App-Quelle liegt unter `public/`, das veröffentlichte App-Root wird unter `dist/` erstellt. Die App-Dateien müssen nicht in die Repository-Wurzel verschoben werden.

- Hauptseite liefert HTTPS mit gültigem Zertifikat; HTTP wird auf HTTPS umgeleitet.
- Manifest, alle JavaScript-Module, CSS und Icons liefern erfolgreiche Antworten unter demselben Projekt-Unterpfad.
- `start_url`, `scope` und `id` im Manifest bleiben im App-Verzeichnis; Icongrössen 192 × 192, 512 × 512 und Apple-Touch-Icon 180 × 180.
- Keine Mixed-Content-Anfragen, Drittanbieter-Skripte, Kamera-Uploads oder Browser-Konsolenfehler.
- Service Worker liegt im App-Verzeichnis und arbeitet ausschliesslich innerhalb dieses Scopes. Andere Pages-Projekte auf demselben Account behalten ihre Caches.
- Kamera wird nur nach Antippen angefragt; Audio bleibt ausgeschaltet. Verweigerte Berechtigung und fehlende Kamera zeigen verständliche Hinweise.
- Nach einem ersten Online-Aufruf funktioniert das App-Grundgerüst offline.

GitHub Pages wertet Netlify-`_headers` nicht aus. Die CSP und Referrer-Regel sind deshalb zusätzlich direkt im HTML gesetzt. `Permissions-Policy` und andere vom Entwicklungsserver gesendete Header lassen sich auf GitHub Pages nicht frei konfigurieren. Die Kamera bleibt eine lokale `getUserMedia`-Anfrage ohne Mikrofon; die Zugriffserlaubnis kontrolliert Safari.

## Manueller iPhone-12-Test

Bleibt offen. Die bestätigte HTTPS-URL direkt in Safari öffnen. «Kamera starten» antippen, Rückkamera und Messquadrat prüfen, verschiedene Materialien und Lichtbedingungen messen, «Farbe scannen» und «Erneut messen» testen. Anschliessend App-Wechsel, verweigerte Berechtigung und «Zum Home-Bildschirm» mit IRO-Icon prüfen. Datum, iOS-Version und Beobachtungen im Abnahmeprotokoll dokumentieren. Ein Desktop- oder synthetischer Kameratest ist kein iPhone-Nachweis.

## Quellen

- [GitHub Pages: eigene Workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [GitHub Pages: HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https)
