# Schritterkennung

Code: `src/logic/step-detector.ts`. Gilt, solange die App offen ist. Bei ausgeschaltetem Bildschirm zählt das iPhone.

**Idee:** Eine Bewegung ist erst dann Gehen, wenn sie sich viermal gleichmäßig wiederholt. Dann zählen die vier Schritte mit und danach jeder weitere sofort.

## Gemessen am 23.12.2026

| Fall | vorher (zwei Auf-und-Abs reichen) | jetzt |
|---|---|---|
| Gehen, 12 Prüfaufnahmen, Handy an 6 Stellen | 100 bis 103 % der echten Schritte | 99 bis 100 % |
| Handy kippen ohne Gehen, 10 min, nachgestellt | 148 falsche Schritte | 4 |
| Handy kräftig wackeln ohne Gehen, 10 min, nachgestellt | 422 | 36 |
| Sitzen und Stehen, gut 3 Stunden, Handy in der Hosentasche | 21 | 0 |
| Erste Zahl nach dem Losgehen, Mitte | 0,7 s | gut 2 s |

**Grenzen:** Langsames Gehen ist nur nachgestellt (Aufnahmen gedehnt und abgeschwächt): 1,6-mal langsamer 88 bis 100 %, doppelt so langsam meist 96 %, im schlechtesten Fall 13 %. In der Hosentasche bei offener App fehlen bei einzelnen Personen rund ein Drittel der Schritte.

## Aufnahmen

- Oxford Step Counter, github.com/Oxford-step-counter/DataSet, CC BY 4.0: Android-Handys mit mitgezählten Schritten
- MotionSense, github.com/mmalekzadeh/motion-sense: iPhone in der Hosentasche, 24 Personen, ohne mitgezählte Schritte

In der App und im Repository liegen keine dieser Daten.
