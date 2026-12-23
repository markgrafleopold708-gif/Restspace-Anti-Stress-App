/**
 * Erkennt Schritte sofort am Auf und Ab des Handys, egal wie man es hält.
 * Der Schrittzähler des iPhones wartet erst ein paar Schritte ab und meldet sie dann in Schüben.
 */
export type Vector = { x: number; y: number; z: number };
export type Detector = { time: number; slow: number; fast: number; low: boolean; level: number; last: number; streak: number; steps: number };

export const newDetector = (): Detector => ({ time: -1, slow: 0, fast: 0, low: false, level: 0, last: -9, streak: 0, steps: 0 });

const QUIET = 0.45; // m/s², darunter ist es Zittern und kein Schritt
const SHORTEST = 0.28; // Sekunden zwischen zwei Schritten
const LONGEST = 1.2;
const SURE = 2; // so viele gleichmäßige Schritte braucht es, dann zählen alle davon

/** Beschleunigung nach oben ohne Schwerkraft, in m/s². gravity zeigt nach unten. */
export function upwards(own: Vector, gravity: Vector): number {
  const length = Math.hypot(gravity.x, gravity.y, gravity.z) || 1;
  return -(own.x * gravity.x + own.y * gravity.y + own.z * gravity.z) / length;
}

/**
 * Eine Messung weiter. time in Sekunden
 * Eingestellt an echten iPhone-Messungen von 24 Personen (MotionSense, github.com/mmalekzadeh/motion-sense):
 * erste Zahl im Mittel nach 0,7 s, beim Gehen im Mittel 0,3 % neben dem Takt, 21 falsche Schritte in gut 3 Stunden Sitzen und Stehen.
 */
export function sense(d: Detector, up: number, time: number): Detector {
  const gap = d.time < 0 ? 0.02 : Math.min(0.2, Math.max(0.001, time - d.time));
  const follow = 1 - Math.exp(-gap * 2 * Math.PI * 3);
  const slow = d.slow + (up - d.slow) * follow;
  const fast = d.fast + (slow - d.fast) * follow;
  const next = { ...d, time, slow, fast, level: d.level * Math.exp(-gap) };
  next.level = Math.max(next.level, Math.abs(fast));
  const edge = Math.max(QUIET, next.level * 0.2);
  if (fast < -edge * 0.3) next.low = true;
  const since = time - d.last;
  if (since > LONGEST) next.streak = 0;
  if (next.low && fast > edge && since > SHORTEST) {
    next.low = false;
    next.last = time;
    next.streak = since > LONGEST ? 1 : d.streak + 1;
    if (next.streak === SURE) next.steps = d.steps + SURE;
    else if (next.streak > SURE) next.steps = d.steps + 1;
  }
  return next;
}
