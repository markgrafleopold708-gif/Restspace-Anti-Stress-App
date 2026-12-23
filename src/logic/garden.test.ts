import { beds, dayKey, EMPTY, FLOWERS, keep, phaseOf, plant, SPOTS, thirsty, water, type Garden } from './garden';

const day = (n: number) => dayKey(new Date(2026, 0, n, 21, 30));

test('vier Tage gießen, dann blüht sie und kommt in den Garten', () => {
  let g: Garden = plant(EMPTY, 'rose');
  expect(phaseOf(g, day(1))).toBe('water');
  for (let n = 1; n <= 4; n++) {
    g = water(g, day(n));
    expect(phaseOf(g, day(n))).toBe(n === 4 ? 'bloom' : 'rest');
  }
  g = keep(g);
  expect(g).toMatchObject({ days: 4, growing: null, grown: ['rose'] });
  expect(phaseOf(g, day(4))).toBe('rest');
  expect(phaseOf(g, day(5))).toBe('choose');
});

test('mehrmals am selben Tag gießen zählt einmal', () => {
  const g = water(plant(EMPTY, 'tulpe'), day(1));
  expect(water(g, day(1))).toBe(g);
});

test('verpasste Tage kosten nichts', () => {
  const g = water(plant(EMPTY, 'tulpe'), day(1));
  const later = water(g, day(29));
  expect(later.days).toBe(2);
  expect(later.growing!.stage).toBe(2);
});

test('eine blühende Blume geht nicht verloren, wenn man die App vorher schließt', () => {
  let g: Garden = plant(EMPTY, 'sonne');
  for (let n = 1; n <= 4; n++) g = water(g, day(n));
  expect(phaseOf(g, day(9))).toBe('bloom');
  expect(water(g, day(9))).toBe(g);
  expect(plant(g, 'rose')).toBe(g);
});

test('der Tropfen auf der Startseite zeigt, ob heute noch etwas zu tun ist', () => {
  expect(thirsty(EMPTY, day(1))).toBe(true);
  expect(thirsty(water(plant(EMPTY, 'marge'), day(1)), day(1))).toBe(false);
});

test('jede Blume hat ihren eigenen Platz und bleibt dort', () => {
  expect(new Set(SPOTS.map((s) => `${s.x}/${s.y}`)).size).toBe(SPOTS.length);
  const many = SPOTS.map((_, i) => FLOWERS[i % 5]);
  const before = beds(many.slice(0, 7));
  const after = beds(many);
  for (const b of before) expect(after.find((a) => a.index === b.index)).toEqual(b);
  expect(beds([...many, 'rose'])).toHaveLength(SPOTS.length);
});

test('alle Plätze sind auch auf dem schmalsten iPhone zu sehen und keiner liegt auf dem Weg', () => {
  for (const s of SPOTS) {
    const half = (4.5 * s.k) / 5; // so breit ist die Erde
    expect(s.x - half).toBeGreaterThan(48 - 37.5);
    expect(s.x + half).toBeLessThan(48 + 37.5);
    const middle = 69 + 9 * Math.sin((73 - s.y) / 17) + (73 - s.y) * 0.12;
    expect(Math.abs(s.x - middle)).toBeGreaterThan(half + (73 - s.y) * 0.055);
  }
});
