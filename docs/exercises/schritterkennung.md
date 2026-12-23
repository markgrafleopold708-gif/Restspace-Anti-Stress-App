# Schritterkennung

Code: `src/logic/step-detector.ts` (erkennen), `src/logic/steps.ts` (Sensoren), `src/logic/step-log.ts` (Protokoll beim Entwickeln).

**So machen es Schritt-Apps:** Auf dem iPhone lassen viele Apps Apples Zähler (`CMPedometer`) zählen. Er hat absichtlich eine Verzögerung, um Fehlzählungen zu vermeiden (WWDC 2016, Session 713). Wie er Schütteln aussortiert, ist nicht veröffentlicht. Für eine eigene Erkennung beschreibt die Forschung zwei Teile: erst prüfen, ob jemand geht, dann Schritte zählen (z. B. Kang u. a., Sensors 2018, PMC5796454).

**Unser Weg, beides zusammen:**

1. **Live, Handy in der Hand:** Fühlt sich die Bewegung wie Gehen an, zählen ab dem zweiten Schritt beide und danach jeder sofort.
2. **Apples Zähler läuft mit** und trägt nach, wenn er 3 oder mehr Schritte mehr kennt, zum Beispiel aus der Hosentasche. Bei ausgeschaltetem Bildschirm zählt nur er.

## Woran wir Gehen in der Hand erkennen

Werte je 1,5 Sekunden aus echten Aufnahmen, 5 % / Mitte / 95 %:

| Merkmal | Gehen in der Hand | Grenze in der App |
|---|---|---|
| Auf und Ab, Mittel in m/s² | 1,9 / 2,5 / 3,3 | 4,5 |
| Spitze in m/s² | 3,5 / 5,4 / 7,8 | 10 |
| Zur Seite im Verhältnis zu auf und ab | Mitte 0,67, 95 %: 0,87 | 1,35 |
| Anteil langsamer Bewegung | 0,64 / 0,70 / 0,75 | mindestens 0,52 beim Losgehen, 0,38 beim Gehen |
| Drehung in rad/s | in den Aufnahmen nicht enthalten, geschätzt | 1,4 |

Wer schon geht, darf bei Kraft und Spitze 20 % über den Grenzen liegen. Der Takt passt sich mit jedem Schritt zur Hälfte an.

## Gemessen am 23.12.2026

**Tempowechsel mitten im Gehen**, aus 18 echten Hand-Aufnahmen nachgestellt, Mitte der gezählten Schritte. „Vorher“ ist die Fassung mit nur einer Grenze (0,52) für langsame Bewegung:

| Wechsel zwischen normal und … | vorher | jetzt |
|---|---|---|
| zügig (2,3 Schritte/s) | 98 % | 100 % |
| eilig (2,6) | 75 % | 100 % |
| laufen (2,9) | 50 % | 100 % |
| langsam (1,3) | 100 % | 100 % |
| schleichen (1,0) | 127 % | 100 % |

Bei 2 bis 5 der 18 Aufnahmen kommen weiter weniger als 85 % an.

**Schütteln und Alltag**

Schütteln, nachgestellt: 162 Arten (1,5 bis 5 Hertz, 1 bis 5 cm, verschiedene Richtungen und Drehungen), je 20 Sekunden.

| Fall | vorher | jetzt |
|---|---|---|
| Schüttel-Arten, die mehr als 4 Schritte auslösen | 159 von 162 | 30 von 162, alle bis 2,5 Hertz |
| Gehen, Handy in der Hand (2 echte Aufnahmen) | 100 % | 100 % |
| Wohnung, nachgestellt: gezählt, Start in 9 von 10 Fällen | 100 %, bis 1,5 s | 98 %, bis 1,5 s |
| Kleine Schritte, nachgestellt | 99 %, bis 1,8 s | 99 %, bis 1,8 s |
| Einzelne Rucke, 10 Minuten nachgestellt | 0 bis 126 | 0 |
| Sitzen und Stehen, Handy in der Hosentasche (echte Aufnahmen) | 57 in 145 min | 12 in 199 min |

**Grenzen:** Sanftes, senkrechtes Auf und Ab im Schritttempo ohne Drehen fühlt sich für das Handy wie Gehen an und zählt. In der Hosentasche zählt live fast nichts, dort kommen die Schritte von Apple.

## Aufnahmen

- Oxford Step Counter, github.com/Oxford-step-counter/DataSet, CC BY 4.0: Android-Handys mit mitgezählten Schritten
- MotionSense, github.com/mmalekzadeh/motion-sense: iPhone in der Hosentasche, 24 Personen, ohne mitgezählte Schritte

In der App und im Repository liegen keine dieser Daten.
