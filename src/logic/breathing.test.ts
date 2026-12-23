import { breathAt, BREATHS, BREATHS_PER_MINUTE, pulsesUntil, TOTAL } from './breathing';

test('Takt: 5 s Vorlauf, 4 s ein, 6 s aus, 18 Atemzüge', () => {
  expect(TOTAL).toBe(185);
  const phase = (s: number) => breathAt(s).phase;
  expect([0, 4.99, 5, 8.99, 9, 14.99, 15, 184.99, 185, 9999].map(phase)).toEqual([
    'lead', 'lead', 'in', 'in', 'out', 'out', 'in', 'out', 'done', 'done',
  ]);
  expect(breathAt(15).breath).toBe(1);
  expect(breathAt(184.9).breath).toBe(BREATHS - 1);
  expect(breathAt(185).breath).toBe(BREATHS);
});

test('Lunge füllt und leert sich ohne Sprünge', () => {
  expect(breathAt(9).lungs).toBeCloseTo(1);
  expect(breathAt(15).lungs).toBeCloseTo(0);
  for (let s = 0; s < TOTAL - 0.05; s += 0.02)
    expect(Math.abs(breathAt(s + 0.02).lungs - breathAt(s).lungs)).toBeLessThan(0.02);
});

test('Vibration: beim Einatmen dichter als beim Ausatmen, sonst keine', () => {
  expect(pulsesUntil(4.99)).toBe(0);
  const inhale = pulsesUntil(8.99);
  const breath = pulsesUntil(14.99);
  expect(inhale / 4).toBeGreaterThan((breath - inhale) / 6);
  expect(breath - inhale).toBeGreaterThan(0);
  expect(pulsesUntil(185)).toBe(breath * BREATHS);
  expect(pulsesUntil(500)).toBe(breath * BREATHS);
  for (let s = 0; s < 190; s += 0.05) expect(pulsesUntil(s + 0.05)).toBeGreaterThanOrEqual(pulsesUntil(s));
});

test.each([[1, 65], [3, 185], [5, 305]])('%i Minuten enden nach %i Sekunden', (minutes, end) => {
  const breaths = minutes * BREATHS_PER_MINUTE;
  expect(breathAt(end - 0.01, breaths).phase).toBe('out');
  expect(breathAt(end, breaths)).toMatchObject({ phase: 'done', breath: breaths });
  expect(pulsesUntil(end, breaths)).toBe(pulsesUntil(end - 0.01, breaths));
});
