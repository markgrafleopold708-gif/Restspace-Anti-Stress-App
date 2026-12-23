import { createStepDetector, upwards } from './step-detector';
import { farewell, follow, withDots } from './walk';

/** Lässt eine Bewegung laufen und merkt sich, wann welche Zahl kam. 50 Messungen je Sekunde wie auf dem iPhone */
function feel(seconds: number, up: (t: number) => number) {
  const detect = createStepDetector();
  const times: number[] = [];
  let steps = 0;
  for (let i = 0; i < seconds * 50; i++) {
    const more = detect(up(i / 50), i / 50);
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

test.each([[1, 1.2, 0], [1.8, 1.5, 0], [1.8, 6, 0], [2.5, 4, 0], [1.8, 3, 0.5], [2, 3, 0.8]])('%s Schritte je Sekunde, Stärke %s, Nachwippen %s: jeder Schritt zählt einmal', (rate, strength, bounce) => {
  const { steps, times } = feel(25, gait(rate, strength, bounce));
  expect(Math.abs(steps - 10 * rate)).toBeLessThanOrEqual(2);
  expect(times[0] - 5).toBeLessThan(4.5 / rate);
  expect(times[times.length - 1]).toBeLessThan(15.6);
});

test('Zittern, ein Ruck, Kippen und ein einzelner Schritt zählen nicht', () => {
  const bump = (t: number, at: number, width: number) => Math.exp(-(((t - at) / width) ** 2));
  expect(feel(20, (t) => 0.6 * Math.sin(2 * Math.PI * 9 * t)).steps).toBe(0);
  expect(feel(20, (t) => (t > 5 && t < 5.4 ? 6 * Math.sin(2 * Math.PI * 2.5 * (t - 5)) : 0)).steps).toBe(0);
  expect(feel(20, (t) => 3 * bump(t, 5, 0.15) - 3 * bump(t, 5.5, 0.2) + 2 * bump(t, 6.3, 0.15) - 2 * bump(t, 7, 0.2)).steps).toBe(0);
  expect(feel(20, (t) => (t > 5 && t < 6.2 ? 4 * Math.exp(-3 * (t - 5)) * Math.sin(2 * Math.PI * 2 * (t - 5)) : 0)).steps).toBe(0);
});

test('unregelmäßige Handbewegungen zählen nicht', () => {
  const at = [2, 2.4, 3.3, 3.7, 4.9, 5.3, 6.4, 6.7, 7.9, 8.6, 9, 10.1];
  expect(feel(15, (t) => at.reduce((sum, a, i) => sum + (1 + (i % 3)) * Math.sin(12 * (t - a)) * Math.exp(-(((t - a) / 0.15) ** 2)), 0)).steps).toBe(0);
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

test('Zahlen und Abschied', () => {
  expect([0, 999, 1000, 12345].map(withDots)).toEqual(['0', '999', '1.000', '12.345']);
  expect(farewell(0)).not.toMatch(/\d/);
  expect(farewell(1)).toContain('einen Schritt');
  expect(farewell(1234)).toContain('1.234 Schritte');
});
