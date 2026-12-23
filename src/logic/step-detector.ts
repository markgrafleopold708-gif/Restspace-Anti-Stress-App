/**
 * Erkennt Schritte live am Auf und Ab des Handys, egal wie man es hält.
 *
 * Stehen: Schon der erste kräftige Schritt zählt sofort. Dreht sich das Handy dabei stark, ist es eher
 * eine Handbewegung, dann muss sich das Auf und Ab erst gleichmäßig wiederholen.
 * Gehen: Jeder Schritt zählt sofort, auch schwache. Im Zweifel geht es weiter, erst eine echte Pause beendet es.
 *
 * Eingestellt an echten Aufnahmen, Zahlen in docs/exercises/schritterkennung.md
 */
export type Vector = { x: number; y: number; z: number };
/** Nimmt eine Messung (m/s² nach oben, Zeit in Sekunden, Drehung in rad/s) und gibt zurück, wie viele Schritte neu sind. */
export type StepDetector = (up: number, time: number, turn?: number) => number;

const RATE = 50; // Messungen je Sekunde
const START = 1.1; // m/s² vom Tal bis oben: So kräftig ist ein erster Schritt.
const WEAK = 0.44; // Beim Gehen reicht so viel.
const CALM = 1.3; // rad/s, darüber wird das Handy gerade bewegt
const SHORTEST = 0.28; // Sekunden zwischen zwei Schritten
const REST = 1.25; // Sekunden ohne Schritt: stehen geblieben

/** Beschleunigung nach oben ohne Schwerkraft, in m/s². gravity zeigt nach unten. */
export function upwards(own: Vector, gravity: Vector): number {
  const length = Math.hypot(gravity.x, gravity.y, gravity.z) || 1;
  return -(own.x * gravity.x + own.y * gravity.y + own.z * gravity.z) / length;
}

export function createStepDetector(): StepDetector {
  let slow = 0;
  let fast = 0; // geglättet
  let valley = 0;
  let level = 0; // wie hoch die letzten Schritte waren
  let armed = true; // seit dem letzten Schritt wieder unten gewesen
  let turning = 0;
  let now = 0;
  let last = -Infinity;
  let walking = false;
  let period = 0.6; // Sekunden je Schritt
  let known = 0; // aus so vielen Abständen kennen wir den Takt
  let uneven = 0;
  let row: number[] = []; // mögliche Schritte im Stehen
  let time = -1;
  let grid = 0;
  let before = 0;

  const next = (up: number, turn: number): number => {
    const follow = 1 - Math.exp((-2 * Math.PI * 3) / RATE);
    slow += (up - slow) * follow;
    fast += (slow - fast) * follow;
    turning += (turn - turning) * 0.05;
    level = Math.max(level * Math.exp(-1 / RATE / 1.2), fast);
    valley = Math.min(valley, fast);
    now++;
    const since = (now - last) / RATE;
    if (walking && since > Math.min(1.6, Math.max(REST, period * 2.1))) {
      walking = false;
      row = [];
    }
    if (!walking && since > 1.6) row = [];
    if (fast < level * 0.1 - 0.02) armed = true;

    const rise = fast - valley;
    if (!armed || since < SHORTEST) return 0;
    if (walking) {
      // Viel schneller als der Takt ist Nachwippen, kein Schritt.
      if (rise < Math.max(WEAK, level * 0.6) || fast < level * 0.35 || since < period * (known ? 0.62 : 0.5)) return 0;
    } else if (rise < WEAK * 1.1 || fast < 0.18) return 0;

    armed = false;
    valley = fast;
    last = now;
    if (walking) {
      const steps = known >= 3 && since > 0.75 && since > period * 1.65 && since < period * 2.5 ? 2 : 1; // einer dazwischen war zu schwach
      const gap = since / steps;
      if (known < 3) period = known++ ? (period + gap) / 2 : gap;
      uneven = Math.abs(gap - period) > period * 0.35 ? uneven + 1 : Math.max(0, uneven - 0.5);
      period += (Math.min(1.2, Math.max(0.33, gap)) - period) * 0.3;
      if (uneven < 4 || turning < CALM) return steps;
      walking = false;
      row = [];
      return 0;
    }
    row.push(now);
    if (row.length > 4) row.shift();
    const calm = turning < CALM;
    const gaps = row.slice(1).map((v, i) => v - row[i]);
    // Links und rechts dürfen sich etwas unterscheiden, zwei Schritte mit demselben Fuß weniger.
    const even = gaps.length >= (calm ? 2 : 3) && gaps.every((g, i) => !i || Math.abs(g - gaps[i - 1]) < 0.4 * Math.max(g, gaps[i - 1])) && (gaps.length < 3 || Math.abs(gaps[2] - gaps[0]) < 0.3 * gaps[2]);
    if (!even && !(calm && rise >= START)) return 0;
    const steps = even ? row.length : 1;
    walking = true;
    uneven = 0;
    known = even ? 3 : 0;
    period = even ? (row[row.length - 1] - row[0]) / gaps.length / RATE : 0.6;
    row = [];
    return steps;
  };

  return (up, t, turn = 0) => {
    if (time < 0 || t - time > 0.5) {
      // Anfang oder lange nichts gehört: von vorn
      slow = fast = valley = level = 0;
      last = -Infinity;
      armed = true;
      walking = false;
      row = [];
      time = grid = t;
      before = up;
      return next(up, turn);
    }
    if (t <= time) return 0;
    let steps = 0;
    while (grid + 1 / RATE <= t + 1e-6) {
      grid += 1 / RATE;
      steps += next(before + (up - before) * Math.min(1, Math.max(0, (grid - time) / (t - time))), turn);
    }
    time = t;
    before = up;
    return steps;
  };
}
