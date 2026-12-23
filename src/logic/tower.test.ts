import { heightOf, KIESEL, lineFor, placeFor, settle, STONES } from './tower';

test('jeder Stein liegt sicher auf dem darunter, egal wohin man ihn zieht', () => {
  for (const pull of [-99, -3, 0, 2, 99]) {
    const row: number[] = [];
    STONES.forEach((s, i) => {
      row.push(settle(row, pull));
      if (i === 0) return;
      const off = Math.abs(row[i] - row[i - 1]);
      expect(off).toBeLessThan(STONES[i - 1].wide / 2); // die Mitte ruht auf dem Stein darunter
      expect(Math.abs(row[i])).toBeLessThanOrEqual(4);
    });
  }
});

test('wo man ihn hinlegt, macht einen Unterschied', () => {
  expect(settle([0], -2)).toBe(-2);
  expect(settle([0], 2)).toBe(2);
});

test.each([[375, 330], [390, 500], [430, 580]])('auf %i mit %i Höhe passt alles nebeneinander und übereinander', (width, space) => {
  const p = placeFor(width, space);
  const half = STONES[0].wide / 2;
  expect((heightOf(STONES.length) + KIESEL) * p.block).toBeLessThanOrEqual(space);
  expect(p.kiesel - (KIESEL / 2) * p.block).toBeGreaterThanOrEqual(0);
  expect(p.slot + half * p.block).toBeLessThanOrEqual(width);
  expect(p.tower + half * p.block).toBeLessThan(p.slot - half * p.block);
  expect(p.tower - half * p.block).toBeGreaterThan(p.kiesel);
});

test('kein Satz nennt eine Zahl', () => {
  STONES.forEach((_, i) => expect(lineFor(i)).not.toMatch(/\d/));
});
