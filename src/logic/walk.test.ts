import { catchUp, farewell, withDots } from './walk';

const run = (shown: number, target: number, seconds: number) => {
  let s = shown;
  for (let i = 0; i < seconds * 60; i++) {
    const next = catchUp(s, target, 1 / 60);
    expect(next).toBeGreaterThanOrEqual(s);
    expect(next).toBeLessThanOrEqual(target);
    s = next;
  }
  return s;
};

test('holt einen Schub in wenigen Sekunden auf und bleibt dann stehen', () => {
  expect(run(0, 5, 1)).toBeLessThan(5);
  expect(run(0, 5, 6)).toBe(5);
  expect(run(5, 5, 3)).toBe(5);
});

test('nach langer Zeit in der Tasche ist Kiesel gleich wieder da', () => {
  expect(run(10, 1200, 10)).toBe(1200);
});

test('läuft nie rückwärts', () => expect(catchUp(20, 12, 1)).toBe(20));

test('Zahlen und Abschied', () => {
  expect([0, 999, 1000, 12345].map(withDots)).toEqual(['0', '999', '1.000', '12.345']);
  expect(farewell(0)).not.toMatch(/\d/);
  expect(farewell(1)).toContain('einen Schritt');
  expect(farewell(1234)).toContain('1.234 Schritte');
});
