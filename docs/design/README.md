# Design: Flussbett

Dunkel, gedämpft, erdig. Kiesel steht in kleinen Pixel-Szenen. Vorlage: `startseite-flussbett.html`.

| Rolle | Fläche | Boden | Akzent |
|---|---|---|---|
| Nervös (Moos) | #203029 | #35493f | #5b7a68 |
| Wütend (Ton) | #38241e | #573930 | #8a5a49 |
| Niedergeschlagen (Schiefer) | #1f2d39 | #33475a | #5d7d99 |
| Schlaflos (Heide) | #2b2638 | #423b55 | #cfc6a8 |
| Extreme Panik (Beere) | #7d3346 | #99485c | – |

Hintergrund #141816, Text #ece8df, Nebentext #a8aca4, Journal-Knopf #202623.
Schriftzug: Jersey 10, 40 px, #ece8df, darauf sitzt Kiesel (`kiesel/sitzt.png`, 56 px).
Einstellungen: Symbol 32 px, Tippfläche 48 px, oben rechts.
Überschrift: Jersey 10, 50 px, weiß, 2 px schwarze Umrandung, mittig in zwei Zeilen.
Knöpfe: Jersey 10, 22 px (Panik 34 px, Journal 27 px), weiß, 1 px schwarze Umrandung.
Übrige Texte: abgerundete Systemschrift des iPhones.
Jersey 10 steht unter der OFL 1.1, siehe `schrift/`.

## Bewegungsfrage

Vorlage: `bewegung.html`. Kommt nach jedem Gefühl außer "Extreme Panik". Regler mit drei Stufen, rastet beim Loslassen ein, startet auf "Nur leicht". Griff: 56 px, #ece8df, schwarzer Punkt. Die Seite trägt die Farbe des gewählten Gefühls.
Stufen: Stark (`kiesel/springt.png`), Nur leicht (`kiesel/neutral.png`), So gut wie gar nicht (`kiesel/liegt.png`).

## Übungskarte

Vorlagen: `uebungskarte.html` (zum Wischen) und `uebungskarte-bauplan.png`. Die gezeigten Übungen sind Platzhalter, noch nicht geprüft.

- Sichtbar: Szene mit Kiesel, Name (höchstens drei Wörter), kurze Anleitung.
- "Los geht's" gibt es nur bei Übungen mit Zeit, zum Beispiel Atemübungen. Sonst ist die Karte selbst die Anleitung.
- Nur gespeichert, nicht sichtbar: Gefühle, Bewegungsstufe, Haltung, Auffälligkeit, wann nicht geeignet, Takt und Dauer bei Zeitübungen, Beleg.
- Wischen nach links oder rechts oder "Andere Übung" bedeutet "gerade nicht": Die Karte wandert nach hinten.
