import { length, SOLDIER, STRAW, taps } from './guided';

test('Strohhalm: genau ein Durchgang, länger aus als ein', () => {
  expect(STRAW.filter((s) => s.breath).map((s) => s.breath)).toEqual(['in', 'out']);
  expect(length(STRAW)).toBeLessThanOrEqual(20);
});

test('Soldaten: gut zwei Minuten, jedes Ausatmen länger als das Einatmen davor', () => {
  expect(length(SOLDIER)).toBeGreaterThan(120);
  expect(length(SOLDIER)).toBeLessThan(160);
  SOLDIER.forEach((s, i) => {
    if (s.breath !== 'out') return;
    expect(SOLDIER[i - 1].breath).toBe('in');
    expect(s.seconds).toBeGreaterThan(SOLDIER[i - 1].seconds);
  });
});

test('Tippen beginnt sofort und hört vor dem nächsten Schritt auf', () => {
  expect(taps(2, 500)).toEqual([0, 500, 1000, 1500]);
  expect(taps(5, 260).every((t) => t < 5000)).toBe(true);
});
