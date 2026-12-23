import { createStepDetector, upwards } from './step-detector';
import { farewell, follow, legsOpen, withDots } from './walk';

/** Lässt eine Bewegung laufen und merkt sich, wann welche Zahl kam. 50 Messungen je Sekunde wie auf dem iPhone */
function feel(seconds: number, up: (t: number) => number, turn = 0.3, across: (t: number) => number = () => 0) {
  const detect = createStepDetector();
  const times: number[] = [];
  let steps = 0;
  for (let i = 0; i < seconds * 50; i++) {
    const more = detect(up(i / 50), i / 50, turn, across(i / 50));
    steps += more;
    if (more) times.push(i / 50);
  }
  return { steps, times };
}
/** Geht von Sekunde 5 bis 15. bounce: wie stark das Handy pro Schritt ein zweites Mal nachwippt */
const gait = (rate: number, strength: number, bounce = 0) => (t: number) => {
  const turn = 2 * Math.PI * rate * (t - 5);
  return t >= 5 && t < 15 ? strength * (Math.sin(turn) + bounce * Math.sin(2 * turn + 1)) : 0;
};

test.each([[1, 1.2, 0], [1.8, 1.5, 0], [1.8, 6, 0], [2.5, 4, 0], [1.8, 3, 0.5], [2, 3, 0.8]])('%s Schritte je Sekunde, Stärke %s, Nachwippen %s: zählt ab dem zweiten Schritt beide und dann durch', (rate, strength, bounce) => {
  const { steps, times } = feel(25, gait(rate, strength, bounce));
  expect(Math.abs(steps - 10 * rate)).toBeLessThanOrEqual(2);
  expect(times[0] - 5).toBeLessThan(2.6 / rate);
  for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeLessThan(1.6 / rate);
  expect(times[times.length - 1]).toBeLessThan(15.6);
});

test('nach einer Pause geht es gleich weiter', () => {
  const walk = gait(1.8, 3);
  const { times } = feel(35, (t) => walk(t) + walk(t - 15));
  const again = times.find((t) => t > 18);
  expect(again).toBeGreaterThan(20);
  expect(again).toBeLessThan(21.5);
});

test('eine schwache Stelle beim Gehen bleibt ohne Hänger', () => {
  const { steps } = feel(25, (t) => gait(1.8, 3)(t) * (t > 9 && t < 9.5 ? 0.1 : 1));
  expect(Math.abs(steps - 18)).toBeLessThanOrEqual(2);
});

test.each([
  ['schneller', [1.8, 3], [2.5, 4.5]],
  ['viel schneller', [1.7, 2.5], [2.8, 5]],
  ['langsamer', [1.8, 3], [1.3, 1.5]],
  ['ganz langsam', [2, 3], [1, 1]],
])('mitten im Gehen plötzlich %s: kein Schritt fehlt und keiner zählt doppelt', (_, a, b) => {
  // je 6 Sekunden, die Welle läuft beim Wechsel ohne Sprung weiter
  let turn = 0;
  const { steps, times } = feel(26, (t) => {
    if (t < 1 || t >= 25) return 0;
    const [rate, strength] = Math.floor((t - 1) / 6) % 2 ? b : a;
    turn += (2 * Math.PI * rate) / 50;
    return strength * Math.sin(turn);
  });
  expect(Math.abs(steps - 12 * (a[0] + b[0]))).toBeLessThanOrEqual(2);
  for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeLessThan(1.4);
});

const swing = (rate: number, strength: number) => (t: number) => (t > 2 && t < 18 ? strength * Math.sin(2 * Math.PI * rate * t) : 0);

test.each([
  ['schnell und kräftig', swing(4, 15), 3, swing(4, 8)],
  ['schnell, aber leicht', swing(3.5, 3), 0.5, swing(3.5, 1)],
  ['kräftig im Schritttempo', swing(2, 14), 0.5, swing(2, 3)],
  ['zur Seite im Schritttempo', swing(2, 2), 0.5, swing(2, 6)],
  ['Drehen aus dem Handgelenk', swing(2, 3), 3, swing(2, 2)],
  ['Zittern', swing(9, 0.6), 0.2, swing(9, 0.3)],
] as const)('Schütteln zählt nicht: %s', (_, up, turn, across) => {
  expect(feel(20, up, turn, across).steps).toBe(0);
});

test('ein einzelner Ruck zählt nicht', () => {
  expect(feel(20, (t) => 3 * Math.exp(-(((t - 5) / 0.15) ** 2)) - 2 * Math.exp(-(((t - 5.4) / 0.2) ** 2))).steps).toBe(0);
});

test('kurz das Handy gedreht: Beim Weitergehen fehlt kein Schritt', () => {
  const detect = createStepDetector();
  let steps = 0;
  for (let i = 0; i < 1250; i++) steps += detect(gait(1.8, 3)(i / 50), i / 50, i > 450 && i < 475 ? 4 : 0.3);
  expect(Math.abs(steps - 18)).toBeLessThanOrEqual(1);
});

test('nach oben bleibt nach oben, egal wie man das Handy hält', () => {
  expect(upwards({ x: 0, y: 2, z: 0 }, { x: 0, y: -9.8, z: 0 })).toBeCloseTo(2);
  expect(upwards({ x: 0, y: 0, z: 2 }, { x: 0, y: 0, z: -9.8 })).toBeCloseTo(2);
  expect(upwards({ x: 3, y: 0, z: 0 }, { x: 0, y: -9.8, z: 0 })).toBeCloseTo(0);
});

test('Kiesel steht eine gute Sekunde nach dem letzten Schritt still, auch nach langer Zeit in der Tasche', () => {
  for (const [from, to] of [[4, 5], [10, 1200]]) {
    let s = from;
    for (let i = 0; i < 100; i++) {
      const next = follow(s, to, 1 / 60);
      expect(next).toBeGreaterThanOrEqual(s);
      s = next;
    }
    expect(s).toBe(to);
  }
});

test('bei jedem Schritt gehen die Beine einmal auf und zu', () => {
  expect([3, 3.3, 3.8, 4].map(legsOpen)).toEqual([false, true, false, false]);
});

test('Zahlen und Abschied', () => {
  expect([0, 999, 1000, 12345].map(withDots)).toEqual(['0', '999', '1.000', '12.345']);
  expect(farewell(0)).not.toMatch(/\d/);
  expect(farewell(1)).toContain('einen Schritt');
  expect(farewell(1234)).toContain('1.234 Schritte');
});
