/**
 * Erkennt Schritte am Auf und Ab des Handys, egal wie man es hält.
 * Eine einzelne Bewegung ist noch kein Schritt: Erst wenn sich das Auf und Ab viermal gleichmäßig
 * wiederholt, ist es Gehen. Dann zählen diese vier Schritte mit und danach jeder weitere sofort.
 *
 * Eingestellt an echten Aufnahmen, Zahlen in docs/exercises/schritterkennung.md
 */
export type Vector = { x: number; y: number; z: number };
/** Nimmt eine Messung (m/s² nach oben, Zeit in Sekunden) und gibt zurück, wie viele Schritte neu sind. */
export type StepDetector = (up: number, time: number) => number;

const RATE = 50; // Messungen je Sekunde
const KEEP = 260; // so viele Messungen merken wir uns, gut 5 Sekunden
const QUIET = 0.3; // m/s², darunter ist es Zittern
const SHORTEST = 0.28; // Sekunden zwischen zwei Schritten
const LONGEST = 1.6; // danach beginnt das Erkennen von vorn
const NEED = 4; // so viele gleichmäßige Schritte sind Gehen
const EVEN = 0.4; // so weit dürfen die Abstände auseinanderliegen
const ALIKE = 0.8; // so ähnlich muss sich die Bewegung beim Losgehen wiederholen, 1 = genau gleich
const STAY = 0.5; // so ähnlich muss sie beim Weitergehen bleiben

/** Beschleunigung nach oben ohne Schwerkraft, in m/s². gravity zeigt nach unten. */
export function upwards(own: Vector, gravity: Vector): number {
  const length = Math.hypot(gravity.x, gravity.y, gravity.z) || 1;
  return -(own.x * gravity.x + own.y * gravity.y + own.z * gravity.z) / length;
}

export function createStepDetector(): StepDetector {
  let past: number[] = [];
  let row: number[] = []; // wann die letzten Hochs waren, in Messungen
  let now = 0;
  let slow = 0;
  let fast = 0;
  let level = 0;
  let low = false;
  let walking = false;
  let misses = 0;
  let time = -1;
  let grid = 0;
  let before = 0;

  /** Wie ähnlich sind die letzten zwei Schritte denen davor? lag = Abstand, len = verglichene Länge */
  const compare = (lag: number, len: number) => {
    const end = past.length;
    const wiggle = Math.round(lag * 0.08) + 1;
    let best = -1;
    for (let l = Math.max(10, lag - wiggle); l <= lag + wiggle; l++) {
      if (end < l + len) continue;
      let ab = 0;
      let aa = 0;
      let bb = 0;
      for (let i = end - len; i < end; i++) {
        ab += past[i] * past[i - l];
        aa += past[i] ** 2;
        bb += past[i - l] ** 2;
      }
      best = Math.max(best, ab / Math.sqrt(aa * bb || 1));
    }
    return best;
  };

  const steady = () => {
    const gaps = row.slice(1).map((v, i) => v - row[i]);
    const mean = gaps.reduce((a, b) => a + b) / gaps.length;
    // Links und rechts dürfen sich etwas mehr unterscheiden als zwei Schritte mit demselben Fuß.
    return gaps.every((g, i) => Math.abs(g - mean) <= mean * EVEN * 1.5 && (i < 2 || Math.abs(g - gaps[i - 2]) <= mean * EVEN));
  };

  const next = (up: number): number => {
    const follow = 1 - Math.exp((-2 * Math.PI * 3) / RATE);
    slow += (up - slow) * follow;
    fast += (slow - fast) * follow;
    now++;
    past.push(fast);
    if (past.length > KEEP) past.shift();
    level = Math.max(level * Math.exp(-1 / RATE), Math.abs(fast));
    const edge = Math.max(QUIET, level * 0.2);
    if (fast < -edge * 0.3) low = true;

    const last = row.length ? row[row.length - 1] : -Infinity;
    const since = (now - last) / RATE;
    if (since > LONGEST) {
      walking = false;
      row = [];
    }
    if (!low || fast <= edge || since <= SHORTEST) return 0;
    // Wer im Takt geht, macht nicht plötzlich doppelt so schnell einen Schritt: Das ist Nachwippen.
    if (walking && row.length > 2 && now - last < (last - row[row.length - 3]) / 4) return 0;

    low = false;
    row.push(now);
    if (row.length > NEED) row.shift();
    if (row.length < 3) return 0;
    const pair = now - row[row.length - 3];
    const alike = Math.max(compare(pair, pair), compare(Math.round(pair / 2), pair));
    if (walking) {
      if (alike >= STAY) {
        misses = 0;
        return 1;
      }
      if (++misses >= 2) {
        walking = false;
        row = [now];
      }
      return 0;
    }
    if (row.length < NEED || alike < ALIKE || !steady()) return 0;
    walking = true;
    misses = 0;
    return NEED;
  };

  return (up, t) => {
    if (time < 0 || t - time > 0.5) {
      // Anfang oder lange nichts gehört: von vorn
      past = [];
      row = [];
      slow = fast = level = 0;
      low = walking = false;
      time = grid = t;
      before = up;
      return next(up);
    }
    if (t <= time) return 0;
    let steps = 0;
    while (grid + 1 / RATE <= t + 1e-6) {
      grid += 1 / RATE;
      steps += next(before + (up - before) * Math.min(1, Math.max(0, (grid - time) / (t - time))));
    }
    time = t;
    before = up;
    return steps;
  };
}
