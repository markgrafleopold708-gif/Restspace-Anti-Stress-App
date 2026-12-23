/**
 * Erkennt Schritte live, wenn man mit dem Handy in der Hand geht. Zwei Fragen gehören dazu:
 *
 * 1. Fühlt sich die Bewegung wie Gehen an? In der Hand ist Gehen sanft, geht eher auf und ab als zur Seite,
 *    ist nicht schneller als etwa 3 Hertz und dreht das Handy kaum. Schütteln verletzt fast immer eins davon.
 * 2. Wann war ein Schritt? Bei jedem Anstieg aus einem Tal. Zwei im passenden Abstand sind Losgehen,
 *    danach zählt jeder sofort, bis eine echte Pause kommt.
 *
 * Was hier durchfällt, zum Beispiel in der Hosentasche, zählt das iPhone und wird nachgetragen (steps.ts).
 * Eingestellt an echten Aufnahmen, Zahlen in docs/exercises/schritterkennung.md
 */
export type Vector = { x: number; y: number; z: number };
/** Nimmt eine Messung (m/s² nach oben, Zeit in Sekunden, Drehung in rad/s, m/s² zur Seite) und gibt zurück, wie viele Schritte neu sind. */
export type StepDetector = (up: number, time: number, turn?: number, across?: number) => number;

const RATE = 50; // Messungen je Sekunde
const WEAK = 0.45; // m/s² vom Tal bis oben: So viel hat auch ein leiser Schritt.
const SHORTEST = 0.28; // Sekunden zwischen zwei Schritten
const REST = 1.25; // Sekunden ohne Schritt: stehen geblieben
const HOLD = 1.5; // Sekunden: So lange merken wir uns Schritte, wenn die Hand kurz unruhig ist.

// So fühlt sich Gehen in der Hand an, jeweils mit Luft nach oben:
const STRONG = 4.5; // m/s² im Mittel
const PEAK = 10; // m/s²
const ACROSS = 1.35; // zur Seite im Verhältnis zu auf und ab
const SMOOTH = 0.52; // Anteil der langsamen Bewegung
const TURN = 1.4; // rad/s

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
  let now = 0;
  let last = -Infinity;
  let walking = false;
  let period = 0.6; // Sekunden je Schritt
  let known = 0; // aus so vielen Abständen kennen wir den Takt
  let first = -Infinity; // möglicher erster Schritt
  let held: number[] = []; // Schritte aus einem unruhigen Moment
  // Mittelwerte über rund eine Sekunde
  let upPower = 0;
  let slowPower = 0;
  let acrossPower = 0;
  let turning = 0;
  let peak = 0;
  let time = -1;
  let grid = 0;
  let before = 0;

  const likeWalking = () =>
    upPower < STRONG ** 2 && peak < PEAK && turning < TURN && acrossPower < upPower * ACROSS ** 2 + 0.05 && slowPower > upPower * SMOOTH ** 2;

  const next = (up: number, turn: number, across: number): number => {
    const follow = 1 - Math.exp((-2 * Math.PI * 3) / RATE);
    slow += (up - slow) * follow;
    fast += (slow - fast) * follow;
    const mean = 1 / (0.6 * RATE);
    upPower += (up * up - upPower) * mean;
    slowPower += (fast * fast - slowPower) * mean;
    acrossPower += (across * across - acrossPower) * mean;
    turning += (turn - turning) * mean * 1.5;
    peak = Math.max(peak * Math.exp(-1 / RATE / 1.5), Math.abs(up));
    level = Math.max(level * Math.exp(-1 / RATE / 1.2), fast);
    valley = Math.min(valley, fast);
    now++;
    const since = (now - last) / RATE;
    if (walking && since > Math.min(1.6, Math.max(REST, period * 2.1))) {
      walking = false;
      first = -Infinity;
      held = [];
    }
    if (fast < level * 0.1 - 0.02) armed = true;

    const rise = fast - valley;
    if (!armed || since < SHORTEST || rise < Math.max(WEAK, level * 0.6) || fast < level * 0.35) return 0;
    // Viel schneller als der Takt ist Nachwippen, kein Schritt.
    if (walking && since < period * (known ? 0.62 : 0.5)) return 0;
    armed = false;
    valley = fast;
    last = now;
    const good = likeWalking();

    if (!walking) {
      const gap = (now - first) / RATE;
      first = good ? now : -Infinity;
      if (!good || gap > 1.3) return 0;
      walking = true;
      known = 1;
      period = gap;
      return 2;
    }
    const steps = known >= 3 && since > 0.75 && since > period * 1.65 && since < period * 2.5 ? 2 : 1; // einer dazwischen war zu schwach
    const gap = since / steps;
    if (known < 3) period = (period + gap) / 2;
    else period += (Math.min(1.2, Math.max(0.33, gap)) - period) * 0.3;
    known++;
    held = held.filter((h) => now - h < HOLD * RATE);
    if (!good) {
      held.push(now);
      if (held.length < 4) return 0;
      walking = false; // das ist kein Gehen mehr
      first = -Infinity;
      held = [];
      return 0;
    }
    const kept = held.length;
    held = [];
    return steps + kept;
  };

  return (up, t, turn = 0, across = 0) => {
    if (time < 0 || t - time > 0.5) {
      // Anfang oder lange nichts gehört: von vorn
      slow = fast = valley = level = upPower = slowPower = acrossPower = turning = peak = 0;
      last = first = -Infinity;
      armed = true;
      walking = false;
      held = [];
      time = grid = t;
      before = up;
      return next(up, turn, across);
    }
    if (t <= time) return 0;
    let steps = 0;
    while (grid + 1 / RATE <= t + 1e-6) {
      grid += 1 / RATE;
      steps += next(before + (up - before) * Math.min(1, Math.max(0, (grid - time) / (t - time))), turn, across);
    }
    time = t;
    before = up;
    return steps;
  };
}
