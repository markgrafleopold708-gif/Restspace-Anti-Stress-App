# Schritterkennung

Code: `src/logic/step-detector.ts` (erkennen), `src/logic/steps.ts` (Sensoren), `src/logic/step-log.ts` (Protokoll beim Entwickeln).

**Idee:** Im Stehen zählt schon der erste kräftige Schritt. Danach zählt jeder Schritt sofort, bis gut 1,25 Sekunden keiner mehr kommt. Dreht sich das Handy stark, muss sich das Auf und Ab erst gleichmäßig wiederholen. Apples Zähler (`CMPedometer`) läuft daneben mit und trägt nach, wenn ihm 3 oder mehr Schritte mehr bekannt sind. Bei ausgeschaltetem Bildschirm zählt nur er.

**Warum nicht nur Apples Zähler:** Er hat absichtlich eine Verzögerung, um Fehlzählungen zu vermeiden (WWDC 2016, Session 713), und meldet nach Berichten von Entwicklern etwa alle 3 Sekunden.

**Der Kompromiss:** Der erste Schritt lässt sich nicht gleichzeitig sofort zählen und sicher von einem einzelnen Ruck unterscheiden. Wir zählen ihn sofort.

## Gemessen am 23.12.2026

Aufnahmen aus der Hand, mit mitgezählten Schritten. Die unteren vier Fälle sind daraus nachgestellt: kurze Wege mit Pausen, schwankendes Tempo, schwächere Schritte, zusätzliche Handbewegung.

| Fall | streng (vier gleiche Schritte): gezählt, Start in 9 von 10 Fällen | live |
|---|---|---|
| Am Stück | 100 %, bis 4,7 s | 100 %, bis 0,7 s |
| Wohnung | 92 %, bis 4,2 s | 100 %, bis 1,5 s |
| Kleine Schritte | 86 %, bis 7,5 s | 99 %, bis 1,8 s |
| Unruhige Hand | 72 %, bis 11,9 s | 114 %, bis 0,8 s |
| Sehr unruhige Hand | 23 %, bis 15,5 s | 106 %, bis 0,6 s |

Ohne Gehen, je 10 Minuten nachgestellt: rund 170 einzelne kräftige Rucke ergeben 0 (Handy dreht sich) bis 126 Schritte (dreht sich nicht), Kippen 27 bis 204, dauerndes Wackeln 415 bis 510. Sitzen und Stehen mit Handy in der Hosentasche: 57 in 145 Minuten.

**Grenze:** Offene App in der Hosentasche: Start in der Mitte nach 1,4 s, einzelne Lücken bis rund 5 s.

## Aufnahmen

- Oxford Step Counter, github.com/Oxford-step-counter/DataSet, CC BY 4.0: Android-Handys mit mitgezählten Schritten
- MotionSense, github.com/mmalekzadeh/motion-sense: iPhone in der Hosentasche, 24 Personen, ohne mitgezählte Schritte

In der App und im Repository liegen keine dieser Daten.
