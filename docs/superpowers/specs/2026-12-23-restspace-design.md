# Restspace: Gesamtplan

Stand: 23.12.2026, freigegeben. Etappe 1 läuft auf dem iPhone. Etappe 3 wurde auf Wunsch vorgezogen und ist gebaut, auf dem iPhone noch zu testen. Aus Etappe 2 sind „Wut wegwerfen“ und der Schrittzähler gebaut, er zählt bei Zügig gehen, Langsam gehen und Raus ans Licht, ohne Schrittziel. Dazu fünf Karten zum Mitmachen: „Steine stapeln“ (wütend), „Kiesel streicheln“ und „Blasen drücken“ (nervös), „Lichter ausknipsen“ (niedergeschlagen) und „Wörter mischen“ (schlaflos). Keine davon hat ein Ziel oder speichert etwas.
Aussehen: `docs/design/README.md`. Übungen: `docs/exercises/sammlung.md`.

## Ziel

Eine ruhige iPhone-App, die in wenigen Sekunden eine Übung zeigt, die zum Gefühl **und** zur Situation passt.
Zuerst nur für das eigene iPhone, später vielleicht im App Store.

Gelungen ist sie, wenn:
- bei Panik das Atmen nach einem einzigen Tipp startet,
- nie eine Übung kommt, die mehr Bewegung braucht als gewählt,
- jedes Gefühl eigene Übungen hat,
- alles ohne Internet und ohne Konto läuft.

## Ablauf

1. Start: „Wie fühlst du dich gerade?“
2. Nervös, Wütend, Niedergeschlagen, Schlaflos: Regler „Wie viel Bewegung ist gerade möglich?“, voreingestellt „Nur leicht“.
3. Karten zum Wischen. „Los geht’s“ nur bei Übungen mit Zeit oder zum Mitmachen.
4. Extreme Panik: kein Regler, das Atmen startet sofort.

## Etappen

Jede Etappe endet mit einem Test auf dem iPhone. Erst danach beginnt die nächste.

| Etappe | Inhalt |
|---|---|
| 1 Kern | Start, Regler, Karten, Atmen mit Vibration, Panik mit Atmen |
| 2 Mitmachen | Schrittzähler beim Gehen, Lichter ausknipsen, Kiesel streicheln, Wut wegwerfen, Blasen drücken, Wörter mischen, „Etwas anderes“ auf der Panikseite |
| 3 Eigenes | Journal, Beruhigende Worte (auch auf der Panikseite), Einstellungen, Face ID |
| 4 Extras | Steine stapeln (gebaut), täglicher Garten (gebaut), kurze Texte, Hilfe am Telefon |

Knöpfe erscheinen erst, wenn etwas dahinter ist. In Etappe 1 fehlen also Journal, Einstellungen und „Etwas anderes“.
Mitmach-Übungen tauchen bis Etappe 2 nicht in den Karten auf. Auf der Panikseite steht bis Etappe 3 ein fester Satz aus dem Entwurf.

## Welche Karte kommt

- Nur Übungen zum gewählten Gefühl, deren Bewegung höchstens der Auswahl entspricht.
- Erst die gewählte Stufe, dann die nächstruhigere. Innerhalb einer Stufe gemischt.
- Wischen heißt „gerade nicht“: Die Karte geht nach hinten. Nach der letzten geht es von vorn los.
- Kein Knopf zum Wechseln, nur Wischen. Unter der obersten Karte schauen bis zu drei echte Karten heraus. Bis zum ersten Wischen rutscht die oberste beim Öffnen kurz zur Seite.
- Jede Karte gehört zu genau einem Gefühl. Nur „Lang ausatmen“ liegt bei Wütend und Schlaflos zusätzlich ganz hinten.
- Karten, die schon oben lagen, kommen beim nächsten Öffnen nach den neuen.
- Es wird nicht gespeichert, was gewählt oder weggewischt wurde. Die App merkt es sich nur, bis sie beendet wird.

## Atmen

- 5 Sekunden Vorlauf, 4 Sekunden ein, 6 Sekunden aus, 18 Atemzüge, zusammen 3 Minuten.
- Die Zeit kommt aus der Uhr, nicht aus gezählten Bildern, damit der Takt bei Rucklern stimmt.
- Vibration: beim Einatmen leichte Impulse, beim Ausatmen weniger und langsamer. Muster wird auf dem iPhone abgestimmt.
- Der Bildschirm bleibt an. Verlässt man die App, pausiert die Übung.
- Bei Schwindel normal weiteratmen, das steht im Vorlauf.
- **Neuer Vorschlag:** Im Vorlauf der Panikseite steht zusätzlich „Im Auto? Halt erst sicher an.“ Die App kann nicht zuverlässig erkennen, ob jemand fährt.

## Technik

- Expo SDK 58 mit React Native und TypeScript, Expo Router, Reanimated, Gesture Handler, expo-haptics.
- Etappe 3: expo-sqlite für Journal und Worte, expo-local-authentication für Face ID.
- Kein Server, kein Konto, keine Statistik, keine Werbung.

Klare Teile, die sich einzeln testen lassen:

| Teil | Aufgabe |
|---|---|
| `src/theme/` | Farben, Schrift, Abstände an einer Stelle |
| `src/data/exercises.ts` | Alle Übungen als Liste, neue sind nur ein Eintrag mehr |
| `src/logic/selection.ts` | Wählt und ordnet die Karten |
| `src/logic/breathing.ts` | Rechnet aus der Zeit Phase und Fortschritt aus |
| `src/components/` | Kiesel, Knopf, Karte, Regler, Szene |
| `src/app/` | Die Seiten |

Eine Übung enthält: Name, Kartentext, Gefühle, Bewegungsstufe, Kiesel-Pose, Art (lesen, Zeit, mitmachen), Hinweis zur Sicherheit, Quelle.

## Wenn etwas nicht klappt

- Keine Vibration möglich: Die Übung läuft ohne sie weiter, keine Fehlermeldung.
- „Bewegung reduzieren“ ist an: Kiesel wächst nicht, Gesicht und Wort wechseln trotzdem.
- VoiceOver: Alle Knöpfe haben Namen, Karten lassen sich über die Aktion „Nächste Karte“ wechseln.
- Große Schrift: Kartentexte wachsen mit, die Seite wird dann scrollbar.

## Tests

- Automatisch: Kartenwahl (nie zu viel Bewegung, richtige Reihenfolge, kein Leerlauf), Atemtakt an allen Übergängen, Übungsliste vollständig für jedes Gefühl und jede Stufe.
- Im Browser: alle Wege durch die App.
- Auf dem iPhone: Vibration, Wischen, Kiesel auf Beere, Lesbarkeit im Dunkeln, Atemtakt.

## Aufs iPhone

- **Zum Testen, kostenlos:** Expo Go aus dem App Store. Das Projekt läuft auf dem Linux-Rechner, iPhone und Rechner sind im selben WLAN. Expo Go unterstützt SDK 58 (App Store, Dezember 2026).
- **Eigene App mit Symbol, auch unterwegs:** Apple Developer Program (99 USD im Jahr) und EAS Build. Das baut in der Cloud, ein Mac mit macOS ist nicht nötig.
- Face ID erst mit der eigenen App. In Expo Go fragt die Sperre nach dem iPhone-Code.
- Journal und Sätze liegen beim Testen in Expo Go. Wird Expo Go gelöscht, sind sie weg, und sie ziehen nicht in die eigene App um.

## Später

Rechtliches für den App Store, Prüfung der Originalstudien, sobald die App Quellen nennt, Telefonnummern (einzeln geprüft), iCloud-Backup des Journals, Töne.

## Täglicher Garten

Blumen-Symbol oben links auf der Startseite. Ein Tropfen daran heißt: Heute ist noch etwas zu tun.

- Samenpäckchen aussuchen (Sonnenblume, Tulpe, Glockenblume, Margerite, Rose), aufreißen, Samen streuen, Erde festklopfen, gießen (etwa 15 Sekunden halten).
- Einmal gießen am Tag, nach vier Tagen blüht die Blume. Großer Moment mit „Gut gemacht!“, warmem Himmel und der stärksten Vibration.
- Sanfte Serie: Verpasste Tage kosten nichts, nichts verwelkt, die Tage zählen weiter.
- Fertige Blumen bleiben. Ab fünf Blumen wächst Kiesel eine auf dem Kopf.
- Gespeichert wird nur auf dem iPhone. „Alle Daten löschen“ löscht auch den Garten.
