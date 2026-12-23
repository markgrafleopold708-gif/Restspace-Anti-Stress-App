import { newDetector, sense, upwards } from './step-detector';
import { farewell, follow, withDots } from './walk';

/** Lässt eine Bewegung laufen und merkt sich, wann welche Zahl kam. 50 Messungen je Sekunde wie auf dem iPhone */
function feel(seconds: number, up: (t: number) => number) {
  let d = newDetector();
  const times: number[] = [];
  for (let i = 0; i < seconds * 50; i++) {
    const before = d.steps;
    d = sense(d, up(i / 50), i / 50);
    if (d.steps > before) times.push(i / 50);
  }
  return { steps: d.steps, times };
}
const gait = (rate: number, strength: number) => (t: number) => (t >= 5 && t < 15 ? strength * Math.sin(2 * Math.PI * rate * (t - 5)) : 0);

test.each([[1, 1.2], [1.8, 1.5], [1.8, 6], [2.5, 4]])('%s Schritte je Sekunde, Stärke %s: zählt sofort und hört sofort auf', (rate, strength) => {
  const { steps, times } = feel(25, gait(rate, strength));
  expect(Math.abs(steps - 10 * rate)).toBeLessThanOrEqual(2);
  expect(times[0] - 5).toBeLessThan(2.3 / rate);
  expect(times[times.length - 1]).toBeLessThan(15.6);
});

test('Zittern und ein einzelner Ruck sind keine Schritte', () => {
  expect(feel(20, (t) => 0.6 * Math.sin(2 * Math.PI * 9 * t)).steps).toBe(0);
  expect(feel(20, (t) => (t > 5 && t < 5.4 ? 6 * Math.sin(2 * Math.PI * 2.5 * (t - 5)) : 0)).steps).toBe(0);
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
