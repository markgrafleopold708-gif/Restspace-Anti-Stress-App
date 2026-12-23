const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const letter = (v: number) => LETTERS[Math.round(Math.min(1, Math.max(0, v)) * 63)];

/**
 * Nur beim Entwickeln: schreibt am Ende eines Spaziergangs eine Zeile ins Terminal, mit der sich die
 * Schritterkennung am Rechner nachspielen lässt. Bleibt auf dem eigenen Rechner. Je Messung drei Zeichen:
 * Beschleunigung nach oben (±20 m/s², Wurzel), Drehung (0 bis 6 rad/s) und Beschleunigung zur Seite (0 bis 20 m/s², Wurzel). Ein Punkt markiert einen Schritt.
 */
export function createStepLog() {
  let text = '';
  let first = 0;
  let last = 0;
  let measured = 0;
  let live = 0;
  let phone = 0;
  return {
    add(up: number, turn: number, across: number, time: number, steps: number) {
      if (!measured++) first = time;
      last = time;
      live += steps;
      text = (text + letter(0.5 + (Math.sign(up) * Math.sqrt(Math.abs(up) / 20)) / 2) + letter(turn / 6) + letter(Math.sqrt(across / 20)) + '.'.repeat(steps)).slice(-6200); // rund 40 Sekunden
    },
    phone(steps: number) { phone = steps; },
    print() {
      if (measured) console.log(`SCHRITTE live ${live}, iPhone ${phone}, ${(measured / Math.max(0.1, last - first)).toFixed(0)} Messungen/s, ${(last - first).toFixed(0)} s\n${text}`);
    },
  };
}
