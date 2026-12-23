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
- Wischen nach links oder rechts bedeutet "gerade nicht": Die Karte wandert nach hinten. Unten schauen bis zu drei echte Karten heraus, mit gleichem Rand in der Bodenfarbe des Gefühls. Der Knopf "Andere Übung" ist entfallen (Bild noch vom alten Stand).

## Atemübung

Vorlage: `atemuebung.html` (läuft im Browser). Öffnet sich nach "Los geht's".

- Takt: 5 Sekunden Vorlauf, dann 4 Sekunden ein und 6 Sekunden aus, 18 Atemzüge, also 3 Minuten. Beim Einatmen richtet sich Kiesel auf, Augen offen, Wangen voll, sechs Luftbahnen strömen von außen in seine Nase. Beim Ausatmen sinkt er zusammen, Augen zu, Mund pustet, die Bahnen strömen aus dem Mund nach außen.
- Am Ende: "Noch mal" oder "Fertig". Jederzeit "Beenden".
- Notfallnummern: später, nur als kleiner Vermerk bei "Extreme Panik".

Grundlage (nur Zusammenfassungen gelesen, Volltexte noch prüfen):
- Atemübungen senken Stress und Angst leicht bis mittel, Studien mit mäßigem Verzerrungsrisiko: https://pmc.ncbi.nlm.nih.gov/articles/PMC9828383/
- 5,5 bis 6 Atemzüge pro Minute, 5:5 und 4:6, wurden alle als entspannend erlebt: https://pubmed.ncbi.nlm.nih.gov/24380741/
- Längeres Ausatmen war nicht nachweisbar besser als gleich langes: https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/
- Bei Panik wird oft zu viel geatmet, daher "sanft" statt "tief": https://www.nhsborders.scot.nhs.uk/media/213548/Hyperventilation.pdf
- Eigene Festlegung ohne direkten Beleg: 4:6 statt 5:5 und die Dauer von 3 Minuten.

## Journal

Dateien: `journal.html` (zum Ausprobieren, speichert nichts dauerhaft), `journal.png`.
Vorbild ist Apples Journal, angesehen an den offiziellen Bildern im App Store: https://apps.apple.com/us/app/journal/id6447391597

Übernommen: großer Titel mit Anzahl, Karten nach Monaten, Plus unten rechts, Schreibseite mit Haken oben rechts, Fragen als Schreibanstoß.
Weggelassen: Fotos, Orte, Zeichnen, mehrere Journale und „Wochen in Folge“ (soll keinen Druck machen).

- Übersicht: oben die Karte „Beruhigende Worte“, darunter die Einträge. Der kleine Kiesel für das Gefühl ist noch nicht gebaut, weil offen ist, wie das Gefühl an den Eintrag kommt.
- Schreiben: Titel freiwillig. Haken und Zurück speichern beide, leere Einträge werden nicht angelegt. Die Frage lässt sich wechseln oder als Titel übernehmen.
- Beruhigende Worte: eigene kurze Sätze, in Jersey 10.
- Löschen lässt sich sechs Sekunden lang rückgängig machen.

Alle Einträge, Sätze und Fragen im Entwurf sind Beispiele. Offen: Sperre mit Face ID, wo das Gefühl an den Eintrag kommt, Sätze auf der Panikseite zeigen.

## Extreme Panik

Dateien: `panik.html` (läuft), `panik.png`.

- Startet sofort mit der Atemübung, ohne Bewegungsfrage. Takt, Dauer und Kiesel wie auf der Atemseite.
- Dunkleres Beere (#451d28, Boden #7d3346, Akzent #99485c): ruhiger als der Knopf, Kontrast zu Kiesels Grau 3,0:1, Text 12,1:1.
- Unter „Einatmen“ und „Ausatmen“ steht ein Satz aus „Beruhigende Worte“, er wechselt alle sechs Atemzüge.
- „Etwas anderes“ hält die Übung an und bietet Atmen, Lesen und Fidget. Zurück macht an derselben Stelle weiter.
- Am Ende „Gut gemacht“ statt „Geschafft“, weil die Angst noch da sein kann.
- „Hilfe am Telefon“ ist vorerst nur ein Vermerk ohne Funktion. Nummern kommen später und werden vorher geprüft.

Offen: Inhalt von Lesen und Fidget, Hinweis für Situationen im Auto.

## Einstellungen

Dateien: `einstellungen.html`, `einstellungen.png`. Schalter und Dauer lassen sich bedienen, wirken im Entwurf aber noch nicht.

- Atmen: Dauer 1, 3 oder 5 Minuten (Standard 3), Vibration im Atemtakt an oder aus.
- Journal: Sperre mit Face ID, zuerst aus.
- Restspace: Quellen der Übungen, alle Daten löschen (mit Rückfrage).
- „Deine Daten bleiben auf deinem iPhone.“ ist eine Vorgabe für den Bau: kein Konto, kein Server. Das iPhone-Backup sichert die Daten mit, darum heißt es in der App „… und in deinem eigenen Backup“.

Bewusst nicht dabei: Erinnerungen, Konto, Farbauswahl. Später: Hilfe am Telefon.
