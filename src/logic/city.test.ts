import { blockFor, CITY, lineFor, toggle, warmth } from './city';

const ALL = CITY.fenster.length;

test('Fenster gehen aus und wieder an', () => {
  expect(toggle([], 3)).toEqual([3]);
  expect(toggle([3, 5], 3)).toEqual([5]);
});

test('mit jedem Licht, das ausgeht, wird es dunkler, das erste merkt man deutlich', () => {
  const steps = Array.from({ length: ALL + 1 }, (_, i) => warmth(i, ALL));
  expect(steps[0]).toBe(0);
  expect(steps[ALL - 1]).toBeLessThan(0.85);
  expect(steps[ALL]).toBe(1);
  steps.forEach((s, i) => { if (i) expect(s).toBeGreaterThan(steps[i - 1]); });
});

test('der Satz passt zum Licht und nennt nie eine Zahl', () => {
  const lines = Array.from({ length: ALL + 1 }, (_, i) => lineFor(i, ALL));
  expect(new Set(lines).size).toBe(4);
  for (const l of lines) expect(l).not.toMatch(/\d/);
});

test('Tippflächen liegen in der Stadt, überlappen nicht und das Glas liegt in seiner Fläche', () => {
  const [w, h] = CITY.feld;
  CITY.fenster.forEach((a, i) => {
    expect(a.x).toBeGreaterThanOrEqual(9);
    expect(a.x + w).toBeLessThanOrEqual(63);
    expect(a.y).toBeGreaterThan(0);
    expect(a.y + h).toBeLessThanOrEqual(CITY.hoch);
    expect(a.glas[0]).toBeGreaterThanOrEqual(a.x);
    expect(a.glas[0] + 6).toBeLessThanOrEqual(a.x + w);
    for (const b of CITY.fenster.slice(i + 1)) expect(Math.abs(a.x - b.x) >= w || Math.abs(a.y - b.y) >= h).toBe(true);
  });
});

test.each([[375, 667], [390, 844], [430, 932]])('auf %i x %i passt die Stadt und jedes Fenster ist groß genug zum Tippen', (width, height) => {
  const block = blockFor(width, height - 250);
  expect(block * 54).toBeLessThanOrEqual(width);
  expect(block * CITY.feld[0]).toBeGreaterThanOrEqual(44);
  expect(block * CITY.feld[1]).toBeGreaterThanOrEqual(44);
});
