# Restspace

Eine ruhige Anti-Stress-App fürs iPhone, mit Kiesel. Stand: Etappen 1 und 3 (Journal, Beruhigende Worte, Einstellungen), aus Etappe 2 „Wut wegwerfen“, „Kiesel streicheln“, „Lichter ausknipsen“, „Wörter mischen“, „Blasen drücken“, „Steine stapeln“, „Strohhalm-Atmen“, „Schlafen wie Soldaten“ und der Schrittzähler, dazu der tägliche Garten.

## Auf dem iPhone testen

Du brauchst: Expo Go aus dem App Store, Node.js 24 (oder 22 ab Version 22.13) und Git auf dem Rechner. iPhone und Rechner sind im selben WLAN.

1. Einmal herunterladen:

   ```bash
   git clone -b claude/epic-edison-xbg1ma https://github.com/markgrafleopold708-gif/Restspace-Anti-Stress-App.git
   ```

2. In den Ordner wechseln:

   ```bash
   cd Restspace-Anti-Stress-App
   ```

3. Bausteine installieren, dauert beim ersten Mal ein paar Minuten:

   ```bash
   npm install
   ```

4. Mit demselben Expo-Konto anmelden wie in Expo Go, nur beim ersten Mal:

   ```bash
   npx expo login
   ```

5. Starten:

   ```bash
   npx expo start
   ```

6. Den QR-Code im Terminal mit der iPhone-Kamera scannen. Expo Go öffnet sich.

Neuen Stand holen: `git pull`, dann `npm install` und `npx expo start`.

Findet das iPhone den Rechner nicht, blockiert meist die Firewall Port 8081 oder das WLAN trennt die Geräte (Gastnetz).
Spürst du keine Vibration: In den iPhone-Einstellungen unter „Töne & Haptik“ die Systemhaptik einschalten und den Stromsparmodus ausschalten.

**Wichtig:** Das Journal liegt beim Testen in Expo Go. Löschst du Expo Go, ist es weg.

## Aufbau

- `src/data/exercises.ts`: alle Übungen
- `src/logic/`: Kartenwahl und Atemtakt, mit Tests
- `src/components/`, `src/app/`: Bausteine und Seiten
- `docs/`: Plan, Design, Übungssammlung

Prüfen: `npm test` und `npm run typecheck`

Schrift: Jersey 10, SIL Open Font License 1.1 (`docs/design/schrift/`).
