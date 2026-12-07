# Wada-Daten und Farbabgleich

## Herkunft und Lizenz

Die App verwendet die vollständige, unveränderte `colors.json` aus [mattdesl/dictionary-of-colour-combinations](https://github.com/mattdesl/dictionary-of-colour-combinations), Stand `c142bd0bc8049ea48db4da5eb397981f047e8ef4` vom 27. Mai 2020. Der Datensatz nennt **159 Farben und 348 Kombinationen** und ist unter MIT veröffentlicht. Die ursprüngliche digitale Zusammenstellung stammt von Dain M. Blodorn Kim; Matt DesLauriers hat sie korrigiert und mit ICC-basierten RGB-/Lab-Werten aufbereitet. Die historischen Kombinationen stammen von Sanzo Wada.

Die vollständige MIT-Lizenz mit Copyright-Vermerk ist unter `public/data/wada-LICENSE.txt` beigefügt und in der App verlinkt. Die Datendatei besitzt den Git-Blob-Hash `256dbc53d5e36f9d1c645950fc5c3e3b4ac94299`. `node scripts/import-wada.js` importiert die Daten und Lizenz aus dem gepinnten Quellstand und prüft beide Hashes. Es werden keine Buchscans, Buchtexte oder Verlagslayouts übernommen. Die App ist keine offizielle Veröffentlichung des Künstlers oder Verlags.

## Unveränderte Kombinationen und Reihenfolge

Die JSON-Datei enthält pro Farbe ihre Kombination-IDs. Die App durchläuft die Farben in der originalen Array-Reihenfolge und ordnet sie diesen vorhandenen IDs zu, wie es auch die Quelldokumentation beschreibt. Die Kombinationen werden nur nach ihrer bestehenden Nummer sortiert; die enthaltenen Farben werden weder nach Farbton sortiert noch wird die erkannte Farbe vorgezogen.

So entstehen ausschliesslich die vorhandenen **120 Zweier-, 120 Dreier- und 108 Viererkombinationen**. Zu einer erkannten Wada-Farbe werden sämtliche zugehörigen Kombinationen angezeigt, ohne Limit oder generierte Ergänzungen. Bei vier Farben folgt die Anordnung zeilenweise der Datenreihenfolge: links oben, rechts oben, links unten, rechts unten.

## Farbabgleich

Kamera-RGB und die originalen Wada-sRGB-Werte werden beide nach XYZ und CIELAB mit D65-Weisspunkt und 2°-Beobachter umgerechnet. Die nächstgelegene der 159 Farben wird mit **CIEDE2000 (ΔE00, kL = kC = kH = 1)** bestimmt. Gleichstände behalten die Reihenfolge des Datensatzes bei.

Die ebenfalls mitgelieferten Quell-Lab-Werte verwenden D50 und einen Druckfarbprofil-Kontext. Sie bleiben unverändert im Datensatz erhalten, werden jedoch nicht mit Kamera-Lab unter D65 vermischt. Der Abgleich bezieht sich damit konsistent auf Bildschirmfarben. Ein unkalibriertes Kamerabild, automatische Belichtung, Weissabgleich und Licht können keine exakte Material- oder Druckfarbmessung liefern.

Die RGB-Messung bleibt lokal. Datensatz und Lizenz werden mit der statischen App und im Offline-Cache ausgeliefert; während der Messung wird keine externe API aufgerufen. Bei nicht verfügbaren Farbdaten bleibt die Kamera bedienbar und die Oberfläche bietet einen erneuten Datenladeversuch an.

## UI

Zweispaltiges vertikales Raster mit 12 px Abstand. Jede Kachel ist quadratisch und hat 8 px Eckenradius. Zwei bzw. drei Farben stehen als gleich breite vertikale Flächen; vier Farben als gleich grosse 2 × 2-Flächen. Innerhalb der Farbquadrate gibt es keine Abstände oder Trennlinien. Die Detailansicht behält diese Anordnung bei und zeigt Originalnamen sowie HEX-Kopierbuttons. Die gemessene Kamerafarbe und der nächstgelegene Wada-Farbton stehen nebeneinander oberhalb der Paletten.

## Referenzen

- [Datensatz, Reihenfolge und Umrechnungsangaben](https://github.com/mattdesl/dictionary-of-colour-combinations/blob/c142bd0bc8049ea48db4da5eb397981f047e8ef4/README.md)
- [MIT-Lizenz der übernommenen Daten](https://github.com/mattdesl/dictionary-of-colour-combinations/blob/c142bd0bc8049ea48db4da5eb397981f047e8ef4/LICENSE.md)
- [CIEDE2000: Sharma, Wu und Dalal, Referenzdaten](https://hajim.rochester.edu/ece/sites/gsharma/ciede2000/ciede2000noteCRNA.pdf)
