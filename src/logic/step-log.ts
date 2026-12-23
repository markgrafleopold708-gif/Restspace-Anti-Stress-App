const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const letter = (v: number) => LETTERS[Math.round(Math.min(1, Math.max(0, v)) * 63)];

/**
 * Nur beim Entwickeln: schreibt am Ende eines Spaziergangs eine Zeile ins Terminal, mit der sich die
 * Schritterkennung am Rechner nachspielen lässt. Bleibt auf dem eigenen Rechner. Je Messung zwei Zeichen:
 * Wurzel der Beschleunigung nach oben (±10 m/s²) und Drehung (0 bis 6 rad/s). Ein Punkt markiert einen Schritt.
 */
export function createStepLog() {
  let text = '';
  let first = 0;
  let last = 0;
  let measured = 0;
  let live = 0;
  let phone = 0;
  return {
    add(up: number, turn: number, time: number, steps: number) {
      if (!measured++) first = time;
      last = time;
      live += steps;
      text = (text + letter(0.5 + (Math.sign(up) * Math.sqrt(Math.abs(up) / 10)) / 2) + letter(turn / 6) + '.'.repeat(steps)).slice(-6200); // gut 1 Minute
    },
    phone(steps: number) { phone = steps; },
    print() {
      if (measured) console.log(`SCHRITTE live ${live}, iPhone ${phone}, ${(measured / Math.max(0.1, last - first)).toFixed(0)} Messungen/s, ${(last - first).toFixed(0)} s\n${text}`);
    },
  };
}
