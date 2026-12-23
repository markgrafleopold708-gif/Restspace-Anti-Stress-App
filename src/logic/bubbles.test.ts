import { bubbleAt, sheet } from './bubbles';

test.each([[375, 420], [390, 560], [430, 640]])('auf %i x %i liegt die Folie ganz im Platz und jede Blase ist groß genug', (w, h) => {
  const s = sheet(w, h);
  expect(s.size).toBeGreaterThanOrEqual(60);
  expect(s.bubbles.length).toBeGreaterThan(20);
  s.bubbles.forEach((b, i) => {
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + s.size).toBeLessThanOrEqual(w);
    expect(b.y).toBeGreaterThanOrEqual(0);
    expect(b.y + s.size).toBeLessThanOrEqual(h);
    expect(bubbleAt(s, b.x + s.size / 2, b.y + s.size / 2)).toBe(i);
  });
});

test('knapp daneben zählt noch, weit weg nicht', () => {
  const s = sheet(390, 560);
  const b = s.bubbles[0];
  expect(bubbleAt(s, b.x + 6, b.y + s.size / 2)).toBe(0);
  expect(bubbleAt(s, 195, -80)).toBe(-1);
});
